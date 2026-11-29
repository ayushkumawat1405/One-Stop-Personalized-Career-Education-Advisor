import {
  User,
  StudentProfile,
  Career,
  CareerMatchResult,
  Resource,
  AssessmentQuestion,
  AssessmentSubmission,
  Roadmap,
  SavedItem,
  AppNotification,
  AdminStats,
  ActivityLog
} from '../types';

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('pathpilot_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  // --- AUTH ---
  register: (payload: { name: string; email: string; password: string }) =>
    request<{ user: User; profile: StudentProfile; token: string; message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ user: User; profile: StudentProfile; token: string; message: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getCurrentUser: () => request<{ user: User; profile: StudentProfile }>('/auth/me'),

  forgotPassword: (email: string) =>
    request<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    }),

  resetPassword: (payload: { email: string; newPassword: string }) =>
    request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  updateSettings: (payload: { name?: string; currentPassword?: string; newPassword?: string }) =>
    request<{ user: User; message: string }>('/auth/settings', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  deleteAccount: () =>
    request<{ message: string }>('/auth/account', {
      method: 'DELETE'
    }),

  // --- PROFILE ---
  getProfile: () => request<StudentProfile>('/profile'),

  updateProfile: (profile: Partial<StudentProfile>) =>
    request<{ profile: StudentProfile; message: string }>('/profile', {
      method: 'PUT',
      body: JSON.stringify(profile)
    }),

  getProfileCompleteness: async () => {
    try {
      return await request<{ profileStrength: number; missingItems: string[] }>('/profile/completeness');
    } catch (err) {
      return { profileStrength: 25, missingItems: [] };
    }
  },

  // --- CAREERS ---
  getCareers: (params?: { category?: string; difficulty?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.category) q.append('category', params.category);
    if (params?.difficulty) q.append('difficulty', params.difficulty);
    if (params?.search) q.append('search', params.search);
    return request<Career[]>(`/careers?${q.toString()}`);
  },

  getCareerById: (id: string) =>
    request<{ career: Career; relatedCareers: Career[]; recommendedResources: Resource[] }>(`/careers/${id}`),

  getCareerSkillGap: (careerId: string) =>
    request<{
      careerTitle: string;
      careerId: string;
      readinessPercent: number;
      strongSkills: { name: string; studentLevel: string; requiredLevel: string }[];
      developingSkills: { name: string; studentLevel: string; requiredLevel: string }[];
      toLearnSkills: { name: string; importance: string; requiredLevel: string }[];
      targetedResources: Resource[];
    }>(`/careers/${careerId}/skill-gap`),

  // --- RECOMMENDATIONS ---
  getRecommendations: async () => {
    try {
      return await request<CareerMatchResult[]>('/recommendations');
    } catch (err) {
      return [];
    }
  },

  // --- RESOURCES ---
  getResources: (params?: { skill?: string; level?: string; type?: string; freeOnly?: boolean; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.skill) q.append('skill', params.skill);
    if (params?.level) q.append('level', params.level);
    if (params?.type) q.append('type', params.type);
    if (params?.freeOnly) q.append('freeOnly', 'true');
    if (params?.search) q.append('search', params.search);
    return request<Resource[]>(`/resources?${q.toString()}`);
  },

  getSkillsList: () => request<{ name: string; category: string }[]>('/resources/skills-list'),

  // --- ASSESSMENT ---
  getAssessmentQuestions: () => request<AssessmentQuestion[]>('/assessment/questions'),

  getAssessmentSubmission: async () => {
    try {
      return await request<AssessmentSubmission | null>('/assessment/submission');
    } catch (err) {
      return null;
    }
  },

  submitAssessment: (answers: { questionId: string; selectedOptionIds: string[] }[]) =>
    request<{ message: string; submission: AssessmentSubmission }>('/assessment/submit', {
      method: 'POST',
      body: JSON.stringify({ answers })
    }),

  // --- ROADMAP ---
  getRoadmap: async () => {
    try {
      return await request<Roadmap | null>('/roadmap');
    } catch (err) {
      return null;
    }
  },

  generateRoadmap: (careerId: string) =>
    request<{ message: string; roadmap: Roadmap }>('/roadmap/generate', {
      method: 'POST',
      body: JSON.stringify({ careerId })
    }),

  updateRoadmapItemStatus: (itemId: string, status: 'pending' | 'in-progress' | 'completed') =>
    request<{ message: string; roadmap: Roadmap }>(`/roadmap/items/${itemId}/status`, {
      method: 'POST',
      body: JSON.stringify({ status })
    }),

  updateRoadmapItemNote: (itemId: string, notes: string) =>
    request<{ message: string; item: any }>(`/roadmap/items/${itemId}/note`, {
      method: 'POST',
      body: JSON.stringify({ notes })
    }),

  // --- PROGRESS ---
  getProgress: async () => {
    try {
      return await request<{
        targetCareerTitle: string;
        roadmapProgress: number;
        completedTasksCount: number;
        totalTasksCount: number;
        skillsCount: number;
        hasCompletedAssessment: boolean;
        savedCount: number;
        profileStrength: number;
        recentActivity: ActivityLog[];
        skills: any[];
      }>('/progress');
    } catch (err) {
      return {
        targetCareerTitle: 'Software Engineer',
        roadmapProgress: 0,
        completedTasksCount: 0,
        totalTasksCount: 15,
        skillsCount: 0,
        hasCompletedAssessment: false,
        savedCount: 0,
        profileStrength: 25,
        recentActivity: [],
        skills: []
      };
    }
  },

  // --- SAVED ---
  getSaved: async () => {
    try {
      return await request<{
        savedCareers: (Career & { savedAt: string })[];
        savedResources: (Resource & { savedAt: string })[];
      }>('/saved');
    } catch (err) {
      return { savedCareers: [], savedResources: [] };
    }
  },

  toggleSaved: (type: 'career' | 'resource', targetId: string) =>
    request<{ saved: boolean }>('/saved/toggle', {
      method: 'POST',
      body: JSON.stringify({ type, targetId })
    }),

  // --- NOTIFICATIONS ---
  getNotifications: async () => {
    try {
      return await request<{ notifications: AppNotification[]; unreadCount: number }>('/notifications');
    } catch (err) {
      return { notifications: [], unreadCount: 0 };
    }
  },

  markNotificationRead: (id: string) =>
    request<{ success: boolean }>(`/notifications/${id}/read`, { method: 'POST' }),

  markAllNotificationsRead: () =>
    request<{ success: boolean }>('/notifications/read-all', { method: 'POST' }),

  // --- SEARCH ---
  searchAll: (q: string) =>
    request<{
      careers: Career[];
      skills: { name: string; category: string }[];
      resources: Resource[];
      totalResults: number;
    }>(`/search?q=${encodeURIComponent(q)}`),

  // --- ADMIN ---
  getAdminStats: () => request<AdminStats>('/admin/stats'),
  getAdminAnalytics: () => request<any>('/admin/stats'),

  getAdminStudents: () =>
    request<{ user: User; profile?: StudentProfile; roadmap?: Roadmap }[]>('/admin/students'),

  adminCreateCareer: (career: Partial<Career>) =>
    request<{ message: string; career: Career }>('/admin/careers', {
      method: 'POST',
      body: JSON.stringify(career)
    }),
  createAdminCareer: (career: Partial<Career>) =>
    request<{ message: string; career: Career }>('/admin/careers', {
      method: 'POST',
      body: JSON.stringify(career)
    }).then(res => res.career),

  adminUpdateCareer: (id: string, career: Partial<Career>) =>
    request<{ message: string; career: Career }>(`/admin/careers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(career)
    }),
  updateAdminCareer: (id: string, career: Partial<Career>) =>
    request<{ message: string; career: Career }>(`/admin/careers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(career)
    }).then(res => res.career),

  adminDeleteCareer: (id: string) =>
    request<{ message: string }>(`/admin/careers/${id}`, { method: 'DELETE' }),
  deleteAdminCareer: (id: string) =>
    request<{ message: string }>(`/admin/careers/${id}`, { method: 'DELETE' }),

  adminAddSkill: (skill: { name: string; category: string }) =>
    request<{ message: string }>('/admin/skills', {
      method: 'POST',
      body: JSON.stringify(skill)
    }),
  createAdminSkill: (skill: { name: string; category: string }) =>
    request<{ message: string }>('/admin/skills', {
      method: 'POST',
      body: JSON.stringify(skill)
    }).then(() => skill),

  adminDeleteSkill: (name: string) =>
    request<{ message: string }>(`/admin/skills/${encodeURIComponent(name)}`, { method: 'DELETE' }),
  deleteAdminSkill: (name: string) =>
    request<{ message: string }>(`/admin/skills/${encodeURIComponent(name)}`, { method: 'DELETE' }),

  adminCreateResource: (resource: Partial<Resource>) =>
    request<{ message: string; resource: Resource }>('/admin/resources', {
      method: 'POST',
      body: JSON.stringify(resource)
    }),
  createAdminResource: (resource: Partial<Resource>) =>
    request<{ message: string; resource: Resource }>('/admin/resources', {
      method: 'POST',
      body: JSON.stringify(resource)
    }).then(res => res.resource),

  adminUpdateResource: (id: string, resource: Partial<Resource>) =>
    request<{ message: string; resource: Resource }>(`/admin/resources/${id}`, {
      method: 'PUT',
      body: JSON.stringify(resource)
    }),
  updateAdminResource: (id: string, resource: Partial<Resource>) =>
    request<{ message: string; resource: Resource }>(`/admin/resources/${id}`, {
      method: 'PUT',
      body: JSON.stringify(resource)
    }).then(res => res.resource),

  adminDeleteResource: (id: string) =>
    request<{ message: string }>(`/admin/resources/${id}`, { method: 'DELETE' }),
  deleteAdminResource: (id: string) =>
    request<{ message: string }>(`/admin/resources/${id}`, { method: 'DELETE' }),

  createAdminQuestion: (question: Partial<AssessmentQuestion>) =>
    request<{ message: string; question: AssessmentQuestion }>('/admin/questions', {
      method: 'POST',
      body: JSON.stringify(question)
    }).then(res => res.question),

  updateAdminQuestion: (id: string, question: Partial<AssessmentQuestion>) =>
    request<{ message: string; question: AssessmentQuestion }>(`/admin/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(question)
    }).then(res => res.question),

  deleteAdminQuestion: (id: string) =>
    request<{ message: string }>(`/admin/questions/${id}`, { method: 'DELETE' }),

  getDatabaseStatus: () =>
    request<{
      mode: 'mongodb' | 'file';
      connectionStatus: string;
      syncStatus: string;
      lastSyncAt: string | null;
      lastError: string | null;
      pendingChangesCount: number;
      mongoUri: string;
      databaseName: string;
      reconnectAttempts: number;
    }>('/admin/database/status'),

  triggerDatabaseSync: () =>
    request<{
      message: string;
      result: { success: boolean; syncedItems: number; error?: string };
    }>('/admin/database/sync', { method: 'POST' })
};
