import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function StatCard({
  title,
  value,
  subtitle,
  trend,
  trendPositive = true,
  icon: Icon,
  accent = 'teal',
}) {
  const accentMap = {
    teal: 'bg-teal-50 text-teal-700 ring-teal-200/70',
    navy: 'bg-[#0A1628] text-teal-400 ring-slate-800',
    amber: 'bg-amber-50 text-amber-700 ring-amber-200/70',
    sky: 'bg-sky-50 text-sky-700 ring-sky-200/70',
  };

  return (
    <div className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:border-teal-300/80 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${accentMap[accent]}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500">{subtitle}</span>
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold tabular-nums ${
              trendPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
            }`}
          >
            {trendPositive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

