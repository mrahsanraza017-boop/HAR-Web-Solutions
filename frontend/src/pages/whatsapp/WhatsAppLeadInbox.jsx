import React, { useState, useEffect } from 'react';
import { 
  fetchWhatsAppLeads, 
  triggerWhatsAppSync, 
  enqueueLeadForOutreach, 
  manualImportWhatsAppLead,
  runWhatsAppLeadAudit
} from '../../api';
import { 
  Search, 
  Filter, 
  RefreshCw, 
  Plus, 
  Send, 
  Globe, 
  Phone, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Gauge,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function WhatsAppLeadInbox({ onNavigate }) {
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [onlyNoWebsite, setOnlyNoWebsite] = useState(true);

  // Syncing state
  const [syncing, setSyncing] = useState(false);
  const [actionFeedback, setActionFeedback] = useState(null);

  // Manual Lead Modal
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualForm, setManualForm] = useState({
    business_name: '',
    phone: '',
    country_code: 'US',
    city: '',
    category_name: 'Custom',
    lead_score: 75,
    opportunity_summary: 'Direct manual addition'
  });

  const loadLeads = async () => {
    setLoading(true);
    try {
      const res = await fetchWhatsAppLeads({
        search: search || undefined,
        country_code: countryFilter || undefined,
        min_score: minScore > 0 ? minScore : undefined,
        only_no_website: onlyNoWebsite,
        page_size: 100
      });
      setLeads(Array.isArray(res?.items) ? res.items : (Array.isArray(res?.leads) ? res.leads : []));
      setTotal(Number(res?.total || 0));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [countryFilter, minScore, onlyNoWebsite]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadLeads();
  };

  const handleSyncFromLeadGen = async () => {
    setSyncing(true);
    setActionFeedback(null);
    try {
      const res = await triggerWhatsAppSync({
        min_lead_score: minScore > 0 ? minScore : 50,
        only_without_website: onlyNoWebsite
      });
      setActionFeedback({
        type: 'success',
        text: `Sync Complete: ${res.imported_count} leads imported (${res.duplicates_skipped} duplicates skipped).`
      });
      loadLeads();
    } catch (err) {
      setActionFeedback({ type: 'error', text: err.message });
    } finally {
      setSyncing(false);
    }
  };

  const [auditingId, setAuditingId] = useState(null);

  const handleRunAudit = async (lead) => {
    if (!lead.website_url) {
      setActionFeedback({ type: 'error', text: `'${lead.business_name}' has no website URL to audit.` });
      return;
    }
    setAuditingId(lead.id);
    try {
      const res = await runWhatsAppLeadAudit(lead.id, lead.website_url);
      setActionFeedback({
        type: 'success',
        text: `Audit Complete for ${lead.business_name}! Score: ${res.pagespeed_score}/100 • Mobile Load: ${res.load_time_seconds}s`
      });
      loadLeads();
    } catch (err) {
      setActionFeedback({ type: 'error', text: err.message });
    } finally {
      setAuditingId(null);
    }
  };

  const getPreviewUrl = (lead) => {
    const p = new URLSearchParams({
      business: lead.business_name || '',
      city: lead.city || '',
      category: lead.category_name || '',
      phone: lead.contact?.phone_e164 || ''
    });
    return `/preview?${p.toString()}`;
  };

  const handleEnqueue = async (leadId) => {
    try {
      await enqueueLeadForOutreach({ lead_id: leadId, pitch_style: 'consultative' });
      setActionFeedback({
        type: 'success',
        text: `Lead #${leadId} enqueued in Sales Message Studio with status PENDING_APPROVAL!`
      });
    } catch (err) {
      setActionFeedback({ type: 'error', text: err.message });
    }
  };

  const handleManualImport = async (e) => {
    e.preventDefault();
    try {
      const res = await manualImportWhatsAppLead(manualForm);
      if (res.success) {
        setShowManualModal(false);
        setActionFeedback({
          type: 'success',
          text: `Lead '${manualForm.business_name}' added successfully!`
        });
        loadLeads();
      } else {
        setActionFeedback({ type: 'error', text: res.error || 'Failed to add lead' });
      }
    } catch (err) {
      setActionFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Verified Lead Inbox</span>
            <span className="text-xs font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
              {total} Total
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Synchronized from Lead Generator with E.164 normalized phone numbers and compliance safeguards.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowManualModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-semibold cursor-pointer transition"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Manual Add</span>
          </button>
          <button
            onClick={handleSyncFromLeadGen}
            disabled={syncing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync from Lead Gen'}</span>
          </button>
        </div>
      </div>

      {actionFeedback && (
        <div className={`p-3 rounded-xl text-xs flex items-center justify-between ${
          actionFeedback.type === 'success' 
            ? 'bg-emerald-950/60 border border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-950/60 border border-rose-500/30 text-rose-300'
        }`}>
          <span>{actionFeedback.text}</span>
          <button onClick={() => setActionFeedback(null)} className="text-slate-400 hover:text-white">&times;</button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search business name, category, or city..."
              className="w-full bg-slate-800/80 border border-slate-700 text-white text-xs pl-8 pr-3 py-2 rounded-lg focus:outline-none focus:border-cyan-500"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg border border-slate-700 cursor-pointer"
          >
            Filter
          </button>
        </form>

        <div className="flex items-center gap-3">
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-300 text-xs px-2.5 py-2 rounded-lg focus:outline-none"
          >
            <option value="">All Countries</option>
            <option value="US">🇺🇸 United States</option>
            <option value="GB">🇬🇧 United Kingdom</option>
            <option value="AE">🇦🇪 UAE</option>
            <option value="CA">🇨🇦 Canada</option>
            <option value="AU">🇦🇺 Australia</option>
          </select>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyNoWebsite}
              onChange={(e) => setOnlyNoWebsite(e.target.checked)}
              className="rounded bg-slate-800 border-slate-700 text-emerald-500"
            />
            <span>Missing Website Only</span>
          </label>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-850 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Business & City</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Phone (E.164)</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Opportunity</th>
                <th className="py-3 px-4 text-right">Outreach</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">Loading leads...</td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    No leads found matching criteria. Click <strong>"Sync from Lead Gen"</strong> above to pull verified leads.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{lead.business_name}</div>
                      <div className="text-[11px] text-slate-400">{lead.city}, {lead.country_code}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded text-[11px]">
                        {lead.category_name}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px]">
                      {lead.contact ? (
                        <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                          <Phone className="w-3 h-3" />
                          <span>{lead.contact.phone_e164}</span>
                        </div>
                      ) : (
                        <span className="text-slate-500">No Phone</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        lead.lead_score >= 80 ? 'bg-emerald-500/20 text-emerald-400' :
                        lead.lead_score >= 60 ? 'bg-amber-500/20 text-amber-400' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {lead.lead_score}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300 max-w-xs">
                      <div className="truncate" title={lead.opportunity_summary}>
                        {lead.opportunity_summary || 'No official website found'}
                      </div>
                      {lead.pagespeed_score !== undefined && lead.pagespeed_score !== null && (
                        <div className="mt-1 flex items-center gap-1.5 text-[10px] font-mono">
                          <span className={`px-1.5 py-0.2 rounded font-bold ${
                            lead.pagespeed_score >= 80 ? 'bg-emerald-500/20 text-emerald-400' :
                            lead.pagespeed_score >= 50 ? 'bg-amber-500/20 text-amber-400' :
                            'bg-rose-500/20 text-rose-400'
                          }`}>
                            ⚡ Speed: {lead.pagespeed_score}/100 ({lead.load_time_seconds}s)
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={getPreviewUrl(lead)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/30 rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                          title="Open Live Mockup Preview"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-cyan-400" />
                          <span>Mockup</span>
                        </a>

                        {lead.website_url && (
                          <button
                            onClick={() => handleRunAudit(lead)}
                            disabled={auditingId === lead.id}
                            className="px-2 py-1 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            title="Run Mobile Speed & Lighthouse Audit"
                          >
                            <Gauge className={`w-2.5 h-2.5 ${auditingId === lead.id ? 'animate-spin' : ''}`} />
                            <span>{auditingId === lead.id ? 'Auditing...' : 'Audit'}</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleEnqueue(lead.id)}
                          className="px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Send className="w-2.5 h-2.5" />
                          <span>Pitch</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Add Lead Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h2 className="text-base font-bold text-white">Add Prospect Manually</h2>
            <form onSubmit={handleManualImport} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={manualForm.business_name}
                  onChange={(e) => setManualForm({ ...manualForm, business_name: e.target.value })}
                  placeholder="e.g. Apex Dental Clinic"
                  className="w-full bg-slate-800 border border-slate-700 text-white text-xs px-3 py-2 rounded-lg"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Phone Number (Any format with country code)</label>
                <input
                  type="text"
                  required
                  value={manualForm.phone}
                  onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                  placeholder="e.g. +44 7400 123456 or +1 (555) 234-5678"
                  className="w-full bg-slate-800 border border-slate-700 text-white text-xs px-3 py-2 rounded-lg font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Country</label>
                  <select
                    value={manualForm.country_code}
                    onChange={(e) => setManualForm({ ...manualForm, country_code: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white text-xs px-2.5 py-2 rounded-lg"
                  >
                    <option value="US">United States</option>
                    <option value="GB">United Kingdom</option>
                    <option value="AE">UAE</option>
                    <option value="CA">Canada</option>
                    <option value="AU">Australia</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">City</label>
                  <input
                    type="text"
                    value={manualForm.city}
                    onChange={(e) => setManualForm({ ...manualForm, city: e.target.value })}
                    placeholder="e.g. London"
                    className="w-full bg-slate-800 border border-slate-700 text-white text-xs px-3 py-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Save & Validate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
