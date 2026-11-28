import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Calendar, 
  CheckCircle2, 
  Bot, 
  Cpu, 
  Layers, 
  ShieldCheck, 
  PhoneCall, 
  Globe2, 
  Flame,
  Zap,
  TrendingUp,
  Star
} from 'lucide-react';
import HARInteractive3DModel from './HARInteractive3DModel';

export default function HeroSection({ onExploreServices, onExploreBundles, onBookMeeting }) {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32">
      {/* 3D High-Tech Services Ambient Background Image */}
      <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none">
        <img 
          src="/hero-bg.jpg" 
          alt="HAR Web Solutions AI & Web Services Background" 
          className="w-full h-full object-cover object-center opacity-35 mix-blend-screen scale-105 transition-opacity duration-1000"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/src/assets/hero-bg.jpg';
          }}
        />
        {/* Gradients to keep center text crisp and readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/40 to-slate-950" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/20 to-slate-950/90" />
      </div>

      {/* 3D Ambient Glowing Lights */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-gradient-to-tr from-blue-600/25 via-indigo-600/20 to-orange-500/10 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-blue-600/15 rounded-full blur-[100px] pointer-events-none -z-10" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headline & Value Proposition */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Top Founder & Agency Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-blue-500/30 shadow-inner backdrop-blur-md">
              <span className="flex h-2 w-2 rounded-full bg-orange-400 animate-ping" />
              <span className="text-[11px] font-semibold text-slate-200">
                Founded & Engineered by <strong className="text-blue-300 font-bold">Hafiz Ahmad Raza</strong>
              </span>
              <span className="text-[10px] bg-blue-500/20 text-blue-300 font-mono px-2 py-0.5 rounded-full border border-blue-500/30">
                Top-Tier Agency
              </span>
            </div>

            {/* 3D Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
              Architecting <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">Autonomous AI Agents</span> & High-Converting Digital Systems.
            </h1>

            {/* Sub-headline */}
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Empowering ambitious businesses and global brands with enterprise-grade digital architecture. 
              We engineer bespoke, high-converting <strong>Web Platforms</strong>, autonomous <strong>AI Business Agents</strong>, 
              and 24/7 intelligent <strong>Conversational Voice & Chat Systems</strong> engineered to accelerate revenue and drive sustainable growth.
            </p>

            {/* Direct CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-3">
              <button
                onClick={onExploreServices}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm tracking-wide shadow-xl shadow-blue-600/30 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Explore Packages & Pricing</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreBundles}
                className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-850 text-orange-300 border border-orange-500/30 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Configure Multi-Service Bundle (-25%)</span>
              </button>

              <button
                onClick={onBookMeeting}
                className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-750 text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-blue-400" />
                <span>Google Meet Strategy Call</span>
              </button>
            </div>

            {/* Social Proof Strip */}
            <div className="pt-6 border-t border-slate-800/80 flex items-center justify-center lg:justify-start gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                <span className="font-bold text-white">4.98 / 5.0</span>
                <span>(120+ Verified Clients)</span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-blue-400" />
                <span>Global Clients: USA, UK, UAE, Germany, Australia</span>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive 3D Model Showcase */}
          <div className="lg:col-span-5 relative w-full flex items-center justify-center">
            <HARInteractive3DModel onBookMeeting={onBookMeeting} />
          </div>

        </div>
      </div>
    </section>
  );
}

