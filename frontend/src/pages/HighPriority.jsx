import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Download, 
  Phone, 
  Mail, 
  MapPin, 
  Copy, 
  Sparkles, 
  ArrowUpRight,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';
import { fetchProspects, getExportCsvUrl, getExportExcelUrl } from '../api';

export default function HighPriority({ onSelectProspect }) {
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadHighPriority = async () => {
    setLoading(true);
    try {
      const data = await fetchProspects({
        tier: 'HIGH_PRIORITY',
        min_score: 80,
        page_size: 50,
        qualified_only: true
      });
      setLeads(Array.isArray(data?.items) ? data.items : []);
      setTotal(Number(data?.total || 0));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHighPriority();
  }, []);

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    alert(`${label} copied to clipboard!`);
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 p-6 rounded-3xl border border-rose-900/30">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex items-center gap-1 text-[11px] font-bold text-rose-400 uppercase tracking-widest bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20">
              <Flame className="w-3.5 h-3.5 fill-current" /> High Priority Conversion Targets (80–100 Score)
            </span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Prime Client Outreach Queue ({total} Leads)
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Established local businesses with high customer ratings and active operations, but missing official websites. These prospects yield the highest web development deal close rates.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={getExportExcelUrl({ tier: 'HIGH_PRIORITY', min_score: 80, qualified_only: true })}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
          >
            <Download className="w-3.5 h-3.5" />
            Export High-Priority Excel
          </a>
        </div>
      </div>

      {/* Grid of High-Priority Dossier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 py-12 text-center text-slate-400 text-xs">
            Loading high-priority leads...
          </div>
        ) : leads.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400 text-xs">
            No high-priority prospects currently indexed. Run autonomous research to discover more.
          </div>
        ) : (
          (Array.isArray(leads) ? leads : []).map((b) => {
            let oppData = {};
            if (b.opportunity_dossier) {
              try {
                oppData = typeof b.opportunity_dossier === 'string'
                  ? JSON.parse(b.opportunity_dossier)
                  : b.opportunity_dossier;
              } catch (e) {}
            }

            return (
              <div 
                key={b.id}
                onClick={() => onSelectProspect(b)}
                className="p-5 rounded-3xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-all cursor-pointer group space-y-4 hover:shadow-xl hover:shadow-emerald-950/20"
              >
                {/* Header row */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        {b.category_name}
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        {b.city}, {b.country_name}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-white group-hover:text-emerald-400 transition-colors">
                      {b.name}
                    </h3>
                  </div>

                  {/* Score */}
                  <div className="text-right shrink-0">
                    <span className="inline-block text-xl font-black text-emerald-400 font-mono bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-xl">
                      {b.lead_score}
                    </span>
                  </div>
                </div>

                {/* Pitch Angle Box */}
                <div className="p-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-xs space-y-1">
                  <div className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Recommended Sales Angle:
                  </div>
                  <p className="text-slate-300 italic line-clamp-2">
                    "{oppData.suggested_pitch_angle || b.opportunity_summary}"
                  </p>
                </div>

                {/* Exact Google Maps Profile URL Strip */}
                {b.google_maps_url && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800"
                  >
                    <a
                      href={b.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-sky-400 hover:text-sky-300 hover:underline truncate"
                      title={b.google_maps_url}
                    >
                      {b.google_maps_url}
                    </a>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(b.google_maps_url, 'Google Maps link')}
                      className="p-1 text-slate-400 hover:text-white rounded shrink-0 cursor-pointer"
                      title="Copy exact Google Maps URL"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                )}

                {/* Contact Row */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-3">
                    {b.phone ? (
                      <span className="flex items-center gap-1 text-slate-200 font-medium">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        {b.phone}
                      </span>
                    ) : (
                      <span className="text-slate-600">No phone</span>
                    )}
                    {b.email && (
                      <span className="flex items-center gap-1 text-sky-400 font-medium">
                        <Mail className="w-3.5 h-3.5" />
                        {b.email}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    {b.google_maps_url && (
                      <a
                        href={b.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-[11px] font-semibold transition-colors"
                        title="Open exact Google Maps profile"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Google Maps
                      </a>
                    )}
                    <span className="text-[11px] font-semibold text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                      View Full Dossier <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}

