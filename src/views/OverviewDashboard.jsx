import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  Layers,
  Radar,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import StatCard from '../components/shared/StatCard';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/shared/StatusBadge';
import TrendAreaChart from '../components/charts/TrendAreaChart';
import { WEEKLY_TREND_DATA } from '../data/mockComplaints';

export default function OverviewDashboard({
  complaints,
  clusters = [],
  riskIndicators = [],
  onSelectComplaint,
  onNavigate,
  onOpenCluster,
}) {
  const openTickets = complaints.filter((c) => c.status !== 'Resolved').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;
  const totalDispatchesSaved = clusters.reduce((sum, cl) => sum + cl.dispatchesSaved, 0);
  const avgConfidence = (
    complaints.reduce((sum, c) => sum + (c.proofScan?.confidence || 92), 0) / complaints.length
  ).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Municipal Queue"
          value={openTickets}
          subtitle={`${complaints.filter((c) => c.priority === 'Critical' && c.status !== 'Resolved').length} critical SLA timers active`}
          trend="-14% backlog"
          trendPositive
          icon={Clock}
          accent="navy"
        />
        <StatCard
          title="Civic Pulse Clusters"
          value={clusters.length}
          subtitle={`${totalDispatchesSaved} duplicate dispatches prevented`}
          trend="Active Engine"
          trendPositive
          icon={Layers}
          accent="teal"
        />
        <StatCard
          title="ProofScan Verified"
          value={`${avgConfidence}%`}
          subtitle="Simulated visual damage confidence"
          trend="Demo Check"
          trendPositive
          icon={Camera}
          accent="sky"
        />
        <StatCard
          title="Trust Loop Closures"
          value={`${resolvedCount}/${complaints.length}`}
          subtitle="Citizen-signed resolution verification"
          trend="96% trust"
          trendPositive
          icon={CheckCircle2}
          accent="amber"
        />
      </div>

      {/* Main Analytics + Civic Pulse Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Weekly Resolution Velocity */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                7-Day Grievance Intake vs. AI-Verified Resolution
              </h2>
              <p className="text-xs text-slate-500">
                Hover over any day to inspect Civic Pulse duplicate consolidation counts
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Full Analytics <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <TrendAreaChart data={WEEKLY_TREND_DATA} />
        </div>

        {/* Live Civic Pulse Cluster Feed */}
        <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-[#0A1628] p-5 text-white shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-white">Civic Pulse Clusters</h2>
                <p className="text-[11px] text-slate-400">Live grouped duplicate complaints</p>
              </div>
            </div>
            <span className="rounded-full bg-teal-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-teal-300">
              {clusters.length} ACTIVE
            </span>
          </div>

          <div className="mt-4 flex-1 space-y-3">
            {clusters.slice(0, 3).map((cluster) => (
              <button
                key={cluster.id}
                type="button"
                onClick={() => onOpenCluster(cluster.id)}
                className="w-full rounded-xl border border-white/10 bg-white/5 p-3.5 text-left transition hover:border-teal-400/40 hover:bg-white/10"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-teal-300">{cluster.id}</span>
                  <span className="rounded-full bg-teal-500/15 px-2 py-0.5 text-[10px] font-semibold text-teal-200 tabular-nums">
                    {cluster.reportCount} reports merged
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-white">{cluster.title}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="truncate pr-2">{cluster.wardName}</span>
                  <span className="shrink-0 font-mono text-emerald-300">{cluster.similarityScore}% match</span>
                </div>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('civic-pulse')}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-semibold text-[#060E1A] transition hover:bg-teal-400"
          >
            Open Civic Pulse Hub <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Split: Recent Complaints + Civic Risk Radar */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Priority Complaints Table */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Active Municipal Priority Queue
              </h2>
              <p className="text-xs text-slate-500">
                Click any complaint to inspect ProofScan verification &amp; cluster linkage
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('officer')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Officer Workspace <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-3">Ticket &amp; Issue</th>
                  <th className="pb-3 px-3">Category</th>
                  <th className="pb-3 px-3">Priority</th>
                  <th className="pb-3 px-3">ProofScan</th>
                  <th className="pb-3 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.slice(0, 5).map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelectComplaint(item)}
                    className="cursor-pointer transition hover:bg-slate-50/90"
                  >
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-teal-700">{item.id}</span>
                        {item.clusterId && (
                          <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-teal-700">
                            {item.clusterId}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-semibold text-slate-900">{item.title}</p>
                      <p className="text-[11px] text-slate-500">{item.location}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <CategoryBadge categoryId={item.category} />
                    </td>
                    <td className="px-3 py-3.5">
                      <PriorityBadge priority={item.priority} />
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="font-mono font-semibold text-slate-800 tabular-nums">
                        {item.proofScan?.confidence ?? 90}%
                      </span>
                      <span className="block text-[10px] text-emerald-700">Simulated Check</span>
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Civic Risk Radar Panel */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-amber-200">
                <Radar className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">Civic Risk Radar</h2>
                <p className="text-[11px] text-slate-500">Rule-based recurrence indicators</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('risk-radar')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Open Radar <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {riskIndicators.slice(0, 3).map((risk) => (
              <button
                key={risk.id}
                type="button"
                onClick={() => onNavigate('risk-radar')}
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-left transition hover:border-amber-300 hover:bg-amber-50/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                    {risk.riskLevel === 'Critical' ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-rose-600" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    )}
                    {risk.ward} {risk.wardName}
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200">
                    Score {risk.riskScore}/100
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-slate-700">{risk.recurrencePattern}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                  <span className="font-semibold text-teal-700">Preventive Action:</span>{' '}
                  {risk.preventiveActions[0]}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
