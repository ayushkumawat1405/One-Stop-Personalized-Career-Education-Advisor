import React, { useEffect } from 'react';
import {
  LayoutDashboard,
  User,
  ClipboardCheck,
  Compass,
  Split,
  Map,
  BookOpen,
  Bookmark,
  Bell,
  Settings,
  GraduationCap,
  Sparkles,
  Layers,
  BarChart3,
  LogOut,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  unreadCount?: number;
}

interface NavItem {
  id: string;
  label: string;
  icon: any;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  isOpen,
  onClose,
  isOpenMobile,
  onCloseMobile,
  unreadCount = 0
}) => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'admin';

  // Support both isOpen/onClose and legacy isOpenMobile/onCloseMobile
  const isMenuOpen = isOpen ?? isOpenMobile ?? false;
  const handleClose = onClose || onCloseMobile || (() => {});

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMenuOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen, handleClose]);

  const studentNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'matches', label: 'Career Matches', icon: Sparkles },
    { id: 'explore-careers', label: 'Explore Careers', icon: Compass },
    { id: 'skill-gap', label: 'Skill Gap Analysis', icon: Split },
    { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
    { id: 'resources', label: 'Course Resources', icon: BookOpen },
    { id: 'assessment', label: 'Career Assessment', icon: ClipboardCheck },
    { id: 'saved', label: 'Saved Items', icon: Bookmark },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount > 0 ? unreadCount : undefined },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const adminNavItems: NavItem[] = [
    { id: 'admin-dashboard', label: 'Overview & Stats', icon: BarChart3 },
    { id: 'admin-students', label: 'Student Directory', icon: GraduationCap },
    { id: 'admin-careers', label: 'Manage Careers', icon: Compass },
    { id: 'admin-skills', label: 'Manage Skills', icon: Layers },
    { id: 'admin-resources', label: 'Manage Resources', icon: BookOpen },
    { id: 'admin-assessments', label: 'Manage Questions', icon: ClipboardCheck },
    { id: 'settings', label: 'Admin Settings', icon: Settings }
  ];

  const navItems = isAdmin ? adminNavItems : studentNavItems;

  const handleItemClick = (pageId: string) => {
    onNavigate(pageId);
    handleClose(); // Always close menu bar upon option selection on all screen sizes!
  };

  return (
    <>
      {/* Backdrop overlay for both full screen and mobile */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
          onClick={handleClose}
          aria-label="Close menu backdrop"
        />
      )}

      {/* Sidebar Drawer Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 sm:w-80 bg-white border-r border-slate-200/90 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header & Cross (X) Close Button */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-slate-900">PathPilot</span>
              <span className="ml-1.5 text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                {isAdmin ? 'Admin' : 'Advisor'}
              </span>
            </div>
          </div>

          {/* Close Cross Button (X) - Always visible on all screens (full screen and mobile) */}
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 rounded-lg transition-colors cursor-pointer flex items-center justify-center shadow-2xs"
            title="Close menu (Esc)"
            aria-label="Close menu"
          >
            <X className="w-5 h-5 text-slate-700" />
          </button>
        </div>

        {/* User Card */}
        {user && (
          <div className="px-4 py-3.5 border-b border-slate-100 bg-slate-50/50 shrink-0">
            <div className="flex items-center gap-3">
              <img
                src={
                  user.avatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover border border-slate-200"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] uppercase font-bold tracking-wider text-slate-400">
            {isAdmin ? 'Administration' : 'Student Navigation'}
          </div>

          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-colors text-left cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-indigo-600' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-indigo-600 text-white leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-slate-100 shrink-0">
          <button
            onClick={() => {
              logout();
              onNavigate('landing');
              handleClose();
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
