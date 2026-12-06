import React, { useState, useEffect } from 'react';
import { 
  fetchWhatsAppFollowUps, 
  scheduleWhatsAppFollowUp, 
  completeWhatsAppFollowUp, 
  cancelWhatsAppFollowUp,
  fetchWhatsAppLeads
} from '../../api';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Phone, 
  Plus, 
  ExternalLink,
  MessageSquare,
  Sparkles
} from 'lucide-react';

export default function WhatsAppFollowups() {
  const [followups, setFollowups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOverdue, setFilterOverdue] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [leads, setLeads] = useState([]);

  const [form, setForm] = useState({
    lead_id: '',
    scheduled_at: '',
    follow_up_type: 'COURTESY_CHECK',
    notes: ''
  });

  const loadFollowups = async () => {
    setLoading(true);
    try {
      const data = await fetchWhatsAppFollowUps(null, filterOverdue);
      setFollowups(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadLeadsForDropdown = async () => {
    try {
      const res = await fetchWhatsAppLeads({ page_size: 50 });
      const safeLeads = Array.isArray(res?.items) ? res.items : (Array.isArray(res?.leads) ? res.leads : []);
      setLeads(safeLeads);
      if (safeLeads.length > 0 && !form.lead_id) {
        setForm(f => ({ ...f, lead_id: safeLeads[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadFollowups();
  }, [filterOverdue]);

  useEffect(() => {
    if (showScheduleModal) {
      loadLeadsForDropdown();
      // Set default date to tomorrow at 10:00 AM
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(10, 0, 0, 0);
      setForm(f => ({ ...f, scheduled_at: tomorrow.toISOString().slice(0, 16) }));
    }
  }, [showScheduleModal]);

  const handleComplete = async (id) => {
    try {
      await completeWhatsAppFollowUp(id);
      loadFollowups();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCancel = async (id) => {
    try {
      await cancelWhatsAppFollowUp(id);
      loadFollowups();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await scheduleWhatsAppFollowUp({
        lead_id: parseInt(form.lead_id),
        scheduled_at: new Date(form.scheduled_at).toISOString(),
        follow_up_type: form.follow_up_type,
        notes: form.notes
      });
      setShowScheduleModal(false);
      loadFollowups();
    } catch (err) {
      alert(`Error scheduling: ${err.message}`);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Follow-up Reminders & Calendar</span>
            <span className="text-xs font-mono bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full">
              Zero Autonomous Dispatch
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track timely client nudges, courtesy checks, and portfolio follow-ups. Every reminder requires your 1-click WhatsApp launch.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={filterOverdue}
              onChange={(e) => setFilterOverdue(e.target.checked)}
              className="rounded bg-slate-800 border-slate-700 text-rose-500"
            />
            <span className={filterOverdue ? 'text-rose-400 font-bold' : ''}>Show Overdue Only</span>
          </label>

          <button
            onClick={() => setShowScheduleModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-lg shadow-blue-600/20 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule Follow-up</span>
          </button>
        </div>
      </div>

      {/* Follow-up Cards */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
            Loading follow-up reminders...
          </div>
        ) : followups.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
            {filterOverdue ? 'No overdue follow-up reminders.' : 'No follow-up touchpoints scheduled yet.'}
          </div>
        ) : (
          followups.map((item) => (
            <div
              key={item.id}
              className={`bg-slate-900 border rounded-xl p-5 space-y-3 transition ${
                item.is_overdue ? 'border-rose-500/40 shadow-lg shadow-rose-500/5' :
                item.status === 'COMPLETED' ? 'border-slate-800 opacity-60' :
                'border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-2.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    item.is_overdue ? 'bg-rose-400 animate-pulse' :
                    item.status === 'COMPLETED' ? 'bg-emerald-400' :
                    'bg-blue-400'
                  }`} />
                  <div>
                    <h3 className="font-bold text-white text-sm">{item.business_name}</h3>
                    <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                      <Phone className="w-3 h-3 text-emerald-400" />
                      <span>{item.phone_e164}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded">
                    {item.follow_up_type.replace('_', ' ')}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    item.is_overdue ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                    item.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-300' :
                    'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  }`}>
                    {item.is_overdue ? 'OVERDUE' : item.status}
                  </span>
                </div>
              </div>

              {/* Suggested Nudge Message */}
              <div className="bg-slate-950/70 border border-slate-850 p-3 rounded-lg text-xs text-slate-200">
                <span className="text-[10px] text-slate-400 block font-semibold mb-1">Suggested WhatsApp Message:</span>
                <p className="whitespace-pre-line leading-relaxed">{item.suggested_message}</p>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5 font-mono">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <span>Scheduled: {new Date(item.scheduled_at).toLocaleString()}</span>
                </div>

                <div className="flex items-center gap-2">
                  {item.status !== 'COMPLETED' && (
                    <>
                      <button
                        onClick={() => handleCancel(item.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-white text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleComplete(item.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-300 text-xs font-semibold cursor-pointer"
                      >
                        Mark Done
                      </button>
                    </>
                  )}

                  <a
                    href={item.wa_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open in WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h2 className="text-base font-bold text-white">Schedule Follow-up Reminder</h2>
            <form onSubmit={handleScheduleSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Select Lead</label>
                <select
                  required
                  value={form.lead_id}
                  onChange={(e) => setForm({ ...form, lead_id: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white text-xs px-2.5 py-2 rounded-lg"
                >
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.business_name} ({l.city}) - {l.contact ? l.contact.phone_e164 : 'No phone'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Follow-up Type</label>
                <select
                  value={form.follow_up_type}
                  onChange={(e) => setForm({ ...form, follow_up_type: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white text-xs px-2.5 py-2 rounded-lg"
                >
                  <option value="COURTESY_CHECK">Courtesy Check</option>
                  <option value="PORTFOLIO_REMINDER">Portfolio Showcase Reminder</option>
                  <option value="MEETING_OFFER">1-on-1 Google Meet Offer</option>
                  <option value="CLOSING_CALL">Closing Month Offer</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Scheduled Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={form.scheduled_at}
                  onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white text-xs px-3 py-2 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Internal Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Owner asked to check back after the weekend"
                  className="w-full bg-slate-800 border border-slate-700 text-white text-xs px-3 py-2 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                >
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
