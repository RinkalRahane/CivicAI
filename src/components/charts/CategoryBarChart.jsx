import React from 'react';

export default function CategoryBarChart({ items }) {
  const maxTotal = Math.max(...items.map((item) => item.total), 1);

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const pct = Math.round((item.total / maxTotal) * 100);
        const slaPct = item.slaCompliance;
        return (
          <div key={item.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="font-semibold text-slate-800">{item.label}</span>
              </div>
              <div className="flex items-center gap-3 tabular-nums">
                <span className="text-slate-500">{item.total} tickets</span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                  {slaPct}% SLA
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

