import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, Shield, Bell, Trash2, CheckCircle2, Lock, Database, Terminal, ExternalLink, Copy, Check } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [roadmapReminders, setRoadmapReminders] = useState(true);
  const [careerAlerts, setCareerAlerts] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dbInfo, setDbInfo] = useState<{
    type?: string;
    status?: string;
    databaseName?: string;
    compassConnectionString?: string;
  } | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        if (data && data.database) {
          setDbInfo(data.database);
        }
      })
      .catch(() => {});
  }, []);

  const handleCopyCompass = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <h1 className="text-xl font-bold text-slate-900">Account Settings</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your account preferences, security settings, and alerts.
        </p>
      </div>

      {/* Account Info */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-600" />
          <span>Profile Credentials</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 font-semibold block">Full Name</span>
            <span className="text-slate-800 font-bold text-sm mt-0.5 block">{user?.name}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 font-semibold block">Registered Email</span>
            <span className="text-slate-800 font-bold text-sm mt-0.5 block">{user?.email}</span>
          </div>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-600" />
          <span>Notification Preferences</span>
        </h2>

        <form onSubmit={handleSaveNotifications} className="space-y-3 text-xs">
          <label className="flex items-center justify-between p-3 bg-slate-50/70 rounded-xl border border-slate-200/80 cursor-pointer">
            <div>
              <span className="font-bold text-slate-800 block">Weekly Roadmap Reminders</span>
              <span className="text-slate-500 text-[11px]">
                Receive prompt reminders to keep your learning streak alive.
              </span>
            </div>
            <input
              type="checkbox"
              checked={roadmapReminders}
              onChange={e => setRoadmapReminders(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-slate-50/70 rounded-xl border border-slate-200/80 cursor-pointer">
            <div>
              <span className="font-bold text-slate-800 block">New Resource & Course Alerts</span>
              <span className="text-slate-500 text-[11px]">
                Notify me when new industry courses or guides match my target career.
              </span>
            </div>
            <input
              type="checkbox"
              checked={careerAlerts}
              onChange={e => setCareerAlerts(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
            />
          </label>

          <div className="pt-2 flex items-center justify-between">
            {isSaved ? (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Preferences updated!</span>
              </span>
            ) : <div />}
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>

      {/* Database & MongoDB Compass Integration */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-600" />
            <span>Database & Storage Architecture</span>
          </h2>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
              dbInfo?.type === 'mongodb'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
            }`}
          >
            {dbInfo?.type === 'mongodb' ? '🍃 MongoDB Active' : '📁 Document Store (JSON)'}
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          PathPilot uses a document database schema containing collections for{' '}
          <span className="font-semibold text-slate-800">users</span>,{' '}
          <span className="font-semibold text-slate-800">profiles</span>,{' '}
          <span className="font-semibold text-slate-800">careers</span>,{' '}
          <span className="font-semibold text-slate-800">roadmaps</span>,{' '}
          <span className="font-semibold text-slate-800">resources</span>, and{' '}
          <span className="font-semibold text-slate-800">assessments</span>.
        </p>

        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Terminal className="w-3.5 h-3.5 text-slate-500" />
              <span>MongoDB Compass Connection String:</span>
            </div>
            <button
              onClick={() => handleCopyCompass(dbInfo?.compassConnectionString || 'mongodb://localhost:27017/pathpilot')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer self-start sm:self-auto"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy URI</span>
                </>
              )}
            </button>
          </div>

          <div className="font-mono text-xs text-indigo-700 bg-white p-2.5 rounded-lg border border-slate-200/90 break-all select-all">
            {dbInfo?.compassConnectionString || 'mongodb://localhost:27017/pathpilot'}
          </div>

          <div className="text-[11px] text-slate-500 space-y-1 pt-1">
            <p className="font-medium text-slate-700">How to use locally with MongoDB Compass:</p>
            <ol className="list-decimal list-inside space-y-0.5 pl-1">
              <li>Open MongoDB Compass on your computer.</li>
              <li>Paste <code className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-800">mongodb://localhost:27017</code> into the New Connection screen and click Connect.</li>
              <li>Set <code className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-800">MONGODB_URI=mongodb://localhost:27017/pathpilot</code> in your local <code className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-800">.env</code>.</li>
              <li>Run <code className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-800">npm run seed:mongo</code> and <code className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-800">npm run dev</code>.</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-2xl border border-rose-200/80 p-6 space-y-3">
        <h2 className="text-sm font-bold text-rose-700 flex items-center gap-2">
          <Trash2 className="w-4 h-4" />
          <span>Session & Privacy</span>
        </h2>
        <p className="text-xs text-slate-500">
          Sign out of your active session on this device.
        </p>
        <button
          onClick={logout}
          className="px-4 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 transition-colors"
        >
          Sign Out of PathPilot
        </button>
      </div>
    </div>
  );
};
