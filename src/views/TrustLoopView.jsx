import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Clock,
  Eye,
  Flag,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  UserCheck,
} from 'lucide-react';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/shared/StatusBadge';

const FILTER_TABS = [
  { id: 'all', label: 'All Trust Cases' },
  { id: 'awaiting', label: 'Awaiting Verification' },
  { id: 'flagged', label: 'Reopened & Flagged' },
  { id: 'resolved', label: 'Verified & Closed' },
  { id: 'ready', label: 'Ready for Officer Resolution' },
];

function EvidenceScenePreview({ mode, category, customUrl, label }) {
  if (customUrl && !customUrl.startsWith('demo-')) {
    return (
      <img
        src={customUrl}
        alt={label}
        className="h-40 w-full rounded-xl object-cover ring-1 ring-slate-200"
      />
    );
  }

  const isBefore = mode === 'before';
  const isPartial = customUrl === 'demo-after-water-partial';

  return (
    <div
      className={`relative flex h-40 w-full flex-col justify-between overflow-hidden rounded-xl border p-3.5 ${
        isBefore
          ? 'border-rose-200 bg-gradient-to-br from-slate-800 via-slate-900 to-[#0A1628] text-white'
          : isPartial
          ? 'border-amber-200 bg-gradient-to-br from-slate-700 to-slate-800 text-white'
          : 'border-emerald-200 bg-gradient-to-br from-teal-900 via-[#0A1628] to-slate-900 text-white'
      }`}
    >
      <div className="flex items-center justify-between text-[10px]">
        <span className="rounded bg-white/10 px-2 py-0.5 font-mono font-semibold">
          {isBefore ? 'BEFORE EVIDENCE' : 'AFTER EVIDENCE'}
        </span>
        <span className="font-mono text-slate-300">{category.toUpperCase()}</span>
      </div>

      {/* Clean illustrative SVG scene */}
      <div className="flex items-center justify-center py-2">
        <svg viewBox="0 0 180 56" className="h-14 w-44">
          <rect x="6" y="34" width="168" height="16" rx="4" fill="rgba(255,255,255,0.12)" />
          {isBefore ? (
            <>
              <ellipse cx="90" cy="40" rx="28" ry="8" fill="#f43f5e" fillOpacity="0.45" stroke="#fb7185" strokeWidth="1.5" />
              <path d="M74 39 L86 43 L103 38" stroke="#fda4af" strokeWidth="1.5" fill="none" />
            </>
          ) : isPartial ? (
            <>
              <ellipse cx="90" cy="40" rx="18" ry="6" fill="#f59e0b" fillOpacity="0.35" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="90" y="24" textAnchor="middle" className="fill-amber-300 font-mono text-[9px]">
                DAMP RIM DETECTED
              </text>
            </>
          ) : (
            <>
              <rect x="52" y="36" width="76" height="10" rx="3" fill="#14b8a6" fillOpacity="0.55" stroke="#5eead4" strokeWidth="1.2" />
              <circle cx="90" cy="20" r="10" fill="#10b981" fillOpacity="0.25" stroke="#34d399" strokeWidth="1.5" />
              <path d="M85 20 L89 24 L96 16" stroke="#6ee7b7" strokeWidth="2" fill="none" strokeLinecap="round" />
            </>
          )}
        </svg>
      </div>

      <p className="truncate font-mono text-[10px] text-slate-300">
        {label || (isBefore ? 'citizen_before_capture.jpg' : 'officer_after_capture.jpg')}
      </p>
    </div>
  );
}

export default function TrustLoopView({
  complaints,
  userRole = 'officer',
  onCitizenVerify,
  onOpenOfficerResolve,
  onRerunAiComparison,
  onSelectComplaint,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedId, setSelectedId] = useState(
    complaints.find((c) => c.status === 'Awaiting Verification')?.id ||
      complaints.find((c) => c.status === 'Reopened')?.id ||
      complaints[0]?.id ||
      null
  );
  const [feedbackText, setFeedbackText] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [comparing, setComparing] = useState(false);

  const filteredCases = useMemo(() => {
    return complaints.filter((c) => {
      if (activeTab === 'awaiting') return c.status === 'Awaiting Verification';
      if (activeTab === 'flagged') return c.status === 'Reopened' || c.status === 'Review Requested';
      if (activeTab === 'resolved') return c.status === 'Resolved';
      if (activeTab === 'ready')
        return c.status === 'Pending Review' || c.status === 'Dispatched' || c.status === 'In Progress';
      return true;
    });
  }, [complaints, activeTab]);

  const activeCase =
    filteredCases.find((c) => c.id === selectedId) || filteredCases[0] || null;

  const awaitingCount = complaints.filter((c) => c.status === 'Awaiting Verification').length;
  const flaggedCount = complaints.filter(
    (c) => c.status === 'Reopened' || c.status === 'Review Requested'
  ).length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;
  const trustRate = complaints.length
    ? Math.round((resolvedCount / Math.max(1, resolvedCount + flaggedCount)) * 100)
    : 100;

  const handleCitizenAction = async (action) => {
    if (!activeCase) return;
    setVerifying(true);
    await onCitizenVerify({
      complaintId: activeCase.id,
      action,
      feedback: feedbackText.trim(),
    });
    setFeedbackText('');
    setVerifying(false);
  };

  const handleRerunComparison = async () => {
    if (!activeCase) return;
    setComparing(true);
    await onRerunAiComparison(activeCase.id);
    setComparing(false);
  };

  const hasAfterSubmission = Boolean(
    activeCase?.trustLoop?.completionNotes || activeCase?.trustLoop?.afterPhotoUrl
  );

  return (
    <div className="space-y-6">
      {/* Executive Trust Loop Header */}
      <div className="rounded-2xl bg-[#0A1628] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-teal-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                RESOLUTION TRUST LOOP
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                Dual Officer + Citizen Verification Ledger
              </span>
            </div>
            <h2 className="mt-3 font-display text-xl font-bold text-white">
              Accountable Closure, Before/After Evidence &amp; Citizen Sign-Off
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Officers submit completion notes and after-repair photos, simulated AI compares
              before/after evidence consistency, and citizens can confirm closure, reopen unresolved
              issues, or request supervisor review—with every step logged in an audit timeline.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Awaiting Citizen
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-amber-300 tabular-nums">
                {awaitingCount}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Reopened / Flagged
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-rose-400 tabular-nums">
                {flaggedCount}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Verified Closures
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-emerald-300 tabular-nums">
                {resolvedCount}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Trust Pass Rate
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-teal-300 tabular-nums">
                {trustRate}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-[#0A1628] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Master-Detail Verification Workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Verification Case List */}
        <div className="space-y-3 xl:col-span-4">
          {filteredCases.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
              No verification cases in this category.
            </div>
          ) : (
            filteredCases.map((item) => {
              const isSelected = activeCase?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-teal-500 bg-white shadow-md ring-2 ring-teal-500/20'
                      : 'border-slate-200/90 bg-white shadow-xs hover:border-teal-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-teal-700">{item.id}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-2 font-display text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="mt-1 truncate text-[11px] text-slate-500">{item.location}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
                    <CategoryBadge categoryId={item.category} />
                    {(item.trustLoop?.reopenCount || 0) > 0 ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-rose-600">
                        <RotateCcw className="h-3 w-3" />
                        Reopened ×{item.trustLoop.reopenCount}
                      </span>
                    ) : (
                      <span className="text-slate-500">
                        {item.trustLoop?.timeline?.length || 1} timeline events
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Side-by-Side Evidence, AI Comparison, Citizen Actions & Timeline */}
        <div className="xl:col-span-8">
          {activeCase ? (
            <div className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
              {/* Case Header */}
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-700">{activeCase.id}</span>
                    <PriorityBadge priority={activeCase.priority} />
                    <StatusBadge status={activeCase.status} />
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                    {activeCase.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Reporter: <strong className="text-slate-700">{activeCase.citizenName}</strong> •
                    Assigned: <strong className="text-slate-700">{activeCase.assignedOfficer}</strong> •{' '}
                    {activeCase.location}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectComplaint(activeCase)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Full Ticket
                  </button>
                  {activeCase.status !== 'Resolved' && (userRole === 'officer' || userRole === 'field') && (
                    <button
                      type="button"
                      onClick={() => onOpenOfficerResolve(activeCase)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#11223D]"
                    >
                      <UserCheck className="h-3.5 w-3.5 text-teal-400" />
                      {hasAfterSubmission ? 'Update Field Evidence' : 'Mark Resolved & Add Proof'}
                    </button>
                  )}
                </div>
              </div>

              {/* Side-by-Side Original Complaint vs Officer Resolution + Before/After Photos */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Original Complaint & Before Photo */}
                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">
                      Original Complaint (Before)
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-rose-700">
                      Condition Score: {activeCase.trustLoop?.beforeScore ?? 20}/100
                    </span>
                  </div>
                  <EvidenceScenePreview
                    mode="before"
                    category={activeCase.category}
                    customUrl={activeCase.photoPreview}
                    label={activeCase.proofScan?.detectedIssue}
                  />
                  <p className="text-xs leading-relaxed text-slate-700">{activeCase.description}</p>
                </div>

                {/* Officer Completion Notes & After Photo */}
                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">
                      Officer Resolution (After)
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-teal-700">
                      {activeCase.trustLoop?.afterScore
                        ? `Score: ${activeCase.trustLoop.afterScore}/100`
                        : 'Pending Officer Proof'}
                    </span>
                  </div>

                  {hasAfterSubmission ? (
                    <>
                      <EvidenceScenePreview
                        mode="after"
                        category={activeCase.category}
                        customUrl={activeCase.trustLoop?.afterPhotoUrl}
                        label={activeCase.trustLoop?.afterPhotoLabel || 'Officer completion log'}
                      />
                      <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                        <span className="block text-[10px] font-semibold uppercase text-slate-400">
                          Officer Completion Notes
                        </span>
                        <p className="mt-1 leading-relaxed text-slate-800">
                          {activeCase.trustLoop?.completionNotes}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center">
                      <Camera className="h-6 w-6 text-slate-400" />
                      <p className="mt-2 text-xs font-semibold text-slate-700">
                        No officer resolution submitted yet
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Submit completion notes &amp; an optional after-photo to start Citizen Trust Loop verification.
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenOfficerResolve(activeCase)}
                        className="mt-3 rounded-lg bg-teal-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-teal-700"
                      >
                        Submit Completion Proof
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* AI-Assisted Before/After Evidence Comparison Panel (Clearly Labeled Simulated) */}
              {hasAfterSubmission && (
                <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Sparkles className="h-4 w-4 text-teal-700" />
                      <h4 className="font-display text-sm font-bold text-slate-900">
                        AI-Assisted Before/After Evidence Comparison
                      </h4>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900">
                        Simulated Check (No Live Vision Model)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-teal-800 ring-1 ring-teal-200">
                        {activeCase.trustLoop?.aiComparison?.consistencyScore ?? 92}% Consistency
                      </span>
                      <button
                        type="button"
                        disabled={comparing}
                        onClick={handleRerunComparison}
                        className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-50 disabled:opacity-50"
                      >
                        {comparing ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <RefreshCw className="h-3 w-3" />
                        )}
                        Re-run Check
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 text-xs font-semibold text-slate-800">
                    {activeCase.trustLoop?.aiComparison?.verdict ||
                      'Simulated consistency check completed'}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {(activeCase.trustLoop?.aiComparison?.checks || []).map((chk, i) => (
                      <li key={i} className="flex items-start gap-2 text-[11px] text-slate-700">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                        <span>{chk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Citizen Feedback & Verification Controls */}
              {activeCase.trustLoop?.citizenFeedback && (
                <div
                  className={`rounded-xl border p-3.5 text-xs ${
                    activeCase.status === 'Reopened' || activeCase.status === 'Review Requested'
                      ? 'border-rose-200 bg-rose-50 text-rose-950'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  }`}
                >
                  <span className="font-bold">Latest Citizen Feedback:</span> “
                  {activeCase.trustLoop.citizenFeedback}”
                </div>
              )}

              {activeCase.status !== 'Resolved' && hasAfterSubmission && (
                <div className="rounded-2xl border border-slate-200 bg-[#0A1628] p-5 text-white">
                  <h4 className="font-display text-sm font-bold text-white">
                    Citizen Verification Decision
                  </h4>
                  <p className="mt-1 text-xs text-slate-300">
                    Confirm if the municipal crew resolved the problem, or reopen/flag it for review.
                  </p>

                  <textarea
                    rows={2}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Optional feedback (e.g., 'Pothole is patched smoothly' or 'Water is still leaking near the curb')..."
                    className="mt-3 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-teal-400 focus:outline-none"
                  />

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={() => handleCitizenAction('confirm')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-semibold text-[#060E1A] transition hover:bg-teal-400 disabled:opacity-50"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      Confirm Resolution
                    </button>
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={() => handleCitizenAction('still_exists')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50"
                    >
                      <AlertCircle className="h-3.5 w-3.5" />
                      Issue Still Exists (Reopen)
                    </button>
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={() => handleCitizenAction('request_review')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-50"
                    >
                      <Flag className="h-3.5 w-3.5 text-amber-300" />
                      Request Officer Review
                    </button>
                  </div>
                </div>
              )}

              {/* Audit Timeline of Status Changes, Evidence & Feedback */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Trust Loop Audit Timeline
                  </h4>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {(activeCase.trustLoop?.timeline || []).length} recorded events
                  </span>
                </div>

                <div className="space-y-3 border-l-2 border-slate-200 pl-4">
                  {(activeCase.trustLoop?.timeline || []).map((ev) => (
                    <div key={ev.id} className="relative rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                      <span
                        className={`absolute top-4 -left-[22px] h-3 w-3 rounded-full border-2 border-white ${
                          ev.status === 'Resolved'
                            ? 'bg-emerald-500'
                            : ev.status === 'Reopened' || ev.status === 'Review Requested'
                            ? 'bg-rose-500'
                            : 'bg-teal-600'
                        }`}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{ev.action}</span>
                          <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                            {ev.role}: {ev.actor}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-slate-500">{ev.timestamp}</span>
                      </div>
                      {ev.note && (
                        <p className="mt-1 text-xs text-slate-600">{ev.note}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Info className="h-3.5 w-3.5 shrink-0" />
                Note: Visual before/after consistency scores are currently simulated via{' '}
                <code className="font-mono text-slate-600">compareBeforeAfterEvidence()</code> until
                connected to a vision model endpoint.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-xs text-slate-500">
              Select a verification case on the left to inspect before/after evidence and timeline.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
