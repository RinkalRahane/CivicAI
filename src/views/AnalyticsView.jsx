import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Filter,
  Layers,
  MapPin,
  RotateCcw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import StatCard from '../components/shared/StatCard';
import TrendAreaChart from '../components/charts/TrendAreaChart';
import CategoryBarChart from '../components/charts/CategoryBarChart';
import { CATEGORIES, WARDS } from '../data/mockComplaints';
import {
  computeCivicAnalytics,
  filterComplaintsForAnalytics,
} from '../services/analyticsEngine';

const WARD_CENTERS = {
  'W-01': { x: 24, y: 24 },
  'W-04': { x: 34, y: 42 },
  'W-07': { x: 64, y: 28 },
  'W-11': { x: 51, y: 74 },
  'W-14': { x: 75, y: 65 },
};

export default function AnalyticsView({
  complaints = [],
  clusters = [],
  onSelectComplaint,
  onNavigate,
}) {
  const [dateRange, setDateRange] = useState('all');
  const [wardFilter, setWardFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredComplaints = useMemo(
    () =>
      filterComplaintsForAnalytics(complaints, {
        dateRange,
        ward: wardFilter,
        department: departmentFilter,
        category: categoryFilter,
      }),
    [complaints, dateRange, wardFilter, departmentFilter, categoryFilter]
  );

  const analytics = useMemo(
    () => computeCivicAnalytics(filteredComplaints, clusters),
    [filteredComplaints, clusters]
  );

  const { kpis, departmentStats, trendSeries, clusterStats, wardHotspots, insights } = analytics;
  const hasFilters =
    dateRange !== 'all' ||
    wardFilter !== 'all' ||
    departmentFilter !== 'all' ||
    categoryFilter !== 'all';

  const resetFilters = () => {
    setDateRange('all');
    setWardFilter('all');
    setDepartmentFilter('all');
    setCategoryFilter('all');
  };

  const getCategoryColor = (catId) =>
    CATEGORIES.find((c) => c.id === catId)?.color || '#0d9488';

  return (
    <div className="space-y-6">
      {/* Analytics Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Filter className="h-3.5 w-3.5 text-teal-600" />
            Analytics Filters:
          </span>

          <select
            aria-label="Filter by date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            <option value="all">All Dates</option>
            <option value="today">Today (Nov 26)</option>
            <option value="48h">Last 48 Hours</option>
            <option value="7d">Last 7 Days</option>
          </select>

          <select
            aria-label="Filter by location ward"
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            <option value="all">All Wards / Locations</option>
            {WARDS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.id} — {w.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            <option value="all">All Departments</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.department} value={cat.department}>
                {cat.department}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            <option value="all">All Issue Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-teal-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-teal-700">
            Showing {kpis.total} of {complaints.length} complaints
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Top Live KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Total Complaints"
          value={kpis.total}
          subtitle="Live filtered dataset"
          icon={Layers}
          accent="navy"
        />
        <StatCard
          title="Pending / Dispatched"
          value={kpis.pending}
          subtitle="Queued or en route"
          icon={Clock}
          accent="sky"
        />
        <StatCard
          title="In Progress"
          value={kpis.inProgress}
          subtitle="Active field repairs"
          icon={Wrench}
          accent="teal"
        />
        <StatCard
          title="Resolved"
          value={kpis.resolved}
          subtitle={`${kpis.awaitingVerification} awaiting sign-off`}
          icon={CheckCircle2}
          accent="teal"
        />
        <StatCard
          title="Reopened / Flagged"
          value={kpis.reopened}
          subtitle="Trust Loop follow-ups"
          trend={kpis.reopened > 0 ? 'Attention' : 'Clean'}
          trendPositive={kpis.reopened === 0}
          icon={RotateCcw}
          accent="amber"
        />
        <StatCard
          title="Avg Close / Overdue"
          value={`${kpis.avgResolutionHrs}h`}
          subtitle={`${kpis.overdue} urgent / overdue SLA`}
          trend={kpis.overdue > 0 ? `${kpis.overdue} overdue` : 'On SLA'}
          trendPositive={kpis.overdue === 0}
          icon={AlertCircle}
          accent="amber"
        />
      </div>

      {/* Simulated AI Operational Insights from Live Data */}
      <div className="rounded-2xl bg-[#0A1628] p-5 text-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-teal-400" />
            <h2 className="font-display text-base font-bold text-white">
              AI-Assisted Operational Insights
            </h2>
            <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
              Simulated Summary • Live Data
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('copilot')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-teal-200"
          >
            Explore in Officer Copilot <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {insights.map((ins, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs leading-relaxed text-slate-200"
            >
              {ins}
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row: Trend Over Time + Department Performance */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <h2 className="font-display text-base font-bold text-slate-900">
            Complaint Trends Over Time
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Updates dynamically from live filtered intake, closures, and Civic Pulse clustering
          </p>
          <TrendAreaChart data={trendSeries} />
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <h2 className="font-display text-base font-bold text-slate-900">
            Department-Wise Volume &amp; SLA Compliance
          </h2>
          <p className="mb-5 text-xs text-slate-500">
            Live ticket counts and rolling SLA performance per municipal department
          </p>
          <CategoryBarChart items={departmentStats} />
        </div>
      </div>

      {/* Area-Wise Hotspot Map + Civic Pulse Cluster & Department Stats */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Embedded Area Hotspot Map */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs xl:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Area-Wise Complaint Hotspots Map
              </h2>
              <p className="text-xs text-slate-500">
                Hotspot rings scale with filtered complaint density; click any pin to inspect
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Full GIS Map <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0A1628]">
            <svg viewBox="0 0 800 420" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
              <defs>
                <pattern id="analyticsGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
                </pattern>
                <radialGradient id="hotspotGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.48" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="800" height="420" fill="url(#analyticsGrid)" />
              <path d="M 110 0 L 180 420" stroke="rgba(255,255,255,0.09)" strokeWidth="4" />
              <path d="M 480 0 L 430 420" stroke="rgba(255,255,255,0.09)" strokeWidth="4" />
              <path d="M 0 165 L 800 140" stroke="rgba(255,255,255,0.09)" strokeWidth="4" />
              <path d="M 0 280 L 800 265" stroke="rgba(255,255,255,0.07)" strokeWidth="3" />

              {wardHotspots.map((w) => {
                if (w.filteredCount === 0) return null;
                const pt = WARD_CENTERS[w.id] || { x: 50, y: 50 };
                const cx = (pt.x / 100) * 800;
                const cy = (pt.y / 100) * 420;
                const r = Math.min(110, 38 + w.filteredCount * 18);
                return (
                  <g key={w.id}>
                    <circle cx={cx} cy={cy} r={r} fill="url(#hotspotGlow)" />
                    <text
                      x={cx}
                      y={cy - r * 0.45}
                      textAnchor="middle"
                      className="fill-amber-200 font-mono text-[10px] font-bold"
                    >
                      {w.id} ({w.filteredCount})
                    </text>
                  </g>
                );
              })}
            </svg>

            {filteredComplaints.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectComplaint(c)}
                style={{ left: `${c.coordinates.x}%`, top: `${c.coordinates.y}%` }}
                title={`${c.id}: ${c.title}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
              >
                <span
                  style={{ backgroundColor: getCategoryColor(c.category) }}
                  className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-white shadow-md transition-transform hover:scale-125"
                >
                  <MapPin className="h-3 w-3" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Civic Pulse Stats + Ward Hotspot Ranking */}
        <div className="space-y-5 xl:col-span-5">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Civic Pulse Cluster Statistics
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('civic-pulse')}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Open Clusters
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] font-semibold uppercase text-slate-400">
                  Active Clusters
                </span>
                <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                  {clusterStats.activeClusters}
                </span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] font-semibold uppercase text-slate-400">
                  Reports Grouped
                </span>
                <span className="font-display text-xl font-bold text-teal-700 tabular-nums">
                  {clusterStats.clusteredTicketsCount}
                </span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] font-semibold uppercase text-slate-400">
                  Dispatches Saved
                </span>
                <span className="font-display text-xl font-bold text-emerald-700 tabular-nums">
                  {clusterStats.dispatchesSaved}
                </span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] font-semibold uppercase text-slate-400">
                  Dedup Efficiency
                </span>
                <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                  {clusterStats.dedupRatePct}%
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <Award className="h-4 w-4 text-teal-600" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Department Performance Breakdown
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                    <th className="pb-2">Department</th>
                    <th className="pb-2 text-right">Total</th>
                    <th className="pb-2 text-right">Closed</th>
                    <th className="pb-2 text-right">SLA %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {departmentStats.map((d) => (
                    <tr key={d.id}>
                      <td className="py-2 font-semibold text-slate-800">{d.label}</td>
                      <td className="py-2 text-right font-mono tabular-nums">{d.total}</td>
                      <td className="py-2 text-right font-mono text-emerald-700 tabular-nums">
                        {d.resolved}
                      </td>
                      <td className="py-2 text-right font-mono font-semibold text-teal-700 tabular-nums">
                        {d.slaCompliance}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
