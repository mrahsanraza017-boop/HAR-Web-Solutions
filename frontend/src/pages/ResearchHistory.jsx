import React, { useState, useEffect } from 'react';
import { History, Terminal, Radio, RefreshCw, CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { fetchResearchJobs, fetchResearchLogs, BASE_URL } from '../api';

export default function ResearchHistory() {
  const [jobs, setJobs] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [jData, lData] = await Promise.all([
        fetchResearchJobs(),
        fetchResearchLogs(80)
      ]);
      setJobs(Array.isArray(jData) ? jData : []);
      setLogs(Array.isArray(lData) ? lData : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const poll = setInterval(loadData, 5000);
    // Connect to live SSE event stream
    const eventSource = new EventSource(`${BASE_URL}/research/events`);
    
    eventSource.addEventListener('log', (e) => {
      try {
        const logData = JSON.parse(e.data);
        setLogs(prev => [
          {
            id: Date.now(),
            level: logData.level,
            message: logData.message,
            timestamp: new Date().toISOString()
          },
          ...prev.slice(0, 99)
        ]);
      } catch (err) {}
    });

    eventSource.addEventListener('status_change', () => {
      loadData();
    });

    return () => {
      clearInterval(poll);
      eventSource.close();
    };
  }, []);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-emerald-400" />
            Research History & Live Terminal Audit
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time execution log and session audit records for autonomous discovery cycles.
          </p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" /> Refresh
        </button>
      </div>

      {(() => {
        const safeJobs = Array.isArray(jobs) ? jobs : [];
        const safeLogs = Array.isArray(logs) ? logs : [];
        return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Research Sessions (1 col) */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
            Research Sessions ({safeJobs.length})
          </h2>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto">
            {safeJobs.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-400">
                No past jobs recorded yet.
              </div>
            ) : (
              safeJobs.map(j => (
                <div key={j.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-white text-xs">
                      Session #{j.id}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      j.status === 'RUNNING' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 animate-pulse' :
                      j.status === 'PAUSED' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                      j.status === 'COMPLETED' ? 'bg-sky-500/10 text-sky-400 border-sky-500/30' :
                      'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      {j.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1">
                    <div>Mode: <strong className="text-slate-200">{j.mode}</strong></div>
                    <div>Found: <strong className="text-emerald-400 font-mono">{j.verified_no_website_count} leads</strong></div>
                    <div>Places: <strong className="text-white font-mono">{j.discovered_count}</strong></div>
                    <div>Duplicates: <strong className="text-purple-400 font-mono">{j.duplicates_skipped_count}</strong></div>
                  </div>

                  <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800/80">
                    {j.start_time ? new Date(j.start_time).toLocaleString() : ''}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Live Event Stream Terminal (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              Live Autonomous Agent Event Stream
            </h2>
            <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              <Radio className="w-3 h-3 animate-spin text-emerald-400" /> STREAM CONNECTED
            </span>
          </div>

          <div className="p-4 rounded-3xl bg-slate-950 border border-slate-800 font-mono text-xs max-h-[600px] overflow-y-auto space-y-2 shadow-inner">
            {safeLogs.length === 0 ? (
              <div className="py-12 text-center text-slate-500 italic">
                Awaiting agent discovery and verification logs...
              </div>
            ) : (
              safeLogs.map((l, i) => {
                const isSuccess = l.level === 'SUCCESS';
                const isError = l.level === 'ERROR';
                const isWarn = l.level === 'WARNING';

                return (
                  <div 
                    key={l.id || i}
                    className={`p-2.5 rounded-xl border text-[11px] leading-relaxed transition-colors ${
                      isSuccess ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300' :
                      isError ? 'bg-rose-950/20 border-rose-500/30 text-rose-300' :
                      isWarn ? 'bg-amber-950/20 border-amber-500/30 text-amber-300' :
                      'bg-slate-900/60 border-slate-800/80 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] opacity-75 mb-1 font-sans">
                      <span className="font-bold flex items-center gap-1">
                        {isSuccess && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                        {isError && <AlertCircle className="w-3 h-3 text-rose-400" />}
                        {isWarn && <AlertTriangle className="w-3 h-3 text-amber-400" />}
                        {!isSuccess && !isError && !isWarn && <Info className="w-3 h-3 text-sky-400" />}
                        [{l.level}]
                      </span>
                      <span>{l.timestamp ? new Date(l.timestamp).toLocaleTimeString() : ''}</span>
                    </div>
                    <div>{l.message}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
        );
      })()}

    </div>
  );
}

