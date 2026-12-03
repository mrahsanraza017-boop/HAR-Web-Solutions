import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Calendar, 
  CheckCircle2, 
  Bot, 
  PhoneCall, 
  Globe2, 
  Flame,
  Zap,
  TrendingUp,
  Star,
  Layers,
  Code2,
  Headphones,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export default function ServicesHeroSection({ heroData, globalData, onExploreServices, onExploreBundles, onBookMeeting }) {
  const [activeTab, setActiveTab] = useState(0);
  const heroContent = heroData?.content || {};
  const globalContent = globalData?.content || {};

  const services = [
    {
      id: "web",
      name: "Website Development",
      category: "High-Speed Web Systems",
      pricing: "Starting from $80 (Excl. Hosting)",
      desc: "Performance-engineered websites with sub-second load times, schema SEO, conversion-focused design, and integrated WhatsApp buttons.",
      icon: Globe2,
      accentColor: "from-blue-600 to-indigo-600",
      badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      highlights: [
        "From $80 (All Plans Exclude Hosting)",
        "Deploy to Any Host of Choice",
        "Custom 3D Animations & Mobile First",
        "Free SSL Setup, Domain Linking & Speed Tuning"
      ]
    },
    {
      id: "agents",
      name: "Autonomous AI Agents",
      category: "Cognitive Swarm Workflows",
      pricing: "Starter • Growth • Enterprise",
      desc: "Self-governing AI multi-agent swarms that autonomously scrape non-website businesses, discover high-ticket leads, and execute data pipelines.",
      icon: Bot,
      accentColor: "from-indigo-600 to-blue-500",
      badgeColor: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
      highlights: [
        "Multi-Agent Research Swarms",
        "Google Maps Opportunity Dossiers",
        "Automated CRM & Webhook Actions",
        "E.164 Phone Validation & Verification"
      ]
    },
    {
      id: "chatbots",
      name: "AI Chatbots",
      category: "Omnichannel Sales Closers",
      pricing: "Web Widget & WhatsApp API",
      desc: "Ultra-fast conversational sales bots with sub-350ms latency. Trained on your business knowledge base to overcome objections and book meetings.",
      icon: Sparkles,
      accentColor: "from-amber-500 to-orange-500",
      badgeColor: "bg-orange-500/10 text-orange-400 border-orange-500/20",
      highlights: [
        "Sub-350ms Real-Time Inference",
        "WhatsApp Cloud API Integration",
        "Cross-Channel Referral Memory",
        "Direct Google Meet Booking Linker"
      ]
    },
    {
      id: "calling",
      name: "AI Calling Voice Agents",
      category: "Telephony Voice Intelligence",
      pricing: "24/7 Inbound & Outbound",
      desc: "Human-grade conversational voice bots that answer phone calls, answer complex customer queries, qualify buyer budgets, and transfer live leads.",
      icon: PhoneCall,
      accentColor: "from-orange-500 to-amber-400",
      badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      highlights: [
        "Sub-500ms Bidirectional Latency",
        "Ultra-Realistic Human Voice Cloning",
        "Automatic Meeting & Calendar Booking",
        "Twilio SIP Trunking & Call Recording"
      ]
    }
  ];

  return (
    <section className="relative overflow-hidden pt-10 sm:pt-12 pb-16 lg:pt-16 lg:pb-24 border-b border-slate-800/80">
      
      {/* 1. Cinematic 3D Services Background Image */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <img 
          src="/services-hero-bg.webp" 
          alt="" 
          width="1280"
          height="714"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-center scale-105 opacity-25 mix-blend-screen transition-all duration-1000"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/services-hero-bg.jpg';
          }}
        />
        {/* Translucent gradients allowing the 3D background animation to shine through clearly */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/55 via-transparent to-[#020617]/75" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#020617]/70 via-transparent to-[#020617]/70" />
      </div>

      {/* 2. Ambient Lighting Lights (GPU-friendly radial gradients, zero Gaussian blur pass) */}
      <div
        className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[280px] sm:w-[820px] sm:h-[560px] rounded-full pointer-events-none -z-10"
        style={{ background: 'radial-gradient(ellipse at center, rgba(37, 99, 235, 0.22) 0%, rgba(79, 70, 229, 0.12) 42%, rgba(249, 115, 22, 0.05) 68%, transparent 75%)' }}
      />
      <div
        className="absolute top-1/2 right-10 w-64 h-64 sm:w-[420px] sm:h-[420px] rounded-full pointer-events-none -z-10"
        style={{ background: 'radial-gradient(circle, rgba(249, 115, 22, 0.14) 0%, transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Main Hero Header */}
        <div className="max-w-4xl mx-auto text-center space-y-6">
          
          {/* Founder Identity Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-blue-500/30 shadow-lg backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-orange-400 animate-ping" />
            <span className="text-xs font-semibold text-slate-200">
              {heroContent.hero_badge || `Founded & Engineered by ${globalContent.owner_name || 'Hafiz Ahmad Raza'}`}
            </span>
            <span className="text-[10px] bg-blue-500/20 text-blue-300 font-mono px-2 py-0.5 rounded-full border border-blue-500/30 font-bold">
              {globalContent.owner_titles || 'Chief AI Architect'}
            </span>
          </div>

          {/* Core Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.12]">
            {heroData?.title ? (
              <span>{heroData.title}</span>
            ) : (
              <>Engineering <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">Website Development</span> & Next-Gen <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-blue-400">AI Architectures</span>.</>
            )}
          </h1>

          {/* Sub-headline explicitly describing high-trust, quality digital services */}
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl mx-auto leading-relaxed">
            {heroContent.hero_desc || heroData?.subtitle || "Empowering ambitious businesses and global brands with enterprise-grade digital architecture. We design and engineer bespoke, high-converting Web Platforms, autonomous AI Agents for streamlined operations, and 24/7 intelligent Conversational Voice & Chat Systems—crafted for maximum reliability, superior performance, and measurable business growth."}
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
            <button
              onClick={onExploreServices}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm tracking-wide shadow-xl shadow-blue-600/30 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Explore All 4 Services & Pricing</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onExploreBundles}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-850 text-orange-300 border border-orange-500/40 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-orange-500/10"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Configure Bundle (-25% Off)</span>
            </button>

            <button
              onClick={onBookMeeting}
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-blue-400" />
              <span>Google Meet Strategy Call</span>
            </button>
          </div>

        </div>

        {/* 4 Interactive Service Showcase Cards with Direct Tabs */}
        <div className="pt-4 space-y-6">
          
          {/* Quick Service Switcher Tabs */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2 text-xs">
            {services.map((srv, idx) => {
              const Icon = srv.icon;
              const isSelected = activeTab === idx;
              return (
                <button
                  key={srv.id}
                  onClick={() => setActiveTab(idx)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30 border border-blue-400/40 scale-105'
                      : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-orange-400" />
                  <span>{srv.name}</span>
                </button>
              );
            })}
          </div>

          {/* Detailed Spotlight of Selected Service */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-2xl backdrop-blur-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Left Side: Service Details */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${services[activeTab].badgeColor}`}>
                    {services[activeTab].category}
                  </span>
                  <span className="text-xs font-mono font-bold text-orange-400">
                    {services[activeTab].pricing}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  {services[activeTab].name}
                </h2>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {services[activeTab].desc}
                </p>

                {/* 4 Key Deliverables */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {services[activeTab].highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 flex items-center gap-4">
                  <button
                    onClick={onExploreServices}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-blue-600/20 cursor-pointer"
                  >
                    <span>View Pricing & Plans</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={onBookMeeting}
                    className="px-4 py-2.5 rounded-xl bg-slate-950 text-blue-300 hover:text-white border border-slate-800 hover:border-blue-500/40 text-xs font-semibold cursor-pointer"
                  >
                    Book Consultation
                  </button>
                </div>
              </div>

              {/* Right Side: Visual Metrics & Service Cards Grid */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {services.map((s, idx) => {
                  const SrvIcon = s.icon;
                  const isActive = activeTab === idx;
                  return (
                    <div
                      key={s.id}
                      onClick={() => setActiveTab(idx)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isActive
                          ? 'bg-slate-950 border-orange-500/50 shadow-lg shadow-orange-500/10 scale-105'
                          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                          <SrvIcon className="w-4 h-4 text-orange-400" />
                        </div>
                        <h3 className="text-xs font-bold text-white leading-tight">
                          {s.name}
                        </h3>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-mono text-orange-400 font-bold">Active</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>

        </div>

        {/* Bottom Social Proof & Trust Metrics */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 border-t border-slate-800/80">
          <div className="flex items-center gap-2">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
              ))}
            </div>
            <span className="font-bold text-white">4.98 / 5.0 Rating</span>
            <span>(120+ Completed Client Deliveries)</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Globe2 className="w-3.5 h-3.5 text-blue-400" />
              Global Coverage: USA, UK, UAE, Europe
            </span>
            <span>•</span>
            <span className="text-orange-400 font-semibold">Sub-Second SLA</span>
          </div>
        </div>

      </div>
    </section>
  );
}

