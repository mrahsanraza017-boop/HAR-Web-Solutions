import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  MapPin, 
  Phone, 
  Mail, 
  ExternalLink, 
  Star, 
  ArrowUpDown,
  RefreshCw,
  Trash2,
  MessageSquare,
  Copy
} from 'lucide-react';
import { fetchProspects, getExportCsvUrl, getExportExcelUrl, clearAllProspects, verifyAndCleanProspects } from '../api';

const COUNTRIES = [
  { code: '', label: 'All Countries' },
  { code: 'US', label: '🇺🇸 United States' },
  { code: 'UK', label: '🇬🇧 United Kingdom' },
  { code: 'AU', label: '🇦🇺 Australia' },
  { code: 'DE', label: '🇩🇪 Germany' },
  { code: 'UAE', label: '🇦🇪 United Arab Emirates' }
];

const TIERS = [
  { code: '', label: 'All Qualification Tiers' },
  { code: 'HIGH_PRIORITY', label: 'High Priority (80–100)' },
  { code: 'GOOD_PROSPECT', label: 'Good Prospect (60–79)' },
  { code: 'MODERATE_PROSPECT', label: 'Moderate Prospect (40–59)' }
];

const STATUSES = [
  { code: '', label: 'All Website Statuses' },
  { code: 'NO_WEBSITE', label: 'No Website Found' },
  { code: 'SOCIAL_MEDIA_ONLY', label: 'Social Media Only' },
  { code: 'UNCERTAIN', label: 'Flagged Uncertain' },
  { code: 'WEBSITE_FOUND', label: 'Existing Website Found' }
];

export default function ProspectsList({ onSelectProspect, initialFilter = {} }) {
  const [viewMode, setViewMode] = useState('qualified'); // 'qualified' or 'all'
  const [prospects, setProspects] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [countryCode, setCountryCode] = useState(initialFilter.country || '');
  const [tier, setTier] = useState(initialFilter.tier || '');
  const [websiteStatus, setWebsiteStatus] = useState('');
  const [minScore, setMinScore] = useState('');

  const loadProspects = async () => {
    setLoading(true);
    try {
      const data = await fetchProspects({
        page,
        page_size: 20,
        search,
        country_code: countryCode,
        tier,
        website_status: viewMode === 'uncertain' ? 'UNCERTAIN' : websiteStatus,
        min_score: minScore ? Number(minScore) : undefined,
        qualified_only: viewMode === 'qualified'
      });
      setProspects(Array.isArray(data?.items) ? data.items : []);
      setTotal(Number(data?.total || 0));
      setTotalPages(Number(data?.total_pages || 1));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProspects();
  }, [page, countryCode, tier, websiteStatus, minScore, viewMode]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadProspects();
  };

  const [verifyingCleanup, setVerifyingCleanup] = useState(false);

  const handleVerifyCleanup = async () => {
    setVerifyingCleanup(true);
    try {
      const res = await verifyAndCleanProspects();
      setPage(1);
      await loadProspects();
      alert(res?.message || `Re-verified ${res?.checked || 0} leads and removed ${res?.removed || 0} with websites.`);
    } catch (err) {
      alert("Verification cleanup error: " + err.message);
    } finally {
      setVerifyingCleanup(false);
    }
  };

  const handleClearAll = async () => {
    if (window.confirm("Are you sure you want to delete all leads from the database? This cannot be undone.")) {
      try {
        await clearAllProspects();
        setPage(1);
        await loadProspects();
      } catch (err) {
        alert("Failed to delete leads: " + err.message);
      }
    }
  };

  const filterParams = {
    search,
    country_code: countryCode,
    tier,
    website_status: viewMode === 'uncertain' ? 'UNCERTAIN' : websiteStatus,
    min_score: minScore || undefined,
    qualified_only: viewMode === 'qualified'
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            Verified Business Prospects
            <span className="text-xs font-mono font-bold bg-slate-800 text-emerald-400 px-2.5 py-0.5 rounded-full border border-slate-700">
              {total} verified
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real businesses without official websites, scored and qualified for web agency outreach.
          </p>
        </div>

        {/* Export & Manage Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleVerifyCleanup}
            disabled={verifyingCleanup}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 disabled:opacity-50 text-amber-300 hover:text-amber-200 text-xs font-semibold border border-amber-800/50 transition-colors cursor-pointer"
            title="Re-verify stored leads and remove any business that has a website"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${verifyingCleanup ? 'animate-spin' : ''}`} />
            {verifyingCleanup ? 'Re-Verifying...' : 'Re-Verify Websites'}
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-300 hover:text-red-200 text-xs font-semibold border border-red-800/50 transition-colors cursor-pointer"
            title="Delete all existing leads"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-400" />
            Delete All Leads
          </button>
          <a
            href={getExportCsvUrl(filterParams)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            CSV Export
          </a>
          <a
            href={getExportExcelUrl(filterParams)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Excel XLSX
          </a>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        
        {/* View Switcher: Qualified vs All */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { setViewMode('qualified'); setPage(1); }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'qualified'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white bg-slate-800/40 border border-slate-800'
              }`}
            >
              🎯 Qualified Leads (No Website)
            </button>
            <button
              type="button"
              onClick={() => { setViewMode('uncertain'); setPage(1); }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'uncertain'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white bg-slate-800/40 border border-slate-800'
              }`}
            >
              ⚠️ Flagged Uncertain
            </button>
            <button
              type="button"
              onClick={() => { setViewMode('all'); setPage(1); }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'all'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white bg-slate-800/40 border border-slate-800'
              }`}
            >
              📋 All Discovered Listings ({total})
            </button>
          </div>
          <span className="text-[11px] text-slate-500">
            {viewMode === 'qualified'
              ? 'Showing verified prospects with no official website'
              : viewMode === 'uncertain'
                ? 'Showing flagged uncertain records awaiting manual confirmation'
                : 'Showing all stored Google Maps places'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          
          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search business, city, address, phone..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </form>

          {/* Country */}
          <select
            value={countryCode}
            onChange={(e) => { setCountryCode(e.target.value); setPage(1); }}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
          </select>

          {/* Tier */}
          <select
            value={tier}
            onChange={(e) => { setTier(e.target.value); setPage(1); }}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            {TIERS.map(t => <option key={t.code} value={t.code}>{t.label}</option>)}
          </select>

          {/* Website Status */}
          <select
            value={websiteStatus}
            onChange={(e) => { setWebsiteStatus(e.target.value); setPage(1); }}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            {STATUSES.map(s => <option key={s.code} value={s.code}>{s.label}</option>)}
          </select>

        </div>
      </div>

      {/* Prospects Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-semibold bg-slate-900/80">
                <th className="py-3.5 px-4">Score</th>
                <th className="py-3.5 px-4">Business Details</th>
                <th className="py-3.5 px-4">Niche</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Contact Signals</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Outreach</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                      Loading prospects...
                    </div>
                  </td>
                </tr>
              ) : prospects.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    No verified prospects found matching current filters.
                  </td>
                </tr>
              ) : (
                (Array.isArray(prospects) ? prospects : []).map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => onSelectProspect(b)}
                    className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                  >
                    {/* Score */}
                    <td className="py-3.5 px-4 font-mono">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold ${
                        b.lead_score >= 80 
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                          : b.lead_score >= 60 
                          ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30' 
                          : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      }`}>
                        {b.lead_score}
                      </span>
                    </td>

                    {/* Name */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm group-hover:text-emerald-400 transition-colors">
                        {b.name}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span className="flex items-center gap-0.5 text-amber-400 font-semibold">
                          <Star className="w-3 h-3 fill-current" />
                          {b.rating}
                        </span>
                        <span className="text-slate-500">({b.review_count} reviews)</span>
                      </div>
                      {b.google_maps_url && (
                        <div className="flex items-center gap-1.5 mt-1 max-w-xs">
                          <a
                            href={b.google_maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-[10px] font-mono text-sky-400 hover:text-sky-300 hover:underline truncate"
                            title={b.google_maps_url}
                          >
                            {b.google_maps_url}
                          </a>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigator.clipboard.writeText(b.google_maps_url);
                            }}
                            className="p-0.5 text-slate-400 hover:text-white rounded shrink-0 cursor-pointer"
                            title="Copy exact Google Maps URL"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                      {b.place_id && (
                        <div className="text-[10px] font-mono text-slate-500 truncate max-w-xs mt-0.5" title={`Google Place ID: ${b.place_id}`}>
                          Place ID: {b.place_id}
                        </div>
                      )}
                    </td>

                    {/* Niche */}
                    <td className="py-3.5 px-4 text-slate-300 font-medium">
                      {b.category_name}
                    </td>

                    {/* Location */}
                    <td className="py-3.5 px-4 text-slate-300">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{b.city}, {b.country_name}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate max-w-xs">
                        {b.address}
                      </div>
                    </td>

                    {/* Contacts */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1 text-[11px]">
                        {b.phone ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-300 flex items-center gap-1">
                              <Phone className="w-3 h-3 text-emerald-400" />
                              {b.phone_e164 || b.phone}
                            </span>
                            {b.whatsapp_status === 'MESSAGE_SENT' ? (
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                                💬 Sent
                              </span>
                            ) : b.whatsapp_status === 'WHATSAPP_VERIFIED' ? (
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                🟢 WA
                              </span>
                            ) : b.whatsapp_status === 'LANDLINE_FIXED' ? (
                              <span className="text-[9px] font-medium px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                ☎️ Landline
                              </span>
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic">No phone listed</span>
                        )}
                        {b.email && (
                          <span className="text-sky-400 flex items-center gap-1 truncate max-w-xs">
                            <Mail className="w-3 h-3" />
                            {b.email}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Website Status */}
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        b.website_status === 'NO_WEBSITE'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          : b.website_status === 'UNCERTAIN'
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                            : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                      }`}>
                        {(b.website_status || 'NO_WEBSITE').replace(/_/g, ' ')}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {b.google_maps_url && (
                          <>
                            <a
                              href={b.google_maps_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-[11px] font-semibold transition-colors"
                              title={b.google_maps_url}
                            >
                              <ExternalLink className="w-3 h-3" />
                              Maps
                            </a>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigator.clipboard.writeText(b.google_maps_url);
                              }}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
                              title="Copy exact Google Maps link"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </>
                        )}
                        {b.phone && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectProspect(b);
                            }}
                            className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition-colors cursor-pointer"
                            title="Open WhatsApp Outreach & Pitch"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProspect(b);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold group-hover:text-emerald-300 transition-colors cursor-pointer"
                        >
                          AI Dossier &rarr;
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between text-xs text-slate-400">
          <div>
            Showing page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong> ({total} total records)
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200"
            >
              Next
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}

