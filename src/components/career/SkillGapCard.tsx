import React from 'react';
import { CheckCircle2, AlertTriangle, CircleDashed, Sparkles, BookOpen } from 'lucide-react';
import { ProgressBar } from '../common/ProgressBar';

interface SkillGapCardProps {
  careerTitle: string;
  readinessPercent: number;
  strongSkills: { name: string; studentLevel: string; requiredLevel: string }[];
  developingSkills: { name: string; studentLevel: string; requiredLevel: string }[];
  toLearnSkills: { name: string; importance: string; requiredLevel: string }[];
  onFindResource?: (skillName: string) => void;
}

export const SkillGapCard: React.FC<SkillGapCardProps> = ({
  careerTitle,
  readinessPercent,
  strongSkills,
  developingSkills,
  toLearnSkills,
  onFindResource
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-6">
      {/* Overview Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
            Target Readiness Analysis
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">{careerTitle}</h2>
          <p className="text-xs text-slate-500 mt-1">
            Based on your verified skills compared against industry entry requirements.
          </p>
        </div>
        <div className="sm:w-56 p-3 bg-slate-50 rounded-xl border border-slate-200/70">
          <ProgressBar
            value={readinessPercent}
            label="Overall Skill Readiness"
            variant={readinessPercent >= 70 ? 'emerald' : readinessPercent >= 40 ? 'amber' : 'indigo'}
          />
        </div>
      </div>

      {/* 3-Column Categorized Buckets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* 1. Strong Skills */}
        <div className="bg-emerald-50/40 rounded-xl border border-emerald-100 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-bold text-emerald-950">
              Strong Skills ({strongSkills.length})
            </h4>
          </div>
          <p className="text-[11px] text-emerald-800/80 mb-3">
            Skills you already possess at or above the required baseline.
          </p>
          <div className="space-y-2">
            {strongSkills.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">None yet in this category.</p>
            ) : (
              strongSkills.map(s => (
                <div
                  key={s.name}
                  className="bg-white p-2.5 rounded-lg border border-emerald-200/60 flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-slate-800">{s.name}</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {s.studentLevel}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 2. Developing Skills */}
        <div className="bg-amber-50/40 rounded-xl border border-amber-100 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-bold text-amber-950">
              Developing ({developingSkills.length})
            </h4>
          </div>
          <p className="text-[11px] text-amber-800/80 mb-3">
            Foundational knowledge that needs leveling up to industry expectations.
          </p>
          <div className="space-y-2">
            {developingSkills.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">No partial skills identified.</p>
            ) : (
              developingSkills.map(s => (
                <div
                  key={s.name}
                  className="bg-white p-2.5 rounded-lg border border-amber-200/60 text-xs flex items-center justify-between"
                >
                  <div>
                    <span className="font-semibold text-slate-800 block">{s.name}</span>
                    <span className="text-[10px] text-slate-400">
                      Current: {s.studentLevel} • Needs: {s.requiredLevel}
                    </span>
                  </div>
                  {onFindResource && (
                    <button
                      onClick={() => onFindResource(s.name)}
                      className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                      title="Find course for this skill"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* 3. To Learn Skills */}
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center">
              <CircleDashed className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-bold text-slate-900">
              To Learn ({toLearnSkills.length})
            </h4>
          </div>
          <p className="text-[11px] text-slate-500 mb-3">
            Important requirements currently missing from your profile.
          </p>
          <div className="space-y-2">
            {toLearnSkills.length === 0 ? (
              <p className="text-xs text-emerald-600 font-medium py-2">
                All required skills are covered!
              </p>
            ) : (
              toLearnSkills.map(s => (
                <div
                  key={s.name}
                  className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs flex items-center justify-between"
                >
                  <div>
                    <span className="font-semibold text-slate-800 block">{s.name}</span>
                    <span className="text-[10px] text-indigo-600 font-medium">
                      Priority: {s.importance}
                    </span>
                  </div>
                  {onFindResource && (
                    <button
                      onClick={() => onFindResource(s.name)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>Learn</span>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
