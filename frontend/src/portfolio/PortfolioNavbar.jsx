import React, { useState, useEffect } from 'react';
import harLogo from '../assets/har-logo.png';
import { 
  Calendar, 
  Menu, 
  X, 
  ChevronRight,
  User,
  ShieldCheck
} from 'lucide-react';

export default function PortfolioNavbar({ currentPage, onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clientUser, setClientUser] = useState(null);

  useEffect(() => {
    const loadClientUser = () => {
      try {
        const savedUser = localStorage.getItem('har_client_user');
        const savedToken = localStorage.getItem('har_client_token');
        if (savedToken && savedUser) {
          setClientUser(JSON.parse(savedUser));
        } else {
          setClientUser(null);
        }
      } catch (e) {
        setClientUser(null);
      }
    };

    loadClientUser();

    // Listen for real-time auth and profile updates across the whole site
    window.addEventListener('storage', loadClientUser);
    window.addEventListener('har_client_auth_change', loadClientUser);

    return () => {
      window.removeEventListener('storage', loadClientUser);
      window.removeEventListener('har_client_auth_change', loadClientUser);
    };
  }, [currentPage]);

  // All core navigation pages for the center button-like header
  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'services', label: 'Services' },
    { id: 'projects', label: 'Projects' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' }
  ];

  const handleLinkClick = (id) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  const isClientLoggedIn = Boolean(clientUser);
  const isPortalActive = currentPage === 'portal';

  return (
    // Full-width backdrop sticky header ensuring zero background bleed-through or overlapping
    <header className="sticky top-0 z-50 w-full bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/70 shadow-lg shadow-black/30 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4 w-full">
        
        {/* 1. TOP LEFT: Brand Logo (Big & Prominent) */}
        <button 
          type="button"
          onClick={() => handleLinkClick('home')} 
          className="flex items-center cursor-pointer group shrink-0 transition-transform duration-300 hover:scale-105 select-none bg-transparent border-0 p-0"
          aria-label="HAR Web Solutions - Home"
          title="HAR Web Solutions - Home"
        >
          <img
            src={harLogo}
            alt="HAR Web Solutions Logo"
            width="180"
            height="56"
            decoding="async"
            className="h-10 sm:h-12 md:h-13 lg:h-14 w-auto object-contain drop-shadow-[0_2px_16px_rgba(37,99,235,0.35)]"
          />
        </button>

        {/* 2. CENTER: Button-like Header displaying ALL Pages */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center p-1.5 rounded-full bg-white/95 backdrop-blur-2xl border border-slate-200/90 shadow-xl shadow-slate-900/10 shrink-0">
          {navLinks.map((link) => {
            const isActive = currentPage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 text-white shadow-lg shadow-blue-600/35 border border-blue-400/40 scale-[1.02]'
                    : 'text-slate-700 hover:text-blue-600 hover:bg-slate-100 font-semibold'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* 3. TOP RIGHT: Action Items (Book Call + Profile Button for Client Portal) */}
        <div className="hidden sm:flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Book Strategy Call Button (Sunset Orange / Gold accent) */}
          <button
            onClick={() => handleLinkClick('book')}
            className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs font-black text-slate-950 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 shadow-xl shadow-orange-500/25 transition-all cursor-pointer transform hover:scale-[1.03] active:scale-95"
          >
            <Calendar className="w-3.5 h-3.5 fill-slate-950" />
            <span>Book Strategy Call</span>
          </button>

          {/* Profile-like Button on Top Right Corner for Client Portal */}
          <button
            onClick={() => handleLinkClick('portal')}
            title={isClientLoggedIn ? `Client Portal • ${clientUser?.name || 'Customer Account'}` : "Client Portal Profile & Login"}
            className={`flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer border ${
              isPortalActive
                ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/35 ring-2 ring-blue-400/50 scale-[1.03]'
                : isClientLoggedIn
                  ? 'bg-white/95 text-slate-900 border-emerald-400 shadow-md shadow-emerald-500/15 hover:border-emerald-500 hover:bg-emerald-50/50'
                  : 'bg-white/95 text-slate-800 border-slate-200/90 shadow-md shadow-slate-900/5 hover:border-blue-400 hover:text-blue-600 hover:bg-slate-50'
            }`}
          >
            <div className="relative flex items-center justify-center">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black overflow-hidden ${
                isClientLoggedIn
                  ? 'bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-sm ring-1 ring-emerald-400/50'
                  : 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white'
              }`}>
                {isClientLoggedIn && clientUser?.avatar_url ? (
                  <img
                    src={clientUser.avatar_url}
                    alt={clientUser.name || 'User'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : isClientLoggedIn && clientUser?.name ? (
                  clientUser.name.slice(0, 2).toUpperCase()
                ) : (
                  <User className="w-3.5 h-3.5" />
                )}
              </div>
              {isClientLoggedIn && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse" />
              )}
            </div>
            <span className="hidden md:inline font-bold">
              {isClientLoggedIn ? (clientUser?.name?.split(' ')[0] || 'Portal') : 'Client Portal'}
            </span>
          </button>
        </div>

        {/* Mobile Menu & Quick Controls (< sm / < lg) */}
        <div className="flex sm:hidden items-center gap-1.5 shrink-0">
          {/* Mobile Profile Icon Button */}
          <button
            type="button"
            onClick={() => handleLinkClick('portal')}
            aria-label="Client Portal"
            title="Client Portal"
            className={`p-2 rounded-full border transition-all cursor-pointer ${
              isPortalActive
                ? 'bg-blue-600 text-white border-blue-500 shadow-md ring-2 ring-blue-400/40'
                : isClientLoggedIn
                  ? 'bg-slate-900 text-emerald-400 border-emerald-500/50 shadow-sm'
                  : 'bg-slate-900/90 text-slate-200 border-slate-700/80 hover:border-slate-600 shadow-sm'
            }`}
          >
            <div className="relative flex items-center justify-center">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black overflow-hidden ${
                isClientLoggedIn ? 'bg-emerald-500 text-white ring-1 ring-emerald-400/50' : 'bg-blue-600 text-white'
              }`}>
                {isClientLoggedIn && clientUser?.avatar_url ? (
                  <img
                    src={clientUser.avatar_url}
                    alt={clientUser.name || 'User'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : isClientLoggedIn && clientUser?.name ? (
                  clientUser.name.slice(0, 2).toUpperCase()
                ) : (
                  <User className="w-3 h-3" />
                )}
              </div>
              {isClientLoggedIn && (
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-1 ring-white" />
              )}
            </div>
          </button>

          <button
            onClick={() => handleLinkClick('book')}
            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-black shadow-md shadow-orange-500/20 cursor-pointer hover:scale-105 transition-transform"
          >
            Book
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="p-2 rounded-full bg-slate-900/90 border border-slate-700/80 shadow-md text-slate-200 hover:text-white hover:border-slate-600 cursor-pointer transition-colors"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer (Floating Island) */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 bg-slate-900/95 border border-slate-800 rounded-3xl p-4 space-y-2 backdrop-blur-3xl shadow-2xl shadow-black/60">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold transition-all ${
                currentPage === link.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span>{link.label}</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          ))}

          {/* Dedicated Client Portal button in Mobile Drawer */}
          <button
            onClick={() => handleLinkClick('portal')}
            className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold transition-all ${
              isPortalActive
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800/80 text-slate-200 hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                <User className="w-3 h-3" />
              </div>
              <span>{isClientLoggedIn ? `Client Portal (${clientUser?.name || 'Account'})` : 'Client Portal / Profile'}</span>
            </div>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </button>

          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
            <button
              onClick={() => handleLinkClick('book')}
              className="w-full py-3 rounded-full text-xs font-black text-center bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 cursor-pointer shadow-md shadow-orange-500/20"
            >
              Book Strategy Call
            </button>
          </div>
        </div>
      )}
      </div>
    </header>
  );
}
