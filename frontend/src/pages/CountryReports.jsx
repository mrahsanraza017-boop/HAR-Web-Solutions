import React, { useState, useEffect } from 'react';
import { Globe2, Download, Building2, Flame, MapPin, ArrowRight } from 'lucide-react';
import { fetchDashboardStats, getExportCsvUrl, getExportExcelUrl } from '../api';

const COUNTRY_DETAILS = {
  US: {
    name: 'United States',
    flag: '🇺🇸',
    currency: 'USD',
    citiesSample: 'New York, Los Angeles, Chicago, Houston, Phoenix, Miami, Dallas, Austin, Atlanta',
    marketProfile: 'World largest high-ticket home trade and dental market with high willingness to pay for modern web portals.'
  },
  UK: {
    name: 'United Kingdom',
    flag: '🇬🇧',
    currency: 'GBP',
    citiesSample: 'London, Birmingham, Manchester, Leeds, Glasgow, Liverpool, Bristol, Edinburgh',
    marketProfile: 'Dense metropolitan regions where local tradesmen frequently rely solely on Checkatrade or Facebook.'
  },
  AU: {
    name: 'Australia',
    flag: '🇦🇺',
    currency: 'AUD',
    citiesSample: 'Sydney, Melbourne, Brisbane, Perth, Adelaide, Gold Coast, Canberra',
    marketProfile: 'Booming residential construction and trade sectors with premium pricing for emergency services.'
  },
  DE: {
    name: 'Germany',
    flag: '🇩🇪',
    currency: 'EUR',
    citiesSample: 'Berlin, Hamburg, Munich, Cologne, Frankfurt, Stuttgart, Düsseldorf, Leipzig',
    marketProfile: 'Highly credentialed Meisterbetriebe (Dachdecker, Sanitär, Bauunternehmen) often lacking modern mobile-responsive web presences.'
  },
  UAE: {
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    currency: 'AED',
    citiesSample: 'Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah',
    marketProfile: 'Fast-paced commercial landscape where businesses rely heavily on WhatsApp and Instagram, leaving a massive gap for official corporate websites.'
  }
};

export default function CountryReports({ onNavigateTab }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchDashboardStats().then(setStats).catch(console.error);
  }, []);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <Globe2 className="w-6 h-6 text-emerald-400" />
          Country Intelligence Reports
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Detailed market breakdown and qualified prospect distribution across the 5 primary international markets.
        </p>
      </div>

      <div className="space-y-4">
        {Object.entries(COUNTRY_DETAILS).map(([code, meta]) => {
          const cStats = stats?.countries_breakdown?.[code] || {
            total_discovered: 0,
            qualified_leads: 0,
            high_priority: 0
          };

          return (
            <div 
              key={code}
              className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-3.5">
                  <span className="text-4xl">{meta.flag}</span>
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      {meta.name}
                      <span className="text-[10px] font-mono text-slate-400 uppercase bg-slate-800 px-2 py-0.5 rounded">
                        {code} • {meta.currency}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400 max-w-2xl mt-0.5">
                      {meta.marketProfile}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={getExportExcelUrl({ country_code: code, qualified_only: true })}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    Download Country Report
                  </a>
                  <button
                    onClick={() => onNavigateTab('all_prospects', { country: code })}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs font-bold border border-emerald-500/30 transition-colors"
                  >
                    View Leads <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-800/40 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Discovered</div>
                  <div className="text-xl font-bold text-white mt-0.5">{cStats.total_discovered}</div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-[10px] text-emerald-400 uppercase font-semibold">Verified Without Website</div>
                  <div className="text-xl font-bold text-emerald-400 mt-0.5">{cStats.qualified_leads}</div>
                </div>
                <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                  <div className="text-[10px] text-rose-400 uppercase font-semibold">High-Priority Prospects</div>
                  <div className="text-xl font-bold text-rose-400 mt-0.5">{cStats.high_priority}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-800/40 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Discovery Progression</div>
                  <div className="text-xl font-bold text-sky-400 mt-0.5 font-mono">Continuous</div>
                </div>
              </div>

              {/* Major Cities Covered */}
              <div className="text-xs text-slate-400 flex items-center gap-2 pt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="font-semibold text-slate-300">Target Cities:</span>
                <span className="truncate">{meta.citiesSample}</span>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}

