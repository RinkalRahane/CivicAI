import React, { useState } from 'react';

export default function TrendAreaChart({ data }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 620;
  const height = 220;
  const padX = 36;
  const padY = 24;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;
  const maxVal = Math.max(...data.flatMap((d) => [d.incoming, d.resolved])) + 12;

  const getPoint = (idx, val) => {
    const x = padX + (idx / (data.length - 1)) * chartW;
    const y = padY + chartH - (val / maxVal) * chartH;
    return { x, y };
  };

  const buildPath = (key) =>
    data
      .map((d, i) => {
        const { x, y } = getPoint(i, d[key]);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

  const resolvedLine = buildPath('resolved');
  const incomingLine = buildPath('incoming');
  const resolvedArea = `${resolvedLine} L ${(padX + chartW).toFixed(1)} ${(padY + chartH).toFixed(1)} L ${padX} ${(padY + chartH).toFixed(1)} Z`;

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
            AI-Verified Resolutions
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0A1628]" />
            Incoming Grievances
          </span>
        </div>
        {hoveredIdx !== null && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 tabular-nums">
            <span className="font-semibold text-slate-900">{data[hoveredIdx].day}:</span>{' '}
            {data[hoveredIdx].incoming} incoming • {data[hoveredIdx].resolved} resolved •{' '}
            <span className="text-teal-700">{data[hoveredIdx].clustered} merged by Civic Pulse</span>
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full overflow-visible">
        <defs>
          <linearGradient id="tealAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((step) => {
          const y = padY + chartH * (1 - step);
          const labelVal = Math.round(maxVal * step);
          return (
            <g key={step}>
              <line x1={padX} y1={y} x2={padX + chartW} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
              <text x={padX - 8} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                {labelVal}
              </text>
            </g>
          );
        })}

        {/* Area + lines */}
        <path d={resolvedArea} fill="url(#tealAreaGrad)" />
        <path d={incomingLine} fill="none" stroke="#0A1628" strokeWidth="2.2" strokeDasharray="5 4" />
        <path d={resolvedLine} fill="none" stroke="#0d9488" strokeWidth="2.8" strokeLinecap="round" />

        {/* Interactive columns */}
        {data.map((d, i) => {
          const resPt = getPoint(i, d.resolved);
          const incPt = getPoint(i, d.incoming);
          const isActive = hoveredIdx === i;
          return (
            <g
              key={d.day}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {isActive && (
                <line
                  x1={resPt.x}
                  y1={padY}
                  x2={resPt.x}
                  y2={padY + chartH}
                  stroke="#94a3b8"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              )}
              <circle
                cx={incPt.x}
                cy={incPt.y}
                r={isActive ? 5 : 3.5}
                className="fill-[#0A1628] stroke-white stroke-2 transition-all"
              />
              <circle
                cx={resPt.x}
                cy={resPt.y}
                r={isActive ? 5.5 : 4}
                className="fill-teal-500 stroke-white stroke-2 transition-all"
              />
              <text
                x={resPt.x}
                y={height - 4}
                textAnchor="middle"
                className={`text-[11px] font-medium ${isActive ? 'fill-teal-700 font-semibold' : 'fill-slate-500'}`}
              >
                {d.day}
              </text>
              {/* Invisible wider hit zone */}
              <rect x={resPt.x - 26} y={padY} width="52" height={chartH} fill="transparent" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

