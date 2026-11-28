import React, { useState } from 'react';
import { 
  DownloadCloud, 
  FileSpreadsheet, 
  FileText, 
  Flame, 
  Globe2, 
  Layers, 
  CheckCircle,
  Database
} from 'lucide-react';
import { getExportCsvUrl, getExportExcelUrl } from '../api';

const COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'UK', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'UAE', name: 'United Arab Emirates', flag: '🇦🇪' }
];

const NICHES = [
  { id: 'roofing', name: 'Roofing Companies' },
  { id: 'plumbing', name: 'Plumbing Companies' },
  { id: 'dental', name: 'Dental Clinics' },
  { id: 'solar', name: 'Solar Installation Companies' },
  { id: 'construction', name: 'Construction Companies' },
  { id: 'cleaning', name: 'Cleaning Companies' },
  { id: 'hvac', name: 'HVAC Companies' },
  { id: 'real_estate', name: 'Real Estate Agencies' },
  { id: 'landscaping', name: 'Landscaping Companies' },
  { id: 'auto_repair', name: 'Auto Repair Shops' },
  { id: 'beauty_clinic', name: 'Beauty & Aesthetic Clinics' },
  { id: 'interior_design', name: 'Interior Design Companies' }
];

export default function ExportCenter() {
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [selectedNiche, setSelectedNiche] = useState('roofing');

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <DownloadCloud className="w-6 h-6 text-emerald-400" />
          Lead Intelligence Export Center
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Download structured CSV and multi-sheet formatted Excel reports complete with verification evidence trails and AI sales dossiers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Full Database Export */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <div className="p-3 w-fit rounded-2xl bg-emerald-500/10 text-emerald-400 mb-3">
              <Database className="w-5 h-5" />
            </div>
            <h2 className="text-base font-extrabold text-white">Full Research Database</h2>
            <p className="text-xs text-slate-400 mt-1">
              Complete archive of all verified client prospects across all 5 countries and 12 niches with full contact details and evidence trails.
            </p>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <a
              href={getExportExcelUrl({ qualified_only: true })}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Download Excel (.xlsx)
            </a>
            <a
              href={getExportCsvUrl({ qualified_only: true })}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              Download CSV
            </a>
          </div>
        </div>

        {/* High-Priority Export */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <div className="p-3 w-fit rounded-2xl bg-rose-500/10 text-rose-400 mb-3">
              <Flame className="w-5 h-5" />
            </div>
            <h2 className="text-base font-extrabold text-white">High-Priority Prospects (80+ Score)</h2>
            <p className="text-xs text-slate-400 mt-1">
              Curated list of prime candidates ready for cold sales outreach with custom pitch angles and direct phone/email data.
            </p>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <a
              href={getExportExcelUrl({ tier: 'HIGH_PRIORITY', min_score: 80, qualified_only: true })}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20 transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Download High-Priority Excel
            </a>
            <a
              href={getExportCsvUrl({ tier: 'HIGH_PRIORITY', min_score: 80, qualified_only: true })}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              <FileText className="w-4 h-4 text-rose-400" />
              Download CSV
            </a>
          </div>
        </div>

        {/* Country-Specific Export */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <div className="p-3 w-fit rounded-2xl bg-sky-500/10 text-sky-400 mb-3">
              <Globe2 className="w-5 h-5" />
            </div>
            <h2 className="text-base font-extrabold text-white">Country-Specific Reports</h2>
            <p className="text-xs text-slate-400 mt-1 mb-3">
              Filter exports by country to dispatch targeted lists to local sales reps.
            </p>

            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              {COUNTRIES.map(c => (
                <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <a
              href={getExportExcelUrl({ country_code: selectedCountry, qualified_only: true })}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Excel Export
            </a>
            <a
              href={getExportCsvUrl({ country_code: selectedCountry, qualified_only: true })}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              <FileText className="w-4 h-4 text-sky-400" />
              CSV Export
            </a>
          </div>
        </div>

        {/* Niche-Specific Export */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <div className="p-3 w-fit rounded-2xl bg-indigo-500/10 text-indigo-400 mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-base font-extrabold text-white">Niche-Specific Reports</h2>
            <p className="text-xs text-slate-400 mt-1 mb-3">
              Target individual verticals (e.g. Roofers or Dentists) with specialized agency proposals.
            </p>

            <select
              value={selectedNiche}
              onChange={(e) => setSelectedNiche(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              {NICHES.map(n => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <a
              href={getExportExcelUrl({ category_id: selectedNiche, qualified_only: true })}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Excel Export
            </a>
            <a
              href={getExportCsvUrl({ category_id: selectedNiche, qualified_only: true })}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              <FileText className="w-4 h-4 text-indigo-400" />
              CSV Export
            </a>
          </div>
        </div>

      </div>

    </div>
  );
}

