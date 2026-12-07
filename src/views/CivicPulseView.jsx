import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Layers,
  Link2,
  MapPin,
  Sparkles,
  TrendingUp,
  Unlink,
  UserCheck,
  Users,
} from 'lucide-react';
import { CATEGORIES } from '../data/mockComplaints';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/shared/StatusBadge';

export default function CivicPulseView({
  clusters,
  complaints,
  selectedClusterId,
  onSelectClusterId,
  onSelectComplaint,
  onDispatchCluster,
  onUnlinkComplaint,
  onLinkComplaintToCluster,
  onOpenOnMap,
}) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  const filteredClusters = useMemo(() => {
    return clusters.filter((cl) => {
      const catOk = categoryFilter === 'all' || cl.category === categoryFilter;
      const sevOk = severityFilter === 'all' || cl.severity === severityFilter;
      return catOk && sevOk;
    });
  }, [clusters, categoryFilter, severityFilter]);

  const activeCluster =
    filteredClusters.find((c) => c.id === selectedClusterId) ||
    filteredClusters[0] ||
    null;

  const standaloneComplaints = useMemo(() => {
    const clusteredIds = new Set(
      clusters.flatMap((cl) => cl.linkedComplaints.map((m) => m.id))
    );
    return complaints.filter((c) => !clusteredIds.has(c.id) && c.status !== 'Resolved');
  }, [clusters, complaints]);

  const totalLinkedReports = clusters.reduce((s, c) => s + c.reportCount, 0);
  const totalDispatchesSaved = clusters.reduce((s, c) => s + c.dispatchesSaved, 0);
  const avgSim = clusters.length
    ? Math.round(clusters.reduce((s, c) => s + c.similarityScore, 0) / clusters.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Executive Civic Pulse Banner */}
      <div className="rounded-2xl bg-[#0A1628] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-teal-300">
                <Layers className="h-3.5 w-3.5" />
                CIVIC PULSE CLUSTERING ENGINE
              </span>
              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                Working Demo Logic (Text + Category + Location)
              </span>
            </div>
            <h2 className="mt-3 font-display text-xl font-bold text-white">
              Duplicate Complaint Consolidation &amp; Surge Detection
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Civic Pulse analyzes citizen descriptions, categories, and street locations to group
              overlapping complaints into a single actionable master cluster — preventing duplicate
              field dispatches and highlighting surging neighborhood failures.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-auto">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Active Clusters
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-white tabular-nums">
                {clusters.length}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Linked Reports
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-teal-300 tabular-nums">
                {totalLinkedReports}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Crews Saved
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-emerald-300 tabular-nums">
                {totalDispatchesSaved}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Mean Match
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-white tabular-nums">
                {avgSim}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Severity:</span>
          {['all', 'Critical', 'High', 'Medium'].map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                severityFilter === sev
                  ? 'bg-[#0A1628] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {sev === 'all' ? 'All Severities' : sev}
            </button>
          ))}
        </div>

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
      </div>

      {/* Master-Detail Split: Cluster Cards (Left) + Linked Complaints Inspector (Right) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Cluster Cards List */}
        <div className="space-y-4 xl:col-span-5">
          {filteredClusters.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
              No issue clusters match the current filters.
            </div>
          ) : (
            filteredClusters.map((cluster) => {
              const isSelected = activeCluster?.id === cluster.id;
              return (
                <button
                  key={cluster.id}
                  type="button"
                  onClick={() => onSelectClusterId(cluster.id)}
                  className={`w-full rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? 'border-teal-500 bg-white shadow-md ring-2 ring-teal-500/20'
                      : 'border-slate-200/90 bg-white shadow-xs hover:border-teal-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-teal-700">{cluster.id}</span>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={cluster.severity} />
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0A1628] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-teal-300 tabular-nums">
                        <Users className="h-3 w-3" />
                        {cluster.reportCount} reports
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-2.5 font-display text-base font-bold text-slate-900">
                    {cluster.title}
                  </h3>

                  <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                    <span className="truncate">{cluster.affectedArea}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                      <CategoryBadge categoryId={cluster.category} />
                      <StatusBadge status={cluster.status} />
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        cluster.trend.direction === 'surging'
                          ? 'text-rose-600'
                          : cluster.trend.direction === 'resolved'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      <TrendingUp className="h-3.5 w-3.5" />
                      {cluster.trend.label}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Cluster Linked Complaints Detail View */}
        <div className="space-y-5 xl:col-span-7">
          {activeCluster ? (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-700">
                      {activeCluster.id}
                    </span>
                    <PriorityBadge priority={activeCluster.severity} />
                    <StatusBadge status={activeCluster.status} />
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                    {activeCluster.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Affected Corridor: <strong className="text-slate-700">{activeCluster.affectedArea}</strong> •{' '}
                    Department: <strong className="text-slate-700">{activeCluster.department}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenOnMap(activeCluster)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <MapPin className="h-3.5 w-3.5 text-teal-600" />
                    Show on Map
                  </button>
                  {activeCluster.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => onDispatchCluster(activeCluster.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#11223D]"
                    >
                      {activeCluster.status === 'Pending Review' ? (
                        <>
                          <UserCheck className="h-3.5 w-3.5 text-teal-400" />
                          Dispatch Crew to Cluster
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-teal-400" />
                          Advance Cluster Status
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Cluster Telemetry Strip */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-[10px] font-semibold uppercase text-slate-400">
                    Total Reports
                  </span>
                  <span className="mt-0.5 block font-mono text-sm font-bold text-slate-900">
                    {activeCluster.reportCount} citizen tickets
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-[10px] font-semibold uppercase text-slate-400">
                    Dispatches Saved
                  </span>
                  <span className="mt-0.5 block font-mono text-sm font-bold text-emerald-700">
                    {activeCluster.dispatchesSaved} redundant trips
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-[10px] font-semibold uppercase text-slate-400">
                    Cluster Match
                  </span>
                  <span className="mt-0.5 block font-mono text-sm font-bold text-teal-700">
                    {activeCluster.similarityScore}% confidence
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-[10px] font-semibold uppercase text-slate-400">
                    Lead Officer
                  </span>
                  <span className="mt-0.5 block truncate text-xs font-bold text-slate-800">
                    {activeCluster.assignedOfficer}
                  </span>
                </div>
              </div>

              {/* Linked Complaints List */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Linked Citizen Complaints ({activeCluster.linkedComplaints.length})
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    Sorted by severity &amp; semantic match
                  </span>
                </div>

                <div className="space-y-3">
                  {activeCluster.linkedComplaints.map((ticket, index) => (
                    <div
                      key={ticket.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-teal-300 hover:bg-white"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-teal-700">
                            {ticket.id}
                          </span>
                          {index === 0 && (
                            <span className="rounded bg-[#0A1628] px-2 py-0.5 text-[10px] font-semibold text-teal-300">
                              Primary Anchor
                            </span>
                          )}
                          <span className="rounded bg-teal-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-teal-800 ring-1 ring-teal-200">
                            {ticket.clusterSimilarity}% match
                          </span>
                          <StatusBadge status={ticket.status} />
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectComplaint(ticket)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Inspect
                          </button>
                          {activeCluster.linkedComplaints.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onUnlinkComplaint(ticket.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-rose-200 hover:text-rose-600"
                              title="Detach from this cluster as a standalone issue"
                            >
                              <Unlink className="h-3 w-3" />
                              Unlink
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="mt-2 text-xs font-bold text-slate-900">{ticket.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {ticket.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                        <span>
                          <strong className="text-slate-700">Reporter:</strong> {ticket.citizenName}
                        </span>
                        <span>
                          <strong className="text-slate-700">Location:</strong> {ticket.location}
                        </span>
                        <span>
                          <strong className="text-slate-700">Logged:</strong> {ticket.reportedAt}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Manual Link Helper for Standalone Tickets */}
              {standaloneComplaints.length > 0 && (
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <Sparkles className="h-4 w-4 text-teal-600" />
                    Link Standalone Open Ticket into {activeCluster.id}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Officers can manually merge an unclustered complaint if it belongs to this same street incident:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {standaloneComplaints.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onLinkComplaintToCluster(st.id, activeCluster.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-teal-400 hover:text-teal-700"
                      >
                        <Link2 className="h-3 w-3 text-teal-600" />
                        Merge {st.id}: {st.title.slice(0, 32)}...
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-xs text-slate-500">
              Select a Civic Pulse cluster on the left to inspect its linked citizen complaints.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

