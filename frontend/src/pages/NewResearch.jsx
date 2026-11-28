import React, { useState } from 'react';
import { 
  Play, 
  Sparkles, 
  Globe2, 
  Layers, 
  MapPin, 
  Sliders, 
  Check, 
  HelpCircle,
  ShieldCheck,
  Infinity as InfinityIcon
} from 'lucide-react';
import { startResearch } from '../api';

const ALL_COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'UK', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'UAE', name: 'United Arab Emirates', flag: '🇦🇪' }
];

const ALL_NICHES = [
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

export default function NewResearch({ onResearchStarted }) {
  const [mode, setMode] = useState('UNLIMITED');
  const [selectedCountries, setSelectedCountries] = useState(['US', 'UK', 'AU', 'DE', 'UAE']);
  const [selectedNiches, setSelectedNiches] = useState(ALL_NICHES.map(n => n.id));
  const [customCitiesInput, setCustomCitiesInput] = useState('');
  const [minScore, setMinScore] = useState(40);
  const [minRating, setMinRating] = useState(0.0);
  const [minReviews, setMinReviews] = useState(0);
  const [strictness, setStrictness] = useState('strict');
  const [includeSocialOnly, setIncludeSocialOnly] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const toggleCountry = (code) => {
    if (selectedCountries.includes(code)) {
      if (selectedCountries.length > 1) {
        setSelectedCountries(selectedCountries.filter(c => c !== code));
      }
    } else {
      setSelectedCountries([...selectedCountries, code]);
    }
  };

  const toggleNiche = (id) => {
    if (selectedNiches.includes(id)) {
      if (selectedNiches.length > 1) {
        setSelectedNiches(selectedNiches.filter(n => n !== id));
      }
    } else {
      setSelectedNiches([...selectedNiches, id]);
    }
  };

  const selectAllNiches = () => setSelectedNiches(ALL_NICHES.map(n => n.id));
  const selectAllCountries = () => setSelectedCountries(['US', 'UK', 'AU', 'DE', 'UAE']);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Parse custom cities if entered
      let citiesMap = null;
      if (customCitiesInput.trim()) {
        const parsedList = customCitiesInput.split(',').map(c => c.trim()).filter(Boolean);
        if (parsedList.length > 0) {
          citiesMap = {};
          selectedCountries.forEach(c => {
            citiesMap[c] = parsedList;
          });
        }
      }

      await startResearch({
        mode,
        target_countries: selectedCountries,
        target_categories: selectedNiches,
        target_cities: citiesMap,
        min_score: minScore,
        min_rating: minRating,
        min_reviews: minReviews,
        strictness,
        include_social_only: includeSocialOnly
      });

      alert(`🚀 Research Agent launched successfully in ${mode} mode!`);
      if (onResearchStarted) onResearchStarted();
    } catch (err) {
      alert('Error launching agent: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-emerald-400" />
          Configure Autonomous Business Research
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Set discovery scope, multi-country targets, city criteria, and website verification parameters.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Research Mode Selection */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
            <InfinityIcon className="w-4 h-4 text-emerald-400" /> 1. Research Engine Mode
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div 
              onClick={() => setMode('UNLIMITED')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                mode === 'UNLIMITED'
                  ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-850/50 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-white flex items-center gap-1.5">
                  <InfinityIcon className="w-4 h-4 text-emerald-400" />
                  Unlimited Business Discovery
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full">
                  MANDATORY / RECOMMENDED
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Autonomous agent continuously cycles through all cities, regions, and niches across selected target countries without arbitrary stopping limits until manually paused or stopped.
              </p>
            </div>

            <div 
              onClick={() => setMode('TARGETED')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                mode === 'TARGETED'
                  ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-850/50 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-white flex items-center gap-1.5">
                  Targeted Fixed Batch
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
                  BATCH
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Researches one cycle of the specified cities and niches, reporting summary results upon completion.
              </p>
            </div>
          </div>
        </div>

        {/* Target Countries (Multi-select) */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-emerald-400" /> 2. Target Countries ({selectedCountries.length}/5)
            </h3>
            <button
              type="button"
              onClick={selectAllCountries}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              Select All 5
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {ALL_COUNTRIES.map((c) => {
              const isSelected = selectedCountries.includes(c.code);
              return (
                <div
                  key={c.code}
                  onClick={() => toggleCountry(c.code)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col items-center text-center ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/50 text-white'
                      : 'bg-slate-850/50 border-slate-800 text-slate-500 hover:border-slate-700'
                  }`}
                >
                  <span className="text-3xl mb-1.5">{c.flag}</span>
                  <span className="text-xs font-bold text-slate-200">{c.name}</span>
                  <span className="text-[10px] font-mono text-slate-400 mt-0.5">{c.code}</span>
                </div>
              );
            })}
          </div>

          {/* Optional Custom Cities */}
          <div className="pt-2">
            <label className="text-xs font-semibold text-slate-400 block mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              Target Cities (Optional: Leave blank to auto-cycle top 30-50 major cities per country)
            </label>
            <input
              type="text"
              value={customCitiesInput}
              onChange={(e) => setCustomCitiesInput(e.target.value)}
              placeholder="e.g. Houston, Austin, Dallas, London, Manchester, Sydney, Berlin, Munich, Dubai"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Business Niches Selection */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" /> 3. Target Business Niches ({selectedNiches.length}/12)
            </h3>
            <button
              type="button"
              onClick={selectAllNiches}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              Select All 12 Niches
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {ALL_NICHES.map((n) => {
              const isSelected = selectedNiches.includes(n.id);
              return (
                <div
                  key={n.id}
                  onClick={() => toggleNiche(n.id)}
                  className={`p-3 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-850/40 border-slate-800 text-slate-500 hover:border-slate-700'
                  }`}
                >
                  <span className="truncate mr-2">{n.name}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Strictness & Lead Score Filters */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" /> 4. Qualification Rules & Thresholds
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Minimum Lead Score (0–100)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="20"
                  max="90"
                  step="5"
                  value={minScore}
                  onChange={(e) => setMinScore(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
                <span className="font-mono font-bold text-emerald-400 text-sm w-8">
                  {minScore}
                </span>
              </div>
              <span className="text-[11px] text-slate-500">
                {minScore >= 80 ? 'High Priority Only' : minScore >= 60 ? 'Good & High Prospects' : 'All Viable Prospects'}
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Verification Strictness
              </label>
              <select
                value={strictness}
                onChange={(e) => setStrictness(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="strict">Strict (Multiple Cross-Index Negative Signals)</option>
                <option value="standard">Standard (Maps + Direct Search Validation)</option>
              </select>
              <span className="text-[11px] text-slate-500">
                Ensures zero false positives regarding website absence.
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Prospect Scope
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={includeSocialOnly}
                  onChange={(e) => setIncludeSocialOnly(e.target.checked)}
                  className="rounded accent-emerald-500 w-4 h-4"
                />
                <span>Include Social-Media-Only Businesses (FB/IG)</span>
              </label>
              <span className="text-[11px] text-slate-500 block mt-1">
                Prime candidates who rely on social pages without a website.
              </span>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold text-sm shadow-xl shadow-emerald-600/30 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            {submitting ? 'Launching Agent...' : 'Launch AI Research Agent'}
          </button>
        </div>

      </form>
    </div>
  );
}

