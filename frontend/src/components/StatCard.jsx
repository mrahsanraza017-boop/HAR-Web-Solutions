import React from 'react';

export default function StatCard({ label, value, subtext, icon: Icon, color = 'emerald', alert = false }) {
  const colorStyles = {
    emerald: {
      bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
      badge: 'text-emerald-400 bg-emerald-500/15',
    },
    blue: {
      bg: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
      badge: 'text-sky-400 bg-sky-500/15',
    },
    purple: {
      bg: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
      badge: 'text-indigo-400 bg-indigo-500/15',
    },
    amber: {
      bg: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
      badge: 'text-amber-400 bg-amber-500/15',
    },
    rose: {
      bg: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
      badge: 'text-rose-400 bg-rose-500/15',
    },
    slate: {
      bg: 'bg-slate-800 border-slate-700 text-slate-400',
      badge: 'text-slate-400 bg-slate-800',
    }
  };

  const currentTheme = colorStyles[color] || colorStyles.emerald;

  return (
    <div className={`p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-sm relative overflow-hidden transition-all duration-200 hover:border-slate-700 hover:bg-slate-900 group`}>
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-xs font-semibold text-slate-400">{label}</span>
        {Icon && (
          <div className={`p-2 rounded-xl border ${currentTheme.bg}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <h3 className="text-2xl font-extrabold tracking-tight text-white group-hover:text-emerald-300 transition-colors">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </h3>
        {subtext && (
          <span className="text-[11px] text-slate-400">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
}

