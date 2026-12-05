import React, { useState, useEffect } from 'react';
import { 
  fetchWhatsAppConversations, 
  fetchWhatsAppThread, 
  processInboundWhatsAppMessage, 
  triggerWhatsAppHumanHandoff 
} from '../../api';
import { 
  MessageSquare, 
  Bot, 
  User, 
  Send, 
  ExternalLink, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Sparkles,
  Phone,
  Clock,
  ChevronRight
} from 'lucide-react';

export default function WhatsAppConversations() {
  const [conversations, setConversations] = useState([]);
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);
  const [threadLoading, setThreadLoading] = useState(false);

  // Inbound paste box
  const [inboundText, setInboundText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const list = await fetchWhatsAppConversations();
      const safeList = Array.isArray(list) ? list : [];
      setConversations(safeList);
      if (safeList.length > 0 && !selectedLeadId) {
        setSelectedLeadId(safeList[0].lead_id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadThread = async (leadId) => {
    if (!leadId) return;
    setThreadLoading(true);
    try {
      const data = await fetchWhatsAppThread(leadId);
      setThread(data);
    } catch (err) {
      console.error(err);
    } finally {
      setThreadLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedLeadId) {
      loadThread(selectedLeadId);
      setAnalysisResult(null);
      setInboundText('');
    }
  }, [selectedLeadId]);

  const handleProcessInbound = async (e) => {
    e.preventDefault();
    if (!inboundText.trim() || !selectedLeadId) return;
    setAnalyzing(true);
    try {
      const res = await processInboundWhatsAppMessage(selectedLeadId, inboundText);
      setAnalysisResult(res);
      setInboundText('');
      loadThread(selectedLeadId);
      loadConversations();
    } catch (err) {
      alert(`Analysis error: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleHumanHandoff = async () => {
    if (!selectedLeadId) return;
    try {
      await triggerWhatsAppHumanHandoff(selectedLeadId);
      loadThread(selectedLeadId);
      loadConversations();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <span>WhatsApp Two-Way AI Assistant</span>
          <span className="text-xs font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full">
            Intent Intelligence & Objection Handling
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Paste customer responses from WhatsApp Web/App. The AI classifies intent, identifies objections, and generates an optimized reply proposing HAR Web Solutions ($80+ sites).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Conversations List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl lg:col-span-1">
          <div className="p-4 border-b border-slate-800 bg-slate-850 flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Active Threads</span>
            <span className="text-[11px] font-mono text-slate-400">{conversations.length} Prospects</span>
          </div>

          <div className="divide-y divide-slate-800/60 max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="p-6 text-center text-slate-400 text-xs">Loading conversations...</div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                No active conversations yet. Mark an outreach pitch as "Sent Manually" in Message Studio to begin tracking replies!
              </div>
            ) : (
              conversations.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setSelectedLeadId(c.lead_id)}
                  className={`p-3.5 cursor-pointer transition flex items-center justify-between ${
                    selectedLeadId === c.lead_id ? 'bg-purple-950/40 border-l-4 border-purple-500' : 'hover:bg-slate-800/50'
                  }`}
                >
                  <div className="space-y-1 truncate pr-2">
                    <div className="font-semibold text-white text-xs truncate">{c.business_name}</div>
                    <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-emerald-400" />
                      <span>{c.phone_e164}</span>
                    </div>
                    {c.last_customer_intent && (
                      <span className="inline-block text-[10px] font-mono bg-slate-800 text-cyan-300 border border-slate-700 px-1.5 py-0.2 rounded">
                        Intent: {c.last_customer_intent}
                      </span>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      c.status === 'HUMAN_HANDOFF' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                      'bg-emerald-500/20 text-emerald-300'
                    }`}>
                      {c.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Active Thread & Reply Copilot */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl lg:col-span-2 space-y-5">
          {threadLoading ? (
            <div className="py-16 text-center text-slate-400 text-xs">Loading thread transcript...</div>
          ) : !thread ? (
            <div className="py-16 text-center text-slate-400 text-xs">Select a conversation thread to view messages.</div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h2 className="font-bold text-white text-sm flex items-center gap-2">
                    <span>{thread.business_name}</span>
                    <span className="text-xs font-mono text-emerald-400">({thread.phone_e164})</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Total Messages: {thread.total_messages} • Status: <strong className="text-cyan-400">{thread.status}</strong>
                  </p>
                </div>

                <button
                  onClick={handleHumanHandoff}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer transition"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span>Flag Human Handoff</span>
                </button>
              </div>

              {/* Messages Transcript */}
              <div className="space-y-3 max-h-[300px] overflow-y-auto p-2 bg-slate-950/60 rounded-xl border border-slate-850">
                {thread.messages.length === 0 ? (
                  <div className="py-6 text-center text-slate-400 text-xs">No logged messages in this thread yet.</div>
                ) : (
                  thread.messages.map((m) => (
                    <div 
                      key={m.id} 
                      className={`flex flex-col ${m.direction === 'INBOUND' ? 'items-start' : 'items-end'}`}
                    >
                      <div className={`max-w-[85%] p-3 rounded-xl text-xs leading-relaxed ${
                        m.direction === 'INBOUND'
                          ? 'bg-slate-800 text-slate-150 border border-slate-700'
                          : 'bg-emerald-950/60 text-emerald-200 border border-emerald-500/30'
                      }`}>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mb-1">
                          {m.direction === 'INBOUND' ? <User className="w-3 h-3 text-cyan-400" /> : <Bot className="w-3 h-3 text-emerald-400" />}
                          <span>{m.direction === 'INBOUND' ? 'Customer' : 'HAR Outreach'}</span>
                        </div>
                        <div className="whitespace-pre-line">{m.content}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Paste Inbound Message Box */}
              <form onSubmit={handleProcessInbound} className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  <span>Paste Incoming WhatsApp Customer Reply:</span>
                  <span className="text-[11px] text-cyan-400 font-mono">Zero Cost Manual Input</span>
                </label>
                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    required
                    value={inboundText}
                    onChange={(e) => setInboundText(e.target.value)}
                    placeholder="e.g. 'How much does a starter business website cost?' or 'We already have a site.'"
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="submit"
                    disabled={analyzing}
                    className="px-4 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Bot className="w-4 h-4" />
                    <span>{analyzing ? 'Analyzing...' : 'Analyze & Reply'}</span>
                  </button>
                </div>
              </form>

              {/* AI Analysis & Suggested Reply Card */}
              {analysisResult && (
                <div className="bg-purple-950/20 border border-purple-500/40 rounded-xl p-4 space-y-3 animate-fadeIn">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-500/20 pb-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      <span className="text-xs font-bold text-white">AI Strategy Recommendation</span>
                      <span className="text-[10px] font-mono bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded">
                        Intent: {analysisResult.detected_intent}
                      </span>
                    </div>
                    {analysisResult.is_objection && (
                      <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                        ⚠️ Objection Detected
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-300">
                    <strong>Recommended Sales Action:</strong> <span className="text-cyan-400">{analysisResult.recommended_sales_action}</span>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-lg space-y-2">
                    <span className="text-[11px] text-slate-400 block font-semibold">Suggested Response:</span>
                    <p className="text-xs text-emerald-300 whitespace-pre-line leading-relaxed">
                      {analysisResult.suggested_reply}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <a
                      href={analysisResult.reply_wa_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/20"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Send 1-Click WhatsApp Reply</span>
                    </a>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
