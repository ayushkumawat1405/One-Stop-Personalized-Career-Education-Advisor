import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Career, Resource, StudentProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  Compass,
  DollarSign,
  TrendingUp,
  Briefcase,
  CheckCircle2,
  CircleDashed,
  ArrowRight,
  Bookmark,
  Sparkles,
  Map,
  BookOpen,
  ArrowLeft
} from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { ResourceCard } from '../components/resource/ResourceCard';
import { Skeleton } from '../components/common/Skeleton';

interface CareerDetailPageProps {
  careerId: string;
  onNavigate: (page: string, params?: any) => void;
}

export const CareerDetailPage: React.FC<CareerDetailPageProps> = ({ careerId, onNavigate }) => {
  const { profile, updateProfileState } = useAuth();
  const [career, setCareer] = useState<Career | null>(null);
  const [relatedCareers, setRelatedCareers] = useState<Career[]>([]);
  const [recommendedResources, setRecommendedResources] = useState<Resource[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [isSettingRoadmap, setIsSettingRoadmap] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCareer() {
      try {
        const [data, saved] = await Promise.all([
          api.getCareerById(careerId),
          api.getSaved()
        ]);
        setCareer(data.career);
        setRelatedCareers(data.relatedCareers);
        setRecommendedResources(data.recommendedResources);
        setIsSaved((saved.savedCareers || []).some(c => c?.id === careerId));
      } catch (err) {
        console.error('Failed to load career detail:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadCareer();
  }, [careerId]);

  const handleToggleSave = async () => {
    if (!career) return;
    try {
      const res = await api.toggleSaved('career', career.id);
      setIsSaved(res.saved);
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  const handleGenerateRoadmap = async () => {
    if (!career) return;
    setIsSettingRoadmap(true);
    try {
      await api.generateRoadmap(career.id);
      updateProfileState({ targetCareerId: career.id });
      onNavigate('roadmap');
    } catch (err) {
      console.error('Failed to generate roadmap:', err);
    } finally {
      setIsSettingRoadmap(false);
    }
  };

  if (isLoading || !career) {
    return (
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const userSkillNames = new Set((profile?.skills || []).map(s => s.name.toLowerCase()));

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-5xl mx-auto">
      {/* Back navigation */}
      <button
        onClick={() => onNavigate('explore-careers')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Career Catalog</span>
      </button>

      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                {career.category}
              </span>
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                {career.difficulty} Entry Level
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {career.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 self-start">
            <button
              onClick={handleToggleSave}
              className={`p-2 rounded-xl border transition-colors ${
                isSaved
                  ? 'bg-amber-50 text-amber-600 border-amber-200'
                  : 'text-slate-400 border-slate-200 hover:bg-slate-50'
              }`}
              title={isSaved ? 'Remove bookmark' : 'Bookmark this career'}
            >
              <Bookmark className="w-5 h-5 fill-current" />
            </button>
            <button
              onClick={handleGenerateRoadmap}
              disabled={isSettingRoadmap}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Map className="w-4 h-4" />
              <span>{isSettingRoadmap ? 'Building...' : 'Set as Target & Generate Roadmap'}</span>
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
          {career.description}
        </p>

        {/* Market Stats */}
        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Average Compensation
            </span>
            <p className="text-sm font-extrabold text-slate-900 mt-0.5">{career.salaryRange || career.averageSalary || '$75,000 - $110,000'}</p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Industry Growth
            </span>
            <p className="text-sm font-extrabold text-slate-900 mt-0.5">{career.jobGrowth || career.jobOutlook || '+18% (Faster than average)'}</p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Work Arrangements
            </span>
            <p className="text-sm font-extrabold text-slate-900 mt-0.5">
              {career.workStyles.join(' / ')}
            </p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Skill Gap Check
            </span>
            <button
              onClick={() => onNavigate('skill-gap', { careerId: career.id })}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 mt-1 block"
            >
              Analyze Your Gap →
            </button>
          </div>
        </div>
      </div>

      {/* Skills Matrix: Have vs Need */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Required Skills Breakdown</h2>
        <p className="text-xs text-slate-500">
          Green checkmarks denote skills you've verified on your profile.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {career.requiredSkills.map(req => {
            const hasSkill = userSkillNames.has(req.name.toLowerCase());
            return (
              <div
                key={req.name}
                className={`p-3.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                  hasSkill
                    ? 'bg-emerald-50/50 border-emerald-200/70'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {hasSkill ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <CircleDashed className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <div>
                    <span className="font-bold text-slate-900 block">{req.name}</span>
                    <span className="text-[10px] text-slate-500">
                      Required Level: {req.minimumLevel}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    req.importance === 'High' || req.importance === 'critical'
                      ? 'bg-rose-50 text-rose-700'
                      : req.importance === 'Medium' || req.importance === 'important'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {req.importance} Priority
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Typical 5-Phase Learning Trajectory */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Typical 5-Phase Learning Path</h2>
            <p className="text-xs text-slate-500">
              The structured progression used by top candidates transitioning into this role.
            </p>
          </div>
          <button
            onClick={handleGenerateRoadmap}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
          >
            Adopt This Roadmap →
          </button>
        </div>

        <div className="space-y-3 pt-2">
          {career.typicalLearningPhases.map(phase => (
            <div
              key={phase.phase}
              className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-start gap-3.5"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {phase.phase}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-900">{phase.title}</h4>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {phase.skills.map(s => (
                    <span
                      key={s}
                      className="text-[10px] font-medium px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Learning Resources */}
      {recommendedResources.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Recommended Courses & Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendedResources.map(r => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        </div>
      )}

      {/* Related Careers */}
      {relatedCareers.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <h2 className="text-base font-bold text-slate-900">Related Career Options</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedCareers.map(rel => (
              <div
                key={rel.id}
                onClick={() => onNavigate('career-detail', { careerId: rel.id })}
                className="p-4 bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-xs cursor-pointer transition-all"
              >
                <span className="text-[10px] font-semibold text-indigo-600 block">{rel.category}</span>
                <h4 className="text-xs font-bold text-slate-900 mt-1">{rel.title}</h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{rel.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
