import React, { useState, useEffect } from 'react';
import PortfolioNavbar from './PortfolioNavbar';
import PortfolioFooter from './PortfolioFooter';
import FloatingChatWidget from './FloatingChatWidget';

// Multipage Components
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import ProjectsPage from './pages/ProjectsPage';
import ReviewsPage from './pages/ReviewsPage';
import AboutPage from './pages/AboutPage';
import ClientPortalPage from './pages/ClientPortalPage';
import BookingPage from './pages/BookingPage';
import ContactPage from './pages/ContactPage';
import TermsPage from './pages/TermsPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';

export default function PortfolioPage({ onOpenAdmin }) {
  // Theme state: 'dark' | 'light'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('har_theme') || 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('har_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Parse initial page from window.location.hash (e.g. #/services) or pathname (e.g. /services, /terms)
  const getPageFromLocation = () => {
    const validPages = ['home', 'services', 'projects', 'reviews', 'about', 'portal', 'book', 'contact', 'terms', 'privacy'];
    const hash = window.location.hash;
    if (hash.startsWith('#/')) {
      const route = hash.replace('#/', '').split('?')[0].replace(/\/+$/, '');
      if (validPages.includes(route)) return route;
    }
    const pathRoute = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
    if (validPages.includes(pathRoute)) return pathRoute;
    return 'home';
  };

  const [currentPage, setCurrentPage] = useState(getPageFromLocation);
  const [selectedPackageToOrder, setSelectedPackageToOrder] = useState(null);

  useEffect(() => {
    const handleLocationChange = () => {
      const page = getPageFromLocation();
      setCurrentPage(page);
    };

    window.addEventListener('hashchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  const handleNavigate = (pageId) => {
    setCurrentPage(pageId);
    if (window.location.pathname !== '/' && window.location.pathname !== '/index.html') {
      window.history.replaceState(null, '', '/');
    }
    window.location.hash = `#/${pageId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPackage = (pkg) => {
    setSelectedPackageToOrder(pkg.plan_name || pkg);
    handleNavigate('book');
  };

  // Render the dedicated page component
  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'services':
        return (
          <ServicesPage
            onNavigate={handleNavigate}
            onSelectPackage={handleSelectPackage}
          />
        );
      case 'projects':
        return (
          <ProjectsPage
            onNavigate={handleNavigate}
          />
        );
      case 'reviews':
        return (
          <ReviewsPage
            onNavigate={handleNavigate}
          />
        );
      case 'about':
        return (
          <AboutPage
            onNavigate={handleNavigate}
          />
        );
      case 'portal':
        return (
          <ClientPortalPage
            onNavigate={handleNavigate}
          />
        );
      case 'book':
        return (
          <BookingPage
            onNavigate={handleNavigate}
            prefilledService={selectedPackageToOrder}
          />
        );
      case 'contact':
        return (
          <ContactPage
            onNavigate={handleNavigate}
          />
        );
      case 'terms':
        return (
          <TermsPage
            onNavigate={handleNavigate}
          />
        );
      case 'privacy':
        return (
          <PrivacyPolicyPage
            onNavigate={handleNavigate}
          />
        );
      case 'home':
      default:
        return (
          <HomePage
            onNavigate={handleNavigate}
            onSelectPackage={handleSelectPackage}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-600 selection:text-white font-sans flex flex-col justify-between">

      {/* Persistent 3D Navbar */}
      <PortfolioNavbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenAdmin={onOpenAdmin}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Active Dedicated Page */}
      <main className="flex-1">
        {renderCurrentPage()}
      </main>

      {/* Persistent Footer */}
      <PortfolioFooter
        onOpenAdmin={onOpenAdmin}
        onNavigate={handleNavigate}
      />

      {/* Omnichannel AI Live Customer Support Chatbot */}
      <FloatingChatWidget
        onBookMeeting={() => handleNavigate('book')}
      />

    </div>
  );
}
