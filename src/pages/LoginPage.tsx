import React, { useState, useEffect } from 'react';
import { Compass, ShieldCheck, ArrowRight, AlertCircle, Lock, Mail, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onNavigate: (page: string, params?: Record<string, any>) => void;
  initialMode?: 'student' | 'admin';
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, initialMode = 'student' }) => {
  const { login } = useAuth();
  const [loginMode, setLoginMode] = useState<'student' | 'admin'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  // Sync mode if initialMode prop changes
  useEffect(() => {
    if (initialMode) {
      setLoginMode(initialMode);
    }
  }, [initialMode]);

  const handleModeChange = (mode: 'student' | 'admin') => {
    setLoginMode(mode);
    setError(null);
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await login(email.trim(), password);
      // App.tsx auth observer will route admin to admin-dashboard, student to dashboard/onboarding
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-50/60">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 p-8 shadow-sm">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div
            className={`w-11 h-11 rounded-xl text-white flex items-center justify-center mx-auto mb-3 shadow-xs transition-colors ${
              loginMode === 'admin' ? 'bg-amber-600' : 'bg-indigo-600'
            }`}
          >
            {loginMode === 'admin' ? <ShieldCheck className="w-6 h-6" /> : <Compass className="w-6 h-6" />}
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {loginMode === 'admin' ? 'Admin Portal' : 'Welcome to PathPilot'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {loginMode === 'admin'
              ? 'Authorized access for platform management & diagnostics'
              : 'Sign in to access your personalized career roadmaps and resources'}
          </p>
        </div>

        {/* Portal Role Tabs */}
        <div className="flex p-1 bg-slate-100 rounded-xl mb-6 border border-slate-200/70">
          <button
            type="button"
            onClick={() => handleModeChange('student')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              loginMode === 'student'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Student Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('admin')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              loginMode === 'admin'
                ? 'bg-white text-amber-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Admin Portal</span>
          </button>
        </div>

        {/* Admin Info Banner */}
        {loginMode === 'admin' && (
          <div className="mb-5 p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-xl text-xs text-amber-900 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-amber-800">
              <Lock className="w-3.5 h-3.5" />
              <span>Administrator Security Gate</span>
            </div>
            <p className="text-[11px] text-amber-800/90 leading-relaxed">
              Admin panel access is strictly restricted. Please enter your administrator email and password to proceed.
            </p>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {forgotSent && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700">
            Password reset instructions have been sent to your email.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {loginMode === 'admin' ? 'Administrator Email ID' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={loginMode === 'admin' ? 'admin@example.com' : 'you@example.com'}
                className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              {loginMode === 'student' && (
                <button
                  type="button"
                  onClick={() => setForgotSent(true)}
                  className="text-[11px] font-semibold text-indigo-600 hover:underline"
                >
                  Forgot?
                </button>
              )}
            </div>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={loginMode === 'admin' ? '••••••••' : 'Your account password'}
                className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full mt-2 py-2.5 px-4 text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer ${
              loginMode === 'admin'
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <span>
              {isLoading
                ? 'Verifying...'
                : loginMode === 'admin'
                ? 'Sign In to Admin Panel'
                : 'Sign In to Dashboard'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {loginMode === 'student' ? (
          <p className="mt-6 text-center text-xs text-slate-500">
            Don't have an account yet?{' '}
            <button
              onClick={() => onNavigate('register')}
              className="font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              Create account
            </button>
          </p>
        ) : (
          <p className="mt-6 text-center text-xs text-slate-500">
            Need student access?{' '}
            <button
              onClick={() => handleModeChange('student')}
              className="font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              Switch to Student Login
            </button>
          </p>
        )}
      </div>
    </div>
  );
};
