import React, { useState, useEffect } from 'react';
import { 
  fetchWhatsAppHealth, 
  fetchWhatsAppQueueStats, 
  fetchWhatsAppLeads, 
  fetchWhatsAppConversations, 
  fetchWhatsAppFollowUps,
  triggerWhatsAppSync 
} from '../../api';
import { 
  Bot, 
  Users, 
  Clock, 
  CheckCircle2, 
  MessageSquare, 
  Calendar, 
  RefreshCw, 
  ExternalLink, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  Send
} from 'lucide-react';

export default function WhatsAppAgentOverview({ onNavigate }) {
  const [health, setHealth] = useState(null);
  const [queueStats, setQueueStats] = useState({ pending_approval: 0, approved: 0, sent_manually: 0, total: 0 });
  const [leadCount, setLeadCount] = useState(0);
  const [convCount, setConvCount] = useState(0);
  const [overdueCount, setOverdueCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [hRes, qStats, leadsRes, convs, followups] = await Promise.all([
        fetchWhatsAppHealth().catch(() => null),
        fetchWhatsAppQueueStats().catch(() => ({ pending_approval: 0, approved: 0, sent_manually: 0, total: 0 })),
        fetchWhatsAppLeads({ page_size: 1 }).catch(() => ({ total: 0 })),
        fetchWhatsAppConversations().catch(() => []),
        fetchWhatsAppFollowUps(null, true).catch(() => [])
      ]);

      setHealth(hRes);
      setQueueStats(qStats);
      setLeadCount(leadsRes.total || 0);
      setConvCount(Array.isArray(convs) ? convs.length : 0);
      setOverdueCount(Array.isArray(followups) ? followups.length : 0);
    } catch (err) {
      console.error('Failed loading WhatsApp overview:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSyncNow = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await triggerWhatsAppSync({ min_lead_score: 50, only_without_website: true });
      setSyncMessage(`Synced ${res.imported_count} new leads! (${res.duplicates_skipped} duplicates skipped)`);
      loadData();
    } catch (err) {
      setSyncMessage(`Sync error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/20 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Bot className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white tracking-tight">WhatsApp AI Automation Agent</h1>
              <span className="text-[11px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                Port :8001
              </span>
              <span className="text-[11px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded-full">
                Zero Cost (wa.me)
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Autonomous sales qualification & outreach module for HAR Web Solutions. 100% human-in-the-loop approved.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleSyncNow}
            disabled={syncing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Synchronizing...' : 'Sync Leads Now'}</span>
          </button>
          <button
            onClick={() => onNavigate('wa_studio')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition cursor-pointer"
          >
            <span>Message Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {syncMessage && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center justify-between">
          <span>{syncMessage}</span>
          <button onClick={() => setSyncMessage(null)} className="text-slate-400 hover:text-white">&times;</button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Synchronized Leads */}
        <div 
          onClick={() => onNavigate('wa_inbox')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-4 rounded-xl cursor-pointer transition group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Synchronized Leads</span>
            <Users className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-bold text-white">{leadCount}</div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span>Verified phone & E.164 normalized</span>
          </div>
        </div>

        {/* Pending Approval Queue */}
        <div 
          onClick={() => onNavigate('wa_studio')}
          className="bg-slate-900 border border-slate-800 hover:border-amber-500/40 p-4 rounded-xl cursor-pointer transition group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Pending Approval Queue</span>
            <Clock className="w-4 h-4 text-amber-400 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-bold text-amber-400">{queueStats.pending_approval || 0}</div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span>Awaiting your 1-click approval</span>
          </div>
        </div>

        {/* Outreach Sent Manually */}
        <div 
          onClick={() => onNavigate('wa_studio')}
          className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 p-4 rounded-xl cursor-pointer transition group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Outreach Dispatched</span>
            <Send className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">{queueStats.sent_manually || 0}</div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span>Via 1-click WhatsApp Web / App</span>
          </div>
        </div>

        {/* Active Conversations & Overdue Reminders */}
        <div 
          onClick={() => onNavigate('wa_conversations')}
          className="bg-slate-900 border border-slate-800 hover:border-purple-500/40 p-4 rounded-xl cursor-pointer transition group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Active Conversations</span>
            <MessageSquare className="w-4 h-4 text-purple-400 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-bold text-purple-400">{convCount}</div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            {overdueCount > 0 ? (
              <span className="text-rose-400 font-semibold">{overdueCount} follow-up reminders due</span>
            ) : (
              <span>All reminders up to date</span>
            )}
          </div>
        </div>
      </div>

      {/* Engine Architecture & Safety Guarantee */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <ShieldCheck className="w-4 h-4" />
            <span>Zero-Cost & Anti-Ban Architecture</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-emerald-400">✓</span>
              <span><strong>Active Provider: Direct wa.me</strong> — Generates direct 1-click chat links. Zero subscription or per-message fees.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400">✓</span>
              <span><strong>Strict Human Approval Required</strong> — No autonomous spam or bot broadcasting. Every pitch defaults to <code className="text-amber-400">PENDING_APPROVAL</code>.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400">✓</span>
              <span><strong>Official Meta Cloud API Ready</strong> — Provider B architecture is built and ready to activate anytime in Settings.</span>
            </li>
          </ul>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
            <Sparkles className="w-4 h-4" />
            <span>HAR Web Solutions Pitch Alignment</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">✓</span>
              <span><strong>Pricing Starting at $80</strong> — Focuses on commercial credibility, mobile responsiveness, and client-owned server infrastructure.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">✓</span>
              <span><strong>Hosting Excluded by Design</strong> — Transparent policy where the client maintains 100% hosting ownership without monthly markups.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">✓</span>
              <span><strong>4 Dynamic Pitch Tones</strong> — Consultative, Professional, Friendly, and Concise styles automatically personalized to the prospect's city and niche.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
