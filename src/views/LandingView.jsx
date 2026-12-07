import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Camera,
  CheckCircle2,
  Cpu,
  Database,
  Globe2,
  KeyRound,
  Layers,
  Presentation,
  Radar,
  RotateCcw,
  Route,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import { DEMO_ACCOUNTS } from '../data/demoAccounts';

const UNIQUE_FEATURES = [
  {
    title: 'Civic Pulse',
    desc: 'Detects duplicate & related complaints by description, category, and location into shared clusters.',
    icon: Layers,
    view: 'civic-pulse',
    roleNeeded: null,
    badge: 'Working Clustering',
  },
  {
    title: 'Civic Risk Radar',
    desc: 'Transparent 100-pt rule rubric across recurrence, unresolved age, trend velocity, and category.',
    icon: Radar,
    view: 'risk-radar',
    roleNeeded: 'officer',
    badge: 'Rule Indicator',
  },
  {
    title: 'ProofScan AI',
    desc: 'Browser image quality & perceptual hash duplicate check + simulated category relevance panel.',
    icon: Camera,
    view: 'citizen',
    roleNeeded: null,
    badge: 'Canvas + Demo AI',
  },
  {
    title: 'Smart WorkRoute',
    desc: 'Groups assigned complaints by ward zone and optimizes field visit sequence via Haversine + urgency.',
    icon: Route,
    view: 'work-route',
    roleNeeded: 'field',
    badge: 'Haversine Routing',
  },
  {
    title: 'Resolution Trust Loop',
    desc: 'Side-by-side before/after evidence, simulated comparison, citizen sign-off, and reopen audit trail.',
    icon: ShieldCheck,
    view: 'trust-loop',
    roleNeeded: null,
    badge: 'Verified Closure',
  },
  {
    title: 'Officer Copilot',
    desc: 'Live-data Q&A, risk explanations, daily briefing generator, and reviewable draft reports.',
    icon: Bot,
    view: 'copilot',
    roleNeeded: 'officer',
    badge: 'Simulated Copilot',
  },
  {
    title: 'Multilingual EN/HI/MR',
    desc: 'Citizens submit in English, Hindi, or Marathi; officers review English translations + original text.',
    icon: Globe2,
    view: 'citizen',
    roleNeeded: null,
    badge: '3 Languages',
  },
  {
    title: 'Civic Analytics & GIS',
    desc: 'Dynamic KPIs, department SLAs, filtered trend charts, ward hotspots, and data-driven insights.',
    icon: BarChart3,
    view: 'analytics',
    roleNeeded: 'officer',
    badge: 'Live Metrics',
  },
];

const DEMO_JOURNEY_STEPS = [
  {
    step: '01',
    persona: 'Citizen',
    role: 'citizen',
    view: 'citizen',
    title: 'Citizen Submits Complaint',
    detail: 'Switch to Hindi/Marathi or English, upload/demo a photo, and trigger ProofScan.',
  },
  {
    step: '02',
    persona: 'AI Triage',
    role: 'citizen',
    view: 'citizen',
    title: 'AI Analyzes & Classifies',
    detail: 'See suggested department, priority, English translation, and summary panel.',
  },
  {
    step: '03',
    persona: 'Civic Pulse',
    role: 'officer',
    view: 'civic-pulse',
    title: 'Pulse Groups Duplicates',
    detail: 'Inspect how overlapping reports link into a shared corridor cluster instead of duplicating dispatch.',
  },
  {
    step: '04',
    persona: 'Officer',
    role: 'officer',
    view: 'officer',
    title: 'Department Receives & Plans',
    detail: 'Review in Officer Workspace, check Risk Radar & Copilot briefing, and assign crew.',
  },
  {
    step: '05',
    persona: 'Field Worker',
    role: 'field',
    view: 'work-route',
    title: 'Field Worker Resolves',
    detail: 'Open Smart WorkRoute, follow optimized stops, and submit completion notes + after-photo.',
  },
  {
    step: '06',
    persona: 'Citizen',
    role: 'citizen',
    view: 'trust-loop',
    title: 'Citizen Verifies Closure',
    detail: 'Compare before/after evidence in Trust Loop and confirm resolution (or reopen if unresolved).',
  },
];

const ROLE_ICONS = {
  citizen: Users,
  officer: ShieldCheck,
  field: Wrench,
};

export default function LandingView({
  complaints,
  clusters,
  userRole,
  onSwitchRole,
  onNavigate,
  onResetDemo,
  onOpenDemoLogin,
}) {
  const demoCount = complaints.filter((c) => c.isDemoRecord !== false).length;
  const sessionCount = complaints.filter((c) => c.isDemoRecord === false).length;

  const launchStep = (step) => {
    if (step.role) onSwitchRole(step.role);
    onNavigate(step.view);
  };

  return (
    <div className="space-y-8">
      {/* Executive Hero + Demo Login */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0A1628] p-7 text-white shadow-lg sm:p-10">
        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-teal-300">
                <Sparkles className="h-3.5 w-3.5" />
                HOMINGO AUTOMATION HACKATHON DEMO
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-slate-200">
                3–5 Minute Guided Presentation
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              CivicAI — Intelligent Civic Grievance &amp; Resolution System
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              A smart-city municipal platform eliminating duplicate dispatches, surfacing chronic
              infrastructure risk, optimizing field crew routes, and closing every grievance with
              dual-verified citizen proof.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenDemoLogin}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-xs font-bold text-[#060E1A] transition hover:bg-teal-400"
              >
                <KeyRound className="h-4 w-4" />
                Demo Login (3 Roles)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('presentation')}
                className="inline-flex items-center gap-2 rounded-xl border border-teal-400/40 bg-teal-500/15 px-4 py-2.5 text-xs font-bold text-teal-200 transition hover:bg-teal-500/25"
              >
                <Presentation className="h-4 w-4 text-teal-300" />
                Open Pitch Deck
              </button>
              <button
                type="button"
                onClick={() => {
                  onSwitchRole('citizen');
                  onNavigate('citizen');
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15"
              >
                Start Citizen Demo
                <ArrowRight className="h-4 w-4 text-teal-400" />
              </button>
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-transparent px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Data
              </button>
            </div>
          </div>

          {/* Live Shared Database & Active Account Card */}
          <div className="w-full shrink-0 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm lg:w-80">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
                <Database className="h-4 w-4 text-teal-400" />
                Live Shared State
              </span>
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                Presentation Mode
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white/5 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Synthetic Demo</span>
                <span className="mt-0.5 block font-display text-xl font-bold text-white tabular-nums">
                  {demoCount}
                </span>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Live Session</span>
                <span className="mt-0.5 block font-display text-xl font-bold text-teal-300 tabular-nums">
                  {sessionCount}
                </span>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Active Clusters</span>
                <span className="mt-0.5 block font-display text-xl font-bold text-white tabular-nums">
                  {clusters.length}
                </span>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Signed-In Role</span>
                <span className="mt-0.5 block font-mono text-xs font-bold uppercase text-emerald-300">
                  {userRole}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick 3-Role Demo Switcher Cards */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              One-Click Demo Personas (Citizen • Municipal Officer • Field Worker)
            </h3>
            <p className="text-xs text-slate-500">
              Switch accounts instantly or open the Demo Login modal to demonstrate role-based views
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDemoLogin}
            className="text-xs font-semibold text-teal-700 hover:underline"
          >
            View Credentials &amp; Login Form
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {DEMO_ACCOUNTS.map((acc) => {
            const Icon = ROLE_ICONS[acc.role] || Users;
            const isActive = userRole === acc.role;
            return (
              <div
                key={acc.role}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isActive
                    ? 'border-teal-500 bg-teal-50/40 ring-1 ring-teal-500/20'
                    : 'border-slate-200/80 bg-slate-50/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                      <Icon className="h-4 w-4 text-teal-700" />
                      {acc.label}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{acc.email}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{acc.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchRole(acc.role);
                    onNavigate(acc.defaultView);
                  }}
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A1628] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#11223D]"
                >
                  Enter as {acc.label}
                  <ArrowRight className="h-3.5 w-3.5 text-teal-400" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete 6-Stage Presentation Journey */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Complete 6-Stage Hackathon Demo Journey (3–5 Minutes)
            </h3>
            <p className="text-xs text-slate-500">
              Click any stage to switch to the right role and jump straight to that step
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            End-to-End Shared State
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {DEMO_JOURNEY_STEPS.map((st) => (
            <div
              key={st.step}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-teal-700">STEP {st.step}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200">
                    {st.persona}
                  </span>
                </div>
                <h4 className="mt-2 font-display text-sm font-bold text-slate-900">{st.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{st.detail}</p>
              </div>
              <button
                type="button"
                onClick={() => launchStep(st)}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-teal-400 hover:text-teal-700"
              >
                Launch Step {st.step}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Unique Features Showcase */}
      <section>
        <div className="mb-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            CivicAI Unique Intelligence Modules
          </h3>
          <p className="text-xs text-slate-500">
            All 6 core innovations + Multilingual Intake &amp; Live Analytics connected in one workspace
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {UNIQUE_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <button
                key={feat.title}
                type="button"
                onClick={() => {
                  if (feat.roleNeeded && userRole !== feat.roleNeeded && userRole !== 'officer') {
                    onSwitchRole(feat.roleNeeded);
                  } else if (feat.roleNeeded === 'officer' && userRole !== 'officer') {
                    onSwitchRole('officer');
                  }
                  onNavigate(feat.view);
                }}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition hover:border-teal-400 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1628] text-teal-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700">
                      {feat.badge}
                    </span>
                  </div>
                  <h4 className="mt-3.5 font-display text-sm font-bold text-slate-900">{feat.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                  Open Module <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Transparency Matrix: Working Algorithmic Logic vs Simulated AI Demo Logic */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <Cpu className="h-5 w-5 text-teal-600" />
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Engineering Transparency: Real Client Logic vs. Simulated AI Adapters
            </h3>
            <p className="text-xs text-slate-500">
              Honest architecture breakdown for hackathon technical Q&amp;A
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs">
            <p className="font-display text-sm font-bold text-emerald-900">
              Working Algorithmic Logic (Live in Browser)
            </p>
            <ul className="mt-2.5 space-y-2 text-slate-700">
              <li>
                <strong>Civic Pulse Clustering:</strong> Live Jaccard token overlap + category + ward/coordinate proximity clustering.
              </li>
              <li>
                <strong>Civic Risk Radar:</strong> Transparent 100-point rubric summing Recurrence, Unresolved Age, Trend, and Category weight.
              </li>
              <li>
                <strong>Smart WorkRoute:</strong> Real Haversine great-circle calculations (`1.28×` urban grid factor) with urgency weighting.
              </li>
              <li>
                <strong>ProofScan Image Fingerprint:</strong> Real offscreen `&lt;canvas&gt;` dimension, brightness, and 64-pixel perceptual hash duplicate check.
              </li>
              <li>
                <strong>Civic Analytics &amp; Audit Timelines:</strong> Live aggregation across shared React + `localStorage` state.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 text-xs">
            <p className="font-display text-sm font-bold text-amber-950">
              Simulated Demo Logic (API-Ready Service Boundaries)
            </p>
            <ul className="mt-2.5 space-y-2 text-slate-700">
              <li>
                <strong>ProofScan Vision Classification:</strong> Simulates visual element tags &amp; mismatch triggers (`proofScanEngine.js`); swap for Vision LLM API.
              </li>
              <li>
                <strong>Multilingual Translation (EN / HI / MR):</strong> Phrase dictionary + Devanagari detection (`multilingualEngine.js`); swap for Cloud Translate / LLM.
              </li>
              <li>
                <strong>Trust Loop Evidence Comparison:</strong> Heuristic consistency scorer (`aiService.js`); swap for multimodal before/after comparison API.
              </li>
              <li>
                <strong>Officer Copilot:</strong> Rule-based intent router over live state (`copilotEngine.js`); swap for backend RAG / LLM endpoint.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
