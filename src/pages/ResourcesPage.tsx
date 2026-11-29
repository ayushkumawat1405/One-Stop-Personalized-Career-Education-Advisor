import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Resource } from '../types';
import { ResourceCard } from '../components/resource/ResourceCard';
import { Skeleton } from '../components/common/Skeleton';
import { BookOpen, Search, Filter, Sparkles, Check } from 'lucide-react';

interface ResourcesPageProps {
  initialSkill?: string;
  onNavigate: (page: string) => void;
}

export const ResourcesPage: React.FC<ResourcesPageProps> = ({ initialSkill, onNavigate }) => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [skillsList, setSkillsList] = useState<{ name: string; category: string }[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<string>(initialSkill || 'All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [freeOnly, setFreeOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadMetadata() {
      try {
        const [skills, saved] = await Promise.all([
          api.getSkillsList(),
          api.getSaved()
        ]);
        setSkillsList(skills);
        setSavedIds(new Set((saved.savedResources || []).filter(Boolean).map(r => r.id)));
      } catch (err) {
        console.error('Failed to load resources metadata:', err);
      }
    }
    loadMetadata();
  }, []);

  useEffect(() => {
    async function fetchResources() {
      setIsLoading(true);
      try {
        const data = await api.getResources({
          skill: selectedSkill !== 'All' ? selectedSkill : undefined,
          level: selectedLevel !== 'All' ? selectedLevel : undefined,
          type: selectedType !== 'All' ? selectedType : undefined,
          freeOnly,
          search: searchQuery || undefined
        });
        setResources(data);
      } catch (err) {
        console.error('Failed to fetch resources:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchResources();
  }, [selectedSkill, selectedLevel, selectedType, freeOnly, searchQuery]);

  const handleToggleSave = async (resourceId: string) => {
    try {
      const res = await api.toggleSaved('resource', resourceId);
      setSavedIds(prev => {
        const next = new Set(prev);
        if (res.saved) next.add(resourceId);
        else next.delete(resourceId);
        return next;
      });
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  const resourceTypes = ['All', 'Course', 'Interactive', 'Documentation', 'Book', 'Certification'];
  const difficultyLevels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                Curated Quality
              </span>
              <span className="text-xs text-slate-400">Verified by industry engineers</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
              Curated Course & Resource Library
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Explore high-rated courses, interactive sandboxes, and documentation mapped directly to in-demand career skills.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Skill Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Target Skill</label>
            <select
              value={selectedSkill}
              onChange={e => setSelectedSkill(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              <option value="All">All Skills</option>
              {skillsList.map(s => (
                <option key={s.name} value={s.name}>
                  {s.name} ({s.category})
                </option>
              ))}
            </select>
          </div>

          {/* Level Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Difficulty</label>
            <select
              value={selectedLevel}
              onChange={e => setSelectedLevel(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              {difficultyLevels.map(lvl => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Type Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Format</label>
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              {resourceTypes.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Keyword Search */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Search Keywords</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Course title, provider..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Free Only Toggle */}
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={freeOnly}
                onChange={e => setFreeOnly(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <span className="text-xs font-bold text-slate-700">Free Resources Only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Resources Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>
      ) : resources.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-sm font-semibold text-slate-700">No matching learning resources found.</p>
          <p className="text-xs text-slate-400 mt-1">Try relaxing filters or search terms.</p>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-3 text-xs text-slate-500 font-medium">
            <span>Showing {resources.length} verified learning resources</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resources.map(res => (
              <ResourceCard
                key={res.id}
                resource={res}
                isSaved={savedIds.has(res.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
