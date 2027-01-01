import { useState, useEffect, useCallback } from 'react';
import { PortfolioProvider } from './context/PortfolioContext';
import BackgroundEffects from './components/BackgroundEffects';
import StudioTopBar from './components/StudioTopBar';
import FloatingDock from './components/FloatingDock';
import OverviewBento from './components/OverviewBento';
import WorkStudio from './components/WorkStudio';
import JourneyStudio from './components/JourneyStudio';
import ContactStudio from './components/ContactStudio';
import AdminStudio from './components/AdminStudio';
import ReviewSubmitPage from './components/ReviewSubmitPage';

const VIEW_KEYS = {
  '1': 'overview',
  '2': 'work',
  '3': 'journey',
  '4': 'contact',
};

function isAdminPath() {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin' || window.location.hash === '#admin';
}

function isReviewPath() {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/review' || window.location.hash === '#review';
}

function getInitialView() {
  if (isAdminPath()) return 'admin';
  if (isReviewPath()) return 'review';
  return 'overview';
}

function StudioApp() {
  const [activeView, setActiveView] = useState(getInitialView);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    try {
      localStorage.setItem('krm_theme', 'light');
    } catch {
      // ignore
    }
  }, []);

  const navigateTo = useCallback((view) => {
    setActiveView(view);
    if (view === 'admin') {
      if (window.location.pathname !== '/admin') {
        window.history.pushState(null, '', '/admin');
      }
    } else if (view === 'review') {
      if (window.location.pathname !== '/review') {
        window.history.pushState(null, '', '/review');
      }
    } else if (isAdminPath() || isReviewPath()) {
      window.history.pushState(null, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      setActiveView(getInitialView());
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeView === 'admin') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const target = VIEW_KEYS[e.key];
      if (target) {
        navigateTo(target);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigateTo, activeView]);

  if (activeView === 'admin') {
    return (
      <>
        <BackgroundEffects />
        <div className="studio-shell" style={{ paddingBottom: 48 }}>
          <AdminStudio onExit={() => navigateTo('overview')} />
        </div>
      </>
    );
  }

  if (activeView === 'review') {
    return (
      <>
        <BackgroundEffects />
        <div className="studio-shell" style={{ paddingBottom: 48 }}>
          <ReviewSubmitPage onExit={() => navigateTo('overview')} />
        </div>
      </>
    );
  }

  return (
    <>
      <BackgroundEffects />
      <div className="studio-shell">
        <StudioTopBar
          activeView={activeView}
          onNavigate={navigateTo}
        />

        <main>
          {activeView === 'overview' && <OverviewBento onNavigate={navigateTo} />}
          {activeView === 'work' && <WorkStudio />}
          {activeView === 'journey' && <JourneyStudio />}
          {activeView === 'contact' && <ContactStudio />}
        </main>
      </div>

      <FloatingDock activeView={activeView} onNavigate={navigateTo} />
    </>
  );
}

function App() {
  return (
    <PortfolioProvider>
      <StudioApp />
    </PortfolioProvider>
  );
}

export default App;
