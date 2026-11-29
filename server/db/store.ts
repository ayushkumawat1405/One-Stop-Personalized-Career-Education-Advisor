import path from 'path';
import bcrypt from 'bcryptjs';
import { Db } from 'mongodb';
import {
  User,
  StudentProfile,
  Career,
  Resource,
  AssessmentQuestion,
  AssessmentSubmission,
  Roadmap,
  SavedItem,
  AppNotification,
  ActivityLog,
  AdminStats
} from '../../src/types';
import {
  DatabaseInfo,
  CollectionName,
  SyncResult
} from './types';
import { ConnectionManager, isMongoConnectionError, sanitizeMongoUri } from './connectionManager';
import { FileStorage } from './fileStorage';
import { SyncJournal } from './syncJournal';
import { SyncEngine } from './syncEngine';

function escapeRegex(text: string): string {
  return text.replace(/[/\-\\^$*+?.()|[\]{}]/g, '\\$&');
}

function sanitizeMongoDoc<T>(doc: any): T {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return rest as T;
}

interface WriteMeta {
  collection: CollectionName;
  operation: 'upsert' | 'delete';
  keyField: string;
  keyValue: string;
  data?: any;
  query?: Record<string, any>;
}

export class DatabaseStore {
  private connectionManager: ConnectionManager;
  private fileStorage: FileStorage;
  private syncJournal: SyncJournal;
  private syncEngine: SyncEngine;

  private isInitialized = false;
  private mode: 'mongodb' | 'fallback' = 'fallback';

  constructor(customDataDir?: string) {
    this.connectionManager = new ConnectionManager();
    const dbPath = customDataDir ? path.join(customDataDir, 'db.json') : undefined;
    const journalPath = customDataDir ? path.join(customDataDir, 'sync-journal.json') : undefined;

    this.fileStorage = new FileStorage(dbPath);
    this.syncJournal = new SyncJournal(journalPath);
    this.syncEngine = new SyncEngine(this.fileStorage, this.syncJournal);

    // Setup connection manager listeners
    this.connectionManager.on('reconnected', async (mongoDb: Db) => {
      console.log('[Database] MongoDB connection re-established. Initiating automatic recovery sync...');
      try {
        await this.syncEngine.synchronize(mongoDb);
        this.mode = 'mongodb';
        console.log('[Database] Switched to MongoDB as primary database after recovery.');
      } catch (err: any) {
        console.warn('[Database] Sync upon reconnect failed, remaining in fallback mode:', err.message || err);
        this.mode = 'fallback';
      }
    });

    this.connectionManager.on('disconnected', (reason: string) => {
      console.warn(`[Database] Switched to local JSON fallback mode. Reason: ${reason}`);
      this.mode = 'fallback';
    });
  }

  public getDatabaseInfo(): DatabaseInfo {
    const isMongo = this.mode === 'mongodb' && this.connectionManager.isConnected();
    const journalStats = this.syncJournal.getStats();

    return {
      type: isMongo ? 'mongodb' : 'file',
      mode: this.mode,
      status: isMongo
        ? 'connected'
        : this.connectionManager.isConnected()
        ? 'reconnecting'
        : 'fallback',
      databaseName: isMongo ? this.connectionManager.getDatabaseName() : 'db.json',
      uri: this.connectionManager.getUri(),
      compassConnectionString: this.connectionManager.getUri() || 'mongodb://localhost:27017/pathpilot',
      syncStatus: {
        isSyncing: this.syncEngine.getIsSyncing(),
        pendingOperations: journalStats.pending,
        lastSuccessfulSync: journalStats.lastSuccessfulSync,
        lastSyncAttempt: journalStats.lastSyncAttempt
      }
    };
  }

  public async init(): Promise<void> {
    if (this.isInitialized) return;

    // 1. Initialize local file store and sync journal first (guarantees zero downtime)
    await this.fileStorage.init();
    await this.syncJournal.init();

    // 2. Read MONGODB_URI
    const mongoUri = process.env.MONGODB_URI;

    if (mongoUri && mongoUri.trim() !== '') {
      const sanitized = sanitizeMongoUri(mongoUri);
      console.log(`[Database] Attempting primary MongoDB connection to: ${sanitized}...`);

      const connected = await this.connectionManager.connect(mongoUri, 4000);
      if (connected) {
        const mongoDb = this.connectionManager.getDb()!;
        console.log(`[Database] Successfully connected to MongoDB database: "${mongoDb.databaseName}"`);

        // Perform initial synchronization / migration
        try {
          await this.syncEngine.synchronize(mongoDb);
          this.mode = 'mongodb';
          console.log('[Database] Primary database established: MongoDB');
        } catch (syncErr: any) {
          console.warn('[Database] Initial sync encountered an issue, defaulting to fallback:', syncErr.message || syncErr);
          this.mode = 'fallback';
        }
      } else {
        console.warn(`[Database] Initial MongoDB connection failed. Operating in JSON fallback mode.`);
        this.mode = 'fallback';
        this.connectionManager.startReconnectionLoop();
      }
    } else {
      console.log('[Database] MONGODB_URI not specified. Operating in JSON storage mode (data/db.json).');
      this.mode = 'fallback';
    }

    this.isInitialized = true;
    this.printStartupBanner();
  }

  private printStartupBanner() {
    const info = this.getDatabaseInfo();
    console.log('======================================================================');
    console.log('  🚀 PathPilot Dual-Engine Database Store Initialized');
    console.log(`  Current Primary Engine: [${info.mode.toUpperCase()}]`);
    console.log(`  Connection Status:      ${info.status.toUpperCase()}`);
    console.log(`  MongoDB Target:         ${sanitizeMongoUri(info.uri) || 'None specified'}`);
    console.log(`  Fallback File:          ${this.fileStorage.getFilePath()}`);
    console.log(`  Sync Journal:           ${this.syncJournal.getJournalPath()} (${info.syncStatus?.pendingOperations || 0} pending)`);
    console.log('======================================================================');
  }

  /**
   * Execute with automatic transparent fallback.
   * If in MongoDB mode and a connection error occurs, automatically logs to journal,
   * switches to JSON fallback, and completes the operation seamlessly.
   */
  private async executeWithFallback<T>(
    mongoOp: (db: Db) => Promise<T>,
    fileOp: () => Promise<T>,
    writeMeta?: WriteMeta
  ): Promise<T> {
    await this.init();

    if (this.mode === 'mongodb') {
      const db = this.connectionManager.getDb();
      if (db) {
        try {
          const result = await mongoOp(db);

          // If operation was a write, mirror to fileStorage in standby
          if (writeMeta) {
            try {
              await fileOp();
              await this.fileStorage.save();
            } catch {
              // file mirror error does not fail the primary mongo write
            }
          }

          return result;
        } catch (err: any) {
          if (isMongoConnectionError(err)) {
            console.warn(`[Database] MongoDB connection lost during operation (${err.message}). Transitioning to fallback mode.`);
            this.connectionManager.markDisconnected(err.message || 'Operation connection drop');
            this.mode = 'fallback';

            // Record offline mutation in sync journal
            if (writeMeta) {
              await this.syncJournal.recordOperation(writeMeta);
            }

            const result = await fileOp();
            await this.fileStorage.save();
            return result;
          }

          // If application validation or other non-connection error, re-throw
          throw err;
        }
      }
    }

    // In Fallback Mode
    if (writeMeta) {
      await this.syncJournal.recordOperation(writeMeta);
    }

    const result = await fileOp();
    await this.fileStorage.save();
    return result;
  }

  /**
   * Manual synchronization trigger
   */
  public async synchronizeNow(): Promise<SyncResult> {
    await this.init();
    const db = this.connectionManager.getDb();
    if (!db) {
      throw new Error('Cannot synchronize: MongoDB is currently disconnected.');
    }
    const result = await this.syncEngine.synchronize(db);
    if (result.success) {
      this.mode = 'mongodb';
    }
    return result;
  }

  public getSyncStatus() {
    return this.syncJournal.getStats();
  }

  // --- USERS & AUTH ---
  public async findUserByEmail(email: string): Promise<(User & { passwordHash?: string }) | undefined> {
    const cleanEmail = email.trim();
    return this.executeWithFallback(
      async db => {
        const doc = await db.collection('users').findOne({
          email: { $regex: new RegExp(`^${escapeRegex(cleanEmail)}$`, 'i') }
        });
        return doc ? sanitizeMongoDoc(doc) : undefined;
      },
      async () => {
        return this.fileStorage
          .getCollection<User & { passwordHash?: string }>('users')
          .find(u => u.email.toLowerCase() === cleanEmail.toLowerCase());
      }
    );
  }

  public async findUserById(id: string): Promise<User | undefined> {
    return this.executeWithFallback(
      async db => {
        const doc = await db.collection('users').findOne({ id });
        if (!doc) return undefined;
        const safe = sanitizeMongoDoc<any>(doc);
        delete safe.passwordHash;
        return safe;
      },
      async () => {
        const user = this.fileStorage.getCollection<User>('users').find(u => u.id === id);
        if (!user) return undefined;
        const { ...safeUser } = user;
        delete (safeUser as any).passwordHash;
        return safeUser;
      }
    );
  }

  public async createUser(userData: {
    email: string;
    password: string;
    name: string;
    role?: 'student' | 'admin';
  }): Promise<User> {
    await this.init();
    const existing = await this.findUserByEmail(userData.email);
    if (existing) {
      throw new Error('This email is already registered. Try logging in instead.');
    }

    const passwordHash = await bcrypt.hash(userData.password, 10);
    const id = `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const newUser: User & { passwordHash: string; updatedAt?: string } = {
      id,
      email: userData.email.toLowerCase().trim(),
      name: userData.name.trim(),
      role: userData.role || 'student',
      createdAt: now,
      updatedAt: now,
      passwordHash
    };

    const defaultProfile: StudentProfile & { updatedAt?: string } = {
      userId: id,
      bio: '',
      location: '',
      education: {
        level: 'Undergraduate',
        degree: '',
        branch: '',
        college: '',
        graduationYear: new Date().getFullYear() + 2,
        academicInterests: []
      },
      skills: [],
      interests: [],
      careerPreferences: {
        preferredDomains: [],
        workStyle: 'Hybrid',
        industryPreferences: [],
        careerGoals: '',
        learningPreference: 'Hands-on Projects'
      },
      completedOnboarding: false,
      profileStrength: 20,
      updatedAt: now
    };

    const { passwordHash: _, ...safeUser } = newUser;

    return this.executeWithFallback(
      async db => {
        await db.collection('users').insertOne({ ...newUser } as any);
        if (newUser.role === 'student') {
          await db.collection('profiles').insertOne({ ...defaultProfile } as any);
        }
        return safeUser;
      },
      async () => {
        const users = this.fileStorage.getCollection<any>('users');
        users.push(newUser);
        if (newUser.role === 'student') {
          const profiles = this.fileStorage.getCollection<any>('profiles');
          profiles.push(defaultProfile);
        }
        return safeUser;
      },
      {
        collection: 'users',
        operation: 'upsert',
        keyField: 'id',
        keyValue: id,
        data: newUser
      }
    );
  }

  public async verifyPassword(user: User & { passwordHash?: string }, plain: string): Promise<boolean> {
    if (!user.passwordHash) return false;
    return bcrypt.compare(plain, user.passwordHash);
  }

  public async updateUserPassword(userId: string, newPlain: string): Promise<void> {
    await this.init();
    const passwordHash = await bcrypt.hash(newPlain, 10);
    const now = new Date().toISOString();

    await this.executeWithFallback(
      async db => {
        const result = await db.collection('users').updateOne(
          { id: userId },
          { $set: { passwordHash, updatedAt: now } }
        );
        if (result.matchedCount === 0) throw new Error('User not found.');
      },
      async () => {
        const user = this.fileStorage.getCollection<any>('users').find(u => u.id === userId);
        if (!user) throw new Error('User not found.');
        user.passwordHash = passwordHash;
        user.updatedAt = now;
      },
      {
        collection: 'users',
        operation: 'upsert',
        keyField: 'id',
        keyValue: userId,
        data: { id: userId, passwordHash, updatedAt: now }
      }
    );
  }

  public async deleteUser(userId: string): Promise<void> {
    await this.executeWithFallback(
      async db => {
        await Promise.all([
          db.collection('users').deleteOne({ id: userId }),
          db.collection('profiles').deleteOne({ userId }),
          db.collection('roadmaps').deleteMany({ userId }),
          db.collection('savedItems').deleteMany({ userId }),
          db.collection('notifications').deleteMany({ userId }),
          db.collection('assessmentSubmissions').deleteMany({ userId })
        ]);
      },
      async () => {
        const data = this.fileStorage.getData();
        data.users = data.users.filter(u => u.id !== userId);
        data.profiles = data.profiles.filter(p => p.userId !== userId);
        data.roadmaps = data.roadmaps.filter(r => r.userId !== userId);
        data.savedItems = data.savedItems.filter(s => s.userId !== userId);
        data.notifications = data.notifications.filter(n => n.userId !== userId);
        data.assessmentSubmissions = data.assessmentSubmissions.filter(a => a.userId !== userId);
      },
      {
        collection: 'users',
        operation: 'delete',
        keyField: 'id',
        keyValue: userId
      }
    );
  }

  // --- PROFILES ---
  public async getProfile(userId: string): Promise<StudentProfile | undefined> {
    return this.executeWithFallback(
      async db => {
        const doc = await db.collection('profiles').findOne({ userId });
        return doc ? sanitizeMongoDoc(doc) : undefined;
      },
      async () => {
        return this.fileStorage.getCollection<StudentProfile>('profiles').find(p => p.userId === userId);
      }
    );
  }

  public async updateProfile(userId: string, partial: Partial<StudentProfile>): Promise<StudentProfile> {
    await this.init();
    let currentProfile = await this.getProfile(userId);
    if (!currentProfile) {
      currentProfile = {
        userId,
        bio: '',
        location: '',
        education: {
          level: 'Undergraduate',
          degree: '',
          branch: '',
          college: '',
          graduationYear: 2026,
          academicInterests: []
        },
        skills: [],
        interests: [],
        careerPreferences: {
          preferredDomains: [],
          workStyle: 'Hybrid',
          industryPreferences: [],
          careerGoals: '',
          learningPreference: 'Hands-on Projects'
        },
        completedOnboarding: false,
        profileStrength: 20
      };
    }

    const updatedProfile: StudentProfile & { updatedAt: string } = {
      ...currentProfile,
      ...partial,
      updatedAt: new Date().toISOString()
    };
    updatedProfile.profileStrength = this.calculateProfileStrength(updatedProfile);

    return this.executeWithFallback(
      async db => {
        await db.collection('profiles').updateOne(
          { userId },
          { $set: updatedProfile },
          { upsert: true }
        );
        return updatedProfile;
      },
      async () => {
        const profiles = this.fileStorage.getCollection<StudentProfile>('profiles');
        const idx = profiles.findIndex(p => p.userId === userId);
        if (idx !== -1) {
          profiles[idx] = updatedProfile;
        } else {
          profiles.push(updatedProfile);
        }
        return updatedProfile;
      },
      {
        collection: 'profiles',
        operation: 'upsert',
        keyField: 'userId',
        keyValue: userId,
        data: updatedProfile
      }
    );
  }

  private calculateProfileStrength(profile: StudentProfile): number {
    let score = 20;
    if (profile.education?.degree && profile.education?.college) score += 20;
    if (profile.skills && profile.skills.length >= 3) score += 25;
    else if (profile.skills && profile.skills.length >= 1) score += 15;
    if (profile.interests && profile.interests.length >= 2) score += 15;
    if (profile.careerPreferences?.preferredDomains?.length) score += 10;
    if (profile.bio && profile.location) score += 10;
    return Math.min(100, score);
  }

  // --- CAREERS ---
  public async getCareers(): Promise<Career[]> {
    return this.executeWithFallback(
      async db => {
        const docs = await db.collection('careers').find({}).toArray();
        return docs.map(d => sanitizeMongoDoc<Career>(d));
      },
      async () => {
        return this.fileStorage.getCollection<Career>('careers');
      }
    );
  }

  public async getCareerById(id: string): Promise<Career | undefined> {
    return this.executeWithFallback(
      async db => {
        const doc = await db.collection('careers').findOne({ id });
        return doc ? sanitizeMongoDoc(doc) : undefined;
      },
      async () => {
        return this.fileStorage.getCollection<Career>('careers').find(c => c.id === id);
      }
    );
  }

  public async saveCareer(careerData: Partial<Career>): Promise<Career> {
    await this.init();
    const newId = careerData.id || careerData.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `career-${Date.now()}`;
    const now = new Date().toISOString();

    const newCareer: Career & { updatedAt: string } = {
      id: newId,
      title: careerData.title || 'Untitled Career',
      category: careerData.category || 'Technology',
      description: careerData.description || '',
      overview: careerData.overview || '',
      salaryRange: careerData.salaryRange || careerData.averageSalary || '$60,000 - $100,000',
      jobGrowth: careerData.jobGrowth || careerData.jobOutlook || '+15%',
      averageSalary: careerData.averageSalary || careerData.salaryRange || '$60,000 - $100,000',
      jobOutlook: careerData.jobOutlook || careerData.jobGrowth || '+15%',
      difficulty: careerData.difficulty || 'Moderate',
      estimatedEffort: careerData.estimatedEffort || '3 - 6 months',
      requiredSkills: careerData.requiredSkills || [],
      preferredSkills: careerData.preferredSkills || [],
      educationFit: careerData.educationFit || [],
      alignedInterests: careerData.alignedInterests || [],
      workStyles: careerData.workStyles || ['Remote', 'Hybrid'],
      typicalLearningPhases: careerData.typicalLearningPhases || [],
      relatedCareerIds: careerData.relatedCareerIds || [],
      recommendedResourceIds: careerData.recommendedResourceIds || [],
      updatedAt: now
    };

    return this.executeWithFallback(
      async db => {
        await db.collection('careers').updateOne(
          { id: newId },
          { $set: newCareer },
          { upsert: true }
        );
        return newCareer;
      },
      async () => {
        const careers = this.fileStorage.getCollection<Career>('careers');
        const idx = careers.findIndex(c => c.id === newId);
        if (idx !== -1) {
          careers[idx] = { ...careers[idx], ...newCareer };
          return careers[idx];
        } else {
          careers.push(newCareer);
          return newCareer;
        }
      },
      {
        collection: 'careers',
        operation: 'upsert',
        keyField: 'id',
        keyValue: newId,
        data: newCareer
      }
    );
  }

  public async deleteCareer(id: string): Promise<void> {
    await this.executeWithFallback(
      async db => {
        await db.collection('careers').deleteOne({ id });
      },
      async () => {
        const data = this.fileStorage.getData();
        data.careers = data.careers.filter(c => c.id !== id);
      },
      {
        collection: 'careers',
        operation: 'delete',
        keyField: 'id',
        keyValue: id
      }
    );
  }

  // --- SKILLS ---
  public async getSkills(): Promise<{ name: string; category: string }[]> {
    return this.executeWithFallback(
      async db => {
        const docs = await db.collection('skills').find({}).toArray();
        return docs.map(d => sanitizeMongoDoc<{ name: string; category: string }>(d));
      },
      async () => {
        return this.fileStorage.getCollection('skills');
      }
    );
  }

  public async addSkill(skill: { name: string; category: string }): Promise<void> {
    const now = new Date().toISOString();
    const item = { ...skill, updatedAt: now };

    await this.executeWithFallback(
      async db => {
        await db.collection('skills').updateOne(
          { name: { $regex: new RegExp(`^${escapeRegex(skill.name.trim())}$`, 'i') } },
          { $set: item },
          { upsert: true }
        );
      },
      async () => {
        const skills = this.fileStorage.getCollection<any>('skills');
        const idx = skills.findIndex(s => s.name.toLowerCase() === skill.name.toLowerCase());
        if (idx !== -1) {
          skills[idx] = item;
        } else {
          skills.push(item);
        }
      },
      {
        collection: 'skills',
        operation: 'upsert',
        keyField: 'name',
        keyValue: skill.name,
        data: item
      }
    );
  }

  public async deleteSkill(name: string): Promise<void> {
    await this.executeWithFallback(
      async db => {
        await db.collection('skills').deleteOne({
          name: { $regex: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') }
        });
      },
      async () => {
        const data = this.fileStorage.getData();
        data.skills = data.skills.filter(s => s.name.toLowerCase() !== name.toLowerCase());
      },
      {
        collection: 'skills',
        operation: 'delete',
        keyField: 'name',
        keyValue: name
      }
    );
  }

  // --- RESOURCES ---
  public async getResources(): Promise<Resource[]> {
    return this.executeWithFallback(
      async db => {
        const docs = await db.collection('resources').find({}).toArray();
        return docs.map(d => sanitizeMongoDoc<Resource>(d));
      },
      async () => {
        return this.fileStorage.getCollection<Resource>('resources');
      }
    );
  }

  public async getResourceById(id: string): Promise<Resource | undefined> {
    return this.executeWithFallback(
      async db => {
        const doc = await db.collection('resources').findOne({ id });
        return doc ? sanitizeMongoDoc(doc) : undefined;
      },
      async () => {
        return this.fileStorage.getCollection<Resource>('resources').find(r => r.id === id);
      }
    );
  }

  public async saveResource(resourceData: Partial<Resource>): Promise<Resource> {
    await this.init();
    const newId = resourceData.id || `res-${Date.now()}`;
    const now = new Date().toISOString();

    const newResource: Resource & { updatedAt: string } = {
      id: newId,
      title: resourceData.title || 'Untitled Resource',
      provider: resourceData.provider || 'Self-paced',
      skill: resourceData.skill || 'General',
      level: resourceData.level || 'Beginner',
      type: resourceData.type || 'Course',
      duration: resourceData.duration || '10 hours',
      isFree: resourceData.isFree ?? true,
      url: resourceData.url || 'https://example.com',
      rating: resourceData.rating || 4.8,
      description: resourceData.description || '',
      updatedAt: now
    };

    return this.executeWithFallback(
      async db => {
        await db.collection('resources').updateOne(
          { id: newId },
          { $set: newResource },
          { upsert: true }
        );
        return newResource;
      },
      async () => {
        const resources = this.fileStorage.getCollection<Resource>('resources');
        const idx = resources.findIndex(r => r.id === newId);
        if (idx !== -1) {
          resources[idx] = { ...resources[idx], ...newResource };
          return resources[idx];
        } else {
          resources.push(newResource);
          return newResource;
        }
      },
      {
        collection: 'resources',
        operation: 'upsert',
        keyField: 'id',
        keyValue: newId,
        data: newResource
      }
    );
  }

  public async deleteResource(id: string): Promise<void> {
    await this.executeWithFallback(
      async db => {
        await db.collection('resources').deleteOne({ id });
      },
      async () => {
        const data = this.fileStorage.getData();
        data.resources = data.resources.filter(r => r.id !== id);
      },
      {
        collection: 'resources',
        operation: 'delete',
        keyField: 'id',
        keyValue: id
      }
    );
  }

  // --- ASSESSMENTS ---
  public async getAssessmentQuestions(): Promise<AssessmentQuestion[]> {
    return this.executeWithFallback(
      async db => {
        const docs = await db.collection('assessmentQuestions').find({}).toArray();
        return docs.map(d => sanitizeMongoDoc<AssessmentQuestion>(d));
      },
      async () => {
        return this.fileStorage.getCollection<AssessmentQuestion>('assessmentQuestions');
      }
    );
  }

  public async saveAssessmentQuestion(questionData: Partial<AssessmentQuestion>): Promise<AssessmentQuestion> {
    await this.init();
    const id = questionData.id || `q-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const question: AssessmentQuestion & { updatedAt: string } = {
      id,
      title: questionData.title || 'Untitled Assessment Question',
      category: questionData.category || 'General',
      helperText: questionData.helperText || '',
      type: questionData.type || 'single',
      order: questionData.order ?? (this.fileStorage.getCollection('assessmentQuestions').length + 1),
      options: questionData.options || [
        { id: `${id}-opt-1`, text: 'Strongly Agree', categoryAffinity: 'Technology' },
        { id: `${id}-opt-2`, text: 'Neutral', categoryAffinity: 'Business' }
      ],
      updatedAt: now
    };

    return this.executeWithFallback(
      async db => {
        await db.collection('assessmentQuestions').updateOne(
          { id },
          { $set: question },
          { upsert: true }
        );
        return question;
      },
      async () => {
        const questions = this.fileStorage.getCollection<AssessmentQuestion>('assessmentQuestions');
        const idx = questions.findIndex(q => q.id === id);
        if (idx !== -1) {
          questions[idx] = question;
        } else {
          questions.push(question);
        }
        return question;
      },
      {
        collection: 'assessmentQuestions',
        operation: 'upsert',
        keyField: 'id',
        keyValue: id,
        data: question
      }
    );
  }

  public async deleteAssessmentQuestion(id: string): Promise<void> {
    await this.executeWithFallback(
      async db => {
        await db.collection('assessmentQuestions').deleteOne({ id });
      },
      async () => {
        const data = this.fileStorage.getData();
        data.assessmentQuestions = data.assessmentQuestions.filter(q => q.id !== id);
      },
      {
        collection: 'assessmentQuestions',
        operation: 'delete',
        keyField: 'id',
        keyValue: id
      }
    );
  }

  public async submitAssessment(submission: AssessmentSubmission): Promise<void> {
    await this.init();
    const now = new Date().toISOString();
    const item = { ...submission, updatedAt: now };

    await this.executeWithFallback(
      async db => {
        await db.collection('assessmentSubmissions').updateOne(
          { userId: submission.userId },
          { $set: item },
          { upsert: true }
        );
        await this.logActivity(submission.userId, 'Completed Assessment', 'Finished Career Aptitude Assessment');
      },
      async () => {
        const submissions = this.fileStorage.getCollection<AssessmentSubmission>('assessmentSubmissions');
        const idx = submissions.findIndex(s => s.userId === submission.userId);
        if (idx !== -1) {
          submissions[idx] = item;
        } else {
          submissions.push(item);
        }
        await this.logActivity(submission.userId, 'Completed Assessment', 'Finished Career Aptitude Assessment');
      },
      {
        collection: 'assessmentSubmissions',
        operation: 'upsert',
        keyField: 'userId',
        keyValue: submission.userId,
        data: item
      }
    );
  }

  public async getAssessmentSubmission(userId: string): Promise<AssessmentSubmission | undefined> {
    return this.executeWithFallback(
      async db => {
        const doc = await db.collection('assessmentSubmissions').findOne({ userId });
        return doc ? sanitizeMongoDoc(doc) : undefined;
      },
      async () => {
        return this.fileStorage.getCollection<AssessmentSubmission>('assessmentSubmissions').find(s => s.userId === userId);
      }
    );
  }

  // --- ROADMAPS ---
  public async getRoadmap(userId: string): Promise<Roadmap | undefined> {
    return this.executeWithFallback(
      async db => {
        const doc = await db.collection('roadmaps').findOne({ userId });
        return doc ? sanitizeMongoDoc(doc) : undefined;
      },
      async () => {
        return this.fileStorage.getCollection<Roadmap>('roadmaps').find(r => r.userId === userId);
      }
    );
  }

  public async saveRoadmap(roadmap: Roadmap): Promise<Roadmap> {
    await this.init();
    const now = new Date().toISOString();
    const item = { ...roadmap, updatedAt: now };

    return this.executeWithFallback(
      async db => {
        await db.collection('roadmaps').updateOne(
          { userId: roadmap.userId },
          { $set: item },
          { upsert: true }
        );
        return item;
      },
      async () => {
        const roadmaps = this.fileStorage.getCollection<Roadmap>('roadmaps');
        const idx = roadmaps.findIndex(r => r.userId === roadmap.userId);
        if (idx !== -1) {
          roadmaps[idx] = item;
        } else {
          roadmaps.push(item);
        }
        return item;
      },
      {
        collection: 'roadmaps',
        operation: 'upsert',
        keyField: 'userId',
        keyValue: roadmap.userId,
        data: item
      }
    );
  }

  // --- SAVED ITEMS ---
  public async getSavedItems(userId: string): Promise<SavedItem[]> {
    return this.executeWithFallback(
      async db => {
        const docs = await db.collection('savedItems').find({ userId }).toArray();
        return docs.map(d => sanitizeMongoDoc<SavedItem>(d));
      },
      async () => {
        return this.fileStorage.getCollection<SavedItem>('savedItems').filter(s => s.userId === userId);
      }
    );
  }

  public async toggleSavedItem(userId: string, type: 'career' | 'resource', targetId: string): Promise<{ saved: boolean }> {
    await this.init();
    const current = await this.getSavedItems(userId);
    const existing = current.find(s => s.type === type && s.targetId === targetId);

    if (existing) {
      await this.executeWithFallback(
        async db => {
          await db.collection('savedItems').deleteOne({ userId, type, targetId });
        },
        async () => {
          const data = this.fileStorage.getData();
          data.savedItems = data.savedItems.filter(
            s => !(s.userId === userId && s.type === type && s.targetId === targetId)
          );
        },
        {
          collection: 'savedItems',
          operation: 'delete',
          keyField: 'id',
          keyValue: existing.id,
          query: { userId, type, targetId }
        }
      );
      return { saved: false };
    } else {
      const newItem: SavedItem = {
        id: `save-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        userId,
        type,
        targetId,
        savedAt: new Date().toISOString()
      };

      await this.executeWithFallback(
        async db => {
          await db.collection('savedItems').insertOne({ ...newItem } as any);
        },
        async () => {
          this.fileStorage.getCollection<SavedItem>('savedItems').push(newItem);
        },
        {
          collection: 'savedItems',
          operation: 'upsert',
          keyField: 'id',
          keyValue: newItem.id,
          data: newItem
        }
      );
      return { saved: true };
    }
  }

  // --- NOTIFICATIONS ---
  public async getNotifications(userId: string): Promise<AppNotification[]> {
    return this.executeWithFallback(
      async db => {
        const docs = await db.collection('notifications')
          .find({ userId })
          .sort({ timestamp: -1 })
          .toArray();
        return docs.map(d => sanitizeMongoDoc<AppNotification>(d));
      },
      async () => {
        return this.fileStorage
          .getCollection<AppNotification>('notifications')
          .filter(n => n.userId === userId)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      }
    );
  }

  public async markNotificationRead(id: string, userId: string): Promise<void> {
    await this.executeWithFallback(
      async db => {
        await db.collection('notifications').updateOne(
          { id, userId },
          { $set: { read: true, updatedAt: new Date().toISOString() } }
        );
      },
      async () => {
        const notif = this.fileStorage
          .getCollection<AppNotification>('notifications')
          .find(n => n.id === id && n.userId === userId);
        if (notif) {
          notif.read = true;
          (notif as any).updatedAt = new Date().toISOString();
        }
      },
      {
        collection: 'notifications',
        operation: 'upsert',
        keyField: 'id',
        keyValue: id,
        data: { id, userId, read: true, updatedAt: new Date().toISOString() }
      }
    );
  }

  public async markAllNotificationsRead(userId: string): Promise<void> {
    const now = new Date().toISOString();
    await this.executeWithFallback(
      async db => {
        await db.collection('notifications').updateMany(
          { userId },
          { $set: { read: true, updatedAt: now } }
        );
      },
      async () => {
        this.fileStorage
          .getCollection<AppNotification>('notifications')
          .filter(n => n.userId === userId)
          .forEach(n => {
            n.read = true;
            (n as any).updatedAt = now;
          });
      },
      {
        collection: 'notifications',
        operation: 'upsert',
        keyField: 'userId',
        keyValue: userId,
        query: { userId },
        data: { userId, read: true, updatedAt: now }
      }
    );
  }

  public async addNotification(notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): Promise<AppNotification> {
    await this.init();
    const now = new Date().toISOString();
    const newNotification: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
      timestamp: now,
      read: false
    };

    return this.executeWithFallback(
      async db => {
        await db.collection('notifications').insertOne({ ...newNotification } as any);
        return newNotification;
      },
      async () => {
        this.fileStorage.getCollection<AppNotification>('notifications').unshift(newNotification);
        return newNotification;
      },
      {
        collection: 'notifications',
        operation: 'upsert',
        keyField: 'id',
        keyValue: newNotification.id,
        data: newNotification
      }
    );
  }

  // --- ACTIVITY LOGS ---
  public async logActivity(userId: string, action: string, details: string): Promise<void> {
    const logItem: ActivityLog = {
      id: `act-${Date.now()}`,
      userId,
      action,
      details,
      timestamp: new Date().toISOString()
    };

    await this.executeWithFallback(
      async db => {
        await db.collection('activityLogs').insertOne({ ...logItem } as any);
      },
      async () => {
        this.fileStorage.getCollection<ActivityLog>('activityLogs').unshift(logItem);
      },
      {
        collection: 'activityLogs',
        operation: 'upsert',
        keyField: 'id',
        keyValue: logItem.id,
        data: logItem
      }
    );
  }

  public async getActivityLogs(userId: string): Promise<ActivityLog[]> {
    return this.executeWithFallback(
      async db => {
        const docs = await db.collection('activityLogs')
          .find({ userId })
          .sort({ timestamp: -1 })
          .limit(10)
          .toArray();
        return docs.map(d => sanitizeMongoDoc<ActivityLog>(d));
      },
      async () => {
        return this.fileStorage
          .getCollection<ActivityLog>('activityLogs')
          .filter(a => a.userId === userId)
          .slice(0, 10);
      }
    );
  }

  // --- ADMIN STATS ---
  public async getAdminStats(): Promise<AdminStats> {
    return this.executeWithFallback(
      async db => {
        const [
          totalStudents,
          completedAssessments,
          activeRoadmaps,
          totalCareers,
          totalResources,
          totalSkills,
          careers,
          profiles
        ] = await Promise.all([
          db.collection('users').countDocuments({ role: 'student' }),
          db.collection('assessmentSubmissions').countDocuments(),
          db.collection('roadmaps').countDocuments(),
          db.collection('careers').countDocuments(),
          db.collection('resources').countDocuments(),
          db.collection('skills').countDocuments(),
          db.collection('careers').find({}).toArray(),
          db.collection('profiles').find({}).toArray()
        ]);

        const popularCareerMap: Record<string, number> = {};
        profiles.forEach((p: any) => {
          if (p.targetCareerId) {
            popularCareerMap[p.targetCareerId] = (popularCareerMap[p.targetCareerId] || 0) + 1;
          }
        });

        const popularCareers = Object.entries(popularCareerMap).map(([careerId, count]) => {
          const career = careers.find((c: any) => c.id === careerId);
          const title = career?.title || careerId;
          return { title, careerTitle: title, count };
        }).sort((a, b) => b.count - a.count).slice(0, 5);

        const categoryMap: Record<string, number> = {};
        careers.forEach((c: any) => {
          categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
        });

        const categoryDistribution = Object.entries(categoryMap).map(([category, count]) => ({
          category,
          count
        }));

        return {
          totalStudents,
          completedAssessments,
          activeRoadmaps,
          totalCareers,
          totalResources,
          totalSkills,
          popularCareers,
          categoryDistribution
        };
      },
      async () => {
        const data = this.fileStorage.getData();
        const students = data.users.filter(u => u.role === 'student');

        const popularCareerMap: Record<string, number> = {};
        data.profiles.forEach(p => {
          if (p.targetCareerId) {
            popularCareerMap[p.targetCareerId] = (popularCareerMap[p.targetCareerId] || 0) + 1;
          }
        });

        const popularCareers = Object.entries(popularCareerMap).map(([careerId, count]) => {
          const career = data.careers.find(c => c.id === careerId);
          const title = career?.title || careerId;
          return { title, careerTitle: title, count };
        }).sort((a, b) => b.count - a.count).slice(0, 5);

        const categoryMap: Record<string, number> = {};
        data.careers.forEach(c => {
          categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
        });

        const categoryDistribution = Object.entries(categoryMap).map(([category, count]) => ({
          category,
          count
        }));

        return {
          totalStudents: students.length,
          completedAssessments: data.assessmentSubmissions.length,
          activeRoadmaps: data.roadmaps.length,
          totalCareers: data.careers.length,
          totalResources: data.resources.length,
          totalSkills: data.skills.length,
          popularCareers,
          categoryDistribution
        };
      }
    );
  }

  public async getAllStudents(): Promise<{ user: User; profile?: StudentProfile; roadmap?: Roadmap }[]> {
    return this.executeWithFallback(
      async db => {
        const studentDocs = await db.collection('users').find({ role: 'student' }).toArray();
        const profiles = await db.collection('profiles').find({}).toArray();
        const roadmaps = await db.collection('roadmaps').find({}).toArray();

        return studentDocs.map(studentDoc => {
          const safeUser = sanitizeMongoDoc<any>(studentDoc);
          delete safeUser.passwordHash;
          const profile = profiles.find((p: any) => p.userId === safeUser.id);
          const roadmap = roadmaps.find((r: any) => r.userId === safeUser.id);
          return {
            user: safeUser,
            profile: profile ? sanitizeMongoDoc(profile) : undefined,
            roadmap: roadmap ? sanitizeMongoDoc(roadmap) : undefined
          };
        });
      },
      async () => {
        const data = this.fileStorage.getData();
        const students = data.users.filter(u => u.role === 'student');
        return students.map(student => {
          const { ...safeUser } = student;
          delete (safeUser as any).passwordHash;
          return {
            user: safeUser,
            profile: data.profiles.find(p => p.userId === student.id),
            roadmap: data.roadmaps.find(r => r.userId === student.id)
          };
        });
      }
    );
  }

  /**
   * Safe seed / sync method called by CLI seed script or manual setup.
   * Migrates existing JSON data to MongoDB, preserving all real user data.
   */
  public async seedMongo(): Promise<void> {
    await this.init();
    const db = this.connectionManager.getDb();
    if (!db) {
      throw new Error('MongoDB is not connected. Check MONGODB_URI.');
    }
    console.log('[Database] Migrating and syncing records to MongoDB...');
    await this.syncEngine.synchronize(db);
  }

  /**
   * Graceful shutdown (used in tests or server termination)
   */
  public async close(): Promise<void> {
    await this.connectionManager.close();
  }
}

export const db = new DatabaseStore();
