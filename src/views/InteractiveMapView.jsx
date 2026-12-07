import React, { useState } from 'react';
import { ArrowRight, Layers, MapPin, Navigation, Radar, ShieldAlert } from 'lucide-react';
import { CATEGORIES, WARDS } from '../data/mockComplaints';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/shared/StatusBadge';

export default function InteractiveMapView({
  complaints,
  clusters = [],
  focusedClusterId = null,
  onSelectComplaint,
  onOpenCluster,
}) {
  const initialCluster =
    clusters.find((cl) => cl.id === focusedClusterId) || null;

  const [selectedPin, setSelectedPin] = useState(
    initialCluster?.linkedComplaints[0] || complaints[0] || null
  );
  const [selectedCluster, setSelectedCluster] = useState(initialCluster);
  const [showRiskZones, setShowRiskZones] = useState(true);
  const [showClusters, setShowClusters] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');

  const visibleComplaints = complaints.filter(
    (c) => categoryFilter === 'all' || c.category === categoryFilter
  );

  const visibleClusters = clusters.filter(
    (cl) => categoryFilter === 'all' || cl.category === categoryFilter
  );

  const getCategoryColor = (catId) =>
    CATEGORIES.find((c) => c.id === catId)?.color || '#0d9488';

  const handleClusterSelect = (cl) => {
    setSelectedCluster(cl);
    setSelectedPin(cl.linkedComplaints[0] || null);
  };

  const handlePinSelect = (pin) => {
    setSelectedPin(pin);
    const matchingCluster = clusters.find((cl) =>
      cl.linkedComplaints.some((m) => m.id === pin.id)
    );
    setSelectedCluster(matchingCluster || null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      {/* Interactive Smart-City GIS Canvas */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs xl:col-span-2">
        {/* Map Layer Controls */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowClusters((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                showClusters
                  ? 'border-teal-500 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Civic Pulse Clusters ({visibleClusters.length})
            </button>
            <button
              type="button"
              onClick={() => setShowRiskZones((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                showRiskZones
                  ? 'border-amber-500 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <Radar className="h-3.5 w-3.5" />
              Risk Radar Zones
            </button>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            <option value="all">All Incident Types ({complaints.length})</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        {/* Interactive SVG City Map Grid */}
        <div className="relative h-[440px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0A1628]">
          <svg viewBox="0 0 800 500" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="gisGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
              </pattern>
              <radialGradient id="riskZoneGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="criticalZoneGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="800" height="500" fill="url(#gisGrid)" />

            {/* Riverfront Canal Path */}
            <path
              d="M 0 385 Q 240 340, 480 410 T 800 355"
              fill="none"
              stroke="#0284c7"
              strokeOpacity="0.32"
              strokeWidth="26"
            />
            {/* Major Municipal Arterials */}
            <path d="M 110 0 L 180 500" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
            <path d="M 480 0 L 430 500" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
            <path d="M 0 185 L 800 155" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
            <path d="M 0 305 L 800 285" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />

            {/* Ward Boundary Labels */}
            <text x="165" y="105" className="fill-slate-400/60 font-mono text-[11px]">W-01 CENTRAL</text>
            <text x="240" y="220" className="fill-slate-400/60 font-mono text-[11px]">W-04 HARBOR TECH</text>
            <text x="495" y="125" className="fill-slate-400/60 font-mono text-[11px]">W-07 NORTHGATE</text>
            <text x="380" y="375" className="fill-slate-400/60 font-mono text-[11px]">W-11 EASTWOOD</text>
            <text x="580" y="335" className="fill-slate-400/60 font-mono text-[11px]">W-14 RIVERFRONT</text>

            {/* Risk Radar Heat Zones */}
            {showRiskZones && (
              <>
                <circle cx="510" cy="145" r="88" fill="url(#criticalZoneGrad)" />
                <circle cx="272" cy="210" r="76" fill="url(#riskZoneGrad)" />
                <circle cx="605" cy="330" r="72" fill="url(#riskZoneGrad)" />
              </>
            )}
          </svg>

          {/* Civic Pulse Cluster Halos */}
          {showClusters &&
            visibleClusters.map((cl) => {
              const isFocused = selectedCluster?.id === cl.id;
              return (
                <button
                  key={cl.id}
                  type="button"
                  onClick={() => handleClusterSelect(cl)}
                  style={{ left: `${cl.coordinates.x}%`, top: `${cl.coordinates.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed transition-all focus:outline-none ${
                    isFocused
                      ? 'h-24 w-24 border-teal-300 bg-teal-400/20 ring-4 ring-teal-400/25'
                      : 'h-20 w-20 border-teal-400/70 bg-teal-500/10 hover:bg-teal-400/20'
                  }`}
                  title={`${cl.id}: ${cl.reportCount} linked reports`}
                >
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#060E1A] px-2 py-0.5 font-mono text-[10px] font-bold text-teal-300 ring-1 ring-teal-400/60">
                    {cl.id} • {cl.reportCount}
                  </span>
                </button>
              );
            })}

          {/* Interactive Complaint Pins */}
          {visibleComplaints.map((c) => {
            const isSelected = selectedPin?.id === c.id;
            const color = getCategoryColor(c.category);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handlePinSelect(c)}
                style={{ left: `${c.coordinates.x}%`, top: `${c.coordinates.y}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                title={c.title}
              >
                {c.priority === 'Critical' && (
                  <span className="animate-pulse-ring absolute inset-0 -m-2 rounded-full bg-rose-500/50" />
                )}
                <span
                  style={{ backgroundColor: color }}
                  className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-white shadow-lg transition-transform ${
                    isSelected ? 'scale-125 border-white ring-4 ring-teal-400/40' : 'border-white/80 hover:scale-110'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}

          {/* Map Legend Overlay */}
          <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#060E1A]/85 px-3 py-2 text-[11px] text-slate-200 backdrop-blur-md">
            {CATEGORIES.map((cat) => (
              <span key={cat.id} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                {cat.label.split(' ')[0]}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 border-l border-white/15 pl-3 text-teal-300">
              <span className="h-3 w-3 rounded-full border border-dashed border-teal-300" />
              Cluster Zone
            </span>
          </div>
        </div>
      </div>

      {/* Right Side: Selected Cluster / Pin Inspector & Ward Risk Scores */}
      <div className="space-y-6">
        {selectedCluster && (
          <div className="rounded-2xl border border-teal-300 bg-[#0A1628] p-5 text-white shadow-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-teal-300">
                <Layers className="h-3.5 w-3.5" />
                {selectedCluster.id}
              </span>
              <span className="rounded-full bg-teal-500/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-teal-200">
                {selectedCluster.reportCount} linked reports
              </span>
            </div>
            <h3 className="mt-2 font-display text-sm font-bold text-white">
              {selectedCluster.title}
            </h3>
            <p className="mt-1 text-[11px] text-slate-300">{selectedCluster.affectedArea}</p>
            <button
              type="button"
              onClick={() => onOpenCluster(selectedCluster.id)}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-500 px-3 py-2 text-xs font-semibold text-[#060E1A] transition hover:bg-teal-400"
            >
              View Cluster &amp; Linked Tickets
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {selectedPin && (
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-teal-700">{selectedPin.id}</span>
              <StatusBadge status={selectedPin.status} />
            </div>
            <h3 className="mt-2 font-display text-base font-bold text-slate-900">{selectedPin.title}</h3>
            <p className="mt-1 text-xs text-slate-500">{selectedPin.location}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              <CategoryBadge categoryId={selectedPin.category} />
              <PriorityBadge priority={selectedPin.priority} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
              <div>
                <span className="block text-[10px] font-semibold uppercase text-slate-400">GPS Lat / Lng</span>
                <span className="font-mono font-semibold text-slate-800">
                  {selectedPin.coordinates.lat.toFixed(4)}, {selectedPin.coordinates.lng.toFixed(4)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold uppercase text-slate-400">Cluster Status</span>
                <span className="font-mono font-semibold text-teal-700">
                  {selectedCluster ? `${selectedCluster.reportCount} merged` : 'Standalone'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectComplaint(selectedPin)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#11223D]"
            >
              <Navigation className="h-3.5 w-3.5 text-teal-400" />
              Open ProofScan &amp; Dispatch Details
            </button>
          </div>
        )}

        {/* Ward Risk Index */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert className="h-4.5 w-4.5 text-amber-600" />
            <h3 className="font-display text-sm font-bold text-slate-900">Ward Risk Radar Index</h3>
          </div>
          <div className="space-y-3">
            {WARDS.map((w) => (
              <div key={w.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {w.id} {w.name}
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      w.riskScore >= 75
                        ? 'text-rose-600'
                        : w.riskScore >= 60
                        ? 'text-amber-600'
                        : 'text-teal-700'
                    }`}
                  >
                    {w.riskScore}/100
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      w.riskScore >= 75
                        ? 'bg-rose-500'
                        : w.riskScore >= 60
                        ? 'bg-amber-500'
                        : 'bg-teal-500'
                    }`}
                    style={{ width: `${w.riskScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
