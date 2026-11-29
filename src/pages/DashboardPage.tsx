import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  CareerMatchResult,
  Roadmap,
  RoadmapItem,
  Career,
  ActivityLog
} from '../types';
import {
  Sparkles,
  Compass,
  ArrowRight,
  CheckCircle2,
  Clock,
  BookOpen,
  Split,
  Map,
  Bookmark,
  AlertCircle,
  TrendingUp,
  UserCheck,
  ChevronRight
} from 'lucide-react';
import { ProgressBar } from '../components/common/ProgressBar';
import { CareerCard } from '../components/career/CareerCard';
import { Skeleton } from '../components/common/Skeleton';

interface DashboardPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { user, profile } = useAuth();
  const [recommendations, setRecommendations] = useState<CareerMatchResult[]>([]);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [progressData, setProgressData] = useState<any>(null);
  const [completeness, setCompleteness] = useState<{ profileStrength: number; missingItems: string[] }>({
    profileStrength: profile?.profileStrength || 75,
    missingItems: []
  });
  const [savedItems, setSavedItems] = useState<{ savedCareers: any[]; savedResources: any[] }>({
    savedCareers: [],
    savedResources: []
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [recs, road, prog, comp, saved] = await Promise.all([
          api.getRecommendations(),
          api.getRoadmap(),
          api.getProgress(),
          api.getProfileCompleteness(),
          api.getSaved()
        ]);
        setRecommendations(recs);
        setRoadmap(road);
        setProgressData(prog);
        setCompleteness(comp);
        setSavedItems(saved);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  const nextRoadmapItem = roadmap?.items.find(
    i => i.status === 'in-progress' || i.status === 'pending'
  );

  const handleToggleSave = async (careerId: string) => {
    try {
      const res = await api.toggleSaved('career', careerId);
      const savedRes = await api.getSaved();
      setSavedItems(savedRes);
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  const isSavedCareer = (id: string) => (savedItems.savedCareers || []).some(c => c?.id === id);

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* 1. Welcome Greeting & Profile Strength Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {getTimeGreeting()}, {user?.name?.split(' ')[0] || 'Student'} 👋
            </h1>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
              {profile?.education?.degree || 'Undergraduate'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
            Here is your daily snapshot of career compatibility, active learning milestones, and skill progression.
          </p>
        </div>

        {/* Profile Strength Widget */}
        <div className="w-full lg:w-72 bg-slate-50 p-4 rounded-xl border border-slate-200/80 shrink-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>Profile Strength</span>
            </span>
            <span className="text-xs font-bold text-indigo-700">{completeness.profileStrength}%</span>
          </div>
          <ProgressBar
            value={completeness.profileStrength}
            showValueText={false}
            size="sm"
            variant={completeness.profileStrength >= 80 ? 'emerald' : 'indigo'}
          />
          {completeness.missingItems.length > 0 ? (
            <button
              onClick={() => onNavigate('profile')}
              className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium mt-2 flex items-center gap-1"
            >
              <span>+ {completeness.missingItems[0]}</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          ) : (
            <span className="text-[11px] text-emerald-700 font-medium mt-1.5 block">
              ✓ Profile fully optimized
            </span>
          )}
        </div>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Target Career
          </span>
          <p className="text-base font-bold text-slate-900 mt-1 truncate">
            {roadmap?.careerTitle || 'Explore Matches'}
          </p>
          <button
            onClick={() => onNavigate('matches')}
            className="text-[11px] text-indigo-600 hover:text-indigo-700 font-semibold mt-2 flex items-center gap-1"
          >
            <span>Change target</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Roadmap Progress
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-extrabold text-slate-900">
              {roadmap?.progressPercent || 0}%
            </span>
            <span className="text-xs text-slate-400">
              ({progressData?.completedTasksCount || 0}/{progressData?.totalTasksCount || 0} tasks)
            </span>
          </div>
          <ProgressBar value={roadmap?.progressPercent || 0} size="sm" showValueText={false} className="mt-2" />
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Verified Skills
          </span>
          <p className="text-xl font-extrabold text-slate-900 mt-1">
            {profile?.skills.length || 0}
          </p>
          <button
            onClick={() => onNavigate('profile')}
            className="text-[11px] text-indigo-600 hover:text-indigo-700 font-semibold mt-2 flex items-center gap-1"
          >
            <span>Manage skills</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Career Aptitude
          </span>
          <p className="text-base font-bold text-slate-900 mt-1">
            {progressData?.hasCompletedAssessment ? 'Completed 🎯' : 'Pending'}
          </p>
          <button
            onClick={() => onNavigate('assessment')}
            className="text-[11px] text-indigo-600 hover:text-indigo-700 font-semibold mt-2 flex items-center gap-1"
          >
            <span>{progressData?.hasCompletedAssessment ? 'Retake test' : 'Take 5-min test'}</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* 3. Continue Learning: Next Active Roadmap Task */}
      {nextRoadmapItem && (
        <div className="bg-indigo-50/60 rounded-2xl border border-indigo-100 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Map className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                  Phase {nextRoadmapItem.phase} • Next Priority
                </span>
                <span className="text-xs text-indigo-600 font-semibold">
                  ~{nextRoadmapItem.estimatedHours} hours
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-1">{nextRoadmapItem.title}</h3>
              <p className="text-xs text-slate-600 mt-0.5 max-w-xl">{nextRoadmapItem.description}</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('roadmap')}
            className="shrink-0 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <span>Continue Learning</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4. Top Recommended Career Matches */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Top Career Matches For You</h2>
            <p className="text-xs text-slate-500">
              Calculated using your education, skills, interests, and stated preferences
            </p>
          </div>
          <button
            onClick={() => onNavigate('matches')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            <span>View all matches</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendations.slice(0, 3).map(rec => (
            <CareerCard
              key={rec.career.id}
              career={rec.career}
              matchResult={rec}
              isSaved={isSavedCareer(rec.career.id)}
              onToggleSave={handleToggleSave}
              onSelect={id => onNavigate('career-detail', { careerId: id })}
              onAnalyzeSkillGap={id => onNavigate('skill-gap', { careerId: id })}
            />
          ))}
        </div>
      </div>

      {/* 5. Bottom Two-Column: Saved Quick Access & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Saved Careers Quick Access */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-amber-500" />
              <span>Saved Career Bookmarks ({savedItems.savedCareers.length})</span>
            </h3>
            <button
              onClick={() => onNavigate('saved')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
            </button>
          </div>

          {savedItems.savedCareers.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-6 text-center">
              No saved careers yet. Bookmark careers from your matches to track them here!
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {savedItems.savedCareers.slice(0, 3).map(c => (
                <div
                  key={c.id}
                  className="py-3 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg transition-colors"
                >
                  <div>
                    <h4
                      onClick={() => onNavigate('career-detail', { careerId: c.id })}
                      className="text-xs font-bold text-slate-800 hover:text-indigo-600 cursor-pointer"
                    >
                      {c.title}
                    </h4>
                    <span className="text-[11px] text-slate-400">
                      {c.category} • {c.salaryRange || c.averageSalary || '$75,000 - $110,000'}
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigate('skill-gap', { careerId: c.id })}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Compare Gap
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity Timeline */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>Recent Activity</span>
          </h3>

          <div className="space-y-3">
            {(!progressData?.recentActivity || progressData.recentActivity.length === 0) ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">No recent activity.</p>
            ) : (
              progressData.recentActivity.slice(0, 4).map((log: ActivityLog) => (
                <div key={log.id} className="text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">{log.action}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{log.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
