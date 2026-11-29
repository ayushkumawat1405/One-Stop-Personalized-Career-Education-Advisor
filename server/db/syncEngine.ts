import { Db } from 'mongodb';
import { FileStorage } from './fileStorage';
import { SyncJournal } from './syncJournal';
import {
  CollectionName,
  COLLECTION_PRIMARY_KEYS,
  SyncResult
} from './types';
import { isMongoConnectionError } from './connectionManager';

function sanitizeMongoDoc<T>(doc: any): T {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return rest as T;
}

export class SyncEngine {
  private fileStorage: FileStorage;
  private syncJournal: SyncJournal;
  private isSyncing = false;

  constructor(fileStorage: FileStorage, syncJournal: SyncJournal) {
    this.fileStorage = fileStorage;
    this.syncJournal = syncJournal;
  }

  public getIsSyncing(): boolean {
    return this.isSyncing;
  }

  /**
   * Main synchronization entry point.
   * Reconciles MongoDB and local JSON store idempotently.
   */
  public async synchronize(mongoDb: Db): Promise<SyncResult> {
    if (this.isSyncing) {
      console.log('[Database Sync] Synchronization already in progress, skipping duplicate job.');
      return {
        success: false,
        migratedCollections: [],
        syncedOperations: 0,
        failedOperations: 0,
        conflictsResolved: 0,
        errors: ['Sync already in progress']
      };
    }

    this.isSyncing = true;
    const now = new Date().toISOString();
    await this.syncJournal.updateSyncTimestamps(now);

    const result: SyncResult = {
      success: false,
      migratedCollections: [],
      syncedOperations: 0,
      failedOperations: 0,
      conflictsResolved: 0,
      errors: []
    };

    console.log('[Database Sync] --------------------------------------------------');
    console.log('[Database Sync] 🔄 Starting automatic synchronization with MongoDB...');
    console.log('[Database Sync] --------------------------------------------------');

    try {
      // 1. Create a safe rolling backup of the local JSON database before sync
      await this.fileStorage.createBackup('pre-sync-backup');

      // 2. Initial Migration & Missing Record Synchronization
      await this.reconcileCollections(mongoDb, result);

      // 3. Replay Pending Offline Operations from the Journal
      await this.replayJournal(mongoDb, result);

      // 4. Ensure MongoDB indexes
      await this.ensureMongoIndexes(mongoDb);

      // 5. Clean up completed journal entries and persist updated local state
      await this.syncJournal.pruneSynced(100);
      await this.fileStorage.save();
      await this.syncJournal.updateSyncTimestamps(now, new Date().toISOString());

      result.success = true;
      console.log(`[Database Sync] ✅ Synchronization completed successfully.`);
      console.log(`[Database Sync] Details: Migrated collections: [${result.migratedCollections.join(', ')}], Synced operations: ${result.syncedOperations}, Conflicts resolved: ${result.conflictsResolved}.`);
    } catch (err: any) {
      result.success = false;
      result.errors.push(err.message || 'Unknown sync error');
      console.error('[Database Sync] ❌ Synchronization encountered an error:', err.message || err);
      if (isMongoConnectionError(err)) {
        throw err; // Let caller trigger connection drop handling
      }
    } finally {
      this.isSyncing = false;
    }

    return result;
  }

  /**
   * Reconciles all collections between JSON and MongoDB:
   * - If MongoDB is empty, migrates all JSON records.
   * - If MongoDB has records, inserts missing ones and resolves conflicts.
   */
  private async reconcileCollections(mongoDb: Db, result: SyncResult): Promise<void> {
    const collections: CollectionName[] = [
      'users',
      'profiles',
      'careers',
      'skills',
      'resources',
      'assessmentQuestions',
      'assessmentSubmissions',
      'roadmaps',
      'savedItems',
      'notifications',
      'activityLogs'
    ];

    for (const col of collections) {
      const jsonRecords = this.fileStorage.getCollection(col);
      const mongoCollection = mongoDb.collection(col);
      const count = await mongoCollection.countDocuments();

      if (count === 0 && jsonRecords.length > 0) {
        // Empty collection in MongoDB: migrate all records from JSON
        console.log(`[Database Sync] Initial migration: Populating MongoDB collection "${col}" with ${jsonRecords.length} records from JSON.`);
        await mongoCollection.insertMany(jsonRecords.map(r => ({ ...r })));
        result.migratedCollections.push(col);
        continue;
      }

      if (jsonRecords.length === 0) continue;

      // Collection exists in both: compare records and backfill / resolve conflicts
      const keyField = COLLECTION_PRIMARY_KEYS[col];

      for (const jsonItem of jsonRecords) {
        const query = this.buildRecordQuery(col, jsonItem);
        const mongoItem = await mongoCollection.findOne(query);

        if (!mongoItem) {
          // Record exists in JSON but not in MongoDB: backfill to MongoDB
          await mongoCollection.insertOne({ ...jsonItem });
          result.syncedOperations++;
        } else {
          // Record exists in both: resolve conflicts
          const cleanMongoItem = sanitizeMongoDoc<any>(mongoItem);
          const resolution = this.resolveRecordConflict(jsonItem, cleanMongoItem);

          if (resolution === 'json_newer') {
            await mongoCollection.updateOne(query, { $set: jsonItem });
            result.conflictsResolved++;
          } else if (resolution === 'mongo_newer') {
            // Update in-memory JSON with MongoDB's newer version
            this.updateLocalJsonRecord(col, keyField, cleanMongoItem);
            result.conflictsResolved++;
          }
        }
      }
    }
  }

  /**
   * Replay offline journal operations to MongoDB
   */
  private async replayJournal(mongoDb: Db, result: SyncResult): Promise<void> {
    const pendingEntries = this.syncJournal.getPendingEntries();
    if (pendingEntries.length === 0) {
      console.log('[Database Sync] Sync journal has 0 pending operations.');
      return;
    }

    console.log(`[Database Sync] Replaying ${pendingEntries.length} pending operations from journal...`);
    const syncedIds: string[] = [];

    for (const entry of pendingEntries) {
      try {
        const mongoCollection = mongoDb.collection(entry.collection);
        const query = entry.query || { [entry.keyField]: entry.keyValue };

        if (entry.operation === 'upsert') {
          // Check conflict before updating
          const existing = await mongoCollection.findOne(query);
          let shouldApply = true;

          if (existing) {
            const clean = sanitizeMongoDoc<any>(existing);
            const mongoTime = this.extractTimestamp(clean);
            const entryTime = this.extractTimestamp(entry.data) ?? new Date(entry.timestamp).getTime();

            if (mongoTime && mongoTime > entryTime) {
              // MongoDB has a newer record, do not overwrite; mirror MongoDB back to local JSON
              console.log(`[Database Sync Conflict] MongoDB has newer record for ${entry.collection}:${entry.keyValue}. Keeping MongoDB record.`);
              this.updateLocalJsonRecord(entry.collection, entry.keyField, clean);
              shouldApply = false;
              result.conflictsResolved++;
            }
          }

          if (shouldApply && entry.data) {
            const docToSave = { ...entry.data };
            if (!docToSave.updatedAt && !docToSave.timestamp && !docToSave.savedAt) {
              docToSave.updatedAt = entry.timestamp;
            }
            const updateRes = await mongoCollection.updateOne(query, { $set: docToSave }, { upsert: true });
            if (updateRes.acknowledged) {
              syncedIds.push(entry.id);
              result.syncedOperations++;
            }
          } else {
            syncedIds.push(entry.id);
          }
        } else if (entry.operation === 'delete') {
          const delRes = await mongoCollection.deleteOne(query);
          if (delRes.acknowledged) {
            syncedIds.push(entry.id);
            result.syncedOperations++;
          }
        }
      } catch (err: any) {
        result.failedOperations++;
        await this.syncJournal.markEntryFailed(entry.id, err.message || 'Operation replay error');
        if (isMongoConnectionError(err)) {
          // Re-throw to stop processing and allow retry on next reconnect
          await this.syncJournal.markEntriesSynced(syncedIds);
          throw err;
        }
      }
    }

    await this.syncJournal.markEntriesSynced(syncedIds);
  }

  /**
   * Conflict resolution helper:
   * Compares timestamps. Returns 'json_newer', 'mongo_newer', or 'equal'.
   */
  private resolveRecordConflict(jsonDoc: any, mongoDoc: any): 'json_newer' | 'mongo_newer' | 'equal' {
    const jsonTime = this.extractTimestamp(jsonDoc);
    const mongoTime = this.extractTimestamp(mongoDoc);

    if (jsonTime !== null && mongoTime !== null) {
      if (jsonTime > mongoTime) return 'json_newer';
      if (mongoTime > jsonTime) return 'mongo_newer';
      return 'equal';
    }

    // If one has a timestamp and the other does not
    if (jsonTime !== null && mongoTime === null) return 'json_newer';
    if (mongoTime !== null && jsonTime === null) return 'mongo_newer';

    // If neither has a timestamp: do not overwrite existing MongoDB data blindly
    return 'equal';
  }

  private extractTimestamp(doc: any): number | null {
    if (!doc || typeof doc !== 'object') return null;
    const timeVal = doc.updatedAt || doc.timestamp || doc.savedAt || doc.createdAt || doc.completedAt;
    if (typeof timeVal === 'string' || typeof timeVal === 'number') {
      const parsed = new Date(timeVal).getTime();
      return isNaN(parsed) ? null : parsed;
    }
    return null;
  }

  private buildRecordQuery(col: CollectionName, item: any): Record<string, any> {
    if (col === 'profiles' || col === 'roadmaps' || col === 'assessmentSubmissions') {
      return { userId: item.userId };
    }
    if (col === 'skills') {
      return { name: item.name };
    }
    if (col === 'savedItems') {
      if (item.id) return { id: item.id };
      return { userId: item.userId, type: item.type, targetId: item.targetId };
    }
    return { id: item.id };
  }

  private updateLocalJsonRecord(col: CollectionName, keyField: string, cleanMongoItem: any): void {
    const collection = this.fileStorage.getCollection<any>(col);
    const keyValue = cleanMongoItem[keyField];
    const idx = collection.findIndex(item => item[keyField] === keyValue);

    if (idx !== -1) {
      collection[idx] = cleanMongoItem;
    } else {
      collection.push(cleanMongoItem);
    }
  }

  private async ensureMongoIndexes(mongoDb: Db): Promise<void> {
    try {
      await Promise.allSettled([
        mongoDb.collection('users').createIndex({ id: 1 }, { unique: true }),
        mongoDb.collection('users').createIndex({ email: 1 }, { unique: true }),
        mongoDb.collection('profiles').createIndex({ userId: 1 }, { unique: true }),
        mongoDb.collection('careers').createIndex({ id: 1 }, { unique: true }),
        mongoDb.collection('skills').createIndex({ name: 1 }, { unique: true }),
        mongoDb.collection('resources').createIndex({ id: 1 }, { unique: true }),
        mongoDb.collection('roadmaps').createIndex({ userId: 1 }),
        mongoDb.collection('savedItems').createIndex({ userId: 1 }),
        mongoDb.collection('notifications').createIndex({ userId: 1 }),
        mongoDb.collection('activityLogs').createIndex({ userId: 1 })
      ]);
    } catch {
      // index warnings can be ignored
    }
  }
}
