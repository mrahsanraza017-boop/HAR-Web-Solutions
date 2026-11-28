import React from 'react';
import { 
  UserCheck, 
  Cpu, 
  Layers, 
  Award, 
  Terminal, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  Globe2, 
  Sparkles 
} from 'lucide-react';

export default function AboutFounderSection({ onBookMeeting }) {
  const competencies = [
    { title: "Autonomous AI Multi-Agent Swarms", desc: "Design & deployment of cognitive multi-agent research and execution swarms using LangGraph, multi-model LLMs, and custom MCP." },
    { title: "High-Converting Full-Stack Web Systems", desc: "Performance-engineered platforms with sub-second speeds, SEO schemas, and interactive 3D UI configured for your preferred host." },
    { title: "Voice AI & Telephony Engineering", desc: "Real-time voice streaming with sub-500ms conversational latency for automated inbound receptionists and outbound sales qualifying." },
    { title: "Lead Generation Intelligence & Scraping", desc: "Automated business discovery, non-website verification engines, E.164 phone validation, and automated WhatsApp nurturing." }
  ];

  return (
    <section id="about-founder" className="py-20 relative bg-slate-950 border-t border-slate-800/80">
      
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/3 w-[600px] h-[400px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Founder Holographic Profile Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden space-y-6">
              
              {/* Profile Avatar / Badge */}
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-orange-500 p-[2px] shadow-xl shadow-blue-500/20 overflow-hidden shrink-0">
                  <img
                    src="/founder-portrait.jpg"
                    alt="Hafiz Ahmad Raza - Founder & Chief AI Solutions Architect"
                    className="w-full h-full object-cover object-top rounded-2xl"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/founder-photo.jpg';
                    }}
                  />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">Hafiz Ahmad Raza</h3>
                  <p className="text-xs text-orange-400 font-semibold">Founder & Chief AI Solutions Architect</p>
                  <p className="text-[11px] text-slate-400">HAR Web Solutions</p>
                </div>
              </div>

              {/* Title Pills */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs">
                {[
                  "Senior Full-Stack AI Engineer",
                  "Autonomous Agent Architect",
                  "Conversational Voice AI Specialist",
                  "Enterprise Web Solutions Consultant"
                ].map((title, i) => (
                  <div key={i} className="flex items-center gap-2 text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>{title}</span>
                  </div>
                ))}
              </div>

              {/* Availability Status Card */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    Weekly Availability:
                  </span>
                  <span className="text-orange-400 font-bold font-mono">Accepting Projects</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Monday - Friday: 10:00 AM - 6:00 PM EST / Flexible Global Coverage
                </p>
                <button
                  onClick={onBookMeeting}
                  className="w-full mt-2 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-orange-400" />
                  <span>Book Google Meet with Hafiz Ahmad Raza</span>
                </button>
              </div>

            </div>
          </div>

          {/* Right Column: Bio & Core Architecture Capabilities */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-semibold">
                <Terminal className="w-3.5 h-3.5 text-orange-400" />
                Executive Leadership
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Architecting Future-Proof Systems at the Intersection of <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">AI & Web Engineering</span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Founded by <strong>Hafiz Ahmad Raza</strong>, <strong>HAR Web Solutions</strong> is a specialized technology agency that bridges high-performance website design with next-generation autonomous AI capabilities.
            </p>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Whether deploying high-speed web solutions for businesses starting from $80 (excluding hosting fees), configuring custom SaaS portals, or engineering sub-500ms voice AI receptionists that handle live telephony, our systems are built for one core purpose: <strong>exponential business revenue growth</strong>.
            </p>

            {/* Core Competencies 2x2 Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              {competencies.map((comp, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1.5"
                >
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                    {comp.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {comp.desc}
                  </p>
                </div>
              ))}
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}

