import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Info,
  Layers,
  MapPin,
  Radar,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { CATEGORIES, WARDS } from '../data/mockComplaints';
import { CategoryBadge } from '../components/shared/StatusBadge';

const RISK_BADGE_STYLES = {
  Critical: 'bg-rose-50 text-rose-700 border-rose-200',
  High: 'bg-amber-50 text-amber-700 border-amber-200',
  Elevated: 'bg-sky-50 text-sky-700 border-sky-200',
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

function MiniTrendSparkline({ values = [], color = '#0d9488' }) {
  const max = Math.max(...values, 1);
  const w = 160;
  const h = 42;
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(values.length - 1, 1)) * (w - 8) + 4;
      const y = h - 6 - (v / max) * (h - 14);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-11 w-40 overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
      {values.map((v, i) => {
        const x = (i / Math.max(values.length - 1, 1)) * (w - 8) + 4;
        const y = h - 6 - (v / max) * (h - 14);
        return <circle key={i} cx={x} cy={y} r="2.8" fill={color} />;
      })}
    </svg>
  );
}

export default function RiskRadarView({
  riskIndicators = [],
  onOpenCluster,
  onSelectComplaintById,
  onNavigate,
}) {
  const [levelFilter, setLevelFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [wardFilter, setWardFilter] = useState('all');
  const [selectedRiskId, setSelectedRiskId] = useState(riskIndicators[0]?.id || null);

  const filteredRisks = useMemo(() => {
    return riskIndicators.filter((r) => {
      const levelOk = levelFilter === 'all' || r.riskLevel === levelFilter;
      const catOk = categoryFilter === 'all' || r.category === categoryFilter;
      const wardOk = wardFilter === 'all' || r.ward === wardFilter;
      return levelOk && catOk && wardOk;
    });
  }, [riskIndicators, levelFilter, categoryFilter, wardFilter]);

  const activeRisk =
    filteredRisks.find((r) => r.id === selectedRiskId) || filteredRisks[0] || null;

  const criticalCount = riskIndicators.filter((r) => r.riskLevel === 'Critical').length;
  const avgScore = riskIndicators.length
    ? Math.round(riskIndicators.reduce((s, r) => s + r.riskScore, 0) / riskIndicators.length)
    : 0;
  const total30dRecurrences = riskIndicators.reduce((s, r) => s + r.historicalCount30d, 0);

  return (
    <div className="space-y-6">
      {/* Banner with Transparent Risk Indicator Disclosure */}
      <div className="rounded-2xl bg-[#0A1628] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-amber-300">
                <Radar className="h-3.5 w-3.5" />
                CIVIC RISK RADAR
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-teal-200">
                Rule-Based Decision Indicator (Not a Certainty Forecast)
              </span>
            </div>
            <h2 className="mt-3 font-display text-xl font-bold text-white">
              Recurring Infrastructure Risk &amp; Preventive Maintenance Radar
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Scores each active complaint cluster and ward history using an explicit 100-point
              formula (<strong className="text-white">Recurrence 35</strong> +{' '}
              <strong className="text-white">Unresolved Age 25</strong> +{' '}
              <strong className="text-white">Trend 20</strong> +{' '}
              <strong className="text-white">Category Hazard 20</strong>) to help officers spot chronic
              failures before they escalate.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Critical Indicators
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-rose-400 tabular-nums">
                {criticalCount}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Mean Risk Index
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-amber-300 tabular-nums">
                {avgScore}/100
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                30d Recurrences
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-teal-300 tabular-nums">
                {total30dRecurrences}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts Row: Risk Score Bar Comparison + Scoring Rubric Legend */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Cluster &amp; Corridor Risk Indicator Comparison
              </h3>
              <p className="text-xs text-slate-500">
                Stacked contribution of Recurrence, Unresolved Age, Trend, and Category Hazard
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
              <Info className="h-3.5 w-3.5 text-slate-500" />
              Indicator Score (0–100)
            </span>
          </div>

          <div className="space-y-3.5">
            {riskIndicators.map((item) => {
              const [rec, age, trend, cat] = item.scoreBreakdown;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedRiskId(item.id)}
                  className={`w-full rounded-xl p-2 text-left transition ${
                    activeRisk?.id === item.id ? 'bg-slate-50 ring-1 ring-teal-300' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-slate-800">
                      <span className="mr-2 font-mono text-teal-700">{item.ward}</span>
                      {item.title}
                    </span>
                    <span className="shrink-0 font-mono font-bold text-slate-900 tabular-nums">
                      {item.riskScore}/100 ({item.riskLevel})
                    </span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      title={`Recurrence: ${rec.points}/35`}
                      style={{ width: `${rec.points}%` }}
                      className="bg-[#0A1628]"
                    />
                    <div
                      title={`Unresolved Age: ${age.points}/25`}
                      style={{ width: `${age.points}%` }}
                      className="bg-amber-500"
                    />
                    <div
                      title={`Trend: ${trend.points}/20`}
                      style={{ width: `${trend.points}%` }}
                      className="bg-rose-500"
                    />
                    <div
                      title={`Category: ${cat.points}/20`}
                      style={{ width: `${cat.points}%` }}
                      className="bg-teal-500"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#0A1628]" /> Recurrence (35)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> Unresolved Age (25)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Trend Velocity (20)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-teal-500" /> Category Hazard (20)
            </span>
          </div>
        </div>

        {/* Ward Risk Summary Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900">
            Ward Preventive Watchlist
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Historical 30-day recurrence baseline by ward
          </p>
          <div className="space-y-3">
            {WARDS.map((w) => (
              <div key={w.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">
                    <span className="mr-1.5 font-mono text-teal-700">{w.id}</span>
                    {w.name}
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
                    {w.riskScore}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{w.openIssues} active issues</span>
                  <span>Avg close: {w.avgResolutionHrs}h</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Risk Level:</span>
          {['all', 'Critical', 'High', 'Elevated'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                levelFilter === lvl
                  ? 'bg-[#0A1628] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {lvl === 'all' ? 'All Indicators' : lvl}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>

          <select
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            <option value="all">All Wards</option>
            {WARDS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.id} — {w.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Risk Cards + Transparent Score Breakdown Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Risk Cards List */}
        <div className="space-y-4 xl:col-span-5">
          {filteredRisks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
              No risk indicators match the selected filters.
            </div>
          ) : (
            filteredRisks.map((risk) => {
              const isSelected = activeRisk?.id === risk.id;
              const badgeStyle = RISK_BADGE_STYLES[risk.riskLevel] || RISK_BADGE_STYLES.Elevated;
              return (
                <button
                  key={risk.id}
                  type="button"
                  onClick={() => setSelectedRiskId(risk.id)}
                  className={`w-full rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? 'border-teal-500 bg-white shadow-md ring-2 ring-teal-500/20'
                      : 'border-slate-200/90 bg-white shadow-xs hover:border-teal-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                      {risk.riskLevel === 'Critical' ? (
                        <ShieldAlert className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {risk.riskLevel} Indicator
                    </span>
                    <span className="font-mono text-sm font-extrabold text-slate-900 tabular-nums">
                      {risk.riskScore}
                      <span className="text-[11px] font-normal text-slate-400">/100</span>
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-base font-bold text-slate-900">
                    {risk.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{risk.recurrencePattern}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-teal-600" />
                      {risk.wardName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-amber-600" />
                      {risk.unresolvedDisplay}
                    </span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <CategoryBadge categoryId={risk.category} />
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600">
                      <TrendingUp className="h-3.5 w-3.5" />
                      {risk.trendLabel}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Detailed Score Breakdown & Preventive Actions Panel */}
        <div className="xl:col-span-7">
          {activeRisk ? (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-700">
                      {activeRisk.clusterId || activeRisk.ticketId}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        RISK_BADGE_STYLES[activeRisk.riskLevel]
                      }`}
                    >
                      Score {activeRisk.riskScore}/100 • {activeRisk.riskLevel} Indicator
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                    {activeRisk.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {activeRisk.affectedArea} • Lead: <strong className="text-slate-700">{activeRisk.department}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeRisk.clusterId ? (
                    <button
                      type="button"
                      onClick={() => onOpenCluster(activeRisk.clusterId)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#11223D]"
                    >
                      <Layers className="h-3.5 w-3.5 text-teal-400" />
                      Open Linked Cluster
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectComplaintById(activeRisk.ticketId)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#11223D]"
                    >
                      Inspect Ticket
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate('map')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    GIS Map <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Metrics + 6-Week Trend Sparkline */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="grid grid-cols-3 gap-5">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-slate-400">
                      30d Recurrences
                    </span>
                    <span className="font-mono text-base font-bold text-slate-900">
                      {activeRisk.historicalCount30d}×
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-slate-400">
                      Active Reports
                    </span>
                    <span className="font-mono text-base font-bold text-teal-700">
                      {activeRisk.activeClusterReports}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-slate-400">
                      Unresolved Age
                    </span>
                    <span className="font-mono text-xs font-bold text-amber-700">
                      {activeRisk.unresolvedDisplay}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                    6-Week Incident Trajectory
                  </span>
                  <MiniTrendSparkline
                    values={activeRisk.weeklyHistory}
                    color={activeRisk.riskLevel === 'Critical' ? '#e11d48' : '#0d9488'}
                  />
                </div>
              </div>

              {/* Transparent Rule-Based Score Breakdown */}
              <div className="mt-5">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Why This Risk Received {activeRisk.riskScore}/100 (Rule-Based Breakdown)
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeRisk.scoreBreakdown.map((part) => {
                    const pct = Math.round((part.points / part.max) * 100);
                    return (
                      <div key={part.factor} className="rounded-xl border border-slate-200/80 p-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{part.factor}</span>
                          <span className="font-mono font-bold text-teal-700">
                            {part.points}/{part.max} pts
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-teal-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] text-slate-500">{part.detail}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Diagnostic Reason & Preventive Action Checklist */}
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Sparkles className="h-4 w-4 text-amber-600" />
                  Diagnostic Reason Summary (Rule-Generated Explanation)
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {activeRisk.reasonSummary}
                </p>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-[#0A1628] p-4 text-white">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
                  <Wrench className="h-4 w-4" />
                  Recommended Preventive Actions
                </div>
                <ul className="mt-2.5 space-y-2">
                  {activeRisk.preventiveActions.map((act, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-500/20 font-mono text-[10px] font-bold text-teal-300">
                        {idx + 1}
                      </span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400">
                <Info className="h-3.5 w-3.5 shrink-0" />
                Disclaimer: Risk Radar scores are rule-based prioritization indicators derived from
                cluster history—they guide preventive inspections rather than predicting failures with certainty.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-xs text-slate-500">
              Select a risk indicator on the left to inspect its score breakdown and preventive actions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

