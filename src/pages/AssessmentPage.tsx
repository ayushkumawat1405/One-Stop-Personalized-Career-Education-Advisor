import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AssessmentQuestion, AssessmentSubmission } from '../types';
import { ProgressBar } from '../components/common/ProgressBar';
import { Skeleton } from '../components/common/Skeleton';
import {
  ClipboardCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  HelpCircle,
  Clock,
  RotateCcw
} from 'lucide-react';

interface AssessmentPageProps {
  onNavigate: (page: string) => void;
}

export const AssessmentPage: React.FC<AssessmentPageProps> = ({ onNavigate }) => {
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [submission, setSubmission] = useState<AssessmentSubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadQuestions() {
      try {
        const [qList, sub] = await Promise.all([
          api.getAssessmentQuestions(),
          api.getAssessmentSubmission()
        ]);
        setQuestions(qList);
        setSubmission(sub);

        if (sub && sub.answers) {
          const map: Record<string, string[]> = {};
          sub.answers.forEach(a => {
            map[a.questionId] = a.selectedOptionIds;
          });
          setAnswers(map);
        }
      } catch (err) {
        console.error('Failed to load assessment questions:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadQuestions();
  }, []);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (optionId: string) => {
    if (!currentQ) return;
    const currentSelected = answers[currentQ.id] || [];

    if (currentQ.type === 'single') {
      setAnswers(prev => ({ ...prev, [currentQ.id]: [optionId] }));
    } else {
      const next = currentSelected.includes(optionId)
        ? currentSelected.filter(id => id !== optionId)
        : [...currentSelected, optionId];
      setAnswers(prev => ({ ...prev, [currentQ.id]: next }));
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setIsAnalyzing(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptionIds]) => ({
        questionId,
        selectedOptionIds: selectedOptionIds as string[]
      }));

      await api.submitAssessment(formattedAnswers);

      // 1.5s simulated analysis delay for satisfying UX
      setTimeout(() => {
        setIsAnalyzing(false);
        setIsSubmitting(false);
        onNavigate('matches');
      }, 1500);
    } catch (err) {
      console.error('Failed to submit assessment:', err);
      setIsSubmitting(false);
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (isAnalyzing) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg animate-bounce">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
          Synthesizing Career Match Factors...
        </h2>
        <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
          Evaluating your aptitude responses against 20+ industry career profiles, required skill sets, and working style preferences.
        </p>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const progressPercent = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;
  const isCurrentAnswered = currentQ && (answers[currentQ.id]?.length || 0) > 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Career Aptitude Assessment</h1>
              <span className="text-xs text-slate-500 font-medium">
                Question {currentIndex + 1} of {questions.length} • {progressPercent}% Completed
              </span>
            </div>
          </div>

          {submission && (
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 self-start sm:self-auto">
              ✓ Previously Completed
            </span>
          )}
        </div>

        <ProgressBar value={progressPercent} showValueText={false} size="sm" />
      </div>

      {/* Active Question Box */}
      {currentQ && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                {currentQ.category}
              </span>
              <span className="text-xs text-slate-400">
                {currentQ.type === 'single' ? 'Select one answer' : 'Select all that apply'}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {currentQ.title || currentQ.prompt}
            </h2>
          </div>

          {/* Options Grid */}
          <div className="space-y-2.5">
            {currentQ.options.map(opt => {
              const isSelected = (answers[currentQ.id] || []).includes(opt.id);

              return (
                <button
                  key={opt.id}
                  onClick={() => handleSelectOption(opt.id)}
                  className={`w-full p-4 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-indigo-50/80 text-indigo-950 border-indigo-300 shadow-2xs'
                      : 'bg-slate-50/60 text-slate-700 border-slate-200/90 hover:bg-slate-100/80 hover:border-slate-300'
                  }`}
                >
                  <span className="leading-relaxed">{opt.text}</span>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ml-3 transition-colors ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'border-2 border-slate-300'
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-30"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                onClick={handleNext}
                disabled={!isCurrentAnswered}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-40"
              >
                <span>Next Question</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!isCurrentAnswered || isSubmitting}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-40"
              >
                <Sparkles className="w-4 h-4" />
                <span>Submit & Recalculate Matches</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
