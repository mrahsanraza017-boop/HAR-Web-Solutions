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

export default function ProjectsPage({ onNavigate }) {
  return (
    <div className="space-y-16 pb-20">

      {/* 1. Page Header & Breadcrumbs */}
      <section className="relative pt-12 pb-8 overflow-hidden">
        <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none">
          <img
            src="/hero-bg.jpg"
            alt="Projects Ambient Background"
            className="w-full h-full object-cover object-center opacity-25 mix-blend-screen scale-105"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/src/assets/hero-bg.jpg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/90 to-slate-950" />
        </div>
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/30 via-slate-950 to-slate-950" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-slate-400 mb-4">
            <button onClick={() => onNavigate('home')} className="hover:text-blue-300 transition-colors">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-blue-400 font-semibold">Projects & Case Studies</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-4">
              <Briefcase className="w-3.5 h-3.5" />
              <span>Production Deployments & Live Demos</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              Engineering Case Studies & <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">
                Interactive Video Walkthroughs
              </span>
            </h1>
            <p className="text-sm text-slate-300 mt-4 leading-relaxed">
              Explore real-world client platforms built by HAR Web Solutions across high-converting websites, autonomous multi-agent pipelines, ultra-fast AI chatbots, and conversational AI voice receptionists.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Interactive Projects Showcase & Embedded Video Player */}
      <ProjectsShowcase />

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

