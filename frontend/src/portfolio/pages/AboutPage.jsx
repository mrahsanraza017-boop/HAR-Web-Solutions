import React, { useState, useEffect } from 'react';
import { 
  User, 
  ChevronRight, 
  Sparkles, 
  Code2, 
  Bot, 
  Cpu, 
  Layers, 
  Calendar, 
  ShieldCheck, 
  Clock, 
  Award, 
  CheckCircle2, 
  ExternalLink,
  MessageCircle,
  Linkedin,
  Github,
  Twitter,
  Youtube,
  Globe
} from 'lucide-react';
import { fetchPortfolioInfo, fetchPortfolioSocialLinks } from '../../api';

export default function AboutPage({ pageData, globalData, onNavigate }) {
  const [info, setInfo] = useState(null);
  const [socials, setSocials] = useState([]);
  const content = pageData?.content || {};
  const globalContent = globalData?.content || {};

  const founderName = content.founder_name || pageData?.title || info?.owner_name || globalContent.owner_name || "Hafiz Ahmad Raza";
  const founderTitles = content.founder_titles || pageData?.subtitle || info?.owner_titles || globalContent.owner_titles || "Senior Full-Stack AI Engineer, Autonomous Agent Architect & Enterprise Digital Solutions Consultant";
  const yearsExp = content.years_experience || info?.years_experience || "6+ Years";
  const projDone = content.projects_completed || info?.projects_completed || "120+";
  const countriesServed = content.countries_served || info?.countries_served || "15+ Countries";
  const clientSat = content.client_satisfaction || info?.client_satisfaction || "99.4%";

  useEffect(() => {
    fetchPortfolioInfo().then(setInfo).catch(() => {});
    fetchPortfolioSocialLinks().then(setSocials).catch(() => {});
  }, []);

  const renderSocialIcon = (iconName) => {
    switch (iconName?.toLowerCase()) {
      case 'linkedin': return <Linkedin className="w-4 h-4" />;
      case 'github': return <Github className="w-4 h-4" />;
      case 'twitter': return <Twitter className="w-4 h-4" />;
      case 'youtube': return <Youtube className="w-4 h-4" />;
      case 'whatsapp': return <MessageCircle className="w-4 h-4" />;
      default: return <Globe className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Page Header & Breadcrumbs */}
      <section className="relative pt-12 pb-8 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/35 via-slate-950/40 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-slate-400 mb-4">
            <button onClick={() => onNavigate('home')} className="hover:text-blue-300 transition-colors">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-orange-400 font-semibold">About Founder</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-4">
              <User className="w-3.5 h-3.5 text-orange-400" />
              <span>Leadership & Technical Vision</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              {founderName}
            </h1>
            <p className="text-sm font-semibold text-orange-400 mt-2">
              {founderTitles}
            </p>
            <p className="text-sm text-slate-300 mt-4 leading-relaxed">
              {content.bio_paragraph_1 || `Founder & Chief Solutions Architect of ${globalContent.business_name || 'HAR Web Solutions'}. With ${yearsExp} of specialized engineering experience spanning autonomous multi-agent pipelines, real-time voice intelligence, ultra-fast LLM inference, and high-converting web architecture.`}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Founder Bio & Interactive Profile Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Profile Card */}
          <div className="lg:col-span-5 p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
            <div className="relative w-44 h-44 mx-auto rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-orange-500 p-[2px] shadow-2xl shadow-blue-500/20 overflow-hidden">
              <img
                src="/founder-portrait.jpg"
                alt={`${founderName} - Founder & Chief Solutions Architect`}
                className="w-full h-full object-cover object-top rounded-3xl"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/founder-photo.jpg';
                }}
              />
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-xl font-black text-white">{founderName}</h2>
              <p className="text-xs text-orange-400 font-semibold">Founder, {globalContent.business_name || 'HAR Web Solutions'}</p>
              <div className="pt-2 flex justify-center">
                <span className="text-[10px] px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/30 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
                  Available for Enterprise Bookings
                </span>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-800">
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-center">
                <div className="font-mono text-blue-400 font-black text-lg">{yearsExp}</div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Engineering</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-center">
                <div className="font-mono text-orange-400 font-black text-lg">{projDone}</div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Deployments</div>
              </div>
            </div>

            {/* Direct Social / Connect Links */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block text-center">
                Connect Directly with Founder
              </span>
              <div className="flex flex-wrap justify-center gap-2">
                {socials.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/40 text-slate-300 hover:text-blue-300 flex items-center justify-center transition-all"
                    title={s.platform_name}
                  >
                    {renderSocialIcon(s.icon_name)}
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => onNavigate('book')}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Schedule Strategy Session
              </button>
            </div>
          </div>

          {/* Deep Narrative & Mission */}
          <div className="lg:col-span-7 space-y-8">
            <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4">
              <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-400" />
                Engineering Philosophy & The HAR Web Solutions Vision
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {content.bio_paragraph_2 || "Most web development agencies build pretty brochures that generate zero inbound phone calls. Meanwhile, most AI developers build brittle wrappers that lack business logic and real sales conversions."}
              </p>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                At <strong>{globalContent.business_name || 'HAR Web Solutions'}</strong>, {founderName} combines deep software engineering foundations with cutting-edge autonomous intelligence. Every digital platform we deploy is engineered with:
              </p>
              <ul className="space-y-2.5 text-xs text-slate-300 pt-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span><strong>Cost-Effective Scalability:</strong> High-performance modern web platforms starting from just $80 (excluding hosting fees), scaling to custom enterprise architectures.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span><strong>Cognitive AI Sales Logic:</strong> Sub-300ms real-time AI models calibrated to handle prospect objections, qualify budgets, and book Google Meet appointments.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span><strong>Autonomous Self-Driving Pipelines:</strong> AI agents that discover unserved businesses, extract verified contact data, and trigger personalized WhatsApp outreach.</span>
                </li>
              </ul>
            </div>

            {/* Availability Schedule */}
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-400" />
                  Direct Consultation Availability
                </h4>
                <p className="text-xs text-slate-400">
                  {info?.owner_availability || 'Monday - Friday, 10:00 AM - 6:00 PM EST'}
                </p>
              </div>
              <button
                onClick={() => onNavigate('book')}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                Book Slot
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Core Technical Competencies Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-orange-400">Technical Mastery</span>
          <h2 className="text-3xl font-black text-white tracking-tight mt-1">
            Core Engineering Competencies
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Full-Stack Web Architecture</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              React 18, Next.js, Vite, Tailwind CSS, FastAPI, Node.js, Python, Server Optimization, Cloudflare WAF, and PostgreSQL.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Autonomous Agent Architectures</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Multi-agent swarms, ReAct cognitive loops, function calling tools, scheduled web extractors, and automated opportunity dossiers.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Ultra-Fast LLM Inference</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ultra-fast AI inference (300+ tok/s), local & cloud deployment, cross-channel conversational memory, and precision prompt optimization.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Conversational Voice Telephony</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sub-600ms bidirectional voice streaming, WebSockets audio pipelines, Twilio SIP trunking, interruption handling, and voice cloning.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Cloud Hosting & DevOps</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              AWS EC2, VPS Serverless, Vercel Edge, Docker microservices, GitHub CI/CD automated deployments, and zero-downtime rollouts.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Conversion & Revenue Engineering</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Local SEO schema markup, Google Maps ranking strategy, high-converting copy, automated WhatsApp follow-ups, and Stripe billing pipelines.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
}

