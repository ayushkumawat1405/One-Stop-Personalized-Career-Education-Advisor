import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Career } from '../types';
import { CareerCard } from '../components/career/CareerCard';
import { CareerCardSkeleton } from '../components/common/Skeleton';
import { Compass, Search, Filter } from 'lucide-react';

interface ExploreCareersPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const ExploreCareersPage: React.FC<ExploreCareersPageProps> = ({ onNavigate }) => {
  const [careers, setCareers] = useState<Career[]>([]);
  const [filteredCareers, setFilteredCareers] = useState<Career[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [cList, saved] = await Promise.all([
          api.getCareers(),
          api.getSaved()
        ]);
        setCareers(cList);
        setFilteredCareers(cList);
        setSavedIds(new Set((saved.savedCareers || []).filter(Boolean).map(c => c.id)));
      } catch (err) {
        console.error('Failed to load careers:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    let list = [...careers];
    if (selectedCategory !== 'All') {
      const targetCat = selectedCategory.toLowerCase();
      list = list.filter(c => {
        const cat = (c.category || '').toLowerCase();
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
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        c =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.requiredSkills.some(s => s.name.toLowerCase().includes(q))
      );
    }
    setFilteredCareers(list);
  }, [selectedCategory, searchQuery, careers]);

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                Industry Roles Directory
              </span>
              <span className="text-xs text-slate-400">{careers.length} careers cataloged</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
              Explore All Career Paths
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Browse modern technology, data, product, and design roles with standardized competency benchmarks and market salaries.
            </p>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Filter */}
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

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search careers or required skills..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* Grid of Careers */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CareerCardSkeleton />
          <CareerCardSkeleton />
          <CareerCardSkeleton />
        </div>
      ) : filteredCareers.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-sm font-semibold text-slate-700">No careers matched your search.</p>
          <p className="text-xs text-slate-400 mt-1">Try resetting the category filter or searching for another keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCareers.map(career => (
            <CareerCard
              key={career.id}
              career={career}
              isSaved={savedIds.has(career.id)}
              onToggleSave={handleToggleSave}
              onSelect={id => onNavigate('career-detail', { careerId: id })}
              onAnalyzeSkillGap={id => onNavigate('skill-gap', { careerId: id })}
            />
          ))}
        </div>
      )}
    </div>
  );
};
