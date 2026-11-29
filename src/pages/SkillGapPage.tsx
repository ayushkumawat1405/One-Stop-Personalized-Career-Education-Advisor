import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Career, Resource } from '../types';
import { useAuth } from '../context/AuthContext';
import { SkillGapCard } from '../components/career/SkillGapCard';
import { ResourceCard } from '../components/resource/ResourceCard';
import { Skeleton } from '../components/common/Skeleton';
import { Split, Map, BookOpen, ChevronDown, Sparkles } from 'lucide-react';

interface SkillGapPageProps {
  initialCareerId?: string;
  onNavigate: (page: string, params?: any) => void;
}

export const SkillGapPage: React.FC<SkillGapPageProps> = ({ initialCareerId, onNavigate }) => {
  const { profile, updateProfileState } = useAuth();
  const [careers, setCareers] = useState<Career[]>([]);
  const [selectedCareerId, setSelectedCareerId] = useState<string>(
    initialCareerId || profile?.targetCareerId || ''
  );
  const [gapData, setGapData] = useState<{
    careerTitle: string;
    careerId: string;
    readinessPercent: number;
    strongSkills: { name: string; studentLevel: string; requiredLevel: string }[];
    developingSkills: { name: string; studentLevel: string; requiredLevel: string }[];
    toLearnSkills: { name: string; importance: string; requiredLevel: string }[];
    targetedResources: Resource[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);

  useEffect(() => {
    async function loadCareersList() {
      try {
        const allCareers = await api.getCareers();
        setCareers(allCareers);
        if (!selectedCareerId && allCareers.length > 0) {
          setSelectedCareerId(allCareers[0].id);
        }
      } catch (err) {
        console.error('Failed to load careers:', err);
      }
    }
    loadCareersList();
  }, []);

  useEffect(() => {
    if (!selectedCareerId) return;

    async function loadGap() {
      setIsLoading(true);
      try {
        const data = await api.getCareerSkillGap(selectedCareerId);
        setGapData(data);
      } catch (err) {
        console.error('Failed to load skill gap:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadGap();
  }, [selectedCareerId]);

  const handleGenerateRoadmap = async () => {
    if (!selectedCareerId) return;
    setIsGeneratingRoadmap(true);
    try {
      await api.generateRoadmap(selectedCareerId);
      updateProfileState({ targetCareerId: selectedCareerId });
      onNavigate('roadmap');
    } catch (err) {
      console.error('Failed to generate roadmap:', err);
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-5xl mx-auto">
      {/* Header & Career Selector */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                Skills Diagnostic
              </span>
              <span className="text-xs text-slate-400">Benchmarked to hiring standards</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
              Skill Gap Analysis
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
              Compare your existing capabilities with requirements for any career. Discover what you already master, what to level up, and what to study next.
            </p>
          </div>

          {/* Career Picker Dropdown */}
          <div className="sm:w-72">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Select Target Career to Compare:
            </label>
            <select
              value={selectedCareerId}
              onChange={e => setSelectedCareerId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold text-slate-800"
            >
              {careers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.category})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Gap Analysis Output */}
      {isLoading || !gapData ? (
        <div className="space-y-4">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-8">
          <SkillGapCard
            careerTitle={gapData.careerTitle}
            readinessPercent={gapData.readinessPercent}
            strongSkills={gapData.strongSkills}
            developingSkills={gapData.developingSkills}
            toLearnSkills={gapData.toLearnSkills}
            onFindResource={skill => onNavigate('resources', { skill })}
          />

          {/* Action CTA Banner */}
          <div className="bg-indigo-600 text-white rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">
                Turn this gap analysis into a 5-phase plan
              </h3>
              <p className="text-xs text-indigo-100 mt-0.5">
                Generate a personalized step-by-step roadmap specifically prioritizing your developing and missing skills.
              </p>
            </div>
            <button
              onClick={handleGenerateRoadmap}
              disabled={isGeneratingRoadmap}
              className="px-5 py-2.5 bg-white text-indigo-700 hover:bg-slate-50 text-xs font-bold rounded-xl shadow-xs shrink-0 flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Map className="w-4 h-4" />
              <span>{isGeneratingRoadmap ? 'Generating...' : 'Build 5-Phase Roadmap'}</span>
            </button>
          </div>

          {/* Targeted Learning Resources */}
          {gapData.targetedResources.length > 0 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Targeted Learning for Your Identified Gaps
                </h2>
                <p className="text-xs text-slate-500">
                  Recommended courses and tutorials directly addressing your missing and developing skills.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {gapData.targetedResources.map(res => (
                  <ResourceCard key={res.id} resource={res} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
