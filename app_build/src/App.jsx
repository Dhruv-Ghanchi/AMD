// App.jsx — Router setup with auth guard, page transitions, and log modal
import { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import useAppStore from '@store/useAppStore.js';
import { subscribeToAuthState, getUserProfile } from '@services/auth.js';

// Layout
import TopNavbar from '@components/layout/TopNavbar.jsx';
import SideNavbar from '@components/layout/SideNavbar.jsx';
import BottomNav from '@components/layout/BottomNav.jsx';

// Pages
import Onboarding from '@pages/Onboarding.jsx';
import Home       from '@pages/Home.jsx';
import LogMeal    from '@pages/LogMeal.jsx';
import Insights   from '@pages/Insights.jsx';
import Profile    from '@pages/Profile.jsx';

// Log modal (reused from LogMeal page, shown in overlay)
import LogMealModal from './LogMealModal.jsx';

const PAGE_VARIANTS = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -10 },
};

// ── Authenticated layout wrapper ──────────────────────────────────────────────
function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen overflow-hidden">
      <SideNavbar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNavbar />
        <main className="flex-1 overflow-y-auto bg-background pb-20 md:pb-0">
          {children}
        </main>
      </div>
      <BottomNav />
      <LogMealModal />
    </div>
  );
}

// ── Route guard ───────────────────────────────────────────────────────────────
function RequireAuth({ children }) {
  const { user } = useAppStore();
  if (!user) return <Navigate to="/onboarding" replace />;
  return children;
}

// ── Animated page wrapper ─────────────────────────────────────────────────────
function AnimatedPage({ children }) {
  return (
    <motion.div
      variants={PAGE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}

// ── Route declarations ────────────────────────────────────────────────────────
function AppRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/onboarding" element={<AnimatedPage><Onboarding /></AnimatedPage>} />
        <Route path="/home" element={
          <RequireAuth>
            <AppLayout>
              <AnimatedPage><Home /></AnimatedPage>
            </AppLayout>
          </RequireAuth>
        } />
        <Route path="/log" element={
          <RequireAuth>
            <AppLayout>
              <AnimatedPage><LogMeal /></AnimatedPage>
            </AppLayout>
          </RequireAuth>
        } />
        <Route path="/insights" element={
          <RequireAuth>
            <AppLayout>
              <AnimatedPage><Insights /></AnimatedPage>
            </AppLayout>
          </RequireAuth>
        } />
        <Route path="/profile" element={
          <RequireAuth>
            <AppLayout>
              <AnimatedPage><Profile /></AnimatedPage>
            </AppLayout>
          </RequireAuth>
        } />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

// ── Auth bootstrap ────────────────────────────────────────────────────────────
function AuthBootstrap() {
  const { setUser, setProfile, clearAuth, setIsOffline } = useAppStore();

  useEffect(() => {
    const unsub = subscribeToAuthState(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const { profile } = await getUserProfile(firebaseUser.uid);
        if (profile) setProfile(profile);
      } else {
        clearAuth();
      }
    });
    return unsub;
  }, []);

  // Offline detection per ARCHITECTURE.md §5.1
  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline  = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online',  goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online',  goOnline);
    };
  }, []);

  return null;
}

// ── Root App component ────────────────────────────────────────────────────────
export default function App() {
  const isOffline = useAppStore(s => s.isOffline);

  return (
    <HashRouter>
      <AuthBootstrap />

      {/* Offline banner */}
      {isOffline && (
        <div className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-center gap-2 bg-warning/90 text-on-background text-sm font-bold py-2 px-4">
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>wifi_off</span>
          You're offline. AI features are paused.
        </div>
      )}

      <AppRoutes />

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1f1f25',
            color: '#e4e1e9',
            border: '0.5px solid rgba(60, 74, 64, 0.25)',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          },
          success: { iconTheme: { primary: '#43ed9e', secondary: '#003920' } },
          error:   { iconTheme: { primary: '#ffb4ab', secondary: '#690005' } },
        }}
      />
    </HashRouter>
  );
}
