import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Camera,
  CheckCircle2,
  Filter,
  Globe2,
  Layers,
  Route,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/shared/StatusBadge';
import { CATEGORIES } from '../data/mockComplaints';

const STATUS_OPTIONS = [
  'All',
  'Pending Review',
  'Dispatched',
  'In Progress',
  'Reopened',
  'Review Requested',
  'Awaiting Verification',
  'Resolved',
];

export default function OfficerDashboard({
  complaints,
  clusters = [],
  onUpdateStatus,
  onAssignOfficer,
  onSelectComplaint,
  onOpenCluster,
  onDispatchCluster,
  onOpenOfficerResolve,
  onNavigate,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [clusterOnly, setClusterOnly] = useState(false);
  const [proofFlaggedOnly, setProofFlaggedOnly] = useState(false);
  const [expandedOriginals, setExpandedOriginals] = useState({});

  const toggleOriginalText = (id) => {
    setExpandedOriginals((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const clusterLookup = new Map();
  clusters.forEach((cl) => {
    cl.linkedComplaints.forEach((m) => clusterLookup.set(m.id, cl));
  });

  const filtered = complaints.filter((c) => {
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchCat = categoryFilter === 'all' || c.category === categoryFilter;
    const matchCluster = !clusterOnly || clusterLookup.has(c.id);
    const isProofFlagged = Boolean(c.proofScan?.categoryMismatch || c.proofScan?.isDuplicateImage);
    const matchProof = !proofFlaggedOnly || isProofFlagged;
    return matchStatus && matchCat && matchCluster && matchProof;
  });

  return (
    <div className="space-y-6">
      {/* Civic Pulse Active Clusters Strip for Officers */}
      {clusters.length > 0 && (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A1628] text-teal-400">
                <Layers className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Civic Pulse Consolidated Clusters ({clusters.length})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Dispatch one crew for multiple related citizen reports in the same corridor
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenCluster(clusters[0].id)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Open Civic Pulse Hub <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {clusters.slice(0, 3).map((cl) => (
              <div
                key={cl.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition hover:border-teal-300 hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-teal-700">{cl.id}</span>
                    <span className="rounded-full bg-[#0A1628] px-2 py-0.5 font-mono text-[10px] font-semibold text-teal-300">
                      {cl.reportCount} reports
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-slate-900">{cl.title}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">{cl.affectedArea}</p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/60 pt-2.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
                    <TrendingUp className="h-3 w-3" />
                    {cl.trend.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenCluster(cl.id)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View
                    </button>
                    {cl.status !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => onDispatchCluster(cl.id)}
                        className="rounded-lg bg-teal-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-teal-700"
                      >
                        Advance
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Officer Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Filter className="h-3.5 w-3.5" /> Status:
          </span>
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-[#0A1628] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setClusterOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              clusterOnly
                ? 'border-teal-500 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Clustered Only
          </button>

          <button
            type="button"
            onClick={() => setProofFlaggedOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              proofFlaggedOnly
                ? 'border-amber-500 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            ProofScan Flagged
          </button>

          <button
            type="button"
            onClick={() => onNavigate('work-route')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#11223D]"
          >
            <Route className="h-3.5 w-3.5 text-teal-400" />
            Plan Visit Route
          </button>

          <button
            type="button"
            onClick={() => onNavigate('copilot')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-500/40 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
          >
            <Bot className="h-3.5 w-3.5 text-teal-700" />
            Ask Copilot
          </button>

          <select
            id="dept-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            <option value="all">All Departments</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.department}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Triage Queue Cards */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="font-display text-sm font-semibold text-slate-700">
              No grievances match the current filters.
            </p>
            <p className="mt-1 text-xs text-slate-500">Try resetting the status or department selector above.</p>
          </div>
        ) : (
          filtered.map((ticket) => {
            const linkedCluster = clusterLookup.get(ticket.id);
            return (
              <div
                key={ticket.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-teal-300 hover:shadow-md"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-teal-700">{ticket.id}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          ticket.isDemoRecord === false
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {ticket.isDemoRecord === false ? 'Session Record' : 'Demo Data'}
                      </span>
                      <PriorityBadge priority={ticket.priority} />
                      <CategoryBadge categoryId={ticket.category} />
                      <StatusBadge status={ticket.status} />
                      {linkedCluster && (
                        <button
                          type="button"
                          onClick={() => onOpenCluster(linkedCluster.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-200 transition hover:bg-teal-100"
                        >
                          <Layers className="h-3 w-3" />
                          {linkedCluster.id} ({linkedCluster.reportCount} reports)
                        </button>
                      )}
                      {ticket.proofScan?.categoryMismatch && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                          <AlertTriangle className="h-3 w-3" />
                          Photo Category Mismatch
                        </span>
                      )}
                      {ticket.proofScan?.isDuplicateImage && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
                          <AlertTriangle className="h-3 w-3" />
                          Possible Reused Photo
                        </span>
                      )}
                      {ticket.wasTranslated && (
                        <button
                          type="button"
                          onClick={() => toggleOriginalText(ticket.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-100"
                        >
                          <Globe2 className="h-3 w-3" />
                          {expandedOriginals[ticket.id]
                            ? 'Hide Original'
                            : `Translated (${ticket.originalLanguage || 'Regional'})`}
                        </button>
                      )}
                    </div>

                    <h3
                      onClick={() => onSelectComplaint(ticket)}
                      className="cursor-pointer font-display text-base font-bold text-slate-900 hover:text-teal-700"
                    >
                      {ticket.title}
                    </h3>

                    <p className="max-w-3xl text-xs leading-relaxed text-slate-600">{ticket.description}</p>

                    {ticket.wasTranslated && expandedOriginals[ticket.id] && ticket.originalDescription && (
                      <div className="max-w-3xl rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 text-xs">
                        <span className="block text-[10px] font-bold uppercase text-indigo-700">
                          Preserved Original ({ticket.originalLanguage})
                        </span>
                        {ticket.originalTitle && (
                          <p className="mt-1 font-semibold text-slate-900">{ticket.originalTitle}</p>
                        )}
                        <p className="mt-0.5 text-slate-700">{ticket.originalDescription}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-[11px] text-slate-500">
                      <span>
                        <strong className="text-slate-700">Location:</strong> {ticket.location} ({ticket.ward})
                      </span>
                      <span>
                        <strong className="text-slate-700">SLA Timer:</strong>{' '}
                        <span className="font-mono font-semibold text-amber-700">{ticket.slaRemaining}</span>
                      </span>
                      <span>
                        <strong className="text-slate-700">ProofScan:</strong>{' '}
                        <span className="font-mono text-emerald-700">{ticket.proofScan?.confidence ?? 92}%</span>
                      </span>
                    </div>
                  </div>

                  {/* Officer Actions */}
                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col lg:items-end">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Assign crew for ${ticket.id}`}
                        value={ticket.assignedOfficer}
                        onChange={(e) => onAssignOfficer(ticket.id, e.target.value)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-500 focus:outline-none"
                      >
                        <option>Eng. R. Kulkarni</option>
                        <option>Eng. M. D’Souza</option>
                        <option>Sanitation Unit-09</option>
                        <option>Sanitation Unit-03</option>
                        <option>Tech. S. Verma</option>
                        <option>Queue: Public Works &amp; Roads</option>
                        <option>Queue: Water Supply &amp; Drainage</option>
                        <option>Queue: Municipal Sanitation</option>
                        <option>Queue: Urban Electrical Grid</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onSelectComplaint(ticket)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Inspect AI
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {ticket.status === 'Pending Review' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(ticket.id, 'Dispatched')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#11223D]"
                        >
                          <UserCheck className="h-3.5 w-3.5 text-teal-400" />
                          Dispatch Crew
                        </button>
                      )}
                      {ticket.status === 'Dispatched' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(ticket.id, 'In Progress')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-700"
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          Mark On-Site
                        </button>
                      )}
                      {ticket.status === 'In Progress' && (
                        <button
                          type="button"
                          onClick={() => onOpenOfficerResolve(ticket)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Submit Resolution Proof
                        </button>
                      )}
                      {(ticket.status === 'Reopened' || ticket.status === 'Review Requested') && (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenOfficerResolve(ticket)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Re-Verify &amp; Resolve
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('trust-loop')}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            Trust Loop
                          </button>
                        </>
                      )}
                      {ticket.status === 'Awaiting Verification' && (
                        <button
                          type="button"
                          onClick={() => onNavigate('trust-loop')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Review in Trust Loop
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
