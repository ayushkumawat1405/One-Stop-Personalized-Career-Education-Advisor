import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { DatabaseSchema, CollectionName } from './types';
import {
  INITIAL_CAREERS,
  INITIAL_RESOURCES,
  INITIAL_ASSESSMENT_QUESTIONS,
  INITIAL_SKILLS
} from './seedData';
import { User, StudentProfile, AppNotification, ActivityLog } from '../../src/types';

export class FileStorage {
  private filePath: string;
  private dataDir: string;
  private isLoaded = false;
  private writeLock: Promise<void> = Promise.resolve();

  private data: DatabaseSchema = {
    users: [],
    profiles: [],
    careers: [],
    skills: [],
    resources: [],
    assessmentQuestions: [],
    assessmentSubmissions: [],
    roadmaps: [],
    savedItems: [],
    notifications: [],
    activityLogs: []
  };

  constructor(customPath?: string) {
    this.dataDir = path.join(process.cwd(), 'data');
    this.filePath = customPath || path.join(this.dataDir, 'db.json');
  }

  public getFilePath(): string {
    return this.filePath;
  }

  public async init(): Promise<void> {
    if (this.isLoaded) return;

    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        this.data = {
          users: Array.isArray(parsed.users) ? parsed.users : [],
          profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
          careers: Array.isArray(parsed.careers) ? parsed.careers : [],
          skills: Array.isArray(parsed.skills) ? parsed.skills : [],
          resources: Array.isArray(parsed.resources) ? parsed.resources : [],
          assessmentQuestions: Array.isArray(parsed.assessmentQuestions) ? parsed.assessmentQuestions : [],
          assessmentSubmissions: Array.isArray(parsed.assessmentSubmissions) ? parsed.assessmentSubmissions : [],
          roadmaps: Array.isArray(parsed.roadmaps) ? parsed.roadmaps : [],
          savedItems: Array.isArray(parsed.savedItems) ? parsed.savedItems : [],
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
          activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : []
        };

        // Normalize legacy career & resource fields
        this.normalizeData();
        console.log(`[FileStorage] Loaded database from ${this.filePath} (${this.data.careers.length} careers, ${this.data.users.length} users).`);
      } catch (err) {
        console.error(`[FileStorage] Error reading ${this.filePath}, attempting restore or initial seeding:`, err);
        await this.seedDefaults();
      }
    } else {
      console.log(`[FileStorage] File ${this.filePath} does not exist. Seeding initial file records.`);
      await this.seedDefaults();
    }

    // Guarantee default admin exists safely
    await this.ensureAdminUser();

    this.isLoaded = true;
  }

  private normalizeData() {
    if (Array.isArray(this.data.careers)) {
      this.data.careers.forEach(c => {
        if (c.salaryRange && !c.averageSalary) c.averageSalary = c.salaryRange;
        if (c.averageSalary && !c.salaryRange) c.salaryRange = c.averageSalary;
        if (c.jobGrowth && !c.jobOutlook) c.jobOutlook = c.jobGrowth;
        if (c.jobOutlook && !c.jobGrowth) c.jobGrowth = c.jobOutlook;
      });
    }
    if (Array.isArray(this.data.resources)) {
      this.data.resources.forEach(r => {
        if (!r.duration && (r as any).estimatedHours) r.duration = `${(r as any).estimatedHours} hours`;
        if (!(r as any).estimatedHours && r.duration) {
          const parsed = parseInt(r.duration, 10);
          if (!isNaN(parsed)) (r as any).estimatedHours = parsed;
        }
      });
    }
  }

  private async ensureAdminUser() {
    try {
      const adminEmail = 'admin@gmail.com';
      let admin = this.data.users.find(u => u.email.toLowerCase() === adminEmail);
      const adminPassHash = await bcrypt.hash('Admin2026', 10);

      if (!admin) {
        const legacyAdmin = this.data.users.find(u => u.role === 'admin' || u.id === 'user-admin-demo');
        if (legacyAdmin) {
          legacyAdmin.id = 'user-admin-main';
          legacyAdmin.email = 'Admin@gmail.com';
          legacyAdmin.name = 'Administrator';
          legacyAdmin.role = 'admin';
          (legacyAdmin as any).passwordHash = adminPassHash;
        } else {
          this.data.users.push({
            id: 'user-admin-main',
            email: 'Admin@gmail.com',
            name: 'Administrator',
            role: 'admin',
            avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
            createdAt: new Date().toISOString(),
            passwordHash: adminPassHash
          } as any);
        }
        await this.save();
      } else {
        const matches = await bcrypt.compare('Admin2026', (admin as any).passwordHash || '');
        if (!matches || admin.role !== 'admin' || admin.email !== 'Admin@gmail.com') {
          admin.email = 'Admin@gmail.com';
          admin.role = 'admin';
          (admin as any).passwordHash = adminPassHash;
          await this.save();
        }
      }
    } catch (err) {
      console.error('[FileStorage] Error ensuring admin user:', err);
    }
  }

  private async seedDefaults() {
    const studentPasswordHash = await bcrypt.hash('student123', 10);
    const adminPasswordHash = await bcrypt.hash('Admin2026', 10);

    const studentUser: User & { passwordHash: string } = {
      id: 'user-student-demo',
      email: 'student@pathpilot.dev',
      name: 'Ayush Sharma',
      role: 'student',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      createdAt: new Date().toISOString(),
      passwordHash: studentPasswordHash
    };

    const adminUser: User & { passwordHash: string } = {
      id: 'user-admin-main',
      email: 'Admin@gmail.com',
      name: 'Administrator',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      createdAt: new Date().toISOString(),
      passwordHash: adminPasswordHash
    };

    const studentProfile: StudentProfile = {
      userId: studentUser.id,
      bio: 'B.Tech Computer Science student eager to launch an impactful career in data analytics and business intelligence.',
      location: 'New Delhi, India',
      education: {
        level: 'Undergraduate',
        degree: 'B.Tech',
        branch: 'Computer Science & Engineering',
        college: 'Delhi Technological University',
        graduationYear: 2026,
        academicInterests: ['Database Systems', 'Statistics', 'Software Engineering']
      },
      skills: [
        { name: 'Python', level: 'Intermediate' },
        { name: 'SQL', level: 'Intermediate' },
        { name: 'Excel', level: 'Intermediate' }
      ],
      interests: ['Data', 'Technology', 'Business', 'Problem Solving'],
      careerPreferences: {
        preferredDomains: ['Technology', 'Finance & Analytics'],
        workStyle: 'Hybrid',
        industryPreferences: ['FinTech', 'SaaS', 'E-commerce'],
        careerGoals: 'Become a Senior Data Analyst within 2 years',
        learningPreference: 'Hands-on Projects'
      },
      completedOnboarding: true,
      profileStrength: 85,
      targetCareerId: 'data-analyst'
    };

    const sampleRoadmap = {
      id: 'roadmap-student-demo',
      userId: studentUser.id,
      careerId: 'data-analyst',
      careerTitle: 'Data Analyst',
      currentPhase: 2,
      totalPhases: 5,
      progressPercentage: 40,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: [
        {
          id: 'item-1',
          phase: 1,
          phaseTitle: 'Foundations of Data Analysis',
          title: 'Master Spreadsheet Analytics & Excel Functions',
          description: 'Learn advanced lookup formulas, pivot tables, conditional logic, and charting.',
          skill: 'Excel',
          difficulty: 'Beginner' as const,
          estimatedHours: 15,
          status: 'completed' as const,
          completedAt: new Date(Date.now() - 3600000 * 24 * 7).toISOString(),
          resourceId: 'res-excel-1'
        },
        {
          id: 'item-2',
          phase: 1,
          phaseTitle: 'Foundations of Data Analysis',
          title: 'Relational Database Queries with SQL',
          description: 'Master SELECT, JOIN, GROUP BY, aggregates, and subqueries.',
          skill: 'SQL',
          difficulty: 'Beginner' as const,
          estimatedHours: 20,
          status: 'completed' as const,
          completedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
          resourceId: 'res-sql-1'
        },
        {
          id: 'item-3',
          phase: 2,
          phaseTitle: 'Business Intelligence & Visualization',
          title: 'Interactive Dashboards with Power BI or Tableau',
          description: 'Build compelling visual stories, calculate DAX measures, and design executive dashboards.',
          skill: 'Tableau',
          difficulty: 'Intermediate' as const,
          estimatedHours: 20,
          status: 'in-progress' as const,
          resourceId: 'res-bi-1'
        }
      ]
    };

    const initialNotifications: AppNotification[] = [
      {
        id: 'notif-1',
        userId: studentUser.id,
        title: 'Career Recommendation Ready',
        message: 'Based on your profile, Data Analyst and Business Analyst are top matches.',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        read: false,
        link: '/matches',
        type: 'assessment'
      }
    ];

    const initialActivity: ActivityLog[] = [
      {
        id: 'act-1',
        userId: studentUser.id,
        action: 'Completed Task',
        details: 'Completed "Master Spreadsheet Analytics & Excel Functions"',
        timestamp: new Date(Date.now() - 3600000 * 12).toISOString()
      }
    ];

    this.data = {
      users: [studentUser as any, adminUser as any],
      profiles: [studentProfile],
      careers: INITIAL_CAREERS,
      skills: INITIAL_SKILLS,
      resources: INITIAL_RESOURCES,
      assessmentQuestions: INITIAL_ASSESSMENT_QUESTIONS,
      assessmentSubmissions: [],
      roadmaps: [sampleRoadmap as any],
      savedItems: [
        {
          id: 'save-1',
          userId: studentUser.id,
          type: 'career',
          targetId: 'data-analyst',
          savedAt: new Date().toISOString()
        }
      ],
      notifications: initialNotifications,
      activityLogs: initialActivity
    };

    await this.save();
    console.log('[FileStorage] Seeded default database structure.');
  }

  public getData(): DatabaseSchema {
    return this.data;
  }

  public setData(data: DatabaseSchema): void {
    this.data = data;
  }

  public getCollection<T = any>(name: CollectionName): T[] {
    return (this.data[name] || []) as unknown as T[];
  }

  /**
   * Create a safe snapshot backup of the current file
   */
  public async createBackup(suffix = 'backup'): Promise<string> {
    const dir = path.dirname(this.filePath);
    const backupPath = path.join(dir, `db.${suffix}.json`);
    try {
      if (fs.existsSync(this.filePath)) {
        fs.copyFileSync(this.filePath, backupPath);
        return backupPath;
      }
    } catch (err) {
      console.error('[FileStorage] Error creating backup file:', err);
    }
    return '';
  }

  /**
   * Concurrency-safe atomic file write
   */
  public async save(): Promise<void> {
    this.writeLock = this.writeLock.then(async () => {
      const dir = path.dirname(this.filePath);
      const tmpPath = path.join(dir, `.db.tmp.${Date.now()}.${Math.random().toString(36).substring(2, 6)}.json`);
      const payload = JSON.stringify(this.data, null, 2);

      try {
        fs.writeFileSync(tmpPath, payload, 'utf-8');
        fs.renameSync(tmpPath, this.filePath);
      } catch (err) {
        if (fs.existsSync(tmpPath)) {
          try {
            fs.unlinkSync(tmpPath);
          } catch {
            // ignore
          }
        }
        console.error('[FileStorage] Error persisting database file atomically:', err);
        throw err;
      }
    });

    await this.writeLock;
  }
}
