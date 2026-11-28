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
  Heart,
  Calendar,
  Lock
} from 'lucide-react';
import { fetchPortfolioSocialLinks } from '../api';

export default function PortfolioFooter({ pagesData, onNavigate }) {
  const [socials, setSocials] = useState([]);
  const globalContent = pagesData?.global?.content || {};

  useEffect(() => {
    fetchPortfolioSocialLinks()
      .then(data => setSocials(data || []))
      .catch(() => {});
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
            <button 
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 cursor-pointer group transition-transform duration-300 hover:scale-105 inline-block bg-transparent border-0 p-0"
              aria-label={`${globalContent.business_name || 'HAR Web Solutions'} - Home`}
              title={`${globalContent.business_name || 'HAR Web Solutions'} - Home`}
            >
              <img
                src="/har-logo.png"
                alt={`${globalContent.business_name || 'HAR Web Solutions'} Logo`}
                width="160"
                height="48"
                loading="lazy"
                decoding="async"
                className="h-11 sm:h-12 w-auto object-contain drop-shadow-[0_2px_16px_rgba(37,99,235,0.35)]"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/src/assets/har-logo.png';
                }}
              />
            </button>

            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              {globalContent.footer_tagline || (
                <>
                  Bespoke digital architecture firm founded and directed by <strong>{globalContent.founder_name || 'Hafiz Ahmad Raza'}</strong>. 
                  Engineering high-converting websites, autonomous AI agents, multi-channel chatbots, and conversational voice systems.
                </>
              )}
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
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">Services</h2>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-blue-300 cursor-pointer">
                  Website Development ($80+)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-blue-300 cursor-pointer">
                  AI Chatbots ($120+)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-blue-300 cursor-pointer">
                  Autonomous AI Agents
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-blue-300 cursor-pointer">
                  AI Chatbots
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-blue-300 cursor-pointer">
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
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">Quick Navigation</h2>
            <ul className="space-y-2 text-xs">
              <li><a href="/projects" onClick={(e) => { e.preventDefault(); onNavigate('projects'); }} className="hover:text-blue-300 cursor-pointer">Projects &amp; Video Demos</a></li>
              <li><a href="/reviews" onClick={(e) => { e.preventDefault(); onNavigate('reviews'); }} className="hover:text-blue-300 cursor-pointer">Client Testimonials</a></li>
              <li><a href="/about" onClick={(e) => { e.preventDefault(); onNavigate('about'); }} className="hover:text-blue-300 cursor-pointer">About Hafiz Ahmad Raza</a></li>
              <li><a href="/portal" onClick={(e) => { e.preventDefault(); onNavigate('portal'); }} className="hover:text-blue-300 cursor-pointer">Client Portal Login</a></li>
              <li><a href="/contact" onClick={(e) => { e.preventDefault(); onNavigate('contact'); }} className="hover:text-blue-300 cursor-pointer">Contact Us</a></li>
              <li><a href="/terms" onClick={(e) => { e.preventDefault(); onNavigate('terms'); }} className="hover:text-blue-300 cursor-pointer">Terms &amp; Privacy</a></li>
              <li><a href="/book" onClick={(e) => { e.preventDefault(); onNavigate('book'); }} className="text-orange-400 font-semibold hover:text-orange-300 cursor-pointer">Book Strategy Call</a></li>
            </ul>
          </div>

          {/* Column: Direct Engagement */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">Start Your Project</h2>
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <span className="text-[10px] font-mono text-orange-400 block font-bold">
                PARTNER WITH US
              </span>
              <p className="text-[11px] text-slate-400 leading-tight">
                Ready to engineer high-converting web architectures or autonomous AI agents?
              </p>
              <button
                onClick={() => onNavigate('book')}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-xs shadow-md shadow-orange-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 fill-slate-950" />
                <span>Book Strategy Call</span>
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} HAR Web Solutions. All rights reserved. Business Owner: <strong>Hafiz Ahmad Raza</strong>.</p>
          <div className="flex items-center gap-4">
            <span>Enterprise SLA Guaranteed</span>
            <span>•</span>
            <span>Sub-Second Cloud Deployment</span>
            <span>•</span>
            <a 
              href="/admin" 
              className="text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-1 font-mono text-[10px]"
              title="Restricted Administrator Gate"
            >
              <Lock className="w-3 h-3 text-slate-400 hover:text-cyan-400" />
              <span>Admin</span>
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}

