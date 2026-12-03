import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Layers, 
  Zap, 
  Bot, 
  PhoneCall, 
  Globe, 
  CheckCircle2, 
  ShieldCheck, 
  Star, 
  Server, 
  TrendingUp, 
  Calendar,
  Play,
  Award,
  Users
} from 'lucide-react';
import ServicesHeroSection from '../ServicesHeroSection';
import { fetchPortfolioServices, fetchPortfolioProjects, fetchPortfolioReviews } from '../../api';

export default function HomePage({ pageData, globalData, onNavigate, onSelectPackage }) {
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [featuredReviews, setFeaturedReviews] = useState([]);
  const content = pageData?.content || {};

  useEffect(() => {
    fetchPortfolioProjects().then(data => {
      setFeaturedProjects((data || []).slice(0, 3));
    }).catch(() => {});

    fetchPortfolioReviews().then(data => {
      setFeaturedReviews((data || []).slice(0, 3));
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-24 pb-20">
      
      {/* 1. Services Showcase Hero Section with Background Image */}
      <ServicesHeroSection
        heroData={pageData}
        globalData={globalData}
        onExploreServices={() => onNavigate('services')}
        onExploreBundles={() => onNavigate('services')}
        onBookMeeting={() => onNavigate('book')}
      />

      {/* 2. Four Core Capability Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Layers className="w-3.5 h-3.5" />
            <span>{content.hero_badge || "Complete Digital Dominance"}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            {content.why_choose_us_headline || (
              <>Specialized Solutions Engineered for <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">High Growth</span></>
            )}
          </h2>
          <p className="text-sm text-slate-400 mt-3">
            {content.hero_desc || "From high-converting modern websites to autonomous multi-agent systems and real-time voice intelligence."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Pillar 1: Web Development */}
          <div 
            onClick={() => onNavigate('services')}
            className="group relative p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/40 transition-all duration-300 hover:scale-[1.02] cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                <Globe className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono text-orange-400 uppercase tracking-wider font-bold">Starts from $80 (Excl. Hosting)</span>
              <h3 className="text-lg font-bold text-white mt-1 group-hover:text-blue-300 transition-colors">
                Website Development
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Ultra-fast modern websites with local SEO, instant WhatsApp CTAs, and mobile-first conversions.
              </p>
              <div className="mt-4 space-y-1.5 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> All Plans Exclude Hosting
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> Deploy to Any Host of Choice
                </div>
              </div>
            </div>
            <div className="pt-6 flex items-center justify-between text-xs font-semibold text-blue-400 group-hover:text-blue-300">
              <span>View Plans & Pricing</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Pillar 2: AI Chatbots */}
          <div 
            onClick={() => onNavigate('services')}
            className="group relative p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 transition-all duration-300 hover:scale-[1.02] cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                <Bot className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider font-bold">Average Market Pricing ($120 - $360)</span>
              <h3 className="text-lg font-bold text-white mt-1 group-hover:text-indigo-300 transition-colors">
                AI Chatbots
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Sub-300ms ultra-fast conversational AI bots for WhatsApp, websites, and lead qualification.
              </p>
              <div className="mt-4 space-y-1.5 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> Cross-Channel Lead Memory
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> 24/7 Instant Sales Closer
                </div>
              </div>
            </div>
            <div className="pt-6 flex items-center justify-between text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
              <span>View 3 Bot Tiers</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Pillar 3: AI Agents */}
          <div 
            onClick={() => onNavigate('services')}
            className="group relative p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-orange-500/40 transition-all duration-300 hover:scale-[1.02] cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 mb-4 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono text-orange-400 uppercase tracking-wider font-bold">Autonomous Workflows ($180 - $590)</span>
              <h3 className="text-lg font-bold text-white mt-1 group-hover:text-orange-300 transition-colors">
                AI Agents & Swarms
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Autonomous agents that discover non-website businesses, scrape verified data, and run multi-step pipelines.
              </p>
              <div className="mt-4 space-y-1.5 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-orange-400" /> Multi-Agent Collaboration
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-orange-400" /> Zero Human Supervision
                </div>
              </div>
            </div>
            <div className="pt-6 flex items-center justify-between text-xs font-semibold text-orange-400 group-hover:text-orange-300">
              <span>View Agent Tiers</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Pillar 4: AI Calling Agents */}
          <div 
            onClick={() => onNavigate('services')}
            className="group relative p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/40 transition-all duration-300 hover:scale-[1.02] cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                <PhoneCall className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider font-bold">Sub-600ms Voice ($250 - $750)</span>
              <h3 className="text-lg font-bold text-white mt-1 group-hover:text-blue-300 transition-colors">
                AI Calling Agents
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Human-like voice receptionists and outbound qualification agents that book appointments on phone calls.
              </p>
              <div className="mt-4 space-y-1.5 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> Inbound 24/7 Desk
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> Outbound Lead Qualifiers
                </div>
              </div>
            </div>
            <div className="pt-6 flex items-center justify-between text-xs font-semibold text-blue-400 group-hover:text-blue-300">
              <span>View Voice Tiers</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

        </div>
      </section>

      {/* 3. Multi-Service Bundle Promotion Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-950/60 via-slate-900 to-orange-950/40 border border-blue-500/30 p-8 sm:p-12 shadow-2xl">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Multi-Service Package Discounts</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                Combine 2, 3, or 4 Services & <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">
                  Save up to 25% Off Automatically
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                Get website development, an autonomous AI agent, an omnichannel chatbot, and a voice calling agent all working under one unified ecosystem with steep multi-service discounts.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200">
                  <strong className="text-blue-400 font-bold">2 Services:</strong> 10% OFF
                </div>
                <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200">
                  <strong className="text-indigo-400 font-bold">3 Services:</strong> 15% OFF
                </div>
                <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200">
                  <strong className="text-orange-400 font-bold">4 Services:</strong> 25% FULL SUITE OFF
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
              <button
                onClick={() => onNavigate('services')}
                className="w-full px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/25 hover:opacity-95 transition-all text-center cursor-pointer"
              >
                Launch Bundle Calculator
              </button>
              <button
                onClick={() => onNavigate('book')}
                className="w-full px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-semibold text-xs text-center cursor-pointer transition-all"
              >
                Schedule Consultation
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Projects with Video Demo Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-blue-400 font-bold">Proven Track Record</span>
            <h2 className="text-3xl font-black text-white tracking-tight mt-1">
              Featured Client Projects & Live Demos
            </h2>
          </div>
          <button
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            <span>Explore All Projects & Video Demos</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProjects.map((p) => (
            <div
              key={p.id}
              onClick={() => onNavigate('projects')}
              className="group relative rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/40 p-5 transition-all duration-300 hover:scale-[1.02] cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-950 mb-4 border border-slate-800">
                  <img
                    src={p.image_url || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80'}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {p.video_url && (
                    <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-orange-500 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-4 h-4 fill-slate-950 ml-0.5" />
                      </div>
                    </div>
                  )}
                </div>

                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold">
                  {p.category_name}
                </span>
                <h3 className="text-base font-bold text-white mt-2 group-hover:text-blue-300 transition-colors">
                  {p.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  {p.description}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono text-orange-400 font-bold text-[11px]">{p.metrics || 'High Conversion'}</span>
                <span className="text-blue-400 font-semibold text-[11px] flex items-center gap-1">
                  View Case Study <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Verified Client Reviews Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-orange-400 font-bold">Client Feedback</span>
            <h2 className="text-3xl font-black text-white tracking-tight mt-1">
              Trusted by Ambitious Business Leaders
            </h2>
          </div>
          <button
            onClick={() => onNavigate('reviews')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-400 hover:text-orange-300 cursor-pointer"
          >
            <span>Read All Verified Testimonials</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredReviews.map((r) => (
            <div 
              key={r.id} 
              onClick={() => onNavigate('reviews')}
              className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/40 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {[...Array(r.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{r.review_text}"
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-orange-500 flex items-center justify-center text-white font-bold text-xs">
                  {r.client_name?.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-1">
                    {r.client_name}
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                  </h3>
                  <p className="text-[10px] text-slate-400">{r.client_title}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Founder Spotlight Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/40 border border-slate-800 p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="text-[10px] font-mono uppercase tracking-wider text-blue-400 font-bold">Architect & Engineer</span>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Meet Founder <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">Hafiz Ahmad Raza</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Senior Full-Stack AI Engineer, Autonomous Agent Architect & Enterprise Digital Solutions Consultant. Over 6 years specializing in engineering automated client acquisition engines, real-time voice intelligence, and high-converting modern web platforms.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={() => onNavigate('about')}
                  className="px-5 py-2.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
                >
                  Read Full Bio & Technical Radar
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('book')}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4 text-orange-400" />
                  Schedule Direct Strategy Session
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center">
              <div className="relative w-52 h-52 sm:w-60 sm:h-60 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-orange-500 p-[2px] shadow-2xl shadow-blue-500/20 overflow-hidden group">
                <img
                  src="/founder-portrait.webp"
                  alt="Hafiz Ahmad Raza - Founder & Chief AI Solutions Architect"
                  width="240"
                  height="240"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top rounded-3xl transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/founder-portrait.jpg';
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent rounded-b-3xl text-center">
                  <h3 className="text-sm font-black text-white">Hafiz Ahmad Raza</h3>
                  <p className="text-[10px] text-blue-300 font-bold">Founder & Chief Architect</p>
                  <span className="inline-block mt-1 text-[9px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 font-bold">
                    Available for Bookings
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
