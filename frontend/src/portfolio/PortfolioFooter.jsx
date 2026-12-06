import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Linkedin,
  Twitter,
  Github,
  Youtube,
  Facebook,
  Instagram,
  MessageCircle,
  Send,
  Globe,
  Video,
  Palette,
  BookOpen,
  Shield,
  Zap,
  Heart
} from 'lucide-react';
import { fetchPortfolioSocialLinks } from '../api';

export default function PortfolioFooter({ onOpenAdmin, onNavigate }) {
  const [socials, setSocials] = useState([]);

  useEffect(() => {
    fetchPortfolioSocialLinks()
      .then(data => setSocials(data || []))
      .catch(() => { });
  }, []);

  const renderSocialIcon = (iconName) => {
    switch (iconName?.toLowerCase()) {
      case 'linkedin': return <Linkedin className="w-4 h-4" />;
      case 'twitter': return <Twitter className="w-4 h-4" />;
      case 'github': return <Github className="w-4 h-4" />;
      case 'youtube': return <Youtube className="w-4 h-4" />;
      case 'facebook': return <Facebook className="w-4 h-4" />;
      case 'instagram': return <Instagram className="w-4 h-4" />;
      case 'messagecircle':
      case 'whatsapp': return <MessageCircle className="w-4 h-4" />;
      case 'telegram':
      case 'send': return <Send className="w-4 h-4" />;
      case 'palette': return <Palette className="w-4 h-4" />;
      case 'bookopen': return <BookOpen className="w-4 h-4" />;
      default: return <Globe className="w-4 h-4" />;
    }
  };

  return (
    <footer className="bg-slate-950 border-t border-slate-900 pt-16 pb-12 relative overflow-hidden text-xs text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">

          {/* Brand Info (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/har-logo.png"
                alt="HAR Web Solutions Logo"
                className="h-10 w-auto object-contain drop-shadow-[0_4px_16px_rgba(37,99,235,0.25)]"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/src/assets/har-logo.png';
                }}
              />
            </div>

            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Bespoke digital architecture firm founded and directed by <strong>Hafiz Ahmad Raza</strong>.
              Engineering high-converting websites, autonomous AI agents, multi-channel chatbots, and conversational voice systems.
            </p>

            {/* Social Links (Auto-detected logos) */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {socials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/40 text-slate-400 hover:text-blue-300 flex items-center justify-center transition-all shadow-sm"
                  title={s.platform_name}
                >
                  {renderSocialIcon(s.icon_name)}
                </a>
              ))}
            </div>
          </div>

          {/* Column: Core Services */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Services</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-blue-300 cursor-pointer">
                  Hostinger Web Plans ($80+)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-blue-300 cursor-pointer">
                  Third-Party Cloud ($140+)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-blue-300 cursor-pointer">
                  Autonomous AI Agents
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-blue-300 cursor-pointer">
                  Groq AI Sales Chatbots
                  AI Calling Voice Systems
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="text-orange-400 font-bold hover:underline cursor-pointer">
                  Bundle Packages (-25%)
                </button>
              </li>
            </ul>
          </div>

          {/* Column: Exploration */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => onNavigate('projects')} className="hover:text-blue-300 cursor-pointer">Projects & Video Demos</button></li>
              <li><button onClick={() => onNavigate('reviews')} className="hover:text-blue-300 cursor-pointer">Client Testimonials</button></li>
              <li><button onClick={() => onNavigate('about')} className="hover:text-blue-300 cursor-pointer">About Hafiz Ahmad Raza</button></li>
              <li><button onClick={() => onNavigate('portal')} className="hover:text-blue-300 cursor-pointer">Client Portal Login</button></li>
              <li><button onClick={() => onNavigate('contact')} className="hover:text-blue-300 cursor-pointer">Contact Us</button></li>
              <li><button onClick={() => onNavigate('book')} className="text-orange-400 font-semibold hover:text-orange-300 cursor-pointer">Book Strategy Call</button></li>
            </ul>
          </div>

          {/* Column: Control Room */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">System & Portal</h4>
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <span className="text-[10px] font-mono text-orange-400 block font-bold">
                ENTERPRISE CONTROL
              </span>
              <p className="text-[11px] text-slate-400 leading-tight">
                Manage lead research swarms, WhatsApp outreach, and website CMS in real time.
              </p>
              <button
                onClick={onOpenAdmin}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:opacity-90 text-slate-950 font-black text-xs shadow-md shadow-orange-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 fill-slate-950" />
                <span>Admin Console</span>
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} HAR Web Solutions. All rights reserved. Business Owner: <strong>Hafiz Ahmad Raza</strong>.</p>
          <div className="flex items-center gap-4">
            <span>Enterprise SLA Guaranteed</span>
            <span>•</span>
            <span>Sub-Second Cloud Deployment</span>
          </div>
        </div>

      </div>
    </footer>
  );
}

