import React from 'react';
import { Card } from './Card';

const ACCENT_BG = {
  indigo: 'bg-indigo-500/12 text-indigo-400 border-indigo-500/20',
  violet: 'bg-violet-500/12 text-violet-400 border-violet-500/20',
  emerald: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/20',
  amber: 'bg-amber-500/12 text-amber-400 border-amber-500/20',
};

/**
 * KPI metric card displayed at the top of the Dashboard.
 */
export function StatCard({ icon: Icon, label, value, change, trend, subtext, accent = 'indigo' }) {
  const trendColor =
    trend === 'up'
      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
      : 'text-zinc-300 bg-white/[0.05] border-white/[0.08]';

  return (
    <Card hover className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
            ACCENT_BG[accent] || ACCENT_BG.indigo
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
        {change && (
          <span
            className={`rounded-full border px-2 py-0.5 text-xs font-medium ${trendColor}`}
          >
            {change}
          </span>
        )}
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium text-zinc-400">{label}</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold tracking-tight text-white">
            {value}
          </span>
          {subtext && <span className="text-xs text-zinc-500">{subtext}</span>}
        </div>
      </div>
    </Card>
  );
}
