import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './services/api';

// Layout
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { Footer } from './components/layout/Footer';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CareerMatchesPage } from './pages/CareerMatchesPage';
import { ExploreCareersPage } from './pages/ExploreCareersPage';
import { CareerDetailPage } from './pages/CareerDetailPage';
import { SkillGapPage } from './pages/SkillGapPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { ProfilePage } from './pages/ProfilePage';
import { SavedItemsPage } from './pages/SavedItemsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const AppContent: React.FC = () => {
  const { user, profile, isAuthenticated, isLoading } = useAuth();
  // Default to 'login' page so anyone opening the app lands directly on the Login page
  const [currentPage, setCurrentPage] = useState<string>('login');
  const [pageParams, setPageParams] = useState<Record<string, any>>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Sync page based on authentication and role
  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        if (currentPage === 'landing' || currentPage === 'login' || currentPage === 'register') {
          if (user?.role === 'admin') {
            setCurrentPage('admin-dashboard');
          } else if (profile && !profile.completedOnboarding) {
            setCurrentPage('onboarding');
          } else {
            setCurrentPage('dashboard');
          }
        } else if (user?.role === 'admin' && ['dashboard', 'matches', 'skill-gap', 'roadmap', 'assessment', 'profile', 'onboarding'].includes(currentPage)) {
          // Admin redirected to admin dashboard from student pages
          setCurrentPage('admin-dashboard');
        } else if (user?.role === 'student' && currentPage.startsWith('admin-')) {
          // Regular student blocked from admin console
          setCurrentPage('dashboard');
        }
      }
    }
  }, [isAuthenticated, isLoading, user?.role, profile?.completedOnboarding, currentPage]);

  // Refresh notifications count periodically
  const fetchUnreadCount = async () => {
    if (isAuthenticated) {
      try {
        const res = await api.getNotifications();
        setUnreadCount(res.unreadCount || 0);
      } catch (err) {
        // Silently fail if not logged in yet
      }
    }
  };

  useEffect(() => {
    fetchUnreadCount();
  }, [isAuthenticated, currentPage]);

  const handleNavigate = (page: string, params?: Record<string, any>) => {
    const cleanPage = page.startsWith('/') ? page.slice(1) : page;
    setCurrentPage(cleanPage);
    if (params) {
      setPageParams(params);
    }
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-slate-500">Loading PathPilot...</span>
        </div>
      </div>
    );
  }

  // Public Views for Unauthenticated Visitors
  if (!isAuthenticated) {
    if (currentPage === 'register') {
      return (
        <div className="min-h-screen flex flex-col bg-slate-50">
          <Navbar
            onNavigate={handleNavigate}
            currentPage={currentPage}
            unreadNotificationsCount={unreadCount}
          />
          <main className="flex-1">
            <RegisterPage onNavigate={handleNavigate} />
          </main>
          <Footer onNavigate={handleNavigate} />
        </div>
      );
    }

    if (currentPage === 'landing') {
      return (
        <div className="min-h-screen flex flex-col bg-white">
          <Navbar
            onNavigate={handleNavigate}
            currentPage={currentPage}
            unreadNotificationsCount={unreadCount}
          />
          <main className="flex-1">
            <LandingPage onNavigate={handleNavigate} />
          </main>
          <Footer onNavigate={handleNavigate} />
        </div>
      );
    }

    if (currentPage === 'explore-careers') {
      return (
        <div className="min-h-screen flex flex-col bg-white">
          <Navbar
            onNavigate={handleNavigate}
            currentPage={currentPage}
            unreadNotificationsCount={unreadCount}
          />
          <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
            <ExploreCareersPage onNavigate={handleNavigate} />
          </main>
          <Footer onNavigate={handleNavigate} />
        </div>
      );
    }

    if (currentPage === 'resources') {
      return (
        <div className="min-h-screen flex flex-col bg-white">
          <Navbar
            onNavigate={handleNavigate}
            currentPage={currentPage}
            unreadNotificationsCount={unreadCount}
          />
          <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
            <ResourcesPage onNavigate={handleNavigate} />
          </main>
          <Footer onNavigate={handleNavigate} />
        </div>
      );
    }

    // Default: Always open the Login Page on initial load or /login
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar
          onNavigate={handleNavigate}
          currentPage="login"
          unreadNotificationsCount={unreadCount}
        />
        <main className="flex-1">
          <LoginPage onNavigate={handleNavigate} />
        </main>
        <Footer onNavigate={handleNavigate} />
      </div>
    );
  }

  // Explicit landing page view when authenticated
  if (currentPage === 'landing') {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar
          onNavigate={handleNavigate}
          currentPage={currentPage}
          unreadNotificationsCount={unreadCount}
        />
        <main className="flex-1">
          <LandingPage onNavigate={handleNavigate} />
        </main>
        <Footer onNavigate={handleNavigate} />
      </div>
    );
  }

  // Onboarding Page (Dedicated Focused View)
  if (currentPage === 'onboarding') {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar
          onNavigate={handleNavigate}
          currentPage={currentPage}
          unreadNotificationsCount={unreadCount}
        />
        <OnboardingPage onNavigate={handleNavigate} />
      </div>
    );
  }

  // Authenticated App Shell (Sidebar + TopBar + Main Content Area)
  return (
    <div className="min-h-screen bg-slate-50/60 flex">
      {/* Sidebar for Desktop & Mobile Drawer */}
      <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        unreadCount={unreadCount}
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onOpenMobileSidebar={() => setSidebarOpen(prev => !prev)}
          currentPage={currentPage}
          onNavigate={handleNavigate}
          unreadCount={unreadCount}
          onRefreshNotifications={fetchUnreadCount}
        />

        <main className="flex-1 pb-16">
          {/* Student Pages */}
          {currentPage === 'dashboard' && <DashboardPage onNavigate={handleNavigate} />}
          {currentPage === 'matches' && <CareerMatchesPage onNavigate={handleNavigate} />}
          {currentPage === 'explore-careers' && <ExploreCareersPage onNavigate={handleNavigate} />}
          {currentPage === 'career-detail' && (
            <CareerDetailPage
              careerId={pageParams.careerId || profile?.targetCareerId || 'software-engineer'}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'skill-gap' && (
            <SkillGapPage
              initialCareerId={pageParams.careerId || profile?.targetCareerId}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'roadmap' && <RoadmapPage onNavigate={handleNavigate} />}
          {currentPage === 'resources' && (
            <ResourcesPage
              initialSkill={pageParams.skill}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'assessment' && <AssessmentPage onNavigate={handleNavigate} />}
          {currentPage === 'profile' && <ProfilePage />}
          {currentPage === 'saved' && <SavedItemsPage onNavigate={handleNavigate} />}
          {currentPage === 'notifications' && <NotificationsPage onNavigate={handleNavigate} />}
          {currentPage === 'settings' && <SettingsPage />}

          {/* Admin Pages */}
          {(currentPage === 'admin-dashboard' ||
            currentPage === 'admin-students' ||
            currentPage === 'admin-careers' ||
            currentPage === 'admin-skills' ||
            currentPage === 'admin-resources' ||
            currentPage === 'admin-assessments') && (
            <AdminDashboardPage onNavigate={handleNavigate} currentPage={currentPage} />
          )}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
