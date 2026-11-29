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

export interface DatabaseSchema {
  users: User[];
  profiles: StudentProfile[];
  careers: Career[];
  skills: { name: string; category: string; updatedAt?: string }[];
  resources: Resource[];
  assessmentQuestions: AssessmentQuestion[];
  assessmentSubmissions: AssessmentSubmission[];
  roadmaps: Roadmap[];
  savedItems: SavedItem[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
}

export type CollectionName = keyof DatabaseSchema;

export interface DatabaseInfo {
  type: 'mongodb' | 'file';
  mode: 'mongodb' | 'fallback';
  status: 'connected' | 'fallback' | 'initializing' | 'reconnecting';
  databaseName: string;
  uri?: string;
  compassConnectionString?: string;
  syncStatus?: {
    isSyncing: boolean;
    pendingOperations: number;
    lastSuccessfulSync: string | null;
    lastSyncAttempt: string | null;
  };
}

export type SyncOperationType = 'upsert' | 'delete';

export interface SyncJournalEntry {
  id: string;
  timestamp: string;
  collection: CollectionName;
  operation: SyncOperationType;
  keyField: string;
  keyValue: string;
  data?: any;
  query?: Record<string, any>;
  status: 'pending' | 'in_progress' | 'synced' | 'failed';
  retryCount: number;
  lastError?: string;
}

export interface SyncJournalData {
  version: number;
  lastSyncAttempt: string | null;
  lastSuccessfulSync: string | null;
  entries: SyncJournalEntry[];
}

export interface SyncResult {
  success: boolean;
  migratedCollections: string[];
  syncedOperations: number;
  failedOperations: number;
  conflictsResolved: number;
  errors: string[];
}

export const COLLECTION_PRIMARY_KEYS: Record<CollectionName, string> = {
  users: 'id',
  profiles: 'userId',
  careers: 'id',
  skills: 'name',
  resources: 'id',
  assessmentQuestions: 'id',
  assessmentSubmissions: 'userId',
  roadmaps: 'userId',
  savedItems: 'id',
  notifications: 'id',
  activityLogs: 'id'
};
