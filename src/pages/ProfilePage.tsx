import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { StudentSkill } from '../types';
import { ProgressBar } from '../components/common/ProgressBar';
import {
  User,
  GraduationCap,
  Code,
  Briefcase,
  Heart,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  Save,
  Check
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, profile, updateProfileState, refreshUser } = useAuth();

  const [bio, setBio] = useState(profile?.bio || '');
  const [location, setLocation] = useState(profile?.location || '');

  // Education
  const [degree, setDegree] = useState(profile?.education?.degree || '');
  const [branch, setBranch] = useState(profile?.education?.branch || '');
  const [college, setCollege] = useState(profile?.education?.college || '');
  const [gradYear, setGradYear] = useState<number>(profile?.education?.graduationYear || 2026);
  const [eduLevel, setEduLevel] = useState(profile?.education?.level || 'Undergraduate');

  // Skills
  const [skills, setSkills] = useState<StudentSkill[]>(profile?.skills || []);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');

  // Interests
  const allInterests = [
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
  const [interests, setInterests] = useState<string[]>(profile?.interests || []);

  // Preferences
  const [workStyle, setWorkStyle] = useState<string>(
    profile?.careerPreferences?.workStyle || 'Hybrid'
  );
  const [timeline, setTimeline] = useState<string>(
    profile?.careerPreferences?.timeline || 'Within 6 Months'
  );
  const [careerGoals, setCareerGoals] = useState(profile?.careerPreferences?.careerGoals || '');

  // Completeness feedback
  const [completeness, setCompleteness] = useState<{ profileStrength: number; missingItems: string[] }>({
    profileStrength: profile?.profileStrength || 70,
    missingItems: []
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    api.getProfileCompleteness().then(res => setCompleteness(res));
  }, [profile]);

  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    if (skills.some(s => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) return;
    setSkills(prev => [...prev, { name: newSkillName.trim(), level: newSkillLevel }]);
    setNewSkillName('');
  };

  const handleRemoveSkill = (name: string) => {
    setSkills(prev => prev.filter(s => s.name !== name));
  };

  const toggleInterest = (interest: string) => {
    setInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const payload = {
        bio,
        location,
        education: {
          level: eduLevel as any,
          degree,
          branch,
          graduationYear: gradYear,
          college,
          academicInterests: interests
        },
        skills,
        interests,
        careerPreferences: {
          ...profile?.careerPreferences,
          workStyle,
          timeline,
          careerGoals,
          preferredDomains: interests
        }
      };

      const res = await api.updateProfile(payload);
      updateProfileState(res.profile);
      await refreshUser();
      const comp = await api.getProfileCompleteness();
      setCompleteness(comp);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-4xl mx-auto">
      {/* Profile Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={
                user?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
              }
              alt={user?.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-slate-200"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-slate-900">{user?.name}</h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                  {profile?.education?.degree || 'Student'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
              <p className="text-xs text-slate-400 mt-0.5">{location || 'Location not specified'}</p>
            </div>
          </div>

          {/* Profile Strength Score */}
          <div className="w-full sm:w-60 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            <div className="flex justify-between text-xs font-bold mb-1">
              <span className="text-slate-700">Profile Strength</span>
              <span className="text-indigo-600">{completeness.profileStrength}%</span>
            </div>
            <ProgressBar value={completeness.profileStrength} size="sm" showValueText={false} />
            {completeness.missingItems.length > 0 && (
              <p className="text-[11px] text-slate-500 mt-2">
                💡 {completeness.missingItems[0]}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Basic & Bio */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-600" />
            <span>Personal Information</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. San Francisco, CA / Bengaluru, India"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">About Me / Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Tell us about your background and what you're striving for..."
              className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* 2. Education */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span>Academic Background</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Degree Program</label>
              <input
                type="text"
                value={degree}
                onChange={e => setDegree(e.target.value)}
                placeholder="e.g. B.Tech Computer Science"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Branch / Major</label>
              <input
                type="text"
                value={branch}
                onChange={e => setBranch(e.target.value)}
                placeholder="e.g. Computer Science & Engineering"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                value={gradYear}
                onChange={e => setGradYear(parseInt(e.target.value) || 2026)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* 3. Skills Registry */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Code className="w-4 h-4 text-indigo-600" />
            <span>Technical & Domain Skills</span>
          </h2>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newSkillName}
              onChange={e => setNewSkillName(e.target.value)}
              placeholder="e.g. React, SQL, Figma, Python..."
              className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
            />
            <select
              value={newSkillLevel}
              onChange={e => setNewSkillLevel(e.target.value as any)}
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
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
              <span>Add Skill</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {skills.map(s => (
              <span
                key={s.name}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50/70 border border-indigo-200/80 text-xs font-semibold text-indigo-950"
              >
                <span>{s.name}</span>
                <span className="text-[10px] text-indigo-600 bg-white px-1.5 py-0.2 rounded font-medium">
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
        </div>

        {/* 4. Interests */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Heart className="w-4 h-4 text-indigo-600" />
            <span>Career Interest Areas</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {allInterests.map(interest => {
              const isSelected = interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`p-2.5 text-left rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-2xs'
                      : 'bg-slate-50/60 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{interest}</span>
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-1" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Save Bar */}
        <div className="sticky bottom-4 z-20 bg-white/95 backdrop-blur-xs p-4 rounded-xl border border-slate-200 shadow-lg flex items-center justify-between">
          <span className="text-xs text-slate-500 font-medium">
            {saveSuccess ? (
              <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Profile saved and recommendations updated!</span>
              </span>
            ) : (
              'Remember to save your changes to recalculate recommendations'
            )}
          </span>
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
