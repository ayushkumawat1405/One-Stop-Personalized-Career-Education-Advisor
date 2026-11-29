import fs from 'fs';
import path from 'path';
import { FileStorage } from '../server/db/fileStorage';
import { SyncJournal } from '../server/db/syncJournal';
import { SyncEngine } from '../server/db/syncEngine';
import { ConnectionManager, isMongoConnectionError } from '../server/db/connectionManager';
import { Career, User } from '../src/types';

// Helper to create an in-memory / simulated MongoDB mock with disconnect capabilities
function createMockMongoDb() {
  const collections: Record<string, any[]> = {};
  let isOnline = true;
  let failNextOperation = false;
  let failOnOperationIndex: number | null = null;
  let opCounter = 0;

  function ensureCollection(name: string) {
    if (!collections[name]) collections[name] = [];
    return collections[name];
  }

  function simulateNetworkCheck() {
    if (!isOnline) {
      const err = new Error('getaddrinfo ENOTFOUND mongodb.example.com');
      err.name = 'MongoNetworkError';
      (err as any).code = 'ENOTFOUND';
      throw err;
    }
    if (failNextOperation) {
      failNextOperation = false;
      const err = new Error('connection closed by remote host');
      err.name = 'MongoTopologyClosedError';
      throw err;
    }
    if (failOnOperationIndex !== null && opCounter === failOnOperationIndex) {
      opCounter++;
      const err = new Error('server selection timed out after 3000 ms');
      err.name = 'MongoServerSelectionError';
      throw err;
    }
    opCounter++;
  }

  const mockDb: any = {
    databaseName: 'test-pathpilot',
    command: async (cmd: any) => {
      simulateNetworkCheck();
      return { ok: 1 };
    },
    collection: (name: string) => {
      const col = ensureCollection(name);
      return {
        countDocuments: async (filter = {}) => {
          simulateNetworkCheck();
          return col.length;
        },
        find: (query = {}) => {
          simulateNetworkCheck();
          return {
            toArray: async () => [...col],
            sort: () => ({
              toArray: async () => [...col],
              limit: (n: number) => ({
                toArray: async () => col.slice(0, n)
              })
            })
          };
        },
        findOne: async (query: any) => {
          simulateNetworkCheck();
          return col.find(doc => {
            for (const [k, v] of Object.entries(query)) {
              if (doc[k] !== v) return false;
            }
            return true;
          });
        },
        insertOne: async (doc: any) => {
          simulateNetworkCheck();
          col.push({ ...doc });
          return { acknowledged: true, insertedId: doc.id || doc._id };
        },
        insertMany: async (docs: any[]) => {
          simulateNetworkCheck();
          col.push(...docs.map(d => ({ ...d })));
          return { acknowledged: true, insertedCount: docs.length };
        },
        updateOne: async (filter: any, update: any, options: any = {}) => {
          simulateNetworkCheck();
          const idx = col.findIndex(doc => {
            for (const [k, v] of Object.entries(filter)) {
              if (doc[k] !== v) return false;
            }
            return true;
          });

          if (idx !== -1) {
            col[idx] = { ...col[idx], ...(update.$set || update) };
            return { acknowledged: true, matchedCount: 1, modifiedCount: 1 };
          } else if (options.upsert) {
            const newDoc = { ...filter, ...(update.$set || update) };
            col.push(newDoc);
            return { acknowledged: true, matchedCount: 0, upsertedCount: 1 };
          }
          return { acknowledged: true, matchedCount: 0, modifiedCount: 0 };
        },
        deleteOne: async (filter: any) => {
          simulateNetworkCheck();
          const idx = col.findIndex(doc => {
            for (const [k, v] of Object.entries(filter)) {
              if (doc[k] !== v) return false;
            }
            return true;
          });
          if (idx !== -1) {
            col.splice(idx, 1);
            return { acknowledged: true, deletedCount: 1 };
          }
          return { acknowledged: true, deletedCount: 0 };
        },
        deleteMany: async () => {
          simulateNetworkCheck();
          col.length = 0;
          return { acknowledged: true };
        },
        createIndex: async () => {
          simulateNetworkCheck();
          return 'idx_created';
        }
      };
    },
    // Test control helpers
    _setOnline: (val: boolean) => { isOnline = val; },
    _setFailNext: () => { failNextOperation = true; },
    _setFailOnIndex: (idx: number | null) => { failOnOperationIndex = idx; opCounter = 0; },
    _getCollections: () => collections
  };

  return mockDb;
}

// Test Runner
async function runTests() {
  console.log('======================================================================');
  console.log('  🧪 Running PathPilot MongoDB & JSON Fallback / Sync Test Suite');
  console.log('======================================================================\n');

  const testDir = path.join(process.cwd(), 'data', `test_sandbox_${Date.now()}`);
  fs.mkdirSync(testDir, { recursive: true });

  const testDbFile = path.join(testDir, 'db.json');
  const testJournalFile = path.join(testDir, 'sync-journal.json');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition: boolean, msg: string) {
    totalTests++;
    if (!condition) {
      console.error(`❌ FAILED: ${msg}`);
      throw new Error(`Test assertion failed: ${msg}`);
    }
    passedTests++;
    console.log(`  ✓ ${msg}`);
  }

  try {
    // -------------------------------------------------------------
    // Test 1: MongoDB available at startup
    // -------------------------------------------------------------
    console.log('Test 1: MongoDB available at startup');
    {
      const mockDb = createMockMongoDb();
      const storage = new FileStorage(testDbFile);
      const journal = new SyncJournal(testJournalFile);
      await storage.init();
      await journal.init();

      const engine = new SyncEngine(storage, journal);
      const syncResult = await engine.synchronize(mockDb);

      assert(syncResult.success === true, 'Initial synchronization succeeds with MongoDB online');
      assert(mockDb._getCollections().users?.length > 0, 'MongoDB users collection seeded from JSON');
      assert(mockDb._getCollections().careers?.length > 0, 'MongoDB careers collection seeded from JSON');
    }

    // -------------------------------------------------------------
    // Test 2: MongoDB unavailable at startup
    // -------------------------------------------------------------
    console.log('\nTest 2: MongoDB unavailable at startup');
    {
      const manager = new ConnectionManager();
      // Try connecting to a non-existent port
      const connected = await manager.connect('mongodb://127.0.0.1:59999/pathpilot', 500);
      assert(connected === false, 'ConnectionManager gracefully handles unavailable MongoDB');
      assert(manager.isConnected() === false, 'State marked as disconnected');

      const isConnErr = isMongoConnectionError(new Error('connect ECONNREFUSED 127.0.0.1:59999'));
      assert(isConnErr === true, 'ECONNREFUSED correctly identified as connection error');
    }

    // -------------------------------------------------------------
    // Test 3: MongoDB disconnecting while app is running (Transparent Fallback)
    // -------------------------------------------------------------
    console.log('\nTest 3: MongoDB disconnecting while app is running');
    {
      const mockDb = createMockMongoDb();
      const storage = new FileStorage(testDbFile);
      const journal = new SyncJournal(testJournalFile);
      await storage.init();
      await journal.init();

      // Trigger disconnect
      mockDb._setOnline(false);

      let caughtConnErr = false;
      try {
        await mockDb.collection('careers').findOne({ id: 'any' });
      } catch (err) {
        caughtConnErr = isMongoConnectionError(err);
      }
      assert(caughtConnErr === true, 'Database operations detect MongoNetworkError connection drop');

      // Offline write to local JSON + Journal
      const newCareer: Career = {
        id: 'career-offline-1',
        title: 'Offline Architect',
        category: 'Technology',
        description: 'Built during database outage',
        overview: 'Resilient architecture',
        salaryRange: '$120,000 - $180,000',
        jobGrowth: '+25%',
        averageSalary: '$150,000',
        jobOutlook: '+25%',
        difficulty: 'Advanced',
        estimatedEffort: '6 months',
        requiredSkills: [{ name: 'Resilience', importance: 'critical', minimumLevel: 'Beginner' }],
        preferredSkills: ['TypeScript'],
        educationFit: [],
        alignedInterests: [],
        workStyles: ['Remote'],
        typicalLearningPhases: [],
        relatedCareerIds: [],
        recommendedResourceIds: []
      };

      storage.getCollection<Career>('careers').push(newCareer);
      await storage.save();

      await journal.recordOperation({
        collection: 'careers',
        operation: 'upsert',
        keyField: 'id',
        keyValue: newCareer.id,
        data: newCareer
      });

      const pending = journal.getPendingEntries();
      assert(pending.length >= 1, 'Sync journal recorded offline mutation');
      assert(pending[0].keyValue === 'career-offline-1', 'Recorded operation key matches');
    }

    // -------------------------------------------------------------
    // Test 4: MongoDB reconnecting after fallback writes (Recovery Synchronization)
    // -------------------------------------------------------------
    console.log('\nTest 4: MongoDB reconnecting after fallback writes');
    {
      const mockDb = createMockMongoDb();
      const storage = new FileStorage(testDbFile);
      const journal = new SyncJournal(testJournalFile);
      await storage.init();
      await journal.init();

      const engine = new SyncEngine(storage, journal);

      // Reconnect and sync
      const syncResult = await engine.synchronize(mockDb);
      assert(syncResult.success === true, 'Recovery sync succeeds upon MongoDB reconnection');

      const syncedDoc = await mockDb.collection('careers').findOne({ id: 'career-offline-1' });
      assert(syncedDoc !== undefined, 'Offline created career is successfully synced into MongoDB');
      assert(syncedDoc.title === 'Offline Architect', 'Synced document data matches fallback write');

      const remainingPending = journal.getPendingEntries();
      assert(remainingPending.length === 0, 'Sync journal marked operations as completed');
    }

    // -------------------------------------------------------------
    // Test 5: Initial migration of existing JSON data
    // -------------------------------------------------------------
    console.log('\nTest 5: Initial migration of existing JSON data');
    {
      const freshMockDb = createMockMongoDb();
      const storage = new FileStorage(testDbFile);
      const journal = new SyncJournal(testJournalFile);
      await storage.init();
      await journal.init();

      const engine = new SyncEngine(storage, journal);
      await engine.synchronize(freshMockDb);

      const careers = await freshMockDb.collection('careers').find().toArray();
      const users = await freshMockDb.collection('users').find().toArray();
      assert(careers.length >= 1, 'Initial migration populated empty MongoDB careers');
      assert(users.length >= 1, 'Initial migration populated empty MongoDB users');
    }

    // -------------------------------------------------------------
    // Test 6: Repeated synchronization without duplicate records (Idempotence)
    // -------------------------------------------------------------
    console.log('\nTest 6: Repeated synchronization without duplicate records');
    {
      const mockDb = createMockMongoDb();
      const storage = new FileStorage(testDbFile);
      const journal = new SyncJournal(testJournalFile);
      await storage.init();
      await journal.init();

      const engine = new SyncEngine(storage, journal);

      // Run sync 3 times in a row
      await engine.synchronize(mockDb);
      const count1 = (await mockDb.collection('careers').find().toArray()).length;

      await engine.synchronize(mockDb);
      const count2 = (await mockDb.collection('careers').find().toArray()).length;

      await engine.synchronize(mockDb);
      const count3 = (await mockDb.collection('careers').find().toArray()).length;

      assert(count1 === count2 && count2 === count3, `Repeated synchronization is idempotent (count: ${count1})`);
    }

    // -------------------------------------------------------------
    // Test 7: Updates and deletions during an outage
    // -------------------------------------------------------------
    console.log('\nTest 7: Updates and deletions during an outage');
    {
      const mockDb = createMockMongoDb();
      const storage = new FileStorage(testDbFile);
      const journal = new SyncJournal(testJournalFile);
      await storage.init();
      await journal.init();

      const engine = new SyncEngine(storage, journal);
      await engine.synchronize(mockDb);

      // Perform update and delete in fallback
      const targetId = 'career-offline-1';

      // 1. Update in local storage
      const careers = storage.getCollection<Career>('careers');
      const idx = careers.findIndex(c => c.id === targetId);
      if (idx !== -1) {
        careers[idx].title = 'Updated Offline Architect';
      }
      await storage.save();

      // Record update in journal
      await journal.recordOperation({
        collection: 'careers',
        operation: 'upsert',
        keyField: 'id',
        keyValue: targetId,
        data: careers[idx]
      });

      // 2. Perform delete in local storage
      storage.setData({
        ...storage.getData(),
        careers: storage.getData().careers.filter(c => c.id !== targetId)
      });
      await storage.save();

      // Record delete in journal
      await journal.recordOperation({
        collection: 'careers',
        operation: 'delete',
        keyField: 'id',
        keyValue: targetId
      });

      // Now sync to MongoDB
      await engine.synchronize(mockDb);

      const deletedDoc = await mockDb.collection('careers').findOne({ id: targetId });
      assert(deletedDoc === undefined, 'Deleted record was safely removed from MongoDB upon sync');
    }

    // -------------------------------------------------------------
    // Test 8: Partial synchronization failures and application restarts
    // -------------------------------------------------------------
    console.log('\nTest 8: Partial synchronization failures and application restarts');
    {
      const mockDb = createMockMongoDb();
      const storage = new FileStorage(testDbFile);
      const journal = new SyncJournal(testJournalFile);
      await storage.init();
      await journal.init();

      // Add two pending operations
      await journal.recordOperation({
        collection: 'skills',
        operation: 'upsert',
        keyField: 'name',
        keyValue: 'Skill A',
        data: { name: 'Skill A', category: 'Tech' }
      });
      await journal.recordOperation({
        collection: 'skills',
        operation: 'upsert',
        keyField: 'name',
        keyValue: 'Skill B',
        data: { name: 'Skill B', category: 'Tech' }
      });

      // Simulate failure on the second operation
      mockDb._setFailOnIndex(1);

      const engine = new SyncEngine(storage, journal);
      try {
        await engine.synchronize(mockDb);
      } catch {
        // expected simulated failure
      }

      // Simulate application restart by loading a fresh SyncJournal instance from the same file
      const restartedJournal = new SyncJournal(testJournalFile);
      await restartedJournal.init();

      const pendingAfterRestart = restartedJournal.getPendingEntries();
      assert(pendingAfterRestart.length > 0, 'Unfinished operations persisted across restart');

      // Now resume with MongoDB healthy using the restarted engine/journal
      mockDb._setFailOnIndex(null);
      const restartedEngine = new SyncEngine(storage, restartedJournal);
      await restartedEngine.synchronize(mockDb);

      const resumedPending = restartedJournal.getPendingEntries();
      assert(resumedPending.length === 0, 'Synchronization resumed safely and completed remaining operations');
    }

    // -------------------------------------------------------------
    // Test 9: Conflicting updates in MongoDB and JSON (Conflict Resolution)
    // -------------------------------------------------------------
    console.log('\nTest 9: Conflicting updates in MongoDB and JSON');
    {
      const mockDb = createMockMongoDb();
      const storage = new FileStorage(testDbFile);
      const journal = new SyncJournal(testJournalFile);
      await storage.init();
      await journal.init();

      const testCareerId = 'conflict-career';

      // Insert record into MongoDB with newer timestamp
      const mongoTimestamp = '2026-10-05T12:00:00.000Z';
      await mockDb.collection('careers').insertOne({
        id: testCareerId,
        title: 'Title in MongoDB (Newer)',
        updatedAt: mongoTimestamp
      });

      // Record an older write in JSON journal
      const olderJsonTimestamp = '2026-10-05T10:00:00.000Z';
      await journal.recordOperation({
        collection: 'careers',
        operation: 'upsert',
        keyField: 'id',
        keyValue: testCareerId,
        data: {
          id: testCareerId,
          title: 'Title in JSON (Older)',
          updatedAt: olderJsonTimestamp
        }
      });

      const engine = new SyncEngine(storage, journal);
      await engine.synchronize(mockDb);

      const resolvedDoc = await mockDb.collection('careers').findOne({ id: testCareerId });
      assert(resolvedDoc.title === 'Title in MongoDB (Newer)', 'Newer MongoDB update was preserved against older JSON write');
    }

    // -------------------------------------------------------------
    // Test 10: Concurrent writes to fallback JSON database
    // -------------------------------------------------------------
    console.log('\nTest 10: Concurrent writes to fallback JSON database');
    {
      const storage = new FileStorage(testDbFile);
      await storage.init();

      // Launch 25 concurrent write operations simultaneously
      const promises: Promise<void>[] = [];
      for (let i = 0; i < 25; i++) {
        promises.push((async (index) => {
          const skills = storage.getCollection<any>('skills');
          skills.push({ name: `ConcurrentSkill_${index}`, category: 'Test' });
          await storage.save();
        })(i));
      }

      await Promise.all(promises);

      // Verify file is valid JSON and not corrupted
      const raw = fs.readFileSync(testDbFile, 'utf-8');
      const parsed = JSON.parse(raw);
      assert(Array.isArray(parsed.skills), 'File database remained valid JSON without corruption during concurrent writes');
      const concurrentCount = parsed.skills.filter((s: any) => s.name.startsWith('ConcurrentSkill_')).length;
      assert(concurrentCount === 25, `All 25 concurrent writes safely persisted (count: ${concurrentCount})`);
    }

    console.log('\n======================================================================');
    console.log(`  🎉 All ${passedTests} / ${totalTests} Tests Passed Successfully!`);
    console.log('======================================================================\n');
  } finally {
    // Clean up temporary test sandbox
    try {
      if (fs.existsSync(testDir)) {
        fs.rmSync(testDir, { recursive: true, force: true });
      }
    } catch {
      // ignore test cleanup error
    }
  }
}

runTests().catch(err => {
  console.error('Fatal error running tests:', err);
  process.exit(1);
});
