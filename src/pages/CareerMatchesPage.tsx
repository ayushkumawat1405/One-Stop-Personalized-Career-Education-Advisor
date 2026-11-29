import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { CareerMatchResult, Career } from '../types';
import { CareerCard } from '../components/career/CareerCard';
import { Skeleton, CareerCardSkeleton } from '../components/common/Skeleton';
import { Modal } from '../components/common/Modal';
import { ProgressBar } from '../components/common/ProgressBar';
import { Sparkles, Filter, Search, Info, HelpCircle } from 'lucide-react';

interface CareerMatchesPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const CareerMatchesPage: React.FC<CareerMatchesPageProps> = ({ onNavigate }) => {
  const [matches, setMatches] = useState<CareerMatchResult[]>([]);
  const [filteredMatches, setFilteredMatches] = useState<CareerMatchResult[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTier, setSelectedTier] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  // Score breakdown modal
  const [inspectedMatch, setInspectedMatch] = useState<CareerMatchResult | null>(null);

  useEffect(() => {
    async function loadMatches() {
      try {
        const [recs, saved] = await Promise.all([
          api.getRecommendations(),
          api.getSaved()
        ]);
        setMatches(recs);
        setFilteredMatches(recs);
        setSavedIds(new Set((saved.savedCareers || []).filter(Boolean).map(c => c.id)));
      } catch (err) {
        console.error('Failed to load matches:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadMatches();
  }, []);

  useEffect(() => {
    let result = [...matches];

    if (selectedCategory !== 'All') {
      const targetCat = selectedCategory.toLowerCase();
      result = result.filter(m => {
        const cat = (m.career.category || '').toLowerCase();
        if (targetCat === 'data & ai' || targetCat === 'data') {
          return cat.includes('data') || cat.includes('ai');
        }
        if (targetCat === 'cybersecurity') {
          return cat.includes('cyber') || cat.includes('security') || cat.includes('tech');
        }
        if (targetCat === 'cloud') {
          return cat.includes('cloud') || cat.includes('devops') || cat.includes('tech');
        }
        if (targetCat === 'product') {
          return cat.includes('product') || cat.includes('business');
        }
        return cat.includes(targetCat) || targetCat.includes(cat);
      });
    }

    if (selectedTier !== 'All') {
      result = result.filter(m => m.matchTier === selectedTier);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        m =>
          m.career.title.toLowerCase().includes(q) ||
          m.career.description.toLowerCase().includes(q) ||
          m.career.requiredSkills.some(s => s.name.toLowerCase().includes(q))
      );
    }

    setFilteredMatches(result);
  }, [selectedCategory, selectedTier, searchQuery, matches]);

  const handleToggleSave = async (careerId: string) => {
    try {
      const res = await api.toggleSaved('career', careerId);
      setSavedIds(prev => {
        const next = new Set(prev);
        if (res.saved) next.add(careerId);
        else next.delete(careerId);
        return next;
      });
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  const categories = ['All', 'Technology', 'Data & AI', 'Design', 'Business', 'Finance', 'Cloud', 'Cybersecurity'];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                Personalized Algorithm
              </span>
              <span className="text-xs text-slate-400">Updated from your profile</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
              Your Recommended Career Paths
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Paths ranked by composite affinity across your current skills (30%), selected interests (30%), education degree (15%), work style preferences (15%), and stated goals (10%).
            </p>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input & Tier Filter */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by role or skill..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>

            <select
              value={selectedTier}
              onChange={e => setSelectedTier(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-700"
            >
              <option value="All">All Tiers</option>
              <option value="Strong Match">Strong Match</option>
              <option value="Good Match">Good Match</option>
              <option value="Explore Match">Explore Match</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Matches */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CareerCardSkeleton />
          <CareerCardSkeleton />
          <CareerCardSkeleton />
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-sm font-semibold text-slate-700">No matching careers found.</p>
          <p className="text-xs text-slate-400 mt-1">Try relaxing your search query or category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map(m => (
            <div key={m.career.id} className="relative">
              <CareerCard
                career={m.career}
                matchResult={m}
                isSaved={savedIds.has(m.career.id)}
                onToggleSave={handleToggleSave}
                onSelect={id => onNavigate('career-detail', { careerId: id })}
                onAnalyzeSkillGap={id => onNavigate('skill-gap', { careerId: id })}
              />
              <button
                onClick={() => setInspectedMatch(m)}
                className="absolute top-5 right-12 p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                title="View Score Breakdown"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Match Score Breakdown Modal */}
      <Modal
        isOpen={!!inspectedMatch}
        onClose={() => setInspectedMatch(null)}
        title="Explainable Score Calculation"
        subtitle={inspectedMatch?.career.title}
        maxWidth="md"
      >
        {inspectedMatch && (
          <div className="space-y-4">
            <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-indigo-700">
                  {inspectedMatch.matchTier}
                </span>
                <p className="text-sm font-bold text-slate-900">Total Match Score</p>
              </div>
              <span className="text-2xl font-extrabold text-indigo-700">
                {inspectedMatch.matchScore}%
              </span>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Interest Compatibility (30% weight)</span>
                  <span>{inspectedMatch.scoreBreakdown.interestScore}%</span>
                </div>
                <ProgressBar value={inspectedMatch.scoreBreakdown.interestScore} showValueText={false} size="sm" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Existing Skill Alignment (30% weight)</span>
                  <span>{inspectedMatch.scoreBreakdown.skillScore}%</span>
                </div>
                <ProgressBar value={inspectedMatch.scoreBreakdown.skillScore} showValueText={false} size="sm" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Degree & Education Fit (15% weight)</span>
                  <span>{inspectedMatch.scoreBreakdown.educationScore}%</span>
                </div>
                <ProgressBar value={inspectedMatch.scoreBreakdown.educationScore} showValueText={false} size="sm" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Work Style & Domain Fit (15% weight)</span>
                  <span>{inspectedMatch.scoreBreakdown.preferenceScore}%</span>
                </div>
                <ProgressBar value={inspectedMatch.scoreBreakdown.preferenceScore} showValueText={false} size="sm" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Long-term Goal Alignment (10% weight)</span>
                  <span>{inspectedMatch.scoreBreakdown.goalScore}%</span>
                </div>
                <ProgressBar value={inspectedMatch.scoreBreakdown.goalScore} showValueText={false} size="sm" />
              </div>
            </div>

            {/* Why points */}
            <div className="pt-3 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-900 mb-2">Why this role fits you:</h4>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {inspectedMatch.whyItMatches.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
