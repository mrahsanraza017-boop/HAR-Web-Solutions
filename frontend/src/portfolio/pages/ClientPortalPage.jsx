import React from 'react';
import { 
  UserCheck, 
  ChevronRight, 
  ShieldCheck, 
  Lock, 
  HelpCircle,
  Calendar,
  MessageCircle
} from 'lucide-react';
import CustomerPortalSection from '../CustomerPortalSection';

export default function ClientPortalPage({ onNavigate }) {
  const [isLoggedIn, setIsLoggedIn] = React.useState(() => {
    return !!localStorage.getItem('har_client_token');
  });

  return (
    <div className="space-y-12 pb-20">
      
      {/* 1. Page Header & Breadcrumbs (Displayed ONLY for authenticated client workspace, removed from Login & Sign Up page) */}
      {isLoggedIn ? (
        <section className="relative pt-12 pb-8 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/40 via-slate-950 to-slate-950" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-slate-400 mb-4">
              <button onClick={() => onNavigate('home')} className="hover:text-blue-300 transition-colors">
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="text-orange-400 font-semibold">Client Portal</span>
            </nav>

            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-4">
                <UserCheck className="w-3.5 h-3.5 text-orange-400" />
                <span>Encrypted Client Workspace</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                Customer Account & <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">
                  Project Deliverables Hub
                </span>
              </h1>
              <p className="text-sm text-slate-300 mt-4 leading-relaxed">
                Track real-time engineering milestones, review staging URLs, download invoice statements, and communicate directly with Hafiz Ahmad Raza and the HAR Web Solutions team.
              </p>
            </div>
          </div>
        </section>
      ) : (
        /* Minimal breadcrumb for Login & Sign up page */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <nav className="flex items-center gap-2 text-xs text-slate-400">
            <button onClick={() => onNavigate('home')} className="hover:text-blue-300 transition-colors">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-orange-400 font-semibold">Client Portal Access</span>
          </nav>
        </div>
      )}

      {/* 2. Customer Portal Interface */}
      <CustomerPortalSection
        onNavigate={onNavigate}
        onBookMeeting={() => onNavigate('book')}
        onExploreProjects={() => onNavigate('projects')}
        onAuthStateChange={(state) => setIsLoggedIn(state)}
      />

      {/* 3. Help & Support Notice */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
              <Lock className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Need Client Account Assistance?</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                If you have an active project and cannot find your Client ID or access token, our support desk is active 24/7.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('contact')}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
            >
              Contact Support Desk
            </button>
            <button
              onClick={() => onNavigate('book')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 text-xs font-bold transition-all cursor-pointer hover:opacity-90"
            >
              Book Review Call
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}

