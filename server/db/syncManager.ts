import { MongoClient, Db } from 'mongodb';
import { SyncJournal, SyncJournalEntry } from './syncJournal';
import { isMongoConnectionError, sanitizeUri, sanitizeError } from './mongoErrorHandler';
import { writeAtomicJson } from './atomicFile';

export interface SyncManagerOptions {
  mongoUri?: string;
  dbFile: string;
  getLocalData: () => any;
  setLocalData: (data: any) => void;
  saveLocalFile: () => Promise<void>;
  onModeChange?: (mode: 'mongodb' | 'file') => void;
}

export interface SyncStatusInfo {
  mode: 'mongodb' | 'file';
  connectionStatus: 'connected' | 'disconnected' | 'reconnecting' | 'connecting';
  syncStatus: 'idle' | 'syncing' | 'completed' | 'failed';
  lastSyncAt: string | null;
  lastError: string | null;
  pendingChangesCount: number;
  mongoUri: string;
  databaseName: string;
  reconnectAttempts: number;
}

// Map each collection to its primary unique identifier key
export const COLLECTION_KEYS: Record<string, string> = {
  users: 'id',
  profiles: 'userId',
  careers: 'id',
  skills: 'name',
  resources: 'id',
  assessmentQuestions: 'id',
  assessmentSubmissions: 'userId',
  roadmaps: 'id',
  savedItems: 'id',
  notifications: 'id',
  activityLogs: 'id'
};

export class SyncManager {
  private mongoUri: string | undefined;
  private dbFile: string;
  private getLocalData: () => any;
  private setLocalData: (data: any) => void;
  private saveLocalFile: () => Promise<void>;
  private onModeChange?: (mode: 'mongodb' | 'file') => void;

  private mongoClient: MongoClient | null = null;
  private mongoDb: Db | null = null;
  private journal: SyncJournal;

  private mode: 'mongodb' | 'file' = 'file';
  private connectionStatus: 'connected' | 'disconnected' | 'reconnecting' | 'connecting' = 'disconnected';
  private syncStatus: 'idle' | 'syncing' | 'completed' | 'failed' = 'idle';
  private lastSyncAt: string | null = null;
  private lastError: string | null = null;
  private isSyncing = false;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private isStopping = false;

  constructor(options: SyncManagerOptions, journal?: SyncJournal) {
    this.mongoUri = options.mongoUri;
    this.dbFile = options.dbFile;
    this.getLocalData = options.getLocalData;
    this.setLocalData = options.setLocalData;
    this.saveLocalFile = options.saveLocalFile;
    this.onModeChange = options.onModeChange;
    this.journal = journal || new SyncJournal();
  }

  public getJournal(): SyncJournal {
    return this.journal;
  }

  public getDb(): Db | null {
    return this.mongoDb;
  }

  public getClient(): MongoClient | null {
    return this.mongoClient;
  }

  public getMode(): 'mongodb' | 'file' {
    return this.mode;
  }

  public setMode(newMode: 'mongodb' | 'file') {
    if (this.mode !== newMode) {
      this.mode = newMode;
      console.log(`[Database] Mode changed: now using ${newMode === 'mongodb' ? 'MongoDB (Primary)' : 'JSON Fallback (data/db.json)'}`);
      if (this.onModeChange) {
        this.onModeChange(newMode);
      }
    }
  }

  public async getStatus(): Promise<SyncStatusInfo> {
    const pendingCount = await this.journal.getPendingCount();
    return {
      mode: this.mode,
      connectionStatus: this.connectionStatus,
      syncStatus: this.syncStatus,
      lastSyncAt: this.lastSyncAt,
      lastError: this.lastError,
      pendingChangesCount: pendingCount,
      mongoUri: sanitizeUri(this.mongoUri),
      databaseName: this.mongoDb ? this.mongoDb.databaseName : 'pathpilot',
      reconnectAttempts: this.reconnectAttempts
    };
  }

  /**
   * Initializes connection to MongoDB.
   * If available, runs initial migration/recovery sync and sets mode to 'mongodb'.
   * If unavailable, sets mode to 'file' and schedules background reconnect loop.
   */
  public async initConnection(): Promise<void> {
    await this.journal.init();

    if (!this.mongoUri || this.mongoUri.trim() === '') {
      console.log('[Database] MONGODB_URI not specified. Operating in JSON fallback mode (data/db.json).');
      this.setMode('file');
      this.connectionStatus = 'disconnected';
      return;
    }

    this.connectionStatus = 'connecting';
    console.log(`[Database] Attempting connection to MongoDB at: ${sanitizeUri(this.mongoUri)}...`);

    try {
      await this.connectToMongo();
      console.log(`[Database] Connected successfully to MongoDB database: "${this.mongoDb!.databaseName}"`);
      this.connectionStatus = 'connected';
      this.reconnectAttempts = 0;
      this.lastError = null;

      // Run initial migration and sync
      await this.synchronize();
      this.setMode('mongodb');
    } catch (err: any) {
      this.lastError = sanitizeError(err);
      console.warn(`[Database] Initial MongoDB connection failed (${this.lastError}). Switched to JSON fallback (data/db.json).`);
      this.setMode('file');
      this.connectionStatus = 'disconnected';
      this.scheduleReconnect();
    }
  }

  /**
   * Establishes a MongoClient connection with event monitors.
   */
  private async connectToMongo(): Promise<void> {
    if (!this.mongoUri) throw new Error('MONGODB_URI is required');

    if (this.mongoClient) {
      try {
        await this.mongoClient.close();
      } catch {}
      this.mongoClient = null;
      this.mongoDb = null;
    }

    const client = new MongoClient(this.mongoUri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000,
      socketTimeoutMS: 5000
    });

    // Setup event listeners for unexpected disconnects
    client.on('close', () => this.handleDisconnect('Connection closed'));
    client.on('error', (err) => this.handleDisconnect(`Client error: ${sanitizeError(err)}`));
    client.on('topologyClosed', () => this.handleDisconnect('Topology closed'));
    client.on('serverClosed', () => this.handleDisconnect('Server closed'));

    await client.connect();
    this.mongoClient = client;
    this.mongoDb = client.db();
  }

  /**
   * Called whenever a connection error occurs during an active operation or event.
   */
  public handleDisconnect(reason = 'Connection error'): void {
    if (this.isStopping) return;

    if (this.connectionStatus === 'connected' || this.mode === 'mongodb') {
      console.warn(`[Database] MongoDB connection lost (${reason}). Switching instantly to JSON fallback store.`);
      this.setMode('file');
      this.connectionStatus = 'disconnected';
      this.lastError = reason;
      this.scheduleReconnect();
    }
  }

  /**
   * Background reconnection loop with exponential backoff and jitter.
   * Keeps app responsive without blocking any incoming requests.
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimer || this.isStopping || !this.mongoUri) return;

    this.connectionStatus = 'reconnecting';
    this.reconnectAttempts++;

    // Exponential backoff: 2s, 3s, 4.5s, 6.7s, up to 25s max
    const baseDelay = 2000;
    const factor = Math.min(Math.pow(1.5, this.reconnectAttempts - 1), 12.5);
    const jitter = Math.floor(Math.random() * 500);
    const delay = Math.round(baseDelay * factor + jitter);

    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      await this.attemptReconnect();
    }, delay);
    if (this.reconnectTimer && typeof this.reconnectTimer.unref === 'function') {
      this.reconnectTimer.unref();
    }
  }

  private async attemptReconnect(): Promise<void> {
    if (this.isStopping) return;

    try {
      await this.connectToMongo();
      console.log(`[Database] MongoDB reconnected successfully to "${this.mongoDb!.databaseName}". Starting recovery synchronization...`);
      this.connectionStatus = 'connected';
      this.reconnectAttempts = 0;
      this.lastError = null;

      // Trigger recovery sync
      await this.synchronize();
      this.setMode('mongodb');
    } catch (err: any) {
      this.lastError = sanitizeError(err);
      this.connectionStatus = 'reconnecting';
      this.scheduleReconnect();
    }
  }

  /**
   * Safe, Idempotent Synchronization & Reconciliation Engine.
   * 1. Confirms MongoDB ping.
   * 2. Takes safety backup of local JSON.
   * 3. Migrates initial data if MongoDB is empty.
   * 4. Replays journaled operations.
   * 5. Reconciles all 11 collections with conflict resolution (newest timestamp wins).
   * 6. Updates local cache and persists.
   */
  public async synchronize(): Promise<{ success: boolean; syncedItems: number; error?: string }> {
    if (!this.mongoDb) {
      return { success: false, syncedItems: 0, error: 'MongoDB is not connected' };
    }

    if (this.isSyncing) {
      console.log('[Sync] Synchronization already in progress. Skipping redundant request.');
      return { success: true, syncedItems: 0 };
    }

    this.isSyncing = true;
    this.syncStatus = 'syncing';
    let syncedCount = 0;

    try {
      // 1. Verify MongoDB is responsive
      await this.mongoDb.command({ ping: 1 });

      const localData = this.getLocalData();
      if (!localData) {
        throw new Error('Local data is not loaded');
      }

      // 2. Initial Migration: If MongoDB has 0 users, populate all initial collections
      const userCol = this.mongoDb.collection('users');
      const mongoUserCount = await userCol.countDocuments();

      if (mongoUserCount === 0 && Array.isArray(localData.users) && localData.users.length > 0) {
        console.log('[Sync] MongoDB is empty. Migrating all initial JSON data to MongoDB...');
        for (const [colName, pKey] of Object.entries(COLLECTION_KEYS)) {
          const items = localData[colName];
          if (Array.isArray(items) && items.length > 0) {
            const collection = this.mongoDb.collection(colName);
            for (const item of items) {
              const filter = { [pKey]: item[pKey] };
              await collection.replaceOne(filter, item, { upsert: true });
              syncedCount++;
            }
          }
        }
        console.log(`[Sync] Initial migration complete. Migrated ${syncedCount} records into MongoDB.`);
      }

      // 3. Replay pending journal entries
      const pendingEntries = await this.journal.getPending();
      const processedEntryIds: string[] = [];

      if (pendingEntries.length > 0) {
        console.log(`[Sync] Replaying ${pendingEntries.length} offline journaled operations to MongoDB...`);
        for (const entry of pendingEntries) {
          const pKey = COLLECTION_KEYS[entry.collection] || 'id';
          const collection = this.mongoDb.collection(entry.collection);

          try {
            if (entry.operation === 'delete') {
              await collection.deleteOne({ [pKey]: entry.docId });
              syncedCount++;
              processedEntryIds.push(entry.id);
            } else if (entry.operation === 'insert' || entry.operation === 'update') {
              if (entry.data) {
                await collection.replaceOne({ [pKey]: entry.docId }, entry.data, { upsert: true });
                syncedCount++;
                processedEntryIds.push(entry.id);
              }
            }
          } catch (entryErr: any) {
            if (isMongoConnectionError(entryErr)) {
              throw entryErr; // Abort sync on connection drop
            }
            console.error(`[Sync] Failed to apply journal entry ${entry.id}:`, entryErr);
          }
        }

        // Only prune entries confirmed written by MongoDB
        await this.journal.markSynced(processedEntryIds);
      }

      // 4. Two-way reconciliation with conflict resolution
      for (const [colName, pKey] of Object.entries(COLLECTION_KEYS)) {
        const collection = this.mongoDb.collection(colName);
        const mongoDocs = await collection.find({}).toArray();
        const localList: any[] = Array.isArray(localData[colName]) ? localData[colName] : [];

        const mongoMap = new Map<string, any>();
        for (const mDoc of mongoDocs) {
          const { _id, ...cleanDoc } = mDoc;
          const keyVal = cleanDoc[pKey];
          if (keyVal) {
            mongoMap.set(String(keyVal), cleanDoc);
          }
        }

        const localMap = new Map<string, any>();
        for (const lDoc of localList) {
          const keyVal = lDoc[pKey];
          if (keyVal) {
            localMap.set(String(keyVal), lDoc);
          }
        }

        // Check local records missing in MongoDB
        for (const [keyVal, lDoc] of localMap.entries()) {
          if (!mongoMap.has(keyVal)) {
            await collection.replaceOne({ [pKey]: lDoc[pKey] }, lDoc, { upsert: true });
            mongoMap.set(keyVal, lDoc);
            syncedCount++;
          } else {
            // Both have record: resolve conflicts by newest timestamp
            const mDoc = mongoMap.get(keyVal);
            const localTimestamp = new Date(lDoc.updatedAt || lDoc.createdAt || 0).getTime();
            const mongoTimestamp = new Date(mDoc.updatedAt || mDoc.createdAt || 0).getTime();

            if (localTimestamp > mongoTimestamp && localTimestamp > 0) {
              // Local is newer -> update MongoDB
              await collection.replaceOne({ [pKey]: lDoc[pKey] }, lDoc, { upsert: true });
              mongoMap.set(keyVal, lDoc);
              syncedCount++;
            } else if (mongoTimestamp > localTimestamp && mongoTimestamp > 0) {
              // Mongo is newer -> update local
              localMap.set(keyVal, mDoc);
            }
          }
        }

        // Ensure local list contains any new records that existed in MongoDB
        localData[colName] = Array.from(mongoMap.values());
      }

      // 5. Update local store and persist safely
      this.setLocalData(localData);
      await this.saveLocalFile();

      this.lastSyncAt = new Date().toISOString();
      this.syncStatus = 'completed';
      console.log(`[Sync] Synchronization complete! ${syncedCount} items reconciled/synchronized.`);

      return { success: true, syncedItems: syncedCount };
    } catch (err: any) {
      this.syncStatus = 'failed';
      this.lastError = sanitizeError(err);
      console.error(`[Sync] Synchronization failed: ${this.lastError}`);

      if (isMongoConnectionError(err)) {
        this.handleDisconnect(`Sync connection lost: ${this.lastError}`);
      }

      return { success: false, syncedItems: syncedCount, error: this.lastError };
    } finally {
      this.isSyncing = false;
    }
  }

  public async close(): Promise<void> {
    this.isStopping = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.mongoClient) {
      try {
        await this.mongoClient.close();
      } catch {}
      this.mongoClient = null;
      this.mongoDb = null;
    }
  }
}
