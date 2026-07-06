import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Pages
import Landing from './pages/Landing';
import OnboardingPage from './pages/OnboardingPage';
import HR from './pages/HR';
import Auth from './pages/Auth';

// Components
import Nav from './components/Nav';
import { Toaster } from 'react-hot-toast';
import { useStore } from './lib/store';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  const showNav = location.pathname !== '/login' && location.pathname !== '/';

  return (
    <>
      {showNav && <Nav />}
      <div className={showNav ? "pt-16" : ""}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Auth />} />
            <Route 
              path="/onboard" 
              element={
                <ProtectedRoute>
                  <OnboardingPage />
                </ProtectedRoute>
              } 
            />
            <Route
              path="/hr"
              element={
                <ProtectedRoute>
                  <HR />
                </ProtectedRoute>
              }
            />
            {/* 404 Redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </div>
    </>
  );
};

function App() {
  const theme = useStore((state) => state.theme);

  React.useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <div className="bg-slate-50 dark:bg-[#0A0F1E] min-h-screen text-slate-900 dark:text-[#F0F4FF] transition-colors duration-300">
        <AnimatedRoutes />
      </div>
    </BrowserRouter>
  );
}

export default App;
