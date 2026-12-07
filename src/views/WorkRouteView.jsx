import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  Flag,
  Info,
  MapPin,
  Navigation,
  Play,
  Route,
  Sparkles,
  Truck,
} from 'lucide-react';
import { CATEGORIES } from '../data/mockComplaints';
import { optimizeWorkRoute } from '../services/workRouteEngine';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/shared/StatusBadge';

const OFFICER_ROSTER = [
  { id: 'all', label: 'All Active Field Crews' },
  { id: 'Kulkarni', label: 'Eng. R. Kulkarni (Roads & Civil)' },
  { id: 'Souza', label: 'Eng. M. D’Souza (Water Supply)' },
  { id: 'Sanitation', label: 'Sanitation Units (Waste)' },
  { id: 'Verma', label: 'Tech. S. Verma (Electrical)' },
];

export default function WorkRouteView({
  complaints,
  onSelectComplaint,
  onMarkInProgress,
  onOpenOfficerResolve,
}) {
  const [officerFilter, setOfficerFilter] = useState('all');
  const [routeMode, setRouteMode] = useState('balanced');
  const [showBaseline, setShowBaseline] = useState(false);
  const [selectedStopId, setSelectedStopId] = useState(null);

  const routePlan = useMemo(
    () => optimizeWorkRoute(complaints, { officerFilter, mode: routeMode }),
    [complaints, officerFilter, routeMode]
  );

  const { depot, orderedStops, unoptimizedStops, zoneGroups, metrics } = routePlan;

  const activeStop =
    orderedStops.find((s) => s.id === selectedStopId) || orderedStops[0] || null;

  const getCategoryColor = (catId) =>
    CATEGORIES.find((c) => c.id === catId)?.color || '#0d9488';

  // Convert percentage coordinates (0..100) into SVG viewBox (800 x 460)
  const toSvgPt = (coords) => ({
    x: ((coords?.x ?? 50) / 100) * 800,
    y: ((coords?.y ?? 50) / 100) * 460,
  });

  const optimizedPolyline = [depot.coordinates, ...orderedStops.map((s) => s.coordinates)]
    .map((c) => {
      const p = toSvgPt(c);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const baselinePolyline = [depot.coordinates, ...unoptimizedStops.map((s) => s.coordinates)]
    .map((c) => {
      const p = toSvgPt(c);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-6">
      {/* Banner + Daily Task Summary KPIs */}
      <div className="rounded-2xl bg-[#0A1628] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-teal-300">
                <Route className="h-3.5 w-3.5" />
                SMART WORKROUTE PLANNER
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                Haversine + Urgency Heuristic (Demo Distance Estimates)
              </span>
            </div>
            <h2 className="mt-3 font-display text-xl font-bold text-white">
              Field Crew Dispatch Sequence &amp; Geographic Batching
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Organizes assigned complaints into geographic ward zones and calculates an efficient
              visit sequence combining proximity and priority—helping municipal field crews reduce
              cross-city backtracking.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Assigned Stops
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-white tabular-nums">
                {metrics.totalStops}
              </span>
              <span className="text-[10px] text-teal-300">{metrics.completedCount} verified/done</span>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Est. Route
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-teal-300 tabular-nums">
                {metrics.optimizedDistanceKm} km
              </span>
              <span className="text-[10px] text-slate-400">vs {metrics.baselineDistanceKm} km FIFO</span>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Travel Saved
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-emerald-300 tabular-nums">
                {metrics.savingsPct}%
              </span>
              <span className="text-[10px] text-emerald-200">-{metrics.distanceSavedKm} km est.</span>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Zones / Time
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-amber-300 tabular-nums">
                {metrics.zoneCount}
              </span>
              <span className="text-[10px] text-slate-300">~{metrics.estimatedTravelMins} min drive</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-teal-700" />
            <select
              aria-label="Select field crew"
              value={officerFilter}
              onChange={(e) => setOfficerFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
            >
              {OFFICER_ROSTER.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500">Optimize by:</span>
            {[
              { id: 'balanced', label: 'Urgency + Proximity' },
              { id: 'shortest', label: 'Shortest Distance' },
              { id: 'urgency', label: 'Critical First' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setRouteMode(m.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  routeMode === m.id
                    ? 'bg-[#0A1628] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowBaseline((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            showBaseline
              ? 'border-amber-500 bg-amber-50 text-amber-800'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          {showBaseline ? 'Hide Unoptimized FIFO Path' : 'Compare Unoptimized Path'}
        </button>
      </div>

      {/* Main Split: Interactive Route Map (Left) + Ordered Visit Itinerary (Right) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Route Map & Geographic Zone Groups */}
        <div className="space-y-6 xl:col-span-7">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Interactive Route Visualization Map
                </h3>
                <p className="text-xs text-slate-500">
                  Numbered pins show suggested visit order starting from {depot.name}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-teal-700">
                {orderedStops.length} active stops
              </span>
            </div>

            <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0A1628]">
              <svg viewBox="0 0 800 460" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <pattern id="routeGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.11)" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="800" height="460" fill="url(#routeGrid)" />

                {/* Subtle city roads */}
                <path d="M 110 0 L 180 460" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                <path d="M 480 0 L 430 460" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                <path d="M 0 175 L 800 145" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                <path d="M 0 295 L 800 275" stroke="rgba(255,255,255,0.07)" strokeWidth="3" />

                {/* Unoptimized baseline comparison line */}
                {showBaseline && unoptimizedStops.length > 0 && (
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeOpacity="0.55"
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                    points={baselinePolyline}
                  />
                )}

                {/* Optimized visit sequence line */}
                {orderedStops.length > 0 && (
                  <polyline
                    fill="none"
                    stroke="#14b8a6"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={optimizedPolyline}
                  />
                )}

                {/* Leg distance tags */}
                {orderedStops.map((stop, idx) => {
                  const prevCoords = idx === 0 ? depot.coordinates : orderedStops[idx - 1].coordinates;
                  const p1 = toSvgPt(prevCoords);
                  const p2 = toSvgPt(stop.coordinates);
                  const midX = (p1.x + p2.x) / 2;
                  const midY = (p1.y + p2.y) / 2;
                  return (
                    <g key={`leg-${stop.id}`}>
                      <rect
                        x={midX - 22}
                        y={midY - 9}
                        width="44"
                        height="16"
                        rx="4"
                        fill="#060E1A"
                        fillOpacity="0.88"
                        stroke="rgba(20,184,166,0.45)"
                        strokeWidth="1"
                      />
                      <text
                        x={midX}
                        y={midY + 2}
                        textAnchor="middle"
                        className="fill-teal-300 font-mono text-[9px] font-bold"
                      >
                        {stop.legDistanceKm}km
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Depot Marker */}
              <div
                style={{ left: `${depot.coordinates.x}%`, top: `${depot.coordinates.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                title={depot.name}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-white bg-slate-900 text-amber-300 shadow-lg">
                  <Flag className="h-4 w-4" />
                </div>
                <span className="mt-1 block whitespace-nowrap rounded bg-[#060E1A]/90 px-1.5 py-0.5 text-center font-mono text-[9px] font-bold text-amber-300">
                  DEPOT
                </span>
              </div>

              {/* Numbered Complaint Stop Pins */}
              {orderedStops.map((stop) => {
                const isSelected = activeStop?.id === stop.id;
                const color = getCategoryColor(stop.category);
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => setSelectedStopId(stop.id)}
                    style={{ left: `${stop.coordinates.x}%`, top: `${stop.coordinates.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                    title={`Stop #${stop.stopNumber}: ${stop.title}`}
                  >
                    <span
                      style={{ backgroundColor: color }}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-xs font-extrabold text-white shadow-lg transition-transform ${
                        isSelected ? 'scale-125 border-white ring-4 ring-teal-400/40' : 'border-white/90 hover:scale-110'
                      }`}
                    >
                      {stop.stopNumber}
                    </span>
                  </button>
                );
              })}

              {/* Legend */}
              <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#060E1A]/85 px-3 py-2 text-[11px] text-slate-200 backdrop-blur-md">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 bg-teal-400" />
                  Optimized Sequence
                </span>
                {showBaseline && (
                  <span className="inline-flex items-center gap-1.5 text-amber-300">
                    <span className="h-0.5 w-4 border-b-2 border-dashed border-amber-400" />
                    Unoptimized FIFO
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Geographic Zone Batching Cards */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Geographic Zone Grouping
                </h3>
                <p className="text-xs text-slate-500">
                  Tasks batched by ward corridor to avoid redundant trips
                </p>
              </div>
            </div>

            {zoneGroups.length === 0 ? (
              <p className="text-xs text-slate-500">No active stops remaining for this crew filter.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {zoneGroups.map((zg) => (
                  <div
                    key={zg.ward}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-teal-700">
                        {zg.ward} • {zg.wardName}
                      </span>
                      <span className="rounded-full bg-[#0A1628] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                        {zg.stops.length} stop{zg.stops.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {zg.stops.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setSelectedStopId(st.id)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[10px] font-semibold text-slate-700 hover:border-teal-400 hover:text-teal-700"
                        >
                          #{st.stopNumber} {st.id.slice(-4)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Ordered Visit Itinerary & Field Worker Actions */}
        <div className="space-y-4 xl:col-span-5">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Navigation className="h-4.5 w-4.5 text-teal-600" />
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Optimized Visit Sequence
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Update field status or submit completion evidence per stop
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                <Sparkles className="h-3 w-3 text-teal-600" />
                Auto-Ordered
              </span>
            </div>

            {orderedStops.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
                All tasks for this crew are closed or awaiting citizen verification!
              </div>
            ) : (
              <div className="space-y-3">
                {orderedStops.map((stop) => {
                  const isSelected = activeStop?.id === stop.id;
                  return (
                    <div
                      key={stop.id}
                      onClick={() => setSelectedStopId(stop.id)}
                      className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                        isSelected
                          ? 'border-teal-500 bg-teal-50/30 shadow-sm ring-1 ring-teal-500/20'
                          : 'border-slate-200/80 bg-white hover:border-teal-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0A1628] font-mono text-xs font-bold text-teal-300">
                            {stop.stopNumber}
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[11px] font-bold text-teal-700">
                                {stop.id}
                              </span>
                              <PriorityBadge priority={stop.priority} />
                              <StatusBadge status={stop.status} />
                            </div>
                            <h4 className="mt-1 font-display text-sm font-bold text-slate-900">
                              {stop.title}
                            </h4>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-teal-600" />
                          {stop.location}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700">
                          <Clock className="h-3 w-3 text-amber-600" />
                          +{stop.legDistanceKm} km (~{stop.legMinutes} min)
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <CategoryBadge categoryId={stop.category} />

                        <div
                          className="flex flex-wrap items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectComplaint(stop)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3 w-3" />
                            View
                          </button>

                          {stop.status !== 'In Progress' && stop.status !== 'Awaiting Verification' && (
                            <button
                              type="button"
                              onClick={() => onMarkInProgress(stop.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0A1628] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#11223D]"
                            >
                              <Play className="h-3 w-3 text-teal-400" />
                              In Progress
                            </button>
                          )}

                          {stop.status !== 'Awaiting Verification' && (
                            <button
                              type="button"
                              onClick={() => onOpenOfficerResolve(stop)}
                              className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-700"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Mark Completed
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400">
              <Info className="h-3.5 w-3.5 shrink-0" />
              Route distances &amp; drive times are Haversine straight-line demo estimates with a 1.28× urban grid factor.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

