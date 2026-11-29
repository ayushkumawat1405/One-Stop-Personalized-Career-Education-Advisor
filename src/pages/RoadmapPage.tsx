import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Roadmap, RoadmapItem, Career } from '../types';
import { useAuth } from '../context/AuthContext';
import { RoadmapPhaseCard } from '../components/roadmap/RoadmapPhaseCard';
import { ProgressBar } from '../components/common/ProgressBar';
import { Skeleton } from '../components/common/Skeleton';
import { Modal } from '../components/common/Modal';
import { Map, Sparkles, CheckCircle2, RefreshCw, Compass, ArrowRight, BookOpen } from 'lucide-react';

interface RoadmapPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const RoadmapPage: React.FC<RoadmapPageProps> = ({ onNavigate }) => {
  const { profile, updateProfileState } = useAuth();
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [careers, setCareers] = useState<Career[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSwitchingCareer, setIsSwitchingCareer] = useState(false);
  const [selectedSwitchCareerId, setSelectedSwitchCareerId] = useState('');

  useEffect(() => {
    async function loadRoadmapData() {
      try {
        const [r, allCareers] = await Promise.all([
          api.getRoadmap(),
          api.getCareers()
        ]);
        setRoadmap(r);
        setCareers(allCareers);
        if (r) setSelectedSwitchCareerId(r.careerId);
      } catch (err) {
        console.error('Failed to load roadmap:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadRoadmapData();
  }, []);

  const handleUpdateItemStatus = async (
    itemId: string,
    status: 'pending' | 'in-progress' | 'completed'
  ) => {
    try {
      const res = await api.updateRoadmapItemStatus(itemId, status);
      setRoadmap(res.roadmap);
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleSaveItemNote = async (itemId: string, notes: string) => {
    try {
      await api.updateRoadmapItemNote(itemId, notes);
      setRoadmap(prev => {
        if (!prev) return null;
        return {
          ...prev,
          items: prev.items.map(i => (i.id === itemId ? { ...i, notes } : i))
        };
      });
    } catch (err) {
      console.error('Failed to save note:', err);
    }
  };

  const handleSwitchTargetCareer = async () => {
    if (!selectedSwitchCareerId) return;
    setIsLoading(true);
    try {
      const res = await api.generateRoadmap(selectedSwitchCareerId);
      setRoadmap(res.roadmap);
      updateProfileState({ targetCareerId: selectedSwitchCareerId });
      setIsSwitchingCareer(false);
    } catch (err) {
      console.error('Failed to switch career roadmap:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center py-16 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
          <Map className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">No Active Roadmap Selected</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Choose your target career from recommendations to generate a structured 5-phase learning curriculum.
        </p>
        <button
          onClick={() => onNavigate('matches')}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center gap-2"
        >
          <span>Explore Career Matches</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Group items by phase (1 to 5)
  const phases = [
    { num: 1, title: 'Phase 1: Foundational Theory & Fundamentals' },
    { num: 2, title: 'Phase 2: Core Competencies & Architecture' },
    { num: 3, title: 'Phase 3: Applied Projects & Frameworks' },
    { num: 4, title: 'Phase 4: Advanced Specialization & Optimization' },
    { num: 5, title: 'Phase 5: Portfolio, Interview & Career Readiness' }
  ];

  const completedCount = roadmap.items.filter(i => i.status === 'completed').length;
  const inProgressCount = roadmap.items.filter(i => i.status === 'in-progress').length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                Active Learning Track
              </span>
              <span className="text-xs text-slate-400">Target Career</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
              {roadmap.careerTitle} Roadmap
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              5 progressive phases designed to take you from foundational basics to employment-ready.
            </p>
          </div>

          {/* Switch Career Button */}
          <button
            onClick={() => setIsSwitchingCareer(true)}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl border border-slate-200 flex items-center gap-1.5 transition-colors self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Switch Career Path</span>
          </button>
        </div>

        {/* Progress Metrics Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>Overall Roadmap Completion</span>
              <span className="text-indigo-700 font-extrabold text-sm">{roadmap.progressPercent}%</span>
            </div>
            <ProgressBar
              value={roadmap.progressPercent}
              showValueText={false}
              size="md"
              variant={roadmap.progressPercent >= 75 ? 'emerald' : 'indigo'}
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 text-xs font-medium text-slate-500 pt-2 sm:pt-0">
            <div>
              <span className="text-slate-900 font-bold block">{completedCount}</span>
              <span className="text-[10px]">Completed</span>
            </div>
            <div>
              <span className="text-indigo-600 font-bold block">{inProgressCount}</span>
              <span className="text-[10px]">In-Progress</span>
            </div>
            <div>
              <span className="text-slate-400 font-bold block">{roadmap.items.length - completedCount}</span>
              <span className="text-[10px]">Remaining</span>
            </div>
          </div>
        </div>
      </div>

      {/* The 5 Structured Phase Cards */}
      <div className="space-y-6">
        {phases.map(phase => {
          const phaseItems = roadmap.items.filter(i => i.phase === phase.num);
          if (phaseItems.length === 0) return null;

          return (
            <RoadmapPhaseCard
              key={phase.num}
              phaseNumber={phase.num}
              phaseTitle={phase.title}
              items={phaseItems}
              onUpdateStatus={handleUpdateItemStatus}
              onSaveNote={handleSaveItemNote}
              onViewResource={skill => onNavigate('resources', { skill })}
            />
          );
        })}
      </div>

      {/* Switch Target Career Modal */}
      <Modal
        isOpen={isSwitchingCareer}
        onClose={() => setIsSwitchingCareer(false)}
        title="Switch Target Career Roadmap"
        subtitle="Your completed task milestones will be safely preserved."
        maxWidth="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select New Target Career:
            </label>
            <select
              value={selectedSwitchCareerId}
              onChange={e => setSelectedSwitchCareerId(e.target.value)}
              className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              {careers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.category})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setIsSwitchingCareer(false)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={handleSwitchTargetCareer}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
            >
              Generate New Roadmap
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
