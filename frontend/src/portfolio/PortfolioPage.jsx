import React, { useState, useEffect, Suspense, lazy } from 'react';
import PortfolioNavbar from './PortfolioNavbar';
import PortfolioFooter from './PortfolioFooter';
import { fetchAllPagesContent } from '../api';

// HomePage eager for instant LCP; heavy 3D background, chat widget & secondary pages lazy-loaded
import HomePage from './pages/HomePage';
const Tech3DScrolledBackground = lazy(() => import('./Tech3DScrolledBackground'));
const FloatingChatWidget = lazy(() => import('./FloatingChatWidget'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ClientPortalPage = lazy(() => import('./pages/ClientPortalPage'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));

export default function PortfolioPage() {
  // Theme state: 'dark' | 'light'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('har_theme') || 'dark';
  });

  const [pagesData, setPagesData] = useState({});
  const [mountBackground, setMountBackground] = useState(false);
  const [mountHeavyWidgets, setMountHeavyWidgets] = useState(false);

  // Mount the 3D background immediately after first paint so there is no pop-in flash on scroll/tap
  useEffect(() => {
    const rafId = requestAnimationFrame(() => setMountBackground(true));
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Defer chat widget until first user interaction so initial load stays responsive
  useEffect(() => {
    const activate = () => setMountHeavyWidgets(true);
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(ev => window.addEventListener(ev, activate, { once: true, passive: true }));
    return () => {
      events.forEach(ev => window.removeEventListener(ev, activate));
    };
  }, []);

  // Register WebMCP tools for Agentic Browsing (Lighthouse 13.3+)
  useEffect(() => {
    const mc = typeof navigator !== 'undefined' ? navigator.modelContext : null;
    if (!mc || typeof mc.registerTool !== 'function') return;
    try {
      mc.registerTool({
        name: 'navigate_page',
        description: 'Navigate to a page on HAR Web Solutions (home, services, projects, reviews, about, portal, book, contact).',
        inputSchema: {
          type: 'object',
          properties: {
            page: {
              type: 'string',
              enum: ['home', 'services', 'projects', 'reviews', 'about', 'portal', 'book', 'contact'],
              description: 'Target page route identifier'
            }
          },
          required: ['page']
        },
        execute: async ({ page }) => {
          handleNavigate(page);
          return { navigated_to: page };
        }
      });

      mc.registerTool({
        name: 'get_services_overview',
        description: 'Get HAR Web Solutions core services, starting prices ($80+), and bundle discounts (10%-25% off).',
        inputSchema: { type: 'object', properties: {} },
        execute: async () => ({
          agency: 'HAR Web Solutions',
          founder: 'Hafiz Ahmad Raza',
          whatsapp: '+923158699548',
          services: [
            { id: 'web_development', name: 'Website Development', starting_price_usd: 80 },
            { id: 'ai_chatbots', name: 'AI Chatbots', starting_price_usd: 120 },
            { id: 'ai_agents', name: 'Autonomous AI Agents', starting_price_usd: 180 },
            { id: 'ai_calling_agents', name: 'AI Calling Voice Agents', starting_price_usd: 250 }
          ],
          bundle_discounts: { '2_services': '10%', '3_services': '15%', '4_services': '25%' }
        })
      });
    } catch (e) {}
  }, []);

  useEffect(() => {
    fetchAllPagesContent()
      .then(data => {
        if (data && typeof data === 'object') {
          setPagesData(data);
          const brandName = data.global?.content?.business_name || data.global?.title || 'HAR Web Solutions';
          document.title = brandName;
        }
      })
      .catch(err => {
        console.warn("Could not load dynamic page contents:", err);
      });
  }, []);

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

  // Parse initial page from clean pathname (e.g. /services, /projects), normalizing any legacy #/hash
  const validPages = ['home', 'services', 'projects', 'reviews', 'about', 'portal', 'book', 'contact', 'terms'];

  const getPageFromLocation = () => {
    const hash = window.location.hash;
    if (hash.startsWith('#/')) {
      const hashRoute = hash.replace('#/', '').split('?')[0].toLowerCase();
      if (validPages.includes(hashRoute)) {
        const cleanPath = hashRoute === 'home' ? '/' : `/${hashRoute}`;
        window.history.replaceState(null, '', cleanPath);
        return hashRoute;
      }
    }
    const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (!path || path === 'index.html') return 'home';
    if (validPages.includes(path)) return path;
    return 'home';
  };

  const [currentPage, setCurrentPage] = useState(getPageFromLocation);
  const [selectedPackageToOrder, setSelectedPackageToOrder] = useState(null);

  useEffect(() => {
    const handleRouteChange = () => {
      const page = getPageFromLocation();
      setCurrentPage(page);
    };

    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  const handleNavigate = (pageId) => {
    const targetPage = validPages.includes(pageId) ? pageId : 'home';
    const targetPath = targetPage === 'home' ? '/' : `/${targetPage}`;
    setCurrentPage(targetPage);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPackage = (pkg) => {
    setSelectedPackageToOrder(pkg.plan_name || pkg);
    handleNavigate('book');
  };

  // Render the dedicated page component with live dynamic CMS data
  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'services':
        return (
          <ServicesPage 
            pageData={pagesData.services}
            globalData={pagesData.global}
            onNavigate={handleNavigate} 
            onSelectPackage={handleSelectPackage} 
          />
        );
      case 'projects':
        return (
          <ProjectsPage 
            pageData={pagesData.projects}
            globalData={pagesData.global}
            onNavigate={handleNavigate} 
          />
        );
      case 'reviews':
        return (
          <ReviewsPage 
            pageData={pagesData.reviews}
            globalData={pagesData.global}
            onNavigate={handleNavigate} 
          />
        );
      case 'about':
        return (
          <AboutPage 
            pageData={pagesData.about}
            globalData={pagesData.global}
            onNavigate={handleNavigate} 
          />
        );
      case 'portal':
        return (
          <ClientPortalPage 
            pageData={pagesData.global}
            onNavigate={handleNavigate} 
          />
        );
      case 'book':
        return (
          <BookingPage 
            pageData={pagesData.contact}
            globalData={pagesData.global}
            onNavigate={handleNavigate}
            prefilledService={selectedPackageToOrder}
          />
        );
      case 'contact':
        return (
          <ContactPage 
            pageData={pagesData.contact}
            globalData={pagesData.global}
            onNavigate={handleNavigate} 
          />
        );
      case 'terms':
        return (
          <TermsPage 
            onNavigate={handleNavigate} 
          />
        );
      case 'home':
      default:
        return (
          <HomePage 
            pageData={pagesData.home}
            globalData={pagesData.global}
            onNavigate={handleNavigate} 
            onSelectPackage={handleSelectPackage} 
          />
        );
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-slate-100 selection:bg-blue-600 selection:text-white font-sans flex flex-col justify-between">
      
      {/* Lightweight immediate backdrop; 3D WebGL canvas mounts smoothly at -z-20 */}
      <div className="fixed inset-0 -z-30 bg-[#020617] pointer-events-none" aria-hidden="true" />
      {mountBackground && (
        <Suspense fallback={null}>
          <Tech3DScrolledBackground />
        </Suspense>
      )}

      {/* Persistent 3D Navbar */}
      <PortfolioNavbar
        pagesData={pagesData}
        currentPage={currentPage}
        onNavigate={handleNavigate}
      />

      {/* Active Dedicated Page */}
      <main id="main-content" className="flex-1">
        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-slate-400 text-xs">Loading...</div>}>
          {renderCurrentPage()}
        </Suspense>
      </main>

      {/* Persistent Footer */}
      <PortfolioFooter
        pagesData={pagesData}
        onNavigate={handleNavigate}
      />

      {/* Omnichannel AI Live Customer Support Chatbot */}
      {mountHeavyWidgets && (
        <Suspense fallback={null}>
          <FloatingChatWidget
            onBookMeeting={() => handleNavigate('book')}
          />
        </Suspense>
      )}

    </div>
  );
}
