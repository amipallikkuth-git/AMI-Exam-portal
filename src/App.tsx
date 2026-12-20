import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NavigationProvider } from './context/NavigationContext';
import { Navbar } from './components/Navbar';
import { NavigationDrawer } from './components/Common/NavigationDrawer';
import { LoginForm } from './components/Auth/LoginForm';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { TeacherDashboard } from './components/Teacher/TeacherDashboard';
import { ParentDashboard } from './components/Parent/ParentDashboard';
import { ErrorBoundary } from './components/Common/ErrorBoundary';
import { OfflineFallback } from './components/Common/OfflineFallback';
import { SplashScreen } from './components/Common/SplashScreen';
import { Footer } from './components/Common/Footer';

const AppContent: React.FC = () => {
  const { user, isLoading, isLoginRedirectPending, lang, t, institutionSettings } = useAuth();
  const showLoginView = !user || isLoginRedirectPending;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-transparent text-slate-600">
        <div className="w-14 h-14 rounded-2xl bg-white/95 border border-emerald-200 flex items-center justify-center shadow-md mb-4 animate-pulse overflow-hidden">
          <img
            src="/logo.png"
            alt="Al Madrasathul Islamiya Pallikkuth"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-800 mb-2"></div>
        <p className="text-xs font-semibold tracking-wide uppercase text-slate-400">
          Loading Madrasa Portal...
        </p>
      </div>
    );
  }

  const isStaffPortal = !showLoginView && (user.role === 'teacher' || user.role === 'admin');

  return (
    <div className={`min-h-screen min-h-[100dvh] flex-1 flex flex-col text-slate-800 font-sans selection:bg-emerald-100 selection:text-emerald-900 ${isStaffPortal ? 'bg-[#F4F7F6]' : 'bg-transparent'} ${showLoginView ? 'h-[100dvh] overflow-hidden justify-between' : ''}`}>
      <Navbar />

      {/* Slide-out Left Navigation Drawer (rendered outside header backdrop-blur context) */}
      {!showLoginView && user && <NavigationDrawer />}

      <main className={`flex-1 max-w-7xl w-full mx-auto px-2 sm:px-6 lg:px-8 flex flex-col ${showLoginView ? 'py-2 sm:py-4 items-center justify-center' : 'py-2 sm:py-3'}`}>
        {showLoginView ? (
          <LoginForm />
        ) : user.role === 'admin' ? (
          <AdminDashboard />
        ) : user.role === 'teacher' ? (
          <TeacherDashboard />
        ) : user.role === 'parent' ? (
          <ParentDashboard />
        ) : (
          <LoginForm />
        )}
      </main>

      {/* Progressive Web App Offline Connectivity Fallback */}
      <OfflineFallback />

      {/* Embedded Mobile & PWA Splash Screen */}
      <SplashScreen />

      {/* Global Glassmorphic Footer (for non-parent roles; Parent Portal has its own integrated footer) */}
      {(showLoginView || user?.role !== 'parent') && (
        <Footer className={showLoginView ? 'py-2 mt-0' : 'py-2 mt-auto'} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <NavigationProvider>
          <AppContent />
        </NavigationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
