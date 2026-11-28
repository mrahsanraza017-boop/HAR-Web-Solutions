import React from 'react';
import { 
  Briefcase, 
  ChevronRight, 
  Play, 
  ExternalLink, 
  CheckCircle2, 
  Calendar,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import ProjectsShowcase from '../ProjectsShowcase';

export default function ProjectsPage({ pageData, globalData, onNavigate }) {
  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Interactive Projects Showcase & Embedded Video Player */}
      <ProjectsShowcase projectsData={pageData} globalData={globalData} />

      {/* 3. Engineering Standards Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-3">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Full Source Code Ownership</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every client project includes clean Git repository transfers, documented APIs, and zero vendor lock-in.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Conversion-Focused Architecture</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Engineered with sub-second page loads, structured JSON-LD schema, and direct WhatsApp / calendar sales funnels.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 mb-3">
              <Calendar className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Post-Launch Guarantee</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              All plans include free warranty maintenance, automated backup monitoring, and direct founder support.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-blue-950/40 via-slate-900 to-orange-950/30 border border-blue-500/30 text-center space-y-4">
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Have a Similar Project or Looking for a Custom Solution?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
            Let's discuss how we can engineer an autonomous agent, high-converting website, or voice caller tailored to your industry.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={() => onNavigate('book')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:opacity-95 transition-all cursor-pointer flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Schedule Strategy Call
            </button>
            <button
              onClick={() => onNavigate('services')}
              className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-all cursor-pointer"
            >
              View All Pricing Plans
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}

