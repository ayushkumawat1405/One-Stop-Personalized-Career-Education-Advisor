import React, { useState } from 'react';
import { RoadmapItem } from '../../types';
import { CheckCircle2, Clock, BookOpen, Edit3, Circle, Check } from 'lucide-react';
import { Modal } from '../common/Modal';

interface RoadmapPhaseCardProps {
  phaseNumber: number;
  phaseTitle: string;
  items: RoadmapItem[];
  onUpdateStatus: (itemId: string, status: 'pending' | 'in-progress' | 'completed') => void;
  onSaveNote: (itemId: string, notes: string) => void;
  onViewResource?: (skillName: string) => void;
}

export const RoadmapPhaseCard: React.FC<RoadmapPhaseCardProps> = ({
  phaseNumber,
  phaseTitle,
  items,
  onUpdateStatus,
  onSaveNote,
  onViewResource
}) => {
  const [editingNoteItem, setEditingNoteItem] = useState<RoadmapItem | null>(null);
  const [noteText, setNoteText] = useState('');

  const completedCount = items.filter(i => i.status === 'completed').length;
  const isPhaseCompleted = items.length > 0 && completedCount === items.length;

  const handleOpenNoteModal = (item: RoadmapItem) => {
    setEditingNoteItem(item);
    setNoteText(item.notes || '');
  };

  const handleSaveNoteModal = () => {
    if (editingNoteItem) {
      onSaveNote(editingNoteItem.id, noteText);
      setEditingNoteItem(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
      {/* Phase Header */}
      <div className="p-4 sm:p-5 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
              isPhaseCompleted
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 text-white'
            }`}
          >
            {isPhaseCompleted ? <Check className="w-4 h-4" /> : phaseNumber}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">{phaseTitle}</h3>
            <span className="text-[11px] text-slate-500 font-medium">
              Phase {phaseNumber} of 5 • {completedCount}/{items.length} tasks completed
            </span>
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="divide-y divide-slate-100 p-2 sm:p-3">
        {items.map(item => {
          const isDone = item.status === 'completed';
          const isInProgress = item.status === 'in-progress';

          return (
            <div
              key={item.id}
              className={`p-3 rounded-lg transition-colors ${
                isDone ? 'bg-slate-50/40 opacity-90' : 'hover:bg-slate-50/80'
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Interactive Checkbox */}
                <button
                  onClick={() =>
                    onUpdateStatus(
                      item.id,
                      isDone ? 'in-progress' : isInProgress ? 'completed' : 'in-progress'
                    )
                  }
                  className={`mt-0.5 shrink-0 transition-colors ${
                    isDone
                      ? 'text-emerald-600'
                      : isInProgress
                      ? 'text-indigo-600'
                      : 'text-slate-300 hover:text-slate-400'
                  }`}
                  title={
                    isDone
                      ? 'Mark In-Progress'
                      : isInProgress
                      ? 'Mark Completed'
                      : 'Start Task'
                  }
                >
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 fill-emerald-100 text-emerald-600" />
                  ) : isInProgress ? (
                    <div className="w-5 h-5 rounded-full border-2 border-indigo-600 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                    </div>
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-bold ${
                        isDone ? 'line-through text-slate-500' : 'text-slate-900'
                      }`}
                    >
                      {item.title}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        item.difficulty === 'Beginner'
                          ? 'bg-sky-50 text-sky-700'
                          : item.difficulty === 'Intermediate'
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'bg-purple-50 text-purple-700'
                      }`}
                    >
                      {item.difficulty}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 mt-1">{item.description}</p>

                  {/* Notes snippet if exists */}
                  {item.notes && (
                    <div className="mt-2 p-2 bg-amber-50/60 rounded border border-amber-200/50 text-xs text-amber-900 flex items-start gap-1.5">
                      <Edit3 className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span className="italic">{item.notes}</span>
                    </div>
                  )}

                  {/* Metadata & Controls */}
                  <div className="mt-2.5 flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1 text-[11px]">
                      <Clock className="w-3 h-3" />
                      <span>~{item.estimatedHours} hrs</span>
                    </span>

                    {onViewResource && (
                      <button
                        onClick={() => onViewResource(item.skill)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>Recommended Course</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleOpenNoteModal(item)}
                      className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{item.notes ? 'Edit Note' : 'Add Note'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Note Modal */}
      <Modal
        isOpen={!!editingNoteItem}
        onClose={() => setEditingNoteItem(null)}
        title="Learning Reflection & Notes"
        subtitle={editingNoteItem?.title}
        maxWidth="md"
      >
        <div className="space-y-4">
          <textarea
            rows={4}
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            placeholder="Write key takeaways, project links, or practice ideas..."
            className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setEditingNoteItem(null)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveNoteModal}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
            >
              Save Note
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
