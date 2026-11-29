export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface StudentSkill {
  name: string;
  level: SkillLevel;
}

export interface StudentEducation {
  level: string; // e.g. "Undergraduate", "Postgraduate", "High School"
  degree: string; // e.g. "B.Tech", "B.Sc", "BBA", "B.Com"
  branch: string; // e.g. "Computer Science", "Information Technology", "Mechanical"
  college: string;
  graduationYear: number;
  academicInterests?: string[];
}

export interface CareerPreferences {
  preferredDomains: string[];
  workStyle: 'Remote' | 'Hybrid' | 'On-site' | 'Flexible' | 'Onsite' | string;
  industryPreferences?: string[];
  careerGoals: string;
  learningPreference?: 'Hands-on Projects' | 'Video Courses' | 'Documentation & Books' | 'Structured Bootcamps';
  timeline?: string;
  salaryExpectation?: string;
}

export interface StudentProfile {
  userId: string;
  bio: string;
  location: string;
  education: StudentEducation;
  skills: StudentSkill[];
  interests: string[];
  careerPreferences: CareerPreferences;
  targetCareerId?: string;
  completedOnboarding: boolean;
  profileStrength: number;
}

export type CareerCategory = 'Technology' | 'Data' | 'Design' | 'Business' | 'Finance' | 'Research';

export interface RequiredSkill {
  name: string;
  importance: 'critical' | 'important' | 'nice-to-have' | 'High' | 'Medium' | 'Low';
  minimumLevel: SkillLevel;
}

export interface Career {
  id: string;
  title: string;
  category: CareerCategory;
  description: string;
  overview: string;
  salaryRange: string;
  jobGrowth: string;
  averageSalary?: string;
  jobOutlook?: string;
  difficulty: 'Beginner-Friendly' | 'Moderate' | 'Advanced';
  estimatedEffort: string; // e.g., "3 - 6 months"
  requiredSkills: RequiredSkill[];
  preferredSkills: string[];
  educationFit: string[];
  alignedInterests: string[];
  workStyles: string[];
  typicalLearningPhases: {
    phase: number;
    title: string;
    description: string;
    skills: string[];
  }[];
  relatedCareerIds: string[];
  recommendedResourceIds: string[];
}

export interface CareerMatchResult {
  career: Career;
  matchScore: number; // 0 - 100
  matchTier: 'Strong Match' | 'Good Match' | 'Explore Match';
  whyItMatches: string[];
  strongSkills: string[];
  developingSkills: string[];
  missingSkills: string[];
  scoreBreakdown: {
    interestScore: number;
    skillScore: number;
    educationScore: number;
    preferenceScore: number;
    goalScore: number;
  };
}

export type ResourceType = 'Course' | 'Tutorial' | 'Documentation' | 'Practice' | 'Project' | 'Certification';

export interface Resource {
  id: string;
  title: string;
  provider: string;
  skill: string;
  level: SkillLevel;
  type: ResourceType;
  duration: string;
  isFree: boolean;
  url: string;
  rating: number;
  description: string;
  skillsCovered?: string[];
  estimatedHours?: number;
}

export interface RoadmapItem {
  id: string;
  phase: number;
  phaseTitle: string;
  title: string;
  description: string;
  skill: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  status: 'pending' | 'in-progress' | 'completed';
  completedAt?: string;
  notes?: string;
  resourceId?: string;
}

export interface Roadmap {
  id: string;
  userId: string;
  careerId: string;
  careerTitle: string;
  createdAt: string;
  updatedAt: string;
  items: RoadmapItem[];
  progressPercent: number;
}

export interface AssessmentOption {
  id: string;
  text: string;
  description?: string;
  categoryAffinity?: CareerCategory;
  skillsAssociated?: string[];
  interestsAssociated?: string[];
}

export interface AssessmentQuestion {
  id: string;
  order: number;
  category: string;
  title: string;
  prompt?: string;
  helperText?: string;
  type: 'single' | 'multiple';
  options: AssessmentOption[];
}

export interface AssessmentSubmission {
  userId: string;
  completedAt: string;
  answers: {
    questionId: string;
    selectedOptionIds: string[];
  }[];
}

export interface SavedItem {
  id: string;
  userId: string;
  type: 'career' | 'resource';
  targetId: string;
  savedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  link?: string;
  type: 'assessment' | 'roadmap' | 'profile' | 'resource' | 'general';
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface AdminStats {
  totalStudents: number;
  completedAssessments: number;
  activeRoadmaps: number;
  totalCareers: number;
  totalResources: number;
  totalSkills: number;
  popularCareers: { title: string; count: number }[];
  categoryDistribution: { category: string; count: number }[];
}
