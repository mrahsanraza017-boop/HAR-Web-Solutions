import React from 'react';
import { 
  ChevronRight, 
  Lock 
} from 'lucide-react';
import CustomerPortalSection from '../CustomerPortalSection';

export default function ClientPortalPage({ onNavigate }) {
  return (
    <div className="space-y-8 pb-20">
      
      {/* Minimal Breadcrumb Navigation (Banner completely removed from whole client portal) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <nav className="flex items-center gap-2 text-xs text-slate-400">
          <button onClick={() => onNavigate('home')} className="hover:text-blue-300 transition-colors">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-orange-400 font-semibold">Client Portal</span>
        </nav>
      </div>

      {/* Customer Portal Interface */}
      <CustomerPortalSection
        onNavigate={onNavigate}
        onBookMeeting={() => onNavigate('book')}
        onExploreProjects={() => onNavigate('projects')}
      />

      {/* Help & Support Notice */}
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
