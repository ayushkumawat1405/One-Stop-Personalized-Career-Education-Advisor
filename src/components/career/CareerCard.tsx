import React from 'react';
import { Career, CareerMatchResult } from '../../types';
import { Badge } from '../common/Badge';
import { Bookmark, ArrowRight, CheckCircle2, AlertCircle, DollarSign, TrendingUp, Sparkles } from 'lucide-react';

interface CareerCardProps {
  career: Career;
  matchResult?: CareerMatchResult;
  isSaved?: boolean;
  onToggleSave?: (careerId: string) => void;
  onSelect: (careerId: string) => void;
  onAnalyzeSkillGap?: (careerId: string) => void;
}

export const CareerCard: React.FC<CareerCardProps> = ({
  career,
  matchResult,
  isSaved = false,
  onToggleSave,
  onSelect,
  onAnalyzeSkillGap
}) => {
  const tierColors = {
    'Strong Match': 'bg-emerald-50 text-emerald-800 border-emerald-200',
    'Good Match': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'Explore Match': 'bg-slate-100 text-slate-700 border-slate-200'
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 hover:border-indigo-200 hover:shadow-md transition-all flex flex-col justify-between p-5 group">
      <div>
        {/* Header with Match Tier & Save */}
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
              {career.category}
            </span>
            {matchResult && (
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                  tierColors[matchResult.matchTier]
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>{matchResult.matchTier} • {matchResult.matchScore}%</span>
              </span>
            )}
          </div>

          {onToggleSave && (
            <button
              onClick={() => onToggleSave(career.id)}
              className={`p-1.5 rounded-lg border transition-colors ${
                isSaved
                  ? 'bg-amber-50 text-amber-600 border-amber-200'
                  : 'text-slate-400 border-slate-200 hover:bg-slate-50'
              }`}
              title={isSaved ? 'Remove bookmark' : 'Save career for later'}
            >
              <Bookmark className="w-4 h-4 fill-current" />
            </button>
          )}
        </div>

        {/* Career Title & Summary */}
        <h3
          onClick={() => onSelect(career.id)}
          className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer"
        >
          {career.title}
        </h3>
        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
          {career.description}
        </p>

        {/* Explainable Why It Matches snippet */}
        {matchResult?.whyItMatches && matchResult.whyItMatches.length > 0 && (
          <div className="mt-3 p-2.5 bg-indigo-50/50 rounded-lg border border-indigo-100/60 flex items-start gap-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
            <p className="text-xs text-indigo-900 font-medium leading-snug">
              {matchResult.whyItMatches[0]}
            </p>
          </div>
        )}

        {/* Market Highlights */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 min-w-0">
            <DollarSign className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="font-semibold truncate">{career.salaryRange || career.averageSalary || '$75,000 - $110,000'}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span className="truncate">{career.jobGrowth || career.jobOutlook || '+18% (Fast)'}</span>
          </div>
        </div>

        {/* Skills Preview */}
        <div className="mt-3.5">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Key Required Skills
          </p>
          <div className="flex flex-wrap gap-1.5">
            {career.requiredSkills.slice(0, 4).map(skill => {
              const isStrong = matchResult?.strongSkills.includes(skill.name);
              const isDeveloping = matchResult?.developingSkills.includes(skill.name);

              return (
                <span
                  key={skill.name}
                  className={`text-[11px] font-medium px-2 py-0.5 rounded flex items-center gap-1 border ${
                    isStrong
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : isDeveloping
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {isStrong && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                  {isDeveloping && <AlertCircle className="w-3 h-3 text-amber-500" />}
                  <span>{skill.name}</span>
                </span>
              );
            })}
            {career.requiredSkills.length > 4 && (
              <span className="text-[10px] text-slate-400 font-medium self-center">
                +{career.requiredSkills.length - 4} more
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
        {onAnalyzeSkillGap && (
          <button
            onClick={() => onAnalyzeSkillGap(career.id)}
            className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            Skill Gap
          </button>
        )}
        <button
          onClick={() => onSelect(career.id)}
          className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
        >
          <span>Explore Path</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
