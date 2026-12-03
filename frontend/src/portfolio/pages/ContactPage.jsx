import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  ChevronRight, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  Check, 
  Sparkles,
  MessageCircle,
  Globe,
  Calendar,
  Linkedin,
  Github,
  Twitter,
  Youtube
} from 'lucide-react';
import { fetchPortfolioInfo, fetchPortfolioSocialLinks, createCustomerAccount } from '../../api';

export default function ContactPage({ pageData, globalData, onNavigate }) {
  const [info, setInfo] = useState(null);
  const [socials, setSocials] = useState([]);
  const content = pageData?.content || {};
  const globalContent = globalData?.content || {};

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState('Website Development');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    fetchPortfolioInfo().then(setInfo).catch(() => {});
    fetchPortfolioSocialLinks().then(setSocials).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSending(true);
    try {
      await createCustomerAccount({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        company_name: company.trim() || undefined,
        notes: `Inquiry from Website Contact Page. Service: ${service}. Message: ${message}`
      });
      setSentSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setMessage('');
      setTimeout(() => setSentSuccess(false), 5000);
    } catch (err) {
      alert("Error sending message: " + err.message);
    } finally {
      setSending(false);
    }
  };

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
            <span className="text-orange-400 font-semibold">Contact Us</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-4">
              <MessageSquare className="w-3.5 h-3.5 text-orange-400" />
              <span>{content.badge || 'Direct Communication Hub'}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              {pageData?.title || 'Get in Touch with'} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">
                {globalContent.business_name || 'HAR Web Solutions'}
              </span>
            </h1>
            <p className="text-sm text-slate-300 mt-4 leading-relaxed">
              {pageData?.subtitle || content.intro || 'Have questions regarding our website development packages (from $80, excluding hosting), autonomous AI agents, or custom integrations? Send an inquiry or reach Hafiz Ahmad Raza directly on WhatsApp.'}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Contact Grid: Info Cards + Inquiry Form */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Direct Channels Column */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* WhatsApp Quick Connect Card */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-950/40 via-slate-900 to-slate-900 border border-blue-500/30 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/20 border border-orange-500/30 text-orange-400 flex items-center justify-center">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{content.whatsapp_card_title || 'Instant WhatsApp Connect'}</h3>
                  <p className="text-xs text-orange-400">{content.whatsapp_card_subtitle || 'Fastest Response (Under 15 Mins)'}</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {content.whatsapp_pitch || `Connect directly with founder ${globalContent.founder_name || 'Hafiz Ahmad Raza'} on WhatsApp for rapid scope evaluation and free custom mockups.`}
              </p>
              <a
                href={
                  content.whatsapp_link && !content.whatsapp_link.includes('HARWEBSOLUTIONS')
                    ? content.whatsapp_link
                    : 'https://wa.me/923158699548'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:opacity-90 text-slate-950 font-bold text-xs uppercase tracking-wider text-center block transition-all shadow-md shadow-orange-500/20"
              >
                Chat Directly on WhatsApp &rarr;
              </a>
            </div>

            {/* Direct Consultation Schedule */}
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{content.meet_headline || 'Google Meet Video Consultation'}</h4>
                  <p className="text-[11px] text-slate-400">{content.meet_subtitle || '15-Minute Technical Strategy Call'}</p>
                </div>
              </div>
              <p className="text-xs text-slate-400">
                {content.meet_description || 'Prefer a face-to-face video walkthrough of our architecture and past projects?'}
              </p>
              <button
                onClick={() => onNavigate('book')}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-300 text-xs font-bold border border-slate-700 transition-all cursor-pointer"
              >
                Pick a Date & Time Slot
              </button>
            </div>

            {/* Working Hours & Founder Info */}
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 text-xs text-slate-300">
              <div className="flex items-center gap-2.5 text-white font-bold">
                <Clock className="w-4 h-4 text-blue-400" />
                Working Schedule & Time Zones
              </div>
              <p className="text-xs text-slate-400">
                {content.schedule || info?.owner_availability || globalContent.owner_availability || 'Monday - Friday, 10:00 AM - 6:00 PM EST (Worldwide Flexible)'}
              </p>

              <div className="pt-2 border-t border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">
                  Official Social Channels
                </span>
                <div className="flex flex-wrap gap-2">
                  {socials.map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/40 text-slate-400 hover:text-blue-300 flex items-center justify-center transition-all shadow-sm"
                      title={s.platform_name}
                    >
                      {renderSocialIcon(s.icon_name)}
                    </a>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Contact Inquiry Form */}
          <div className="lg:col-span-7 p-8 rounded-3xl bg-slate-900/60 border border-slate-800 shadow-xl space-y-6">
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">Send an Inquiry</h3>
              <p className="text-xs text-slate-400 mt-1">
                Fill out the form below. Hafiz Ahmad Raza or our digital solutions team will respond within 2 business hours.
              </p>
            </div>

            {sentSuccess && (
              <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-orange-300 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-orange-400" />
                <span>Thank you! Your inquiry has been received. We will contact you shortly.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Michael Stone"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="michael@business.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Phone / WhatsApp Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+1 555 123 4567"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Company / Business Name</label>
                  <input
                    type="text"
                    value={company}
                    onChange={e => setCompany(e.target.value)}
                    placeholder="Stone & Co Enterprises"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Service of Interest</label>
                <select
                  value={service}
                  onChange={e => setService(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Website Development (From $80 - Excl. Hosting)">Website Development (From $80 - Excl. Hosting)</option>
                  <option value="AI Chatbots (From $120)">AI Chatbots (From $120)</option>
                  <option value="Autonomous AI Agents (From $180)">Autonomous AI Agents (From $180)</option>
                  <option value="AI Calling Voice Agents (From $250)">AI Calling Voice Agents (From $250)</option>
                  <option value="Multi-Service Bundle (Up to 25% Off)">Multi-Service Bundle (Up to 25% Off)</option>
                  <option value="Custom Enterprise Consulting">Custom Enterprise Consulting</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Project Details or Requirements</label>
                <textarea
                  rows="4"
                  required
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Tell us about your business goals, target timeline, or current website status..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-blue-500 resize-none font-sans"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 hover:opacity-90 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {sending ? 'Sending Message...' : 'Submit Inquiry'}
                </button>
              </div>
            </form>
          </div>

        </div>
      </section>

    </div>
  );
}

