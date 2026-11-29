import React from 'react';
import { Compass, User, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onNavigate: (page: string, params?: Record<string, any>) => void;
  currentPage: string;
  unreadNotificationsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage }) => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xs border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Wordmark & Logo */}
        <button
          onClick={() => onNavigate(user ? (user.role === 'admin' ? 'admin-dashboard' : 'dashboard') : 'login')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs group-hover:bg-indigo-700 transition-colors">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">PathPilot</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                {user?.role === 'admin' ? 'Admin' : 'Advisor'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium hidden sm:block leading-none">
              Your personalized path to the right career
            </p>
          </div>
        </button>

        {/* Navigation Links for Public View */}
        {!user && (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              onClick={() => onNavigate('landing')}
              className={`hover:text-indigo-600 transition-colors cursor-pointer ${currentPage === 'landing' ? 'text-indigo-600 font-semibold' : ''}`}
            >
              How It Works
            </button>
            <button
              onClick={() => onNavigate('explore-careers')}
              className={`hover:text-indigo-600 transition-colors cursor-pointer ${currentPage === 'explore-careers' ? 'text-indigo-600 font-semibold' : ''}`}
            >
              Explore Careers
            </button>
            <button
              onClick={() => onNavigate('resources')}
              className={`hover:text-indigo-600 transition-colors cursor-pointer ${currentPage === 'resources' ? 'text-indigo-600 font-semibold' : ''}`}
            >
              Free Resources
            </button>
          </nav>
        )}

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {user ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigate(user.role === 'admin' ? 'admin-dashboard' : 'dashboard')}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {user.role === 'admin' ? (
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                ) : (
                  <User className="w-4 h-4 text-indigo-600" />
                )}
                <span>Go to {user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}</span>
              </button>
              <button
                onClick={logout}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {/* Dedicated Admin Portal Access Button */}
              <button
                onClick={() => onNavigate('login', { mode: 'admin' })}
                title="Administrator Portal Access"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/90 rounded-lg transition-colors cursor-pointer shadow-2xs"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Admin Portal</span>
              </button>

              <button
                onClick={() => onNavigate('login', { mode: 'student' })}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Log In
              </button>

              <button
                onClick={() => onNavigate('register')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
