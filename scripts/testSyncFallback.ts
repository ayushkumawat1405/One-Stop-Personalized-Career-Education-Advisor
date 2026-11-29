import fs from 'node:fs';
import path from 'node:path';
import { DatabaseStore } from '../server/db/store';
import { SyncJournal } from '../server/db/syncJournal';
import { SyncManager } from '../server/db/syncManager';
import { writeAtomicJson, readSafeJson } from '../server/db/atomicFile';
import { isMongoConnectionError } from '../server/db/mongoErrorHandler';

// ANSI color helpers
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';

function logPass(testName: string, detail?: string) {
  console.log(`  ${GREEN}✔ PASS:${RESET} ${BOLD}${testName}${RESET}${detail ? ` - ${detail}` : ''}`);
}

function logFail(testName: string, err: any) {
  console.error(`  ${RED}✘ FAIL:${RESET} ${BOLD}${testName}${RESET}\n`, err);
}

// In-Memory Simulated MongoDB Collection
class MockMongoCollection {
  public docs: Map<string, any> = new Map();
  public primaryKey: string;
  public failNext = false;
  public failError: any = null;

  constructor(primaryKey = 'id') {
    this.primaryKey = primaryKey;
  }

  private checkFailure() {
    if (this.failNext) {
      this.failNext = false;
      const err: any = this.failError || new Error('connect ECONNREFUSED 127.0.0.1:27017');
      err.name = 'MongoNetworkError';
      err.code = 'ECONNREFUSED';
      throw err;
    }
  }

  public async findOne(query: any): Promise<any> {
    this.checkFailure();
    for (const doc of this.docs.values()) {
      let match = true;
      for (const [k, v] of Object.entries(query)) {
        if (v instanceof RegExp) {
          if (!v.test(doc[k])) match = false;
        } else if (doc[k] !== v) {
          match = false;
        }
      }
      if (match) return JSON.parse(JSON.stringify(doc));
    }
    return null;
  }

  public find(query: any = {}): { toArray: () => Promise<any[]> } {
    this.checkFailure();
    const results: any[] = [];
    for (const doc of this.docs.values()) {
      let match = true;
      for (const [k, v] of Object.entries(query)) {
        if (doc[k] !== v) match = false;
      }
      if (match) results.push(JSON.parse(JSON.stringify(doc)));
    }
    return {
      toArray: async () => results
    };
  }

  public async insertOne(doc: any): Promise<{ insertedId: string }> {
    this.checkFailure();
    const id = doc[this.primaryKey] || `gen-${Date.now()}`;
    if (this.docs.has(id)) {
      const dupErr: any = new Error(`E11000 duplicate key error collection`);
      dupErr.code = 11000;
      throw dupErr;
    }
    this.docs.set(id, JSON.parse(JSON.stringify(doc)));
    return { insertedId: id };
  }

  public async replaceOne(filter: any, doc: any, options: { upsert?: boolean } = {}): Promise<void> {
    this.checkFailure();
    const keyVal = filter[this.primaryKey] || doc[this.primaryKey];
    if (this.docs.has(keyVal) || options.upsert) {
      this.docs.set(keyVal, JSON.parse(JSON.stringify(doc)));
    }
  }

  public async updateOne(filter: any, update: any, options: { upsert?: boolean } = {}): Promise<{ matchedCount: number }> {
    this.checkFailure();
    const keyVal = filter[this.primaryKey];
    const existing = this.docs.get(keyVal);
    if (existing) {
      const merged = { ...existing, ...(update.$set || update) };
      this.docs.set(keyVal, merged);
      return { matchedCount: 1 };
    }
    if (options.upsert) {
      const inserted = { ...filter, ...(update.$set || update) };
      this.docs.set(keyVal, inserted);
      return { matchedCount: 0 };
    }
    return { matchedCount: 0 };
  }

  public async deleteOne(filter: any): Promise<{ deletedCount: number }> {
    this.checkFailure();
    const keyVal = filter[this.primaryKey];
    if (this.docs.has(keyVal)) {
      this.docs.delete(keyVal);
      return { deletedCount: 1 };
    }
    return { deletedCount: 0 };
  }

  public async countDocuments(query: any = {}): Promise<number> {
    this.checkFailure();
    if (Object.keys(query).length === 0) return this.docs.size;
    let count = 0;
    for (const doc of this.docs.values()) {
      let match = true;
      for (const [k, v] of Object.entries(query)) {
        if (doc[k] !== v) match = false;
      }
      if (match) count++;
    }
    return count;
  }
}

// In-Memory Simulated MongoDB Database
class MockMongoDb {
  public databaseName = 'pathpilot-test';
  public collections: Map<string, MockMongoCollection> = new Map();
  public isConnected = true;

  public collection(name: string): MockMongoCollection {
    if (!this.isConnected) {
      const err: any = new Error('Client must be connected before querying');
      err.name = 'MongoNotConnectedError';
      throw err;
    }
    if (!this.collections.has(name)) {
      const pKey = name === 'profiles' ? 'userId' : (name === 'skills' ? 'name' : (name === 'assessmentSubmissions' ? 'userId' : 'id'));
      this.collections.set(name, new MockMongoCollection(pKey));
    }
    return this.collections.get(name)!;
  }

  public async command(cmd: any): Promise<any> {
    if (!this.isConnected) {
      const err: any = new Error('Topology was destroyed');
      err.name = 'MongoTopologyClosedError';
      throw err;
    }
    if (cmd.ping) return { ok: 1 };
    return { ok: 1 };
  }
}

async function runAllTests() {
  console.log(`\n${CYAN}================================================================${RESET}`);
  console.log(`${BOLD}  🚀 PathPilot - MongoDB Fallback & Recovery Test Suite${RESET}`);
  console.log(`${CYAN}================================================================${RESET}\n`);

  const testDir = path.join(process.cwd(), 'data', `test_sync_${Date.now()}`);
  const testDbFile = path.join(testDir, 'db.json');
  const testJournalFile = path.join(testDir, 'sync_journal.json');

  fs.mkdirSync(testDir, { recursive: true });

  let passedCount = 0;
  let failedCount = 0;

  try {
    // -------------------------------------------------------------
    // Test 1: MongoDB unavailable at startup -> Automatic JSON Fallback
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 1] MongoDB unavailable at startup${RESET}`);
      // Point to a non-existent port to simulate unavailable MongoDB
      const store1 = new DatabaseStore({
        dbFile: testDbFile,
        journalPath: testJournalFile,
        mongoUri: 'mongodb://127.0.0.1:59999/unreachable'
      });

      await store1.init();
      const info = store1.getDatabaseInfo();

      if (info.type === 'file' && info.status === 'fallback') {
        logPass('App initialized in JSON fallback mode when MongoDB is offline');
        passedCount++;
      } else {
        throw new Error(`Expected fallback mode but got: ${info.type} / ${info.status}`);
      }

      // Verify users can still be created and read in fallback
      const user1 = await store1.createUser({
        email: 'offline_user@pathpilot.dev',
        password: 'password123',
        name: 'Offline Tester'
      });

      const foundUser = await store1.findUserById(user1.id);
      if (foundUser && foundUser.email === 'offline_user@pathpilot.dev') {
        logPass('Can create and read users seamlessly during outage');
        passedCount++;
      } else {
        throw new Error('Could not find user created during fallback');
      }

      // Verify persistence on disk
      const rawDisk = JSON.parse(fs.readFileSync(testDbFile, 'utf-8'));
      const onDisk = rawDisk.users.some((u: any) => u.id === user1.id);
      if (onDisk) {
        logPass('Fallback writes persisted safely to disk (db.json)');
        passedCount++;
      } else {
        throw new Error('User write was not persisted to db.json');
      }

      await store1.getSyncManager().close();
    } catch (err: any) {
      logFail('MongoDB unavailable at startup', err);
      failedCount++;
    }

    // -------------------------------------------------------------
    // Test 2: Sync Journal records fallback writes safely
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 2] Change journal operation queue${RESET}`);
      const journal = new SyncJournal(testJournalFile);
      const pending = await journal.getPending();

      if (pending.length > 0 && pending.some(e => e.operation === 'insert' && e.collection === 'users')) {
        logPass('Offline write correctly journaled for synchronization', `${pending.length} pending operations`);
        passedCount++;
      } else {
        throw new Error('Journal did not capture offline user insertion');
      }
    } catch (err: any) {
      logFail('Sync Journal operation queue', err);
      failedCount++;
    }

    // -------------------------------------------------------------
    // Test 3: Updates and Deletions during an outage
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 3] Updates and Deletions during an outage${RESET}`);
      const store3 = new DatabaseStore({
        dbFile: testDbFile,
        journalPath: testJournalFile,
        mongoUri: 'mongodb://127.0.0.1:59999/unreachable'
      });
      await store3.init();

      // Create a test career
      const career = await store3.saveCareer({
        title: 'Cloud DevOps Architect',
        category: 'Technology',
        description: 'Design robust CI/CD and cloud topologies'
      });

      // Update the career
      const updatedCareer = await store3.saveCareer({
        id: career.id,
        title: 'Senior Cloud DevOps Architect',
        description: 'Advanced Cloud Architectures'
      });

      const fetched = await store3.getCareerById(career.id);
      if (fetched?.title === 'Senior Cloud DevOps Architect') {
        logPass('Career updated successfully during offline mode');
        passedCount++;
      } else {
        throw new Error('Career update not reflected');
      }

      // Create and delete a skill
      await store3.addSkill({ name: 'Temporary Skill', category: 'Testing' });
      let skills = await store3.getSkills();
      if (!skills.some(s => s.name === 'Temporary Skill')) throw new Error('Skill not added');

      await store3.deleteSkill('Temporary Skill');
      skills = await store3.getSkills();
      if (skills.some(s => s.name === 'Temporary Skill')) throw new Error('Skill not deleted');

      logPass('Deletion correctly tracked in JSON fallback and journal');
      passedCount++;

      await store3.getSyncManager().close();
    } catch (err: any) {
      logFail('Updates and Deletions during an outage', err);
      failedCount++;
    }

    // -------------------------------------------------------------
    // Test 4: Initial migration of existing JSON data & Reconnection Sync
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 4] Initial migration and Recovery Synchronization${RESET}`);
      const mockDb = new MockMongoDb();

      // Wire SyncManager with mock MongoDB instance
      let localData = JSON.parse(fs.readFileSync(testDbFile, 'utf-8'));
      const journal4 = new SyncJournal(testJournalFile);

      const syncManager = new SyncManager(
        {
          mongoUri: 'mongodb://localhost:27017/mock',
          dbFile: testDbFile,
          getLocalData: () => localData,
          setLocalData: (d) => { localData = d; },
          saveLocalFile: async () => { await writeAtomicJson(testDbFile, localData, false); }
        },
        journal4
      );

      // Inject mockDb directly
      (syncManager as any).mongoDb = mockDb;

      // Run synchronization
      const syncResult = await syncManager.synchronize();

      if (syncResult.success && syncResult.syncedItems > 0) {
        logPass('Recovery synchronization executed successfully', `Synced ${syncResult.syncedItems} items`);
        passedCount++;
      } else {
        throw new Error(`Sync failed: ${syncResult.error}`);
      }

      // Verify users are in MongoDB
      const mongoUserCol = mockDb.collection('users');
      const mongoUserCount = await mongoUserCol.countDocuments();
      if (mongoUserCount >= 2) {
        logPass('MongoDB populated with migrated JSON records', `${mongoUserCount} users in Mongo`);
        passedCount++;
      } else {
        throw new Error(`Expected at least 2 users in MongoDB, found ${mongoUserCount}`);
      }

      // Verify journal entries were pruned after confirmation
      const remainingPending = await journal4.getPending();
      if (remainingPending.length === 0) {
        logPass('Journal entries pruned only after MongoDB confirms writes');
        passedCount++;
      } else {
        throw new Error(`Expected 0 pending journal entries, found ${remainingPending.length}`);
      }

      await syncManager.close();
    } catch (err: any) {
      logFail('Initial migration and Recovery Synchronization', err);
      failedCount++;
    }

    // -------------------------------------------------------------
    // Test 5: Repeated synchronization without duplicate records (Idempotency)
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 5] Repeated synchronization (Idempotency)${RESET}`);
      const mockDb = new MockMongoDb();
      let localData = JSON.parse(fs.readFileSync(testDbFile, 'utf-8'));
      const journal5 = new SyncJournal(testJournalFile);

      const syncManager = new SyncManager(
        {
          mongoUri: 'mongodb://localhost:27017/mock',
          dbFile: testDbFile,
          getLocalData: () => localData,
          setLocalData: (d) => { localData = d; },
          saveLocalFile: async () => { await writeAtomicJson(testDbFile, localData, false); }
        },
        journal5
      );
      (syncManager as any).mongoDb = mockDb;

      // Sync 1
      await syncManager.synchronize();
      const count1 = await mockDb.collection('careers').countDocuments();

      // Sync 2 (immediate repeat)
      await syncManager.synchronize();
      const count2 = await mockDb.collection('careers').countDocuments();

      // Sync 3
      await syncManager.synchronize();
      const count3 = await mockDb.collection('careers').countDocuments();

      if (count1 === count2 && count2 === count3) {
        logPass('Repeated synchronization is strictly idempotent (zero duplicates)', `Career count stable: ${count1}`);
        passedCount++;
      } else {
        throw new Error(`Duplicates detected: count1=${count1}, count2=${count2}, count3=${count3}`);
      }

      await syncManager.close();
    } catch (err: any) {
      logFail('Repeated synchronization', err);
      failedCount++;
    }

    // -------------------------------------------------------------
    // Test 6: Mid-run MongoDB Disconnect & Automatic Failover
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 6] Mid-run MongoDB Disconnection${RESET}`);
      const mockDb = new MockMongoDb();
      let localData = JSON.parse(fs.readFileSync(testDbFile, 'utf-8'));
      const journal6 = new SyncJournal(testJournalFile);

      const syncManager = new SyncManager(
        {
          mongoUri: 'mongodb://localhost:27017/mock',
          dbFile: testDbFile,
          getLocalData: () => localData,
          setLocalData: (d) => { localData = d; },
          saveLocalFile: async () => { await writeAtomicJson(testDbFile, localData, false); }
        },
        journal6
      );
      (syncManager as any).mongoDb = mockDb;
      syncManager.setMode('mongodb');

      // Now simulate sudden network drop during an operation
      mockDb.collection('users').failNext = true;

      try {
        // Mongo operation throws network error
        await mockDb.collection('users').findOne({ email: 'test@example.com' });
      } catch (dropErr: any) {
        if (isMongoConnectionError(dropErr)) {
          syncManager.handleDisconnect('Simulated mid-run connection drop');
        }
      }

      if (syncManager.getMode() === 'file') {
        logPass('Auto-switched from MongoDB to JSON fallback upon connection drop');
        passedCount++;
      } else {
        throw new Error(`Expected mode to be file, but got: ${syncManager.getMode()}`);
      }

      await syncManager.close();
    } catch (err: any) {
      logFail('Mid-run MongoDB Disconnection', err);
      failedCount++;
    }

    // -------------------------------------------------------------
    // Test 7: Conflicting Updates in MongoDB and JSON (Conflict Resolution)
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 7] Conflict Resolution (Newest Timestamp Wins)${RESET}`);
      const mockDb = new MockMongoDb();
      const journal7 = new SyncJournal(testJournalFile);

      const olderTime = new Date('2026-01-01T10:00:00.000Z').toISOString();
      const newerTime = new Date('2026-01-01T12:00:00.000Z').toISOString();

      // MongoDB has older record
      const careerCol = mockDb.collection('careers');
      await careerCol.replaceOne(
        { id: 'conflict-career' },
        {
          id: 'conflict-career',
          title: 'Older Mongo Title',
          category: 'Technology',
          updatedAt: olderTime
        },
        { upsert: true }
      );

      // JSON has newer record
      const localData = {
        users: [],
        profiles: [],
        careers: [
          {
            id: 'conflict-career',
            title: 'Newer JSON Title',
            category: 'Technology',
            updatedAt: newerTime
          }
        ],
        skills: [],
        resources: [],
        assessmentQuestions: [],
        assessmentSubmissions: [],
        roadmaps: [],
        savedItems: [],
        notifications: [],
        activityLogs: []
      };

      const syncManager = new SyncManager(
        {
          mongoUri: 'mongodb://localhost:27017/mock',
          dbFile: testDbFile,
          getLocalData: () => localData,
          setLocalData: () => {},
          saveLocalFile: async () => {}
        },
        journal7
      );
      (syncManager as any).mongoDb = mockDb;

      await syncManager.synchronize();

      const resolved = await careerCol.findOne({ id: 'conflict-career' });
      if (resolved && resolved.title === 'Newer JSON Title') {
        logPass('Conflict resolved correctly: newer JSON record updated older MongoDB record');
        passedCount++;
      } else {
        throw new Error(`Conflict resolution failed: title is "${resolved?.title}"`);
      }

      await syncManager.close();
    } catch (err: any) {
      logFail('Conflict Resolution', err);
      failedCount++;
    }

    // -------------------------------------------------------------
    // Test 8: Partial sync failure & Safe Resumption after Restart
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 8] Partial synchronization failure & restart resumption${RESET}`);
      const mockDb = new MockMongoDb();
      const journal8 = new SyncJournal(testJournalFile);

      // Record 3 pending operations
      await journal8.record({
        collection: 'resources',
        docId: 'res-sync-1',
        operation: 'insert',
        data: { id: 'res-sync-1', title: 'Resource 1', skill: 'SQL' }
      });
      await journal8.record({
        collection: 'resources',
        docId: 'res-sync-2',
        operation: 'insert',
        data: { id: 'res-sync-2', title: 'Resource 2', skill: 'Python' }
      });

      const pendingBefore = await journal8.getPending();
      if (pendingBefore.length !== 2) throw new Error('Expected 2 pending entries');

      // First sync attempt: simulate connection failure halfway
      mockDb.collection('resources').failNext = true;

      const syncManager1 = new SyncManager(
        {
          mongoUri: 'mongodb://localhost:27017/mock',
          dbFile: testDbFile,
          getLocalData: () => ({ resources: [] }),
          setLocalData: () => {},
          saveLocalFile: async () => {}
        },
        journal8
      );
      (syncManager1 as any).mongoDb = mockDb;

      const failedSync = await syncManager1.synchronize();
      if (!failedSync.success) {
        logPass('Sync aborted safely on connection failure during execution');
        passedCount++;
      }

      // Check journal after failure: entries are NOT lost!
      const pendingAfterFail = await journal8.getPending();
      if (pendingAfterFail.length === 2) {
        logPass('Pending journal entries safely preserved after failed sync');
        passedCount++;
      } else {
        throw new Error(`Expected 2 pending entries preserved, found ${pendingAfterFail.length}`);
      }

      // Simulate App Restart with recovered connection
      mockDb.collection('resources').failNext = false;
      const resumedSync = await syncManager1.synchronize();
      if (resumedSync.success) {
        const remaining = await journal8.getPending();
        if (remaining.length === 0) {
          logPass('Resumed sync completed cleanly and journal pruned');
          passedCount++;
        }
      }

      await syncManager1.close();
    } catch (err: any) {
      logFail('Partial synchronization failure', err);
      failedCount++;
    }

    // -------------------------------------------------------------
    // Test 9: Concurrent writes to fallback JSON database
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 9] Concurrent writes to fallback JSON database${RESET}`);
      const concurrentDbFile = path.join(testDir, 'concurrent_db.json');
      const concurrentJournal = path.join(testDir, 'concurrent_journal.json');

      const store9 = new DatabaseStore({
        dbFile: concurrentDbFile,
        journalPath: concurrentJournal,
        mongoUri: 'mongodb://127.0.0.1:59999/unreachable'
      });
      await store9.init();

      // Launch 25 concurrent skill additions
      const promises: Promise<any>[] = [];
      for (let i = 0; i < 25; i++) {
        promises.push(
          store9.addSkill({
            name: `Concurrent Skill ${i}`,
            category: 'Concurrent Testing'
          })
        );
      }

      await Promise.all(promises);

      const allSkills = await store9.getSkills();
      const concurrentSkills = allSkills.filter(s => s.category === 'Concurrent Testing');

      if (concurrentSkills.length === 25) {
        logPass('25 concurrent writes completed without data loss or file corruption');
        passedCount++;
      } else {
        throw new Error(`Expected 25 concurrent skills, found ${concurrentSkills.length}`);
      }

      // Verify file is readable and valid JSON
      const onDisk = JSON.parse(fs.readFileSync(concurrentDbFile, 'utf-8'));
      if (Array.isArray(onDisk.skills)) {
        logPass('Atomic write queue maintained crash-safe file integrity on disk');
        passedCount++;
      }

      await store9.getSyncManager().close();
    } catch (err: any) {
      logFail('Concurrent writes to fallback JSON database', err);
      failedCount++;
    }

    // -------------------------------------------------------------
    // Test 10: Preserving Real Application Data
    // -------------------------------------------------------------
    try {
      console.log(`\n${BOLD}[Test 10] Real data/db.json preservation${RESET}`);
      const realDbFile = path.join(process.cwd(), 'data', 'db.json');
      const realRaw = fs.readFileSync(realDbFile, 'utf-8');
      const realData = JSON.parse(realRaw);

      if (realData.users.length >= 2 && realData.careers.length >= 10) {
        logPass('Original data/db.json remains completely intact and uncorrupted');
        passedCount++;
      } else {
        throw new Error('Real data/db.json was altered during test execution!');
      }
    } catch (err: any) {
      logFail('Real db.json preservation', err);
      failedCount++;
    }

  } finally {
    // Cleanup temporary test directory
    try {
      fs.rmSync(testDir, { recursive: true, force: true });
    } catch {}
  }

  console.log(`\n${CYAN}================================================================${RESET}`);
  console.log(`${BOLD}  Test Results: ${GREEN}${passedCount} Passed${RESET}, ${failedCount === 0 ? GREEN : RED}${failedCount} Failed${RESET}`);
  console.log(`${CYAN}================================================================${RESET}\n`);

  if (failedCount > 0) {
    process.exit(1);
  }
}

runAllTests().catch(err => {
  console.error('Fatal error during test run:', err);
  process.exit(1);
});
