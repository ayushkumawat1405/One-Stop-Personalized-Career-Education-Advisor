import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { StudentSkill, CareerPreferences } from '../types';
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Plus,
  X,
  GraduationCap,
  Heart,
  Code,
  Briefcase,
  Target,
  Award
} from 'lucide-react';
import { ProgressBar } from '../components/common/ProgressBar';

interface OnboardingPageProps {
  onNavigate: (page: string) => void;
}

export const OnboardingPage: React.FC<OnboardingPageProps> = ({ onNavigate }) => {
  const { user, profile, updateProfileState } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Education
  const [educationLevel, setEducationLevel] = useState(profile?.education?.level || 'Undergraduate');
  const [degree, setDegree] = useState(profile?.education?.degree || 'B.Tech Computer Science');
  const [branch, setBranch] = useState(profile?.education?.branch || 'Computer Science & Engineering');
  const [graduationYear, setGraduationYear] = useState<number>(profile?.education?.graduationYear || 2026);
  const [college, setCollege] = useState(profile?.education?.college || 'National Institute of Technology');

  // Step 2: Interests
  const allInterestOptions = [
    'Web Development',
    'Data Science & Analytics',
    'Machine Learning & AI',
    'Product Management',
    'UI/UX Design',
    'Cloud Computing & DevOps',
    'Cybersecurity',
    'Mobile App Development',
    'Blockchain & Web3',
    'FinTech & Quantitative Finance'
  ];
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    profile?.interests && profile.interests.length > 0
      ? profile.interests
      : ['Data Science & Analytics', 'Machine Learning & AI']
  );

  // Step 3: Skills
  const [skills, setSkills] = useState<StudentSkill[]>(
    profile?.skills && profile.skills.length > 0
      ? profile.skills
      : [
          { name: 'Python', level: 'Intermediate' },
          { name: 'SQL', level: 'Intermediate' },
          { name: 'Excel', level: 'Intermediate' }
        ]
  );
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');

  // Step 4: Career Preferences
  const [workStyle, setWorkStyle] = useState<string>(
    profile?.careerPreferences?.workStyle || 'Hybrid'
  );
  const [timeline, setTimeline] = useState<string>(
    profile?.careerPreferences?.timeline || 'Within 6 Months'
  );
  const [salaryExpectation, setSalaryExpectation] = useState(
    profile?.careerPreferences?.salaryExpectation || '$80,000 - $110,000 / ₹12 - ₹18 LPA'
  );

  // Step 5: Bio & Goals
  const [bio, setBio] = useState(
    profile?.bio ||
      'Pre-final year undergraduate passionate about data-driven problem solving and software architecture.'
  );
  const [careerGoals, setCareerGoals] = useState(
    profile?.careerPreferences?.careerGoals ||
      'Looking to transition into a High-Impact Data Analyst or Machine Learning Associate role.'
  );

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    if (skills.some(s => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) return;
    setSkills(prev => [...prev, { name: newSkillName.trim(), level: newSkillLevel }]);
    setNewSkillName('');
  };

  const handleRemoveSkill = (skillName: string) => {
    setSkills(prev => prev.filter(s => s.name !== skillName));
  };

  const handleSaveStep = async (markComplete = false) => {
    setIsSubmitting(true);
    try {
      const payload = {
        bio,
        education: {
          level: educationLevel,
          degree,
          branch,
          graduationYear,
          college,
          academicInterests: selectedInterests
        },
        interests: selectedInterests,
        skills,
        careerPreferences: {
          workStyle,
          timeline,
          preferredDomains: selectedInterests,
          salaryExpectation,
          careerGoals
        },
        completedOnboarding: markComplete ? true : profile?.completedOnboarding || false
      };

      const res = await api.updateProfile(payload);
      updateProfileState(res.profile);

      if (markComplete) {
        onNavigate('matches');
      }
    } catch (err) {
      console.error('Failed to save onboarding data:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = async () => {
    await handleSaveStep(false);
    if (currentStep < 6) setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Progress Header */}
        <div className="p-6 bg-slate-50 border-b border-slate-200/80">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Career Onboarding</h2>
                <span className="text-[11px] text-slate-500 font-medium">
                  Step {currentStep} of 6
                </span>
              </div>
            </div>
            <button
              onClick={() => onNavigate('dashboard')}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Save & Exit
            </button>
          </div>
          <ProgressBar value={(currentStep / 6) * 100} size="sm" showValueText={false} />
        </div>

        {/* Step Body */}
        <div className="p-6 sm:p-8">
          {/* STEP 1: Education */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">Your Educational Background</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Helps us calculate education compatibility with industry baseline requirements.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Education Level</label>
                <select
                  value={educationLevel}
                  onChange={e => setEducationLevel(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="High School">High School</option>
                  <option value="Undergraduate">Undergraduate (Bachelor's)</option>
                  <option value="Postgraduate">Postgraduate (Master's / Ph.D)</option>
                  <option value="Diploma">Diploma / Vocational</option>
                  <option value="Self-Taught">Self-Taught / Career Transitioner</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Degree Program</label>
                  <input
                    type="text"
                    value={degree}
                    onChange={e => setDegree(e.target.value)}
                    placeholder="e.g. B.Tech, B.Sc, BBA, BA"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Specialization / Major</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={e => setBranch(e.target.value)}
                    placeholder="e.g. Computer Science, Economics"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">College / University</label>
                  <input
                    type="text"
                    value={college}
                    onChange={e => setCollege(e.target.value)}
                    placeholder="e.g. Stanford University"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Graduation Year</label>
                  <input
                    type="number"
                    value={graduationYear}
                    onChange={e => setGraduationYear(parseInt(e.target.value) || 2026)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Interests */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">What areas genuinely interest you?</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Pick at least 2 domains you're naturally curious about.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {allInterestOptions.map(interest => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`p-3 text-left rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                        isSelected
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span>{interest}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Current Skills */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">What skills do you already know?</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Be honest! Our matching engine uses this to uncover your exact skill gaps.
                </p>
              </div>

              {/* Add Skill Form */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newSkillName}
                  onChange={e => setNewSkillName(e.target.value)}
                  placeholder="e.g. JavaScript, SQL, Figma, Git..."
                  className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
                />
                <select
                  value={newSkillLevel}
                  onChange={e => setNewSkillLevel(e.target.value as any)}
                  className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {/* Active Skills List */}
              <div className="space-y-2 pt-2">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Added Skills ({skills.length})
                </p>
                {skills.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">No skills added yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {skills.map(s => (
                      <span
                        key={s.name}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50/70 border border-indigo-200/80 text-xs font-semibold text-indigo-900"
                      >
                        <span>{s.name}</span>
                        <span className="text-[10px] text-indigo-600 bg-white/80 px-1.5 py-0.2 rounded font-medium">
                          {s.level}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(s.name)}
                          className="text-indigo-400 hover:text-indigo-700 ml-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Preferences */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">Work Preferences</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Specify how and when you prefer to work.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Preferred Work Style
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['Remote', 'Hybrid', 'Onsite'] as const).map(style => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setWorkStyle(style)}
                      className={`p-3 text-xs font-bold rounded-xl border text-center transition-all ${
                        workStyle === style
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Transition Timeline
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Immediate', 'Within 6 Months', 'Within 1 Year', 'Exploring'] as const).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTimeline(t)}
                      className={`p-2.5 text-[11px] font-bold rounded-lg border text-center transition-all ${
                        timeline === t
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Salary Range Expectations
                </label>
                <input
                  type="text"
                  value={salaryExpectation}
                  onChange={e => setSalaryExpectation(e.target.value)}
                  placeholder="e.g. $70,000 - $95,000 / ₹10 - ₹15 LPA"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {/* STEP 5: Goals & Bio */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">Career Aspirations</h3>
                <p className="text-xs text-slate-500 mt-1">
                  What kind of problems excite you? What are your short-term ambitions?
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Short Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="A few sentences describing your current year and interests..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Specific Career Goals
                </label>
                <textarea
                  rows={3}
                  value={careerGoals}
                  onChange={e => setCareerGoals(e.target.value)}
                  placeholder="e.g. Land a software engineering or data internship in the next 6 months..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {/* STEP 6: Review & Finalize */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Profile Complete!</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  We've gathered enough context to generate personalized, explainable career recommendations.
                </p>
              </div>

              {/* Summary Highlights */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Education:</span>
                  <span className="font-semibold text-slate-800">{degree} ({branch})</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Curated Skills:</span>
                  <span className="font-semibold text-slate-800">{skills.length} skills added</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Interests:</span>
                  <span className="font-semibold text-slate-800">{selectedInterests.join(', ')}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Work Preference:</span>
                  <span className="font-semibold text-slate-800">{workStyle} • {timeline}</span>
                </div>
              </div>
            </div>
          )}

          {/* Step Navigation Controls */}
          <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {currentStep < 6 ? (
              <button
                type="button"
                onClick={nextStep}
                disabled={isSubmitting}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSaveStep(true)}
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-2 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSubmitting ? 'Analyzing...' : 'Discover My Career Paths'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
