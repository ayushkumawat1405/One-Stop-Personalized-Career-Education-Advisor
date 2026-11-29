import fs from 'fs';
import path from 'path';
import { SyncJournalData, SyncJournalEntry } from './types';

export class SyncJournal {
  private journalPath: string;
  private data: SyncJournalData = {
    version: 1,
    lastSyncAttempt: null,
    lastSuccessfulSync: null,
    entries: []
  };
  private isLoaded = false;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(customPath?: string) {
    const dataDir = path.join(process.cwd(), 'data');
    this.journalPath = customPath || path.join(dataDir, 'sync-journal.json');
  }

  public async init(): Promise<void> {
    if (this.isLoaded) return;
    const dir = path.dirname(this.journalPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(this.journalPath)) {
      try {
        const raw = fs.readFileSync(this.journalPath, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.entries)) {
          this.data = parsed;
        }
      } catch (err) {
        console.warn('[SyncJournal] Warning: Failed to parse sync journal, initializing fresh journal.', err);
        await this.persist();
      }
    } else {
      await this.persist();
    }
    this.isLoaded = true;
  }

  /**
   * Record a mutation performed in fallback mode
   */
  public async recordOperation(
    op: Omit<SyncJournalEntry, 'id' | 'timestamp' | 'status' | 'retryCount'>
  ): Promise<SyncJournalEntry> {
    await this.init();

    // Check for existing pending entry on same collection and key for compaction
    const existingIndex = this.data.entries.findIndex(
      e => e.status === 'pending' && e.collection === op.collection && e.keyValue === op.keyValue
    );

    const now = (op as any).timestamp || new Date().toISOString();

    if (existingIndex !== -1) {
      const existing = this.data.entries[existingIndex];
      // Update existing pending entry
      existing.timestamp = now;
      existing.operation = op.operation;
      existing.keyField = op.keyField;
      existing.data = op.data;
      if (op.query) existing.query = op.query;
      existing.retryCount = 0;
      existing.lastError = undefined;

      await this.persist();
      return existing;
    }

    const newEntry: SyncJournalEntry = {
      id: `op-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: now,
      collection: op.collection,
      operation: op.operation,
      keyField: op.keyField,
      keyValue: op.keyValue,
      data: op.data,
      query: op.query,
      status: 'pending',
      retryCount: 0
    };

    this.data.entries.push(newEntry);
    await this.persist();
    return newEntry;
  }

  public getPendingEntries(): SyncJournalEntry[] {
    return this.data.entries
      .filter(e => e.status === 'pending' || e.status === 'in_progress' || e.status === 'failed')
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }

  public async markEntriesSynced(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    for (const entry of this.data.entries) {
      if (idSet.has(entry.id)) {
        entry.status = 'synced';
      }
    }
    this.data.lastSuccessfulSync = new Date().toISOString();
    await this.persist();
  }

  public async markEntryFailed(id: string, error: string): Promise<void> {
    const entry = this.data.entries.find(e => e.id === id);
    if (entry) {
      entry.status = 'failed';
      entry.retryCount = (entry.retryCount || 0) + 1;
      entry.lastError = error;
      await this.persist();
    }
  }

  public async updateSyncTimestamps(attempt: string, success?: string): Promise<void> {
    this.data.lastSyncAttempt = attempt;
    if (success) {
      this.data.lastSuccessfulSync = success;
    }
    await this.persist();
  }

  public async pruneSynced(keepCount = 100): Promise<void> {
    const pending = this.data.entries.filter(e => e.status !== 'synced');
    const synced = this.data.entries.filter(e => e.status === 'synced');
    // Keep only the most recent keepCount synced entries for audit history
    const trimmedSynced = synced.slice(-keepCount);
    this.data.entries = [...trimmedSynced, ...pending];
    await this.persist();
  }

  public getStats(): {
    total: number;
    pending: number;
    synced: number;
    lastSuccessfulSync: string | null;
    lastSyncAttempt: string | null;
  } {
    const pending = this.data.entries.filter(e => e.status !== 'synced').length;
    const synced = this.data.entries.filter(e => e.status === 'synced').length;
    return {
      total: this.data.entries.length,
      pending,
      synced,
      lastSuccessfulSync: this.data.lastSuccessfulSync,
      lastSyncAttempt: this.data.lastSyncAttempt
    };
  }

  /**
   * Atomic, serialized persistence to disk
   */
  private async persist(): Promise<void> {
    // Chain with write lock to ensure serialized writes
    this.writeLock = this.writeLock.then(async () => {
      const dir = path.dirname(this.journalPath);
      const tmpPath = path.join(dir, `.sync-journal.tmp.${Date.now()}.${Math.random().toString(36).substring(2, 6)}`);
      const payload = JSON.stringify(this.data, null, 2);

      try {
        fs.writeFileSync(tmpPath, payload, 'utf-8');
        fs.renameSync(tmpPath, this.journalPath);
      } catch (err) {
        if (fs.existsSync(tmpPath)) {
          try {
            fs.unlinkSync(tmpPath);
          } catch {
            // ignore
          }
        }
        console.error('[SyncJournal] Error persisting journal to disk:', err);
      }
    });

    await this.writeLock;
  }

  public getJournalPath(): string {
    return this.journalPath;
  }
}
