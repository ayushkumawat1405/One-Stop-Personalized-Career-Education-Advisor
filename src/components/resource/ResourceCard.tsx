import React from 'react';
import { Resource } from '../../types';
import { Star, Clock, ExternalLink, Bookmark, Sparkles } from 'lucide-react';
import { Badge } from '../common/Badge';

interface ResourceCardProps {
  resource: Resource;
  isSaved?: boolean;
  onToggleSave?: (resourceId: string) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  isSaved = false,
  onToggleSave
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-4 hover:border-indigo-200 hover:shadow-xs transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
              {resource.skill}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                resource.isFree
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {resource.isFree ? 'Free' : 'Paid'}
            </span>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              {resource.type}
            </span>
          </div>

          {onToggleSave && (
            <button
              onClick={() => onToggleSave(resource.id)}
              className={`p-1 rounded-md transition-colors ${
                isSaved
                  ? 'text-amber-600 bg-amber-50'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title={isSaved ? 'Remove bookmark' : 'Save resource'}
            >
              <Bookmark className="w-4 h-4 fill-current" />
            </button>
          )}
        </div>

        <h4 className="text-xs font-bold text-slate-900 leading-snug hover:text-indigo-600 transition-colors">
          {resource.title}
        </h4>
        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
          {resource.description}
        </p>
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2.5 text-slate-500">
          <span className="font-semibold text-slate-700 text-[11px]">{resource.provider}</span>
          <span className="flex items-center gap-1 text-[11px] text-amber-600 font-bold">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{resource.rating}</span>
          </span>
          <span className="flex items-center gap-1 text-[10px] text-slate-400">
            <Clock className="w-3 h-3" />
            <span>{resource.duration || (resource.estimatedHours ? `${resource.estimatedHours} hrs` : 'Self-paced')}</span>
          </span>
        </div>

        <a
          href={resource.url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
        >
          <span>Enroll</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
