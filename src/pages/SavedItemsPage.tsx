import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Career, Resource } from '../types';
import { CareerCard } from '../components/career/CareerCard';
import { ResourceCard } from '../components/resource/ResourceCard';
import { Skeleton } from '../components/common/Skeleton';
import { Bookmark, Compass, BookOpen } from 'lucide-react';

interface SavedItemsPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const SavedItemsPage: React.FC<SavedItemsPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'careers' | 'resources'>('careers');
  const [savedCareers, setSavedCareers] = useState<any[]>([]);
  const [savedResources, setSavedResources] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadSaved() {
      try {
        const data = await api.getSaved();
        setSavedCareers((data.savedCareers || []).filter(Boolean));
        setSavedResources((data.savedResources || []).filter(Boolean));
      } catch (err) {
        console.error('Failed to load saved items:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadSaved();
  }, []);

  const handleToggleSaveCareer = async (careerId: string) => {
    try {
      await api.toggleSaved('career', careerId);
      setSavedCareers(prev => prev.filter(c => c.id !== careerId));
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  const handleToggleSaveResource = async (resourceId: string) => {
    try {
      await api.toggleSaved('resource', resourceId);
      setSavedResources(prev => prev.filter(r => r.id !== resourceId));
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Bookmark className="w-4 h-4 fill-current" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Saved Bookmarks</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Keep track of careers you're considering and learning courses you want to study.
        </p>

        {/* Tabs */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('careers')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'careers'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Saved Careers ({savedCareers.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('resources')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'resources'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Saved Resources ({savedResources.length})</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>
      ) : activeTab === 'careers' ? (
        savedCareers.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
            <p className="text-sm font-semibold text-slate-700">No saved careers yet.</p>
            <p className="text-xs text-slate-400 mt-1">
              Click the bookmark icon on any career to save it for quick reference.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {savedCareers.map(c => (
              <CareerCard
                key={c.id}
                career={c}
                isSaved={true}
                onToggleSave={handleToggleSaveCareer}
                onSelect={id => onNavigate('career-detail', { careerId: id })}
                onAnalyzeSkillGap={id => onNavigate('skill-gap', { careerId: id })}
              />
            ))}
          </div>
        )
      ) : savedResources.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-sm font-semibold text-slate-700">No saved resources yet.</p>
          <p className="text-xs text-slate-400 mt-1">
            Save courses and documentation guides from the resource library.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {savedResources.map(r => (
            <ResourceCard
              key={r.id}
              resource={r}
              isSaved={true}
              onToggleSave={handleToggleSaveResource}
            />
          ))}
        </div>
      )}
    </div>
  );
};
