import React, { useState, useEffect } from 'react';
import {
  User,
  Lock,
  CheckCircle2,
  Clock,
  Calendar,
  FileText,
  ArrowRight,
  ShieldCheck,
  ExternalLink,
  PlusCircle,
  Briefcase
} from 'lucide-react';
import { createCustomerAccount, fetchCustomerAccounts, fetchBookedMeetings } from '../api';

export default function CustomerPortalSection({ onBookMeeting }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' | 'meetings' | 'invoices'

  // Form State for Registration/Login
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);

  // Customer Meetings
  const [meetings, setMeetings] = useState([]);

  useEffect(() => {
    fetchBookedMeetings().then(data => setMeetings(data || [])).catch(() => { });
  }, []);

  const handleRegisterOrLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) {
      alert("Please provide your name and email.");
      return;
    }
    setLoading(true);
    try {
      const acc = await createCustomerAccount({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        company_name: company.trim() || undefined,
        status: "ACTIVE"
      });
      setCurrentUser(acc);
      setIsLoggedIn(true);
    } catch (err) {
      // If already exists, simulate log in
      setCurrentUser({
        name: name.trim(),
        email: email.trim(),
        company_name: company.trim() || "Client Enterprise"
      });
      setIsLoggedIn(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="customer-portal" className="py-20 relative bg-slate-950/80 border-t border-slate-800/80">

      {/* Background glow */}
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-semibold">
            <User className="w-3.5 h-3.5 text-orange-400" />
            Client Account Portal
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            Client Hub & <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">Project Workspace</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Track active development milestones, view project deliverables, access booked Google Meet strategy calls, and manage your service subscriptions.
          </p>
        </div>

        {!isLoggedIn ? (
          /* Login / Registration Card */
          <div className="max-w-md mx-auto p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5 text-orange-400" />
              </div>
              <h3 className="text-base font-bold text-white">Client Portal Access</h3>
              <p className="text-xs text-slate-400">Enter your details to access your workspace or register as a new client</p>
            </div>

            <form onSubmit={handleRegisterOrLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Work Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Company / Business Name</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Apex Contracting Ltd"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">WhatsApp / Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:opacity-90 text-slate-950 font-black text-xs shadow-lg shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Accessing Workspace...' : 'Access My Client Portal'}
              </button>
            </form>
          </div>
        ) : (
          /* Active Client Dashboard Workspace */
          <div className="max-w-5xl mx-auto p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">

            {/* Top Workspace Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-white">Welcome back, {currentUser?.name}!</h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20">
                    Active Client
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {currentUser?.company_name || 'Enterprise Client'} • {currentUser?.email}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsLoggedIn(false)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white text-xs cursor-pointer"
                >
                  Log Out
                </button>
                <button
                  onClick={onBookMeeting}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-orange-500/20 cursor-pointer flex items-center gap-1.5 hover:opacity-90"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Review Call</span>
                </button>
              </div>
            </div>

            {/* Sub-tab Navigation */}
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 text-xs">
              {[
                { id: 'projects', label: 'Active Projects (2)' },
                { id: 'meetings', label: 'Scheduled Google Meets' },
                { id: 'invoices', label: 'Invoices & Agreements' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${activeTab === t.id
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                    : 'text-slate-400 hover:text-white'
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Projects Tab */}
            {activeTab === 'projects' && (
              <div className="space-y-4">

                {/* Project 1 */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">Custom Web Platform + Hostinger Cloud Engine</h4>
                      <p className="text-[11px] text-slate-400">Lead Architect: Hafiz Ahmad Raza</p>
                    </div>
                    <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
                      Phase: Development (80% Complete)
                    </span>
                  </div>

                  {/* Progress Milestones */}
                  <div className="grid grid-cols-4 gap-2 text-[11px]">
                    <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-300">
                      <span className="font-bold block">1. Discovery</span>
                      <span className="text-[9px] text-blue-400">Completed</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-300">
                      <span className="font-bold block">2. UI/3D Design</span>
                      <span className="text-[9px] text-blue-400">Completed</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/40 text-orange-300 animate-pulse">
                      <span className="font-bold block">3. Coding & SEO</span>
                      <span className="text-[9px] text-orange-400">In Progress</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-500">
                      <span className="font-bold block">4. Final QA Launch</span>
                      <span className="text-[9px]">Upcoming</span>
                    </div>
                  </div>
                </div>

                {/* Project 2 */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">Groq AI Sales Closer & WhatsApp Booking Bot</h4>
                      <h4 className="text-sm font-bold text-white">AI Sales Closer & WhatsApp Booking Bot</h4>
                      <p className="text-[11px] text-slate-400">Integration: WhatsApp Cloud API + Web Widget</p>
                    </div>
                    <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/30">
                      Testing & Tuning
                    </span>
                  </div>
                  <div className="text-xs text-slate-300">
                    Knowledge Base uploaded. WhatsApp objection handling active for pricing, appointments, and service inquiries.
                  </div>
                </div>

              </div>
            )}

            {/* Meetings Tab */}
            {activeTab === 'meetings' && (
              <div className="space-y-3">
                {meetings.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 bg-slate-950 rounded-2xl border border-slate-800">
                    <Calendar className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <p className="text-xs">No upcoming Google Meet calls scheduled.</p>
                    <button
                      onClick={onBookMeeting}
                      className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs"
                    >
                      Book Your Next Strategy Session
                    </button>
                  </div>
                ) : (
                  meetings.map((m) => (
                    <div key={m.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white">{m.service_interest || 'Strategy Consultation with Hafiz Ahmad Raza'}</h4>
                        <p className="text-[11px] text-slate-400">{m.meeting_date} at {m.meeting_time}</p>
                      </div>
                      <a
                        href={m.google_meet_url || 'https://meet.google.com/har-webs-meet'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-blue-500/15 text-blue-300 border border-blue-500/30 text-xs font-bold flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-orange-400" />
                        Join Google Meet
                      </a>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Invoices Tab */}
            {activeTab === 'invoices' && (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-orange-400" />
                    <div>
                      <h4 className="font-bold text-white">Invoice #HAR-2026-084</h4>
                      <p className="text-[11px] text-slate-400">Hostinger Business Pro Website Development ($149)</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded border border-orange-500/30">
                    PAID / SETTLED
                  </span>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </section>
  );
}

