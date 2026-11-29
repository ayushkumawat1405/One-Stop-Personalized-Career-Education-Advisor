import { MongoClient, Db } from 'mongodb';
import { EventEmitter } from 'events';

export function sanitizeMongoUri(uri?: string): string {
  if (!uri) return '';
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
}

export function isMongoConnectionError(err: any): boolean {
  if (!err) return false;
  const name = String(err.name || '');
  if (
    name === 'MongoServerSelectionError' ||
    name === 'MongoNetworkError' ||
    name === 'MongoTopologyClosedError' ||
    name === 'MongoServerClosedError' ||
    name === 'MongoTimeoutError' ||
    name === 'MongoNotConnectedError' ||
    name === 'MongoNetworkTimeoutError'
  ) {
    return true;
  }

  const message = String(err.message || '').toLowerCase();
  const code = String(err.code || '');

  if (
    message.includes('server selection timed out') ||
    message.includes('topology is closed') ||
    message.includes('client must be connected') ||
    message.includes('pool is draining') ||
    message.includes('econnrefused') ||
    message.includes('etimedout') ||
    message.includes('enotfound') ||
    message.includes('ehostunreach') ||
    message.includes('econnreset') ||
    message.includes('socket closed') ||
    message.includes('connection closed') ||
    message.includes('no primary found') ||
    message.includes('connection refused') ||
    code === 'ECONNREFUSED' ||
    code === 'ETIMEDOUT' ||
    code === 'ENOTFOUND'
  ) {
    return true;
  }

  return false;
}

export class ConnectionManager extends EventEmitter {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private uri: string | undefined = undefined;
  private isConnecting = false;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private reconnectAttempt = 0;
  private isLoopRunning = false;

  constructor() {
    super();
  }

  public getClient(): MongoClient | null {
    return this.client;
  }

  public getDb(): Db | null {
    return this.db;
  }

  public getUri(): string | undefined {
    return this.uri;
  }

  public isConnected(): boolean {
    return this.client !== null && this.db !== null;
  }

  public getDatabaseName(): string {
    return this.db ? this.db.databaseName : 'pathpilot';
  }

  /**
   * Connect to MongoDB with timeout safeguards
   */
  public async connect(uri: string, timeoutMs = 4000): Promise<boolean> {
    if (this.isConnecting) return false;
    this.isConnecting = true;
    this.uri = uri;

    try {
      if (this.client) {
        try {
          await this.client.close();
        } catch {
          // ignore close error
        }
        this.client = null;
        this.db = null;
      }

      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: timeoutMs,
        connectTimeoutMS: timeoutMs
      });

      await client.connect();
      // Verify connection with a live ping
      await client.db().command({ ping: 1 });

      this.client = client;
      this.db = client.db();
      this.reconnectAttempt = 0;
      this.stopReconnectionLoop();

      this.emit('connected', this.db);
      return true;
    } catch (err: any) {
      this.client = null;
      this.db = null;
      return false;
    } finally {
      this.isConnecting = false;
    }
  }

  /**
   * Ping the active MongoDB connection
   */
  public async ping(): Promise<boolean> {
    if (!this.db) return false;
    try {
      await this.db.command({ ping: 1 });
      return true;
    } catch (err) {
      if (isMongoConnectionError(err)) {
        this.markDisconnected('Ping failed with connection error');
      }
      return false;
    }
  }

  /**
   * Mark MongoDB as disconnected and notify listeners
   */
  public markDisconnected(reason: string) {
    if (this.client || this.db) {
      console.warn(`[Database] MongoDB connection marked offline: ${reason}`);
      try {
        this.client?.close().catch(() => {});
      } catch {
        // ignore
      }
      this.client = null;
      this.db = null;
      this.emit('disconnected', reason);
    }
    this.startReconnectionLoop();
  }

  /**
   * Start the background reconnection loop with exponential backoff
   */
  public startReconnectionLoop() {
    if (this.isLoopRunning) return;
    if (!this.uri || this.uri.trim() === '') return;

    this.isLoopRunning = true;
    this.scheduleNextReconnect();
  }

  public stopReconnectionLoop() {
    this.isLoopRunning = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private scheduleNextReconnect() {
    if (!this.isLoopRunning || !this.uri) return;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    // Exponential backoff: 3s -> 6s -> 12s -> 24s -> 30s max
    const delay = Math.min(30000, 3000 * Math.pow(1.5, Math.min(this.reconnectAttempt, 6)));
    const jitter = Math.floor(Math.random() * 500);
    const totalDelay = Math.round(delay + jitter);

    this.reconnectTimer = setTimeout(async () => {
      if (!this.isLoopRunning || !this.uri) return;
      this.reconnectAttempt++;

      const sanitized = sanitizeMongoUri(this.uri);
      console.log(`[Database Reconnect] Probing MongoDB at ${sanitized} (attempt ${this.reconnectAttempt}, next check in ${Math.round(totalDelay / 1000)}s)...`);

      const connected = await this.connect(this.uri, 3000);
      if (connected) {
        console.log(`[Database Reconnect] Connection re-established to database "${this.getDatabaseName()}".`);
        this.emit('reconnected', this.db);
      } else {
        // Still down, schedule next attempt
        this.scheduleNextReconnect();
      }
    }, totalDelay);
  }

  public async close(): Promise<void> {
    this.stopReconnectionLoop();
    if (this.client) {
      try {
        await this.client.close();
      } catch {
        // ignore
      }
      this.client = null;
      this.db = null;
    }
  }
}
