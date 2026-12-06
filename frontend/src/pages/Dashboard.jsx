import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Globe, 
  Share2, 
  ShieldCheck, 
  Flame, 
  HelpCircle, 
  CopyCheck, 
  Percent, 
  MapPin, 
  ArrowUpRight,
  Sparkles,
  Phone,
  Mail,
  Download,
  ExternalLink,
  Copy
} from 'lucide-react';
import StatCard from '../components/StatCard';
import { fetchDashboardStats, fetchProspects, fetchResearchStatus, getExportCsvUrl, getExportExcelUrl } from '../api';

export default function Dashboard({ onSelectProspect, onNavigateTab }) {
  const [stats, setStats] = useState(null);
  const [researchStatus, setResearchStatus] = useState(null);
  const [recentProspects, setRecentProspects] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [sData, pData, rData] = await Promise.all([
        fetchDashboardStats(),
        fetchProspects({ page: 1, page_size: 8, qualified_only: true }),
        fetchResearchStatus().catch(() => null)
      ]);
      setStats(sData && typeof sData === 'object' ? sData : null);
      setRecentProspects(Array.isArray(pData?.items) ? pData.items : []);
      if (rData && typeof rData === 'object') setResearchStatus(rData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !stats) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh] text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium">Loading research intelligence...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 p-6 rounded-3xl border border-slate-800 shadow-lg relative overflow-hidden">
        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              International Google Maps Intelligence
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
            AI Business Lead Research Dashboard
          </h1>
          <p className="text-xs lg:text-sm text-slate-400 max-w-2xl">
            Autonomous agent discovering real businesses across USA, UK, Australia, Germany, and UAE without official websites to fuel web development client acquisition.
          </p>
        </div>

        <div className="flex items-center gap-2.5 relative z-10 shrink-0">
          <a
            href={getExportExcelUrl({ qualified_only: true })}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            Export Excel
          </a>
          <button
            onClick={() => onNavigateTab('new_research')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/25 transition-all cursor-pointer active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Configure Research
          </button>
        </div>
      </div>

      {/* Live Active Research Tracking Strip */}
      {(stats?.is_agent_running || researchStatus?.status === 'RUNNING' || researchStatus?.status === 'PAUSED') && (
        <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
            <div>
              <div className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                Live Discovery Tracking — {researchStatus?.current_city || 'Scanning'}{researchStatus?.current_country ? `, ${researchStatus.current_country}` : ''} ({researchStatus?.current_category || 'All Niches'})
              </div>
              <div className="text-[11px] text-slate-400">
                {researchStatus?.current_activity || 'Verifying Google Maps businesses without websites...'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="text-emerald-400 font-bold">
              {(researchStatus?.verified_no_website_count || 0) + (researchStatus?.social_only_count || 0)} no-website leads
            </span>
            <span className="text-slate-400">
              {researchStatus?.website_found_count || 0} websites filtered
            </span>
            <button
              onClick={() => onNavigateTab('research_history')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-sans text-[11px] font-semibold border border-slate-700 cursor-pointer"
            >
              View Live Log
            </button>
          </div>
        </div>
      )}

      {/* Primary KPI Grid (8 Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Discovered"
          value={stats?.total_discovered || 0}
          subtext="Google Maps places"
          icon={Building2}
          color="slate"
        />
        <StatCard
          label="Verified No Website"
          value={stats?.verified_no_website || 0}
          subtext="Primary client targets"
          icon={ShieldCheck}
          color="emerald"
        />
        <StatCard
          label="Social Media Only"
          value={stats?.social_only || 0}
          subtext="FB / Instagram reliant"
          icon={Share2}
          color="blue"
        />
        <StatCard
          label="High Priority Leads"
          value={stats?.high_priority_count || 0}
          subtext="Score 80–100 / Ready to Pitch"
          icon={Flame}
          color="rose"
        />
        <StatCard
          label="Existing Websites"
          value={stats?.with_website || 0}
          subtext="Disqualified / Filtered"
          icon={Globe}
          color="slate"
        />
        <StatCard
          label="Uncertain / Pending"
          value={stats?.uncertain || 0}
          subtext="Awaiting secondary signals"
          icon={HelpCircle}
          color="amber"
        />
        <StatCard
          label="Duplicates Filtered"
          value={stats?.duplicates_skipped || 0}
          subtext="Multi-factor hash matches"
          icon={CopyCheck}
          color="purple"
        />
        <StatCard
          label="Qualification Rate"
          value={`${stats?.qualification_rate || 0}%`}
          subtext="No-website conversion"
          icon={Percent}
          color="emerald"
        />
      </div>

      {/* Target Countries Performance Matrix */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            Target Country Intelligence Matrix
          </h2>
          <button 
            onClick={() => onNavigateTab('country_reports')}
            className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold"
          >
            View Country Details <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {Object.entries(stats?.countries_breakdown || {}).map(([code, cData]) => (
            <div 
              key={code}
              onClick={() => onNavigateTab('all_prospects', { country: code })}
              className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-all cursor-pointer group hover:bg-slate-850"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{cData.flag}</span>
                <span className="text-[10px] font-mono text-slate-500 uppercase">{code} • {cData.currency}</span>
              </div>
              <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                {cData.name}
              </h3>
              <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <div>
                  <div className="text-[10px] text-slate-400">Qualified Leads</div>
                  <div className="font-extrabold text-white text-base">{cData.qualified_leads}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-400">High Priority</div>
                  <div className="font-bold text-rose-400">{cData.high_priority}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Qualified Prospects Table */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Recently Verified Client Prospects
            </h2>
            <p className="text-xs text-slate-400">
              Businesses without standalone websites discovered and scored across Google Maps
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('all_prospects')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
          >
            Explore All ({(stats?.verified_no_website || 0) + (stats?.social_only || 0)}) <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-3 px-3">Lead Score</th>
                <th className="py-3 px-3">Business Name</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Contact Signals</th>
                <th className="py-3 px-3">Website Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {(Array.isArray(recentProspects) ? recentProspects : []).map((b) => (
                <tr 
                  key={b.id} 
                  className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                  onClick={() => onSelectProspect(b)}
                >
                  <td className="py-3 px-3 font-mono">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold ${
                      b.lead_score >= 80 
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                        : b.lead_score >= 60 
                        ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30' 
                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    }`}>
                      {b.lead_score}
                      <span className="text-[9px] font-normal text-slate-400">/100</span>
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {b.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate max-w-xs">
                      {b.rating}★ ({b.review_count} reviews)
                    </div>
                    {b.google_maps_url && (
                      <a
                        href={b.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="block text-[10px] font-mono text-sky-400 hover:text-sky-300 hover:underline truncate max-w-xs mt-0.5"
                        title={b.google_maps_url}
                      >
                        {b.google_maps_url}
                      </a>
                    )}
                  </td>
                  <td className="py-3 px-3 text-slate-300 font-medium">
                    {b.category_name}
                  </td>
                  <td className="py-3 px-3 text-slate-300">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                      <span>{b.city}, {b.country_code}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2 text-slate-400">
                      {b.phone ? (
                        <Phone className="w-3.5 h-3.5 text-emerald-400" title={b.phone} />
                      ) : (
                        <Phone className="w-3.5 h-3.5 text-slate-600 opacity-40" />
                      )}
                      {b.email ? (
                        <Mail className="w-3.5 h-3.5 text-sky-400" title={b.email} />
                      ) : (
                        <Mail className="w-3.5 h-3.5 text-slate-600 opacity-40" />
                      )}
                      {b.facebook_url && <span className="text-[10px] text-blue-400 font-bold">FB</span>}
                      {b.instagram_url && <span className="text-[10px] text-pink-400 font-bold">IG</span>}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      b.website_status === 'NO_WEBSITE'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                    }`}>
                      {(b.website_status || 'NO_WEBSITE').replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {b.google_maps_url && (
                        <>
                          <a
                            href={b.google_maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 text-xs font-semibold transition-colors"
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
                            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
                            title="Copy exact Google Maps URL"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProspect(b);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold group-hover:text-emerald-300"
                      >
                        Dossier
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

