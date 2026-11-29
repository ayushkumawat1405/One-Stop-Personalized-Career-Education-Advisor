import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../services/api';
import { Career, Resource, User, StudentProfile, AssessmentQuestion, Roadmap } from '../types';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Skeleton } from '../components/common/Skeleton';
import {
  ShieldCheck,
  Users,
  Briefcase,
  Code,
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  TrendingUp,
  Search,
  ExternalLink,
  ClipboardCheck,
  CheckCircle2,
  GraduationCap,
  Filter,
  Download,
  Eye,
  Award,
  Lock,
  Layers,
  Sparkles,
  MapPin,
  Calendar,
  BookMarked
} from 'lucide-react';

interface AdminDashboardPageProps {
  onNavigate: (page: string) => void;
  currentPage?: string;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate, currentPage }) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'careers' | 'skills' | 'resources' | 'students' | 'assessments'>('analytics');
  const [analytics, setAnalytics] = useState<any>(null);
  const [careers, setCareers] = useState<Career[]>([]);
  const [skills, setSkills] = useState<{ name: string; category: string }[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [students, setStudents] = useState<{ user: User; profile?: StudentProfile; roadmap?: Roadmap }[]>([]);
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter States
  const [careerSearch, setCareerSearch] = useState('');
  const [careerCategoryFilter, setCareerCategoryFilter] = useState('All');

  const [skillSearch, setSkillSearch] = useState('');
  const [skillCategoryFilter, setSkillCategoryFilter] = useState('All');

  const [resourceSearch, setResourceSearch] = useState('');
  const [resourceCostFilter, setResourceCostFilter] = useState<'All' | 'Free' | 'Paid'>('All');

  const [studentSearch, setStudentSearch] = useState('');
  const [questionSearch, setQuestionSearch] = useState('');

  // Selected Student for Detail Modal
  const [selectedStudent, setSelectedStudent] = useState<{ user: User; profile?: StudentProfile; roadmap?: Roadmap } | null>(null);

  // Sync tab with navigation page
  useEffect(() => {
    if (!currentPage) return;
    if (currentPage === 'admin-careers') setActiveTab('careers');
    else if (currentPage === 'admin-skills') setActiveTab('skills');
    else if (currentPage === 'admin-resources') setActiveTab('resources');
    else if (currentPage === 'admin-students') setActiveTab('students');
    else if (currentPage === 'admin-assessments') setActiveTab('assessments');
    else if (currentPage === 'admin-dashboard') setActiveTab('analytics');
  }, [currentPage]);

  // Modal states for CRUD
  const [careerModalOpen, setCareerModalOpen] = useState(false);
  const [editingCareer, setEditingCareer] = useState<Partial<Career> | null>(null);

  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Frontend');

  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [newResource, setNewResource] = useState<Partial<Resource>>({
    title: '',
    provider: 'Coursera',
    url: 'https://example.com',
    type: 'Course',
    level: 'Beginner',
    skill: 'Python',
    duration: '12 hours',
    isFree: true,
    rating: 4.8
  });

  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [newQuestion, setNewQuestion] = useState<Partial<AssessmentQuestion>>({
    title: '',
    category: 'Technology',
    helperText: '',
    type: 'single',
    options: [
      { id: 'opt-1', text: 'Strongly Agree', categoryAffinity: 'Technology' },
      { id: 'opt-2', text: 'Agree', categoryAffinity: 'Technology' },
      { id: 'opt-3', text: 'Neutral', categoryAffinity: 'Data' },
      { id: 'opt-4', text: 'Disagree', categoryAffinity: 'Business' }
    ]
  });

  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'career' | 'skill' | 'resource' | 'question';
    id: string;
    title: string;
  } | null>(null);

  const [exportNotice, setExportNotice] = useState(false);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [a, c, sk, r, st, qList] = await Promise.all([
          api.getAdminAnalytics(),
          api.getCareers(),
          api.getSkillsList(),
          api.getResources(),
          api.getAdminStudents(),
          api.getAssessmentQuestions()
        ]);
        setAnalytics(a);
        setCareers(c);
        setSkills(sk);
        setResources(r);
        setStudents(st);
        setQuestions(qList);
      } catch (err) {
        console.error('Failed to load admin data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Filtered lists
  const filteredCareers = useMemo(() => {
    return careers.filter(c => {
      const matchesSearch =
        c.title.toLowerCase().includes(careerSearch.toLowerCase()) ||
        c.description.toLowerCase().includes(careerSearch.toLowerCase());
      const matchesCat = careerCategoryFilter === 'All' || c.category === careerCategoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [careers, careerSearch, careerCategoryFilter]);

  const filteredSkills = useMemo(() => {
    return skills.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(skillSearch.toLowerCase());
      const matchesCat = skillCategoryFilter === 'All' || s.category === skillCategoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [skills, skillSearch, skillCategoryFilter]);

  const filteredResources = useMemo(() => {
    return resources.filter(r => {
      const matchesSearch =
        r.title.toLowerCase().includes(resourceSearch.toLowerCase()) ||
        (r.skill && r.skill.toLowerCase().includes(resourceSearch.toLowerCase())) ||
        (r.provider && r.provider.toLowerCase().includes(resourceSearch.toLowerCase()));
      const matchesCost =
        resourceCostFilter === 'All' ||
        (resourceCostFilter === 'Free' ? r.isFree : !r.isFree);
      return matchesSearch && matchesCost;
    });
  }, [resources, resourceSearch, resourceCostFilter]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const q = studentSearch.toLowerCase();
      const name = s.user?.name?.toLowerCase() || '';
      const email = s.user?.email?.toLowerCase() || '';
      const college = s.profile?.education?.college?.toLowerCase() || '';
      const degree = s.profile?.education?.degree?.toLowerCase() || '';
      return name.includes(q) || email.includes(q) || college.includes(q) || degree.includes(q);
    });
  }, [students, studentSearch]);

  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const matchesSearch =
        q.title.toLowerCase().includes(questionSearch.toLowerCase()) ||
        q.category.toLowerCase().includes(questionSearch.toLowerCase());
      return matchesSearch;
    });
  }, [questions, questionSearch]);

  // Handle Career Save
  const handleSaveCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCareer) return;

    try {
      if (editingCareer.id) {
        const updated = await api.updateAdminCareer(editingCareer.id, editingCareer);
        setCareers(prev => prev.map(c => (c.id === updated.id ? updated : c)));
      } else {
        const created = await api.createAdminCareer(editingCareer);
        setCareers(prev => [...prev, created]);
      }
      setCareerModalOpen(false);
      setEditingCareer(null);
    } catch (err) {
      console.error('Failed to save career:', err);
    }
  };

  // Handle Add Skill
  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    try {
      const added = await api.createAdminSkill({ name: newSkillName.trim(), category: newSkillCategory });
      setSkills(prev => [...prev, added]);
      setSkillModalOpen(false);
      setNewSkillName('');
    } catch (err) {
      console.error('Failed to add skill:', err);
    }
  };

  // Handle Add Resource
  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResource.title) return;
    try {
      const created = await api.createAdminResource(newResource);
      setResources(prev => [...prev, created]);
      setResourceModalOpen(false);
    } catch (err) {
      console.error('Failed to create resource:', err);
    }
  };

  // Handle Add Question
  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.title) return;
    try {
      const created = await api.createAdminQuestion(newQuestion);
      setQuestions(prev => [...prev, created]);
      setQuestionModalOpen(false);
      setNewQuestion({
        title: '',
        category: 'Technology',
        helperText: '',
        type: 'single',
        options: [
          { id: 'opt-1', text: 'Strongly Agree', categoryAffinity: 'Technology' },
          { id: 'opt-2', text: 'Agree', categoryAffinity: 'Technology' },
          { id: 'opt-3', text: 'Neutral', categoryAffinity: 'Data' },
          { id: 'opt-4', text: 'Disagree', categoryAffinity: 'Business' }
        ]
      });
    } catch (err) {
      console.error('Failed to create question:', err);
    }
  };

  // Handle Delete Confirmation
  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      if (deleteConfirm.type === 'career') {
        await api.deleteAdminCareer(deleteConfirm.id);
        setCareers(prev => prev.filter(c => c.id !== deleteConfirm.id));
      } else if (deleteConfirm.type === 'skill') {
        await api.deleteAdminSkill(deleteConfirm.id);
        setSkills(prev => prev.filter(s => s.name !== deleteConfirm.id));
      } else if (deleteConfirm.type === 'resource') {
        await api.deleteAdminResource(deleteConfirm.id);
        setResources(prev => prev.filter(r => r.id !== deleteConfirm.id));
      } else if (deleteConfirm.type === 'question') {
        await api.deleteAdminQuestion(deleteConfirm.id);
        setQuestions(prev => prev.filter(q => q.id !== deleteConfirm.id));
      }
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handleExportData = () => {
    const dataSummary = {
      exportedAt: new Date().toISOString(),
      admin: 'Admin@gmail.com',
      totalStudents: students.length,
      totalCareers: careers.length,
      totalSkills: skills.length,
      totalResources: resources.length,
      totalQuestions: questions.length,
      analytics
    };
    const blob = new Blob([JSON.stringify(dataSummary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pathpilot-admin-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 3000);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-28 rounded-2xl" />
        <div className="grid grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Admin Identity & Security Clearance Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 flex items-center gap-1.5 shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Admin Console</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active Session: Admin@gmail.com
              </span>
              <span className="text-xs text-slate-400 hidden md:inline">• Master Privileges</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
              PathPilot Administrator Panel
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Full control over student directories, career taxonomy, roadmaps, curated resources, and aptitude assessment question bank.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              onClick={handleExportData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors cursor-pointer shadow-2xs"
              title="Download platform statistics and telemetry as JSON"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Export Telemetry</span>
            </button>
          </div>
        </div>

        {exportNotice && (
          <div className="mt-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Platform telemetry snapshot exported successfully!</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'analytics', label: 'Analytics Overview', icon: TrendingUp },
            { id: 'students', label: `Student Directory (${students.length})`, icon: Users },
            { id: 'careers', label: `Careers Taxonomy (${careers.length})`, icon: Briefcase },
            { id: 'skills', label: `Skills Registry (${skills.length})`, icon: Code },
            { id: 'resources', label: `Curated Resources (${resources.length})`, icon: BookOpen },
            { id: 'assessments', label: `Question Bank (${questions.length})`, icon: ClipboardCheck }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-bold uppercase tracking-wider">Registered Students</span>
                <Users className="w-4 h-4 text-indigo-600" />
              </div>
              <p className="text-3xl font-black text-slate-900 mt-2">{analytics.totalStudents}</p>
              <span className="text-[11px] text-slate-500 mt-1 block">Active user accounts</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-bold uppercase tracking-wider">Catalog Careers</span>
                <Briefcase className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-3xl font-black text-slate-900 mt-2">{analytics.totalCareers}</p>
              <span className="text-[11px] text-slate-500 mt-1 block">Curated job roles</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-bold uppercase tracking-wider">Skills Mapped</span>
                <Code className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-black text-slate-900 mt-2">{analytics.totalSkills}</p>
              <span className="text-[11px] text-slate-500 mt-1 block">Across tech & business</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-bold uppercase tracking-wider">Active Roadmaps</span>
                <TrendingUp className="w-4 h-4 text-violet-600" />
              </div>
              <p className="text-3xl font-black text-slate-900 mt-2">{analytics.activeRoadmaps ?? analytics.activeRoadmapsCount ?? 0}</p>
              <span className="text-[11px] text-slate-500 mt-1 block">Guided learning plans</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
                <span>Top Target Career Aspirations</span>
                <Sparkles className="w-4 h-4 text-indigo-600" />
              </h3>
              <div className="space-y-3">
                {(analytics.popularCareers || []).map((item: any, idx: number) => {
                  const careerTitle = item.title || item.careerTitle || `Career ${idx + 1}`;
                  return (
                    <div key={`${careerTitle}-${idx}`} className="flex items-center justify-between text-xs p-2.5 bg-slate-50 rounded-xl border border-slate-200/60">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-slate-900">{careerTitle}</span>
                      </div>
                      <span className="font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full text-[11px] border border-indigo-100">
                        {item.count} learners
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
                <span>Core System Health & Clearance</span>
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </h3>
              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="font-medium">Administrator Email:</span>
                  <span className="font-bold font-mono text-slate-900 bg-slate-100 px-2 py-0.5 rounded">Admin@gmail.com</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="font-medium">Access Control (RBAC):</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Enforced (JWT Verified)
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="font-medium">Data Storage & Audit:</span>
                  <span className="font-bold text-emerald-700">Atomic File / Persistent Sync</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="font-medium">Recommendation Engine:</span>
                  <span className="font-bold text-emerald-700">Operational (16-Point Aptitude Matrix)</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="font-medium">Average Roadmap Completion:</span>
                  <span className="font-extrabold text-indigo-600">{analytics.averageRoadmapProgress || 60}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STUDENTS DIRECTORY */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={studentSearch}
                onChange={e => setStudentSearch(e.target.value)}
                placeholder="Search students by name, email, degree or college..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs font-medium"
              />
            </div>
            <span className="text-xs font-bold text-slate-500 self-center">
              Showing {filteredStudents.length} of {students.length} students
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-bold">
                  <tr>
                    <th className="p-3.5">Student Account</th>
                    <th className="p-3.5">Education / College</th>
                    <th className="p-3.5">Target Career</th>
                    <th className="p-3.5">Skills Count</th>
                    <th className="p-3.5">Profile Strength</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No students matching "{studentSearch}" found.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s, idx) => (
                      <tr key={s.user?.id || `student-${idx}`} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0">
                              {s.user.name?.charAt(0) || 'S'}
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold text-slate-900 block truncate">{s.user.name}</span>
                              <span className="text-[11px] text-slate-500 truncate block">{s.user.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 text-slate-600">
                          <span className="font-medium text-slate-800">{s.profile?.education?.degree || 'Undergraduate'}</span>
                          <span className="block text-[11px] text-slate-400 truncate max-w-[200px]">
                            {s.profile?.education?.college || 'College not set'}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 inline-block">
                            {s.profile?.careerPreferences?.preferredDomains?.[0] || 'Exploring'}
                          </span>
                        </td>
                        <td className="p-3.5 font-bold text-slate-800">
                          {s.profile?.skills?.length || 0} skills
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-indigo-700">
                              {s.profile?.profileStrength || 75}%
                            </span>
                            <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-indigo-600 rounded-full"
                                style={{ width: `${s.profile?.profileStrength || 75}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => setSelectedStudent(s)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Profile</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CAREERS TAXONOMY */}
      {activeTab === 'careers' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={careerSearch}
                  onChange={e => setCareerSearch(e.target.value)}
                  placeholder="Search careers by title or description..."
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs font-medium"
                />
              </div>
              <select
                value={careerCategoryFilter}
                onChange={e => setCareerCategoryFilter(e.target.value)}
                className="py-2 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none font-medium shadow-2xs cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Technology">Technology</option>
                <option value="Data & AI">Data & AI</option>
                <option value="Product">Product</option>
                <option value="Design">Design</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Cloud">Cloud</option>
              </select>
            </div>

            <button
              onClick={() => {
                setEditingCareer({
                  title: '',
                  category: 'Technology',
                  description: '',
                  averageSalary: '$90,000 - $120,000',
                  jobOutlook: '+18% (Faster than average)',
                  difficulty: 'Moderate',
                  workStyles: ['Remote', 'Hybrid'],
                  requiredSkills: [
                    { name: 'JavaScript', importance: 'High', minimumLevel: 'Intermediate' }
                  ],
                  typicalLearningPhases: [
                    { phase: 1, title: 'Foundations', description: 'Core building blocks', skills: ['HTML', 'CSS', 'JavaScript'] }
                  ]
                });
                setCareerModalOpen(true);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Career Path</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-bold">
                  <tr>
                    <th className="p-3.5">Title & Description</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Salary Range</th>
                    <th className="p-3.5">Difficulty</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCareers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400">
                        No careers matching search filters.
                      </td>
                    </tr>
                  ) : (
                    filteredCareers.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50/70">
                        <td className="p-3.5">
                          <span className="font-bold text-slate-900 block">{c.title}</span>
                          <span className="text-[11px] text-slate-500 line-clamp-1 max-w-md">{c.description}</span>
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-700 text-[11px]">
                            {c.category}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-700 font-medium">
                          {c.salaryRange || c.averageSalary || '$80,000 - $110,000'}
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold text-[10px]">
                            {c.difficulty || 'Moderate'}
                          </span>
                        </td>
                        <td className="p-3.5 text-right space-x-1">
                          <button
                            onClick={() => {
                              setEditingCareer(c);
                              setCareerModalOpen(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Edit Career Definition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              setDeleteConfirm({
                                type: 'career',
                                id: c.id,
                                title: c.title
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="Delete Career"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SKILLS REGISTRY */}
      {activeTab === 'skills' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={skillSearch}
                  onChange={e => setSkillSearch(e.target.value)}
                  placeholder="Search skills..."
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs font-medium"
                />
              </div>
              <select
                value={skillCategoryFilter}
                onChange={e => setSkillCategoryFilter(e.target.value)}
                className="py-2 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none font-medium shadow-2xs cursor-pointer"
              >
                <option value="All">All Skill Groups</option>
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="Data">Data & Analytics</option>
                <option value="Cloud">Cloud & DevOps</option>
                <option value="Product">Product & Design</option>
                <option value="Soft Skills">Soft Skills</option>
              </select>
            </div>

            <button
              onClick={() => setSkillModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Skill</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredSkills.map((s, idx) => (
              <div
                key={`${s.name}-${s.category}-${idx}`}
                className="p-3.5 bg-white rounded-xl border border-slate-200/80 flex items-center justify-between text-xs shadow-2xs hover:border-slate-300 transition-colors"
              >
                <div>
                  <span className="font-bold text-slate-900 block">{s.name}</span>
                  <span className="text-[10px] font-medium text-slate-400">{s.category}</span>
                </div>
                <button
                  onClick={() =>
                    setDeleteConfirm({
                      type: 'skill',
                      id: s.name,
                      title: s.name
                    })
                  }
                  className="text-slate-300 hover:text-rose-600 p-1 rounded hover:bg-rose-50 cursor-pointer"
                  title="Remove Skill"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: RESOURCES MANAGEMENT */}
      {activeTab === 'resources' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={resourceSearch}
                  onChange={e => setResourceSearch(e.target.value)}
                  placeholder="Search resources by title, provider or skill..."
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs font-medium"
                />
              </div>
              <select
                value={resourceCostFilter}
                onChange={e => setResourceCostFilter(e.target.value as any)}
                className="py-2 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none font-medium shadow-2xs cursor-pointer"
              >
                <option value="All">All Costs</option>
                <option value="Free">Free Only</option>
                <option value="Paid">Paid / Cert</option>
              </select>
            </div>

            <button
              onClick={() => setResourceModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Learning Resource</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-bold">
                  <tr>
                    <th className="p-3.5">Title & Skill</th>
                    <th className="p-3.5">Provider</th>
                    <th className="p-3.5">Format</th>
                    <th className="p-3.5">Cost</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredResources.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400">
                        No resources matching filters.
                      </td>
                    </tr>
                  ) : (
                    filteredResources.map((r, idx) => (
                      <tr key={r.id || `resource-${idx}`} className="hover:bg-slate-50/70">
                        <td className="p-3.5">
                          <span className="font-bold text-slate-900 block">{r.title}</span>
                          <span className="text-[10px] text-slate-400">{r.skill || 'General'}</span>
                        </td>
                        <td className="p-3.5 text-slate-600">{r.provider}</td>
                        <td className="p-3.5 text-slate-600">{r.type}</td>
                        <td className="p-3.5">
                          <span
                            className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                              r.isFree ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {r.isFree ? 'Free' : 'Paid'}
                          </span>
                        </td>
                        <td className="p-3.5 text-right space-x-1">
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-slate-400 hover:text-indigo-600 inline-block rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Open Course Link"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() =>
                              setDeleteConfirm({
                                type: 'resource',
                                id: r.id,
                                title: r.title
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="Delete Resource"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: ASSESSMENTS QUESTION BANK */}
      {activeTab === 'assessments' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={questionSearch}
                onChange={e => setQuestionSearch(e.target.value)}
                placeholder="Search diagnostic questions..."
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs font-medium"
              />
            </div>

            <button
              onClick={() => setQuestionModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Question</span>
            </button>
          </div>

          <div className="space-y-3">
            {filteredQuestions.map((q, idx) => (
              <div key={q.id || `question-${idx}`} className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                        Q{q.order || idx + 1}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">{q.category}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{q.title}</h4>
                    {q.helperText && <p className="text-xs text-slate-500 mt-0.5">{q.helperText}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {q.type === 'single' ? 'Single Choice' : 'Multi-Select'}
                    </span>
                    <button
                      onClick={() =>
                        setDeleteConfirm({
                          type: 'question',
                          id: q.id,
                          title: q.title
                        })
                      }
                      className="text-slate-300 hover:text-rose-600 p-1 rounded hover:bg-rose-50 cursor-pointer"
                      title="Delete Question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  {q.options.map(opt => (
                    <div key={opt.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/70 text-xs">
                      <span className="font-semibold text-slate-800 block">{opt.text}</span>
                      {opt.categoryAffinity && (
                        <span className="text-[10px] text-indigo-600 font-medium mt-0.5 block">
                          Affinity: {opt.categoryAffinity}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Student Detail Modal */}
      <Modal
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.user?.name || 'Student Profile'}
        subtitle={selectedStudent?.user?.email}
        maxWidth="lg"
      >
        {selectedStudent && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Degree & College</span>
                <p className="font-bold text-slate-900 mt-0.5">
                  {selectedStudent.profile?.education?.degree || 'Undergraduate'} ({selectedStudent.profile?.education?.branch || 'General'})
                </p>
                <p className="text-slate-600">{selectedStudent.profile?.education?.college || 'College not provided'}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Graduation & Location</span>
                <p className="font-bold text-slate-900 mt-0.5">Class of {selectedStudent.profile?.education?.graduationYear || 2026}</p>
                <p className="text-slate-600">{selectedStudent.profile?.location || 'India'}</p>
              </div>
            </div>

            {selectedStudent.profile?.bio && (
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Student Bio</span>
                <p className="text-slate-700 mt-1 p-3 bg-white border border-slate-200 rounded-lg leading-relaxed">
                  {selectedStudent.profile.bio}
                </p>
              </div>
            )}

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Self-Reported Skills</span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {(selectedStudent.profile?.skills || []).map((sk, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 font-semibold">
                    {sk.name} • {sk.level}
                  </span>
                ))}
              </div>
            </div>

            {selectedStudent.roadmap && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Active Roadmap Tasks</span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {((selectedStudent.roadmap.items || (selectedStudent.roadmap as any).tasks || []) as any[]).map((t: any, i: number) => {
                    const isDone = t.status === 'completed' || t.completed === true;
                    return (
                      <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/60">
                        <span className="font-medium text-slate-800">{t.title}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isDone ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {isDone ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Career CRUD Modal */}
      <Modal
        isOpen={careerModalOpen}
        onClose={() => setCareerModalOpen(false)}
        title={editingCareer?.id ? 'Edit Career Definition' : 'Add New Career Path'}
        maxWidth="lg"
      >
        {editingCareer && (
          <form onSubmit={handleSaveCareer} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Career Title</label>
              <input
                type="text"
                required
                value={editingCareer.title || ''}
                onChange={e => setEditingCareer({ ...editingCareer, title: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={editingCareer.category || 'Technology'}
                  onChange={e => setEditingCareer({ ...editingCareer, category: e.target.value as any })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="Technology">Technology</option>
                  <option value="Data & AI">Data & AI</option>
                  <option value="Product">Product</option>
                  <option value="Design">Design</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Cloud">Cloud</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Entry Difficulty</label>
                <select
                  value={editingCareer.difficulty || 'Medium'}
                  onChange={e => setEditingCareer({ ...editingCareer, difficulty: e.target.value as any })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Salary Range</label>
              <input
                type="text"
                value={editingCareer.averageSalary || ''}
                onChange={e => setEditingCareer({ ...editingCareer, averageSalary: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={editingCareer.description || ''}
                onChange={e => setEditingCareer({ ...editingCareer, description: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCareerModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold shadow-xs hover:bg-indigo-700 cursor-pointer"
              >
                Save Career
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Add Skill Modal */}
      <Modal
        isOpen={skillModalOpen}
        onClose={() => setSkillModalOpen(false)}
        title="Add Skill to Taxonomy"
        maxWidth="sm"
      >
        <form onSubmit={handleAddSkill} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Skill Name</label>
            <input
              type="text"
              required
              value={newSkillName}
              onChange={e => setNewSkillName(e.target.value)}
              placeholder="e.g. PyTorch, Rust, Kubernetes..."
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Category</label>
            <input
              type="text"
              required
              value={newSkillCategory}
              onChange={e => setNewSkillCategory(e.target.value)}
              placeholder="e.g. Backend, AI / ML, Cloud..."
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSkillModalOpen(false)}
              className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg font-bold shadow-xs hover:bg-indigo-700 cursor-pointer"
            >
              Add Skill
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Resource Modal */}
      <Modal
        isOpen={resourceModalOpen}
        onClose={() => setResourceModalOpen(false)}
        title="Add Curated Learning Resource"
        maxWidth="md"
      >
        <form onSubmit={handleAddResource} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Title</label>
            <input
              type="text"
              required
              value={newResource.title || ''}
              onChange={e => setNewResource({ ...newResource, title: e.target.value })}
              placeholder="e.g. CS50: Introduction to Computer Science"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Provider</label>
              <input
                type="text"
                value={newResource.provider || ''}
                onChange={e => setNewResource({ ...newResource, provider: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">URL</label>
              <input
                type="url"
                value={newResource.url || ''}
                onChange={e => setNewResource({ ...newResource, url: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Target Skill</label>
              <input
                type="text"
                required
                value={newResource.skill || ''}
                onChange={e => setNewResource({ ...newResource, skill: e.target.value })}
                placeholder="e.g. Python, SQL..."
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Format Type</label>
              <select
                value={newResource.type || 'Course'}
                onChange={e => setNewResource({ ...newResource, type: e.target.value as any })}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="Course">Course</option>
                <option value="Tutorial">Tutorial</option>
                <option value="Documentation">Documentation</option>
                <option value="Practice">Practice</option>
                <option value="Certification">Certification</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isFreeCheckbox"
              checked={newResource.isFree}
              onChange={e => setNewResource({ ...newResource, isFree: e.target.checked })}
              className="rounded text-indigo-600"
            />
            <label htmlFor="isFreeCheckbox" className="font-bold text-slate-700">
              Free Course / Resource
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setResourceModalOpen(false)}
              className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg font-bold shadow-xs hover:bg-indigo-700 cursor-pointer"
            >
              Add Resource
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Question Modal */}
      <Modal
        isOpen={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
        title="Add Assessment Question"
        maxWidth="md"
      >
        <form onSubmit={handleAddQuestion} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Question Prompt</label>
            <input
              type="text"
              required
              value={newQuestion.title || ''}
              onChange={e => setNewQuestion({ ...newQuestion, title: e.target.value })}
              placeholder="e.g. When facing a complex software bug, what is your initial approach?"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category</label>
              <select
                value={newQuestion.category || 'Technology'}
                onChange={e => setNewQuestion({ ...newQuestion, category: e.target.value as any })}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="Technology">Technology</option>
                <option value="Data & Analytics">Data & Analytics</option>
                <option value="Product & Design">Product & Design</option>
                <option value="Work Style">Work Style</option>
                <option value="Problem Solving">Problem Solving</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Helper Text (Optional)</label>
              <input
                type="text"
                value={newQuestion.helperText || ''}
                onChange={e => setNewQuestion({ ...newQuestion, helperText: e.target.value })}
                placeholder="Clarification or guidance for students"
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setQuestionModalOpen(false)}
              className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg font-bold shadow-xs hover:bg-indigo-700 cursor-pointer"
            >
              Save Question
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleConfirmDelete}
        title={`Delete ${deleteConfirm?.type || 'item'}?`}
        message={`Are you sure you want to delete "${deleteConfirm?.title}"? This cannot be undone.`}
        confirmText="Yes, Delete"
        variant="danger"
      />
    </div>
  );
};
