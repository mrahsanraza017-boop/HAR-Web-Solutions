import React, { useState, useEffect } from 'react';
import { 
  fetchWhatsAppQueue, 
  approveWhatsAppQueueItem, 
  rejectWhatsAppQueueItem, 
  editWhatsAppQueueItem, 
  markWhatsAppOpened, 
  markWhatsAppSentManually,
  enqueueLeadForOutreach
} from '../../api';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Send, 
  Copy, 
  Check, 
  ExternalLink, 
  Edit3, 
  RefreshCw, 
  Sparkles,
  Phone,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

export default function WhatsAppMessageStudio() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('PENDING_APPROVAL');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadQueue = async () => {
    setLoading(true);
    try {
      const items = await fetchWhatsAppQueue(filterStatus || undefined, 100);
      setQueue(Array.isArray(items) ? items : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, [filterStatus]);

  const handleApprove = async (id) => {
    try {
      await approveWhatsAppQueueItem(id);
      setFeedback({ type: 'success', text: `Pitch #${id} APPROVED. Ready for 1-click WhatsApp dispatch!` });
      loadQueue();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectWhatsAppQueueItem(id, 'Cancelled by user');
      setFeedback({ type: 'info', text: `Pitch #${id} cancelled.` });
      loadQueue();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleStartEdit = (item) => {
    setEditingId(item.id);
    setEditText(item.effective_pitch);
  };

  const handleSaveEdit = async (id) => {
    try {
      await editWhatsAppQueueItem(id, editText);
      setEditingId(null);
      setFeedback({ type: 'success', text: `Pitch #${id} updated!` });
      loadQueue();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenWhatsApp = async (item) => {
    if (!item.wa_link) return;
    try {
      await markWhatsAppOpened(item.id);
      window.open(item.wa_link, '_blank');
      loadQueue();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkSent = async (id) => {
    try {
      await markWhatsAppSentManually(id);
      setFeedback({ type: 'success', text: `Message marked as SENT MANUALLY. Conversation thread initialized!` });
      loadQueue();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Sales Message Studio & Outreach Queue</span>
            <span className="text-xs font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
              Safe Human-in-the-Loop
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review, edit, and approve personalized HAR Web Solutions outreach pitches before opening WhatsApp.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          {['PENDING_APPROVAL', 'APPROVED', 'OPENED_IN_WHATSAPP', 'SENT_MANUALLY', 'ALL'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s === 'ALL' ? '' : s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                (filterStatus === s || (s === 'ALL' && filterStatus === ''))
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className={`p-3 rounded-xl text-xs flex items-center justify-between ${
          feedback.type === 'success' 
            ? 'bg-emerald-950/60 border border-emerald-500/30 text-emerald-300' 
            : 'bg-slate-800 border border-slate-700 text-slate-300'
        }`}>
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white">&times;</button>
        </div>
      )}

      {/* Queue Items List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
            Loading queue items...
          </div>
        ) : queue.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
            No items in queue for status <strong>"{filterStatus || 'ALL'}"</strong>. 
            Go to <strong>Lead Inbox</strong> and click <strong>"Enqueue Pitch"</strong> on any verified prospect.
          </div>
        ) : (
          queue.map((item) => (
            <div 
              key={item.id} 
              className={`bg-slate-900 border rounded-xl p-5 space-y-4 transition ${
                item.status === 'PENDING_APPROVAL' ? 'border-amber-500/30 shadow-lg shadow-amber-500/5' :
                item.status === 'APPROVED' ? 'border-emerald-500/30' :
                item.status === 'SENT_MANUALLY' ? 'border-cyan-500/30' :
                'border-slate-800'
              }`}
            >
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    item.status === 'PENDING_APPROVAL' ? 'bg-amber-400 animate-pulse' :
                    item.status === 'APPROVED' ? 'bg-emerald-400' :
                    item.status === 'SENT_MANUALLY' ? 'bg-cyan-400' :
                    'bg-slate-500'
                  }`} />
                  <div>
                    <h3 className="font-bold text-white text-sm">{item.business_name}</h3>
                    <p className="text-[11px] text-slate-400">
                      {item.city}, {item.country_code} • {item.category_name} • Priority: <strong className="text-cyan-400">{item.priority}</strong>
                    </p>
                    {item.pagespeed_score !== undefined && item.pagespeed_score !== null && (
                      <span className="inline-block mt-1 text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.2 rounded">
                        ⚡ Google Speed: {item.pagespeed_score}/100 ({item.load_time_seconds}s)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                    Style: {item.pitch_style}
                  </span>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    item.status === 'PENDING_APPROVAL' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                    item.status === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                    item.status === 'SENT_MANUALLY' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                    'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {item.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Message Content & Editing */}
              <div className="space-y-2">
                {editingId === item.id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={5}
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full bg-slate-950 border border-cyan-500/50 rounded-xl p-3 text-xs text-white focus:outline-none font-sans leading-relaxed"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSaveEdit(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-950/70 border border-slate-850 p-4 rounded-xl text-xs text-slate-200 whitespace-pre-line leading-relaxed font-sans">
                    {item.effective_pitch}
                  </div>
                )}
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800/60">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{item.phone_e164}</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Copy Button */}
                  <button
                    onClick={() => handleCopy(item.effective_pitch, item.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
                  >
                    {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-slate-400" />}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                  </button>

                  {/* Edit Button */}
                  {editingId !== item.id && (
                    <button
                      onClick={() => handleStartEdit(item)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3 text-cyan-400" />
                      <span>Edit</span>
                    </button>
                  )}

                  {/* Approve / Reject for PENDING */}
                  {item.status === 'PENDING_APPROVAL' && (
                    <>
                      <button
                        onClick={() => handleReject(item.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 text-xs font-semibold transition cursor-pointer"
                      >
                        <XCircle className="w-3 h-3 text-rose-400" />
                        <span>Reject</span>
                      </button>
                      <button
                        onClick={() => handleApprove(item.id)}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/20 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Approve Pitch</span>
                      </button>
                    </>
                  )}

                  {/* Live Mockup Preview Button */}
                  {item.preview_url && (
                    <a
                      href={item.preview_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-300 text-xs font-semibold transition cursor-pointer"
                      title="Open Live 60-Second Interactive Mockup"
                    >
                      <Sparkles className="w-3 h-3 text-cyan-400" />
                      <span>Live Mockup</span>
                    </a>
                  )}

                  {/* Open in WhatsApp Button */}
                  <button
                    onClick={() => handleOpenWhatsApp(item)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open in WhatsApp</span>
                  </button>

                  {/* Mark Sent Manually Button */}
                  {item.status !== 'SENT_MANUALLY' && (
                    <button
                      onClick={() => handleMarkSent(item.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-300 text-xs font-semibold transition cursor-pointer"
                    >
                      <Check className="w-3 h-3 text-cyan-400" />
                      <span>Mark Sent</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
