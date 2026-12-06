import React, { useState, useEffect, Suspense, lazy } from 'react';
import PortfolioPage from './portfolio/PortfolioPage';

const AdminWorkspace = lazy(() => import('./AdminWorkspace'));
const ClientMockupPreview = lazy(() => import('./portfolio/ClientMockupPreview'));

function WorkspaceFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950 text-slate-400 text-xs font-semibold">
      Loading workspace...
    </div>
  );
}

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Failed to render module.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-200 p-6 text-center gap-3">
          <p className="text-sm font-bold text-rose-400">Workspace failed to load cleanly</p>
          <p className="text-xs text-slate-400 max-w-md font-mono">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const checkIsAdmin = () => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    return path.startsWith('/admin') || hash.startsWith('#admin') || hash.startsWith('#/admin');
  };

  const checkIsAdminAiAssistant = () => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    return (
      path === '/admin/ai-assistant' ||
      path === '/admin/ai-assistant/' ||
      path.startsWith('/admin/ai-assistant') ||
      path.startsWith('/admin/ai_assistant') ||
      hash.startsWith('#/admin/ai-assistant') ||
      hash.startsWith('#admin/ai-assistant') ||
      hash.startsWith('#ai-assistant')
    );
  };

  const checkIsPreview = () => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    return path.startsWith('/preview') || hash.startsWith('#preview') || hash.startsWith('#/preview');
  };

  const [viewMode, setViewMode] = useState(() => (checkIsAdmin() ? 'admin' : 'portfolio'));

  useEffect(() => {
    const handleRouteChange = () => {
      setViewMode(checkIsAdmin() ? 'admin' : 'portfolio');
    };
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  useEffect(() => {
    if (viewMode === 'admin') {
      if (!window.location.pathname.toLowerCase().startsWith('/admin')) {
        window.history.pushState(null, '', '/admin');
      }
    }
  }, [viewMode]);

  const exitAdmin = () => {
    setViewMode('portfolio');
    if (window.location.pathname.toLowerCase().startsWith('/admin') || window.location.hash) {
      window.history.pushState(null, '', '/');
    }
  };

  if (checkIsPreview()) {
    return (
      <RouteErrorBoundary>
        <Suspense fallback={<WorkspaceFallback />}>
          <ClientMockupPreview />
        </Suspense>
      </RouteErrorBoundary>
    );
  }

  if (checkIsAdminAiAssistant()) {
    return (
      <RouteErrorBoundary>
        <Suspense fallback={<WorkspaceFallback />}>
          <AdminWorkspace isAiAssistant={true} onExitAdmin={exitAdmin} />
        </Suspense>
      </RouteErrorBoundary>
    );
  }

  if (viewMode === 'admin') {
    return (
      <RouteErrorBoundary>
        <Suspense fallback={<WorkspaceFallback />}>
          <AdminWorkspace isAiAssistant={false} onExitAdmin={exitAdmin} />
        </Suspense>
      </RouteErrorBoundary>
    );
  }

  return <PortfolioPage onOpenAdmin={() => setViewMode('admin')} />;
}
