import React, { useState } from 'react';
import { AlertTriangle, Bell, KeyRound, Menu, PlusCircle, Radio, Search } from 'lucide-react';
import { getDemoAccount } from '../../data/demoAccounts';

const VIEW_META = {
  landing: {
    title: 'CivicAI — Platform Overview & Demo Hub',
    subtitle: 'End-to-end municipal grievance intelligence for the Homingo Automation hackathon',
  },
  presentation: {
    title: 'CivicAI — Hackathon Pitch Deck',
    subtitle: 'Problem statement, solution, unique innovations, automation workflow, tech stack, and future scope',
  },
  overview: {
    title: 'Smart City Operations Overview',
    subtitle: 'Real-time municipal grievance intake, simulated AI deduplication, and SLA telemetry',
  },
  citizen: {
    title: 'Citizen Grievance Portal',
    subtitle: 'Submit photo or complaint details with simulated AI triage and live ticket tracking',
  },
  officer: {
    title: 'Municipal Officer Workspace',
    subtitle: 'Prioritize clustered incidents, assign field crews, and verify Resolution Trust Loops',
  },
  'civic-pulse': {
    title: 'Civic Pulse — Duplicate Complaint Clustering',
    subtitle: 'Group related street reports into shared clusters, track surges, and prevent redundant dispatches',
  },
  'risk-radar': {
    title: 'Civic Risk Radar — Preventive Indicators',
    subtitle: 'Rule-based recurrence, unresolved age, and trend scoring to prioritize preventive inspections',
  },
  'trust-loop': {
    title: 'Resolution Trust Loop — Verification & Feedback',
    subtitle: 'Before/after evidence review, simulated AI comparison, citizen sign-off, and reopened audit trail',
  },
  'work-route': {
    title: 'Smart WorkRoute — Field Dispatch Optimizer',
    subtitle: 'Geographic task batching and proximity + urgency visit order planning for municipal crews',
  },
  copilot: {
    title: 'Officer Copilot — Decision Support Assistant',
    subtitle: 'Query live backlog, explain high-risk clusters, generate daily briefings, and draft reports',
  },
  map: {
    title: 'Interactive GIS & Risk Map',
    subtitle: 'Live ward distribution, Civic Pulse clusters, and Risk Radar hotspots',
  },
  analytics: {
    title: 'Complaint Analytics & SLA Reports',
    subtitle: 'Department throughput, resolution velocity, and chronic ward diagnostics',
  },
  'ai-hub': {
    title: 'CivicAI Intelligence Architecture',
    subtitle: 'Simulated AI pipeline ready for Vision, Clustering, Voice NLP, and Trust Verification',
  },
};

export default function Topbar({
  activeView,
  userRole = 'officer',
  searchQuery,
  onSearchChange,
  onOpenMobileNav,
  onOpenDemoLogin,
  onQuickReport,
  criticalComplaints = [],
  onSelectComplaint,
  onGoToOfficer,
}) {
  const [alertsOpen, setAlertsOpen] = useState(false);
  const meta = VIEW_META[activeView] || VIEW_META.overview;
  const criticalCount = criticalComplaints.length;
  const activeAccount = getDemoAccount(userRole);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                {meta.title}
              </h1>
              <button
                type="button"
                onClick={onOpenDemoLogin}
                className="hidden items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-200 transition hover:bg-teal-100 sm:inline-flex"
              >
                <Radio className="h-3 w-3 text-teal-600 animate-pulse" />
                {activeAccount.label}: {activeAccount.name.split(' ')[0]}
              </button>
            </div>
            <p className="hidden text-xs text-slate-500 sm:block">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Global Search */}
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search ticket ID, ward, street..."
              className="w-60 rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          {/* Interactive Critical Alerts Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAlertsOpen((o) => !o)}
              className="relative inline-flex rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50"
              title={`${criticalCount} critical complaints active`}
              aria-label="Critical complaint notifications"
            >
              <Bell className="h-4.5 w-4.5" />
              {criticalCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 font-mono text-[10px] font-bold text-white">
                  {criticalCount}
                </span>
              )}
            </button>

            {alertsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-slate-900">
                    Critical SLA Alerts ({criticalCount})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAlertsOpen(false);
                      onGoToOfficer();
                    }}
                    className="text-[11px] font-semibold text-teal-700 hover:underline"
                  >
                    Officer Queue
                  </button>
                </div>

                <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                  {criticalCount === 0 ? (
                    <p className="py-3 text-center text-xs text-slate-500">No critical alerts open.</p>
                  ) : (
                    criticalComplaints.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setAlertsOpen(false);
                          onSelectComplaint(c);
                        }}
                        className="flex w-full items-start gap-2.5 rounded-xl p-2 text-left transition hover:bg-slate-50"
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-semibold text-teal-700">{c.id}</p>
                          <p className="truncate text-xs font-semibold text-slate-900">{c.title}</p>
                          <p className="truncate text-[11px] text-slate-500">{c.location}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Demo Login Trigger */}
          <button
            type="button"
            onClick={onOpenDemoLogin}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <KeyRound className="h-3.5 w-3.5 text-teal-600" />
            <span className="hidden sm:inline">Demo Login</span>
          </button>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={onQuickReport}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#11223D] focus:outline-none focus:ring-2 focus:ring-teal-500/40"
          >
            <PlusCircle className="h-4 w-4 text-teal-400" />
            <span>New Grievance</span>
          </button>
        </div>
      </div>
    </header>
  );
}
