import React from 'react';
import { Play, Pause, Square, Sparkles, MapPin, Compass, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { startResearch, pauseResearch, resumeResearch, stopResearch } from '../api';

export default function LiveResearchBar({ agentStatus, researchStatus, onActionSuccess }) {
  const isRunning = agentStatus === 'RUNNING';
  const isPaused = agentStatus === 'PAUSED';

  const handleStartUnlimited = async () => {
    try {
      await startResearch({
        mode: 'UNLIMITED',
        target_countries: ['US', 'UK', 'AU', 'DE', 'UAE'],
        min_score: 40,
        include_social_only: true
      });
      if (onActionSuccess) onActionSuccess();
    } catch (e) {
      alert('Error starting research: ' + e.message);
    }
  };

  const handlePause = async () => {
    try {
      await pauseResearch();
      if (onActionSuccess) onActionSuccess();
    } catch (e) {
      alert('Error pausing research: ' + e.message);
    }
  };

  const handleResume = async () => {
    try {
      await resumeResearch();
      if (onActionSuccess) onActionSuccess();
    } catch (e) {
      alert('Error resuming research: ' + e.message);
    }
  };

  const handleStop = async () => {
    if (confirm('Are you sure you want to stop active research? Progress will be saved.')) {
      try {
        await stopResearch();
        if (onActionSuccess) onActionSuccess();
      } catch (e) {
        alert('Error stopping research: ' + e.message);
      }
    }
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur border-b border-slate-800 px-6 py-3 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30 shadow-md">
      {/* Left: Active Activity & Location */}
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl ${isRunning ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400' : 'bg-slate-800 border border-slate-700 text-slate-400'}`}>
          <Compass className={`w-4 h-4 ${isRunning ? 'animate-spin text-emerald-400' : ''}`} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white tracking-tight">Autonomous Discovery</span>
            <span className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded border ${
              isRunning ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
              isPaused ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
              'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              {agentStatus}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 max-w-md truncate">
            {researchStatus?.current_activity || 'Standing by for continuous multi-country research instructions.'}
          </p>
        </div>
      </div>

      {/* Center: Live metrics pill if running */}
      {isRunning && (
        <div className="hidden lg:flex items-center gap-4 px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-700 text-xs">
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-slate-500">Location:</span>
            <span className="font-semibold text-emerald-400 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {researchStatus?.current_city || 'International'}, {researchStatus?.current_country || 'Queue'}
            </span>
          </div>
          <div className="h-3 w-px bg-slate-700" />
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-slate-500">Niche:</span>
            <span className="font-semibold text-white">{researchStatus?.current_category || 'All 12'}</span>
          </div>
          <div className="h-3 w-px bg-slate-700" />
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-slate-500">Qualified Leads:</span>
            <span className="font-mono font-bold text-emerald-400">
              {(researchStatus?.verified_no_website_count || 0) + (researchStatus?.social_only_count || 0)}
            </span>
          </div>
          <div className="h-3 w-px bg-slate-700" />
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-slate-500">Scanned:</span>
            <span className="font-mono font-semibold text-white">{researchStatus?.discovered_count || 0}</span>
          </div>
          <div className="h-3 w-px bg-slate-700" />
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-slate-500">Sites Filtered:</span>
            <span className="font-mono font-semibold text-amber-400">{researchStatus?.website_found_count || 0}</span>
          </div>
        </div>
      )}

      {/* Right: Controller Buttons */}
      <div className="flex items-center gap-2">
        {!isRunning && !isPaused && (
          <button
            onClick={handleStartUnlimited}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Start Unlimited Research
          </button>
        )}

        {isRunning && (
          <button
            onClick={handlePause}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold transition-all cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5 fill-current" />
            Pause
          </button>
        )}

        {isPaused && (
          <button
            onClick={handleResume}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Resume
          </button>
        )}

        {(isRunning || isPaused) && (
          <button
            onClick={handleStop}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-all cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Stop
          </button>
        )}
      </div>
    </div>
  );
}

