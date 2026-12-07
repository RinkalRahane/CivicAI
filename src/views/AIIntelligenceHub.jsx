import React from 'react';
import {
  Bot,
  Camera,
  CheckCircle2,
  Code2,
  Globe2,
  Layers,
  Radar,
  Route,
  ShieldCheck,
} from 'lucide-react';

const AI_MODULES = [
  {
    name: 'Civic Pulse',
    subtitle: 'Duplicate Complaint Clustering',
    icon: Layers,
    status: 'Working Demo Engine',
    hook: 'buildCivicPulseClusters()',
    description:
      'Analyzes complaint descriptions, categories, and locations to cluster overlapping citizen reports into a shared issue group—saving field dispatches and surfacing street-level surges.',
    metrics: 'Interactive page + live linking active',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  {
    name: 'Civic Risk Radar',
    subtitle: 'Recurring Issue Detection',
    icon: Radar,
    status: 'Working Rule Engine',
    hook: 'buildRiskRadarIndicators()',
    description:
      'Evaluates cluster history, unresolved duration, trend velocity, and category weights using a transparent 100-point rubric to highlight chronic issues needing preventive work.',
    metrics: 'Interactive dashboard + score breakdown',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    name: 'ProofScan',
    subtitle: 'Image Relevance & Authenticity Check',
    icon: Camera,
    status: 'Demo Logic + Browser Check',
    hook: 'analyzeComplaintImage()',
    description:
      'Inspects uploaded photo dimensions, perceptual duplicate fingerprints, visual elements, and category relevance—flagging mismatches or reused photos with API-ready adapter structure.',
    metrics: 'Interactive in Citizen & Officer views',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    name: 'Multilingual Intelligence',
    subtitle: 'EN / HI / MR Intake & Translation',
    icon: Globe2,
    status: 'Working Simulated NLP',
    hook: 'translateAndAnalyzeComplaint()',
    description:
      'Supports citizen submissions in English, Hindi, and Marathi—classifying categories, translating tickets into English for officers, and preserving original text.',
    metrics: 'EN / HI / MR active in Citizen & Officer views',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    name: 'Resolution Trust Loop',
    subtitle: 'Dual-Verified Closure',
    icon: ShieldCheck,
    status: 'Working Workflow + Sim AI',
    hook: 'compareBeforeAfterEvidence()',
    description:
      'Officers submit completion notes and after-photos, simulated AI compares before/after evidence consistency, and citizens confirm or reopen issues with a full audit timeline.',
    metrics: 'Verification dashboard + reopen loop active',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    name: 'Smart WorkRoute',
    subtitle: 'Field Dispatch Visit Optimizer',
    icon: Route,
    status: 'Working Haversine Engine',
    hook: 'optimizeWorkRoute()',
    description:
      'Batches assigned complaints into geographic ward zones and sequences visits using Haversine coordinates and priority weights to minimize travel distance.',
    metrics: 'Interactive route map + itinerary active',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  {
    name: 'Officer Copilot',
    subtitle: 'Decision Support & Briefings',
    icon: Bot,
    status: 'Working Simulated Assistant',
    hook: 'askOfficerCopilot()',
    description:
      'Answers questions from live CivicAI state, explains Risk Radar scores, generates daily briefings, and drafts copyable reports requiring officer review.',
    metrics: 'Interactive chat + draft reports active',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
];

export default function AIIntelligenceHub({ onNavigate }) {
  return (
    <div className="space-y-6">
      {/* Architecture Banner */}
      <div className="rounded-2xl bg-[#0A1628] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-teal-300">
              <Code2 className="h-3.5 w-3.5" />
              src/services/aiService.js
            </span>
            <h2 className="mt-3 font-display text-xl font-bold text-white">
              Clean, Backend-Ready AI Service Layer
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Every AI capability in CivicAI is isolated inside async service functions in{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-teal-300">
                src/services/aiService.js
              </code>
              . You can test the entire UI today with realistic simulations and swap in your FastAPI,
              OpenAI, or Gemini endpoints whenever your backend is ready.
            </p>
          </div>
          <button
            onClick={() => onNavigate('citizen')}
            className="shrink-0 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-semibold text-[#060E1A] transition hover:bg-teal-400"
          >
            Test AI Intake in Citizen Portal
          </button>
        </div>
      </div>

      {/* 5 AI Engine Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {AI_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-teal-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A1628] text-teal-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${mod.badgeClass}`}>
                    <CheckCircle2 className="h-3 w-3" />
                    {mod.status}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-base font-bold text-slate-900">{mod.name}</h3>
                <p className="text-xs font-medium text-teal-700">{mod.subtitle}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{mod.description}</p>
              </div>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Service Hook:</span>
                  <code className="rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-800">
                    {mod.hook}
                  </code>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Impact:</span>
                  <span className="font-semibold text-emerald-700">{mod.metrics}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

