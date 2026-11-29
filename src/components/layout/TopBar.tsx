import React, { useState, useEffect } from 'react';
import { Menu, Search, Bell, CheckCircle2, BookOpen, Compass, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { AppNotification, Career, Resource } from '../../types';
import { Modal } from '../common/Modal';

interface TopBarProps {
  onOpenMobileSidebar: () => void;
  currentPage: string;
  onNavigate: (page: string, params?: any) => void;
  unreadCount: number;
  onRefreshNotifications: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenMobileSidebar,
  currentPage,
  onNavigate,
  unreadCount,
  onRefreshNotifications
}) => {
  const { user } = useAuth();
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    careers: Career[];
    skills: { name: string; category: string }[];
    resources: Resource[];
  }>({ careers: [], skills: [], resources: [] });
  const [isSearching, setIsSearching] = useState(false);

  // Notification dropdown
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (showNotifications) {
      api.getNotifications().then(res => setNotifications(res.notifications));
    }
  }, [showNotifications]);

  const handleSearch = async (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults({ careers: [], skills: [], resources: [] });
      return;
    }
    setIsSearching(true);
    try {
      const res = await api.searchAll(val);
      setSearchResults(res);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    onRefreshNotifications();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const pageTitles: Record<string, string> = {
    dashboard: 'Student Dashboard',
    profile: 'Student Career Profile',
    assessment: 'Career Aptitude Assessment',
    matches: 'Personalized Career Matches',
    'explore-careers': 'Explore Career Catalog',
    'career-detail': 'Career Details & Skill Breakdown',
    'skill-gap': 'Skill Gap Analysis',
    roadmap: 'Personalized Learning Roadmap',
    resources: 'Learning Resources & Courses',
    saved: 'My Bookmarked Items',
    notifications: 'Notifications & Updates',
    settings: 'Account Settings',
    'admin-dashboard': 'Admin Analytics Overview',
    'admin-students': 'Registered Students Directory',
    'admin-careers': 'Career Catalog Management',
    'admin-skills': 'Skills & Categories Registry',
    'admin-resources': 'Curated Resources Management',
    'admin-assessments': 'Assessment Question Bank'
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between">
        {/* Left Side: Hamburger & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileSidebar}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-2 cursor-pointer border border-slate-200/80 hover:border-slate-300 shadow-2xs"
            aria-label="Open navigation menu"
            title="Open navigation menu"
          >
            <Menu className="w-5 h-5 text-indigo-600 shrink-0" />
            <span className="text-xs font-bold text-slate-700 hidden sm:inline">Menu</span>
          </button>
          <div className="hidden sm:block">
            <h1 className="text-base font-bold text-slate-900 tracking-tight">
              {pageTitles[currentPage] || 'PathPilot Advisor'}
            </h1>
          </div>
        </div>

        {/* Right Side: Global Search & Notifications & Profile */}
        <div className="flex items-center gap-3">
          {/* Search Trigger Button */}
          <button
            onClick={() => setShowSearchModal(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-500 bg-slate-100 hover:bg-slate-200/80 rounded-lg border border-slate-200 transition-colors w-32 sm:w-56"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate">Search careers, skills...</span>
            <kbd className="hidden sm:inline-block ml-auto text-[10px] bg-white border border-slate-200 rounded px-1 text-slate-400">
              ⌘K
            </kbd>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-indigo-600 rounded-full ring-2 ring-white" />
              )}
            </button>

            {/* Notification popup menu */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                <div className="px-4 py-2 flex items-center justify-between border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-900">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">No notifications yet.</p>
                  ) : (
                    notifications.slice(0, 5).map(n => (
                      <div
                        key={n.id}
                        className={`p-3 text-left hover:bg-slate-50 transition-colors ${
                          !n.read ? 'bg-indigo-50/40' : ''
                        }`}
                      >
                        <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-snug">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {new Date(n.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-2 border-t border-slate-100 text-center">
                  <button
                    onClick={() => {
                      setShowNotifications(false);
                      onNavigate('notifications');
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    View all notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick User Avatar */}
          {user && (
            <button
              onClick={() => onNavigate('profile')}
              className="flex items-center gap-2 pl-2 border-l border-slate-200 hover:opacity-80 transition-opacity"
            >
              <img
                src={
                  user.avatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-200"
                referrerPolicy="no-referrer"
              />
            </button>
          )}
        </div>
      </header>

      {/* Global Search Modal */}
      <Modal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        title="Search PathPilot"
        subtitle="Explore careers, required skills, and learning resources"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              placeholder="e.g. Python, Data Analyst, SQL, Product Manager..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>

          <div className="max-h-80 overflow-y-auto space-y-4 pr-1">
            {searchQuery && !isSearching && searchResults.careers.length === 0 && searchResults.resources.length === 0 && searchResults.skills.length === 0 && (
              <p className="text-xs text-slate-500 text-center py-6">
                No matching careers or resources found for "{searchQuery}".
              </p>
            )}

            {/* Careers */}
            {searchResults.careers.length > 0 && (
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Careers ({searchResults.careers.length})
                </p>
                <div className="space-y-1.5">
                  {searchResults.careers.map(c => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setShowSearchModal(false);
                        onNavigate('career-detail', { careerId: c.id });
                      }}
                      className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-100 text-left transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <Compass className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600">
                            {c.title}
                          </p>
                          <p className="text-[11px] text-slate-500 line-clamp-1">{c.description}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {c.category}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Resources */}
            {searchResults.resources.length > 0 && (
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Learning Resources ({searchResults.resources.length})
                </p>
                <div className="space-y-1.5">
                  {searchResults.resources.map(r => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-100 text-left transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">{r.title}</p>
                          <p className="text-[11px] text-slate-500">
                            {r.provider} • {r.skill || (Array.isArray((r as any).skillsCovered) && (r as any).skillsCovered.length > 0 ? (r as any).skillsCovered.join(', ') : 'Curated')}
                          </p>
                        </div>
                      </div>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="p-1.5 text-slate-400 hover:text-indigo-600"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};
