import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Camera,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Cpu,
  Database,
  Globe2,
  Layers,
  MapPin,
  Presentation,
  Radar,
  Route,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';

const SECTIONS = [
  { id: 'problem', num: '01', label: 'Problem Statement' },
  { id: 'solution', num: '02', label: 'Our Solution' },
  { id: 'innovation', num: '03', label: 'Unique Innovation' },
  { id: 'workflow', num: '04', label: 'Automation Workflow' },
  { id: 'tech', num: '05', label: 'Technology Stack' },
  { id: 'impact', num: '06', label: 'Real-World Impact' },
  { id: 'future', num: '07', label: 'Future Scope' },
];

export default function PresentationView({ onNavigate, onSwitchRole }) {
  const [deckMode, setDeckMode] = useState('scroll'); // 'scroll' | 'slide'
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const isVisible = (idx) => deckMode === 'scroll' || activeSlideIdx === idx;

  const jumpToModule = (view, role = null) => {
    if (role) onSwitchRole(role);
    onNavigate(view);
  };

  return (
    <div className="space-y-6">
      {/* Sticky Pitch Deck Control Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-[#0A1628] p-5 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-teal-300">
                <Presentation className="h-3.5 w-3.5" />
                HOMINGO AUTOMATION • 3–5 MIN PITCH DECK
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                Actual Implemented Architecture (No Inflated Metrics)
              </span>
            </div>
            <h2 className="mt-2.5 font-display text-xl font-bold text-white sm:text-2xl">
              CivicAI — Intelligent Civic Grievance &amp; Resolution System
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-white/15 bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setDeckMode('scroll')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  deckMode === 'scroll' ? 'bg-teal-500 text-[#060E1A]' : 'text-slate-300 hover:text-white'
                }`}
              >
                Full Deck
              </button>
              <button
                type="button"
                onClick={() => setDeckMode('slide')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  deckMode === 'slide' ? 'bg-teal-500 text-[#060E1A]' : 'text-slate-300 hover:text-white'
                }`}
              >
                Slide-by-Slide
              </button>
            </div>

            <button
              type="button"
              onClick={() => jumpToModule('landing')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              Open Live Demo Hub
              <ArrowRight className="h-3.5 w-3.5 text-teal-300" />
            </button>
          </div>
        </div>

        {/* Section Navigator Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-4">
          {SECTIONS.map((sec, idx) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                setActiveSlideIdx(idx);
                if (deckMode === 'scroll') {
                  document.getElementById(`pitch-${sec.id}`)?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                deckMode === 'slide' && activeSlideIdx === idx
                  ? 'bg-teal-500 text-[#060E1A]'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="mr-1 font-mono opacity-75">{sec.num}</span>
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* 01. PROBLEM STATEMENT */}
      {isVisible(0) && (
        <section
          id="pitch-problem"
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600">
            <AlertTriangle className="h-4 w-4" />
            01 • Problem Statement
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Why Traditional Municipal Grievance Portals Break Down
          </h3>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            City helplines and legacy complaint forms collect isolated text rows without spatial
            context, evidence checks, or closure accountability—creating operational drag across every
            department.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: 'Duplicate Ticket Flooding',
                detail:
                  'Multiple citizens report the same pothole or pipe burst separately, causing redundant triage and wasted crew dispatches.',
              },
              {
                title: 'Blind Priority & Recurrence',
                detail:
                  'Chronically failing streets are treated as one-off tickets instead of surfacing underlying infrastructure risk.',
              },
              {
                title: 'Unverified & Premature Closures',
                detail:
                  'Tickets are marked "Resolved" internally without before/after photo checks or citizen confirmation.',
              },
              {
                title: 'Language & Routing Friction',
                detail:
                  'Citizens prefer regional languages (Hindi, Marathi) while officer workflows require structured English records.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4"
              >
                <h4 className="font-display text-sm font-bold text-slate-900">{item.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 02. OUR SOLUTION */}
      {isVisible(1) && (
        <section
          id="pitch-solution"
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
            <Sparkles className="h-4 w-4" />
            02 • Our Solution
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Unified Complaint-to-Verified-Resolution Automation
          </h3>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            CivicAI connects <strong>Citizens</strong>, <strong>Municipal Officers</strong>, and{' '}
            <strong>Field Workers</strong> on a single shared state ledger—automating intake
            translation, photo checks, duplicate clustering, risk scoring, route ordering, and
            citizen-verified closure.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                <Users className="h-4.5 w-4.5 text-teal-600" />
                Citizen Intake Layer
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Submit in English, Hindi, or Marathi with photo evidence. Live ProofScan and Civic
                Pulse checks run before the ticket enters the queue.
              </p>
              <button
                type="button"
                onClick={() => jumpToModule('citizen', 'citizen')}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                Try Citizen Portal <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#0A1628] p-5 text-white">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
                <ShieldCheck className="h-4.5 w-4.5 text-teal-400" />
                Municipal Command Layer
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Officers work in English with preserved original text, inspect consolidated clusters,
                prioritize via transparent Risk Radar scores, and query Officer Copilot.
              </p>
              <button
                type="button"
                onClick={() => jumpToModule('officer', 'officer')}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:underline"
              >
                Open Officer Workspace <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                <Wrench className="h-4.5 w-4.5 text-teal-600" />
                Field &amp; Trust Closure Layer
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Field crews follow ward-batched Smart WorkRoute stops and submit completion notes
                plus after-photos; citizens confirm or reopen in Resolution Trust Loop.
              </p>
              <button
                type="button"
                onClick={() => jumpToModule('work-route', 'field')}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                Open Smart WorkRoute <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 03. UNIQUE INNOVATION */}
      {isVisible(2) && (
        <section
          id="pitch-innovation"
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
            <Layers className="h-4 w-4" />
            03 • Unique Innovation
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Four Core Pillars + Field &amp; Copilot Automation
          </h3>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                  <Layers className="h-5 w-5 text-teal-600" />
                  Civic Pulse
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  Working Client Engine
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Matches complaint categories, stopword-filtered Jaccard description similarity, and
                ward/coordinate proximity to suggest linking duplicates into shared issue clusters.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                  <Radar className="h-5 w-5 text-amber-600" />
                  Civic Risk Radar
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  Working Rule Rubric
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Scores recurring problem corridors out of 100 using an explainable 4-factor formula
                (Recurrence 35 + Unresolved Age 25 + Trend 20 + Category Hazard 20) as a decision
                indicator, not a prediction of certainty.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                  <Camera className="h-5 w-5 text-sky-600" />
                  ProofScan AI
                </span>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                  Canvas Hash + Simulated Vision
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Runs real browser `&lt;canvas&gt;` dimension, brightness, and 64-pixel perceptual
                fingerprinting to catch reused photos, paired with simulated category-relevance
                checks ready for a Vision API.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Resolution Trust Loop
                </span>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                  Workflow + Simulated Comparison
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Displays original complaint vs. officer completion notes and after-photo side-by-side,
                simulates consistency checks, lets citizens confirm or reopen issues, and keeps a
                full audit timeline.
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <Route className="h-5 w-5 shrink-0 text-teal-600" />
              <div>
                <strong className="text-slate-900">Smart WorkRoute:</strong>{' '}
                <span className="text-slate-600">
                  Haversine + urgency visit sequencing grouped by municipal ward.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <Bot className="h-5 w-5 shrink-0 text-teal-600" />
              <div>
                <strong className="text-slate-900">Officer Copilot:</strong>{' '}
                <span className="text-slate-600">
                  Simulated live-state assistant for risk explanations, daily briefings, and draft reports.
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 04. AUTOMATION WORKFLOW DIAGRAM */}
      {isVisible(3) && (
        <section
          id="pitch-workflow"
          className="rounded-2xl border border-slate-200/90 bg-[#0A1628] p-6 text-white shadow-xs sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300">
            <Route className="h-4 w-4" />
            04 • End-to-End Automation Workflow
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-white">
            From Multilingual Citizen Report to Dual-Verified Resolution
          </h3>

          {/* Interactive SVG Flow Diagram */}
          <div className="mt-6 overflow-x-auto pb-2">
            <svg viewBox="0 0 1020 120" className="min-w-[820px] w-full">
              {[0, 1, 2, 3, 4].map((i) => (
                <line
                  key={i}
                  x1={155 + i * 170}
                  y1="60"
                  x2={185 + i * 170}
                  y2="60"
                  stroke="#14b8a6"
                  strokeWidth="2.5"
                  strokeDasharray="4 3"
                />
              ))}
              {[
                { title: '1. Citizen Intake', sub: 'EN/HI/MR + Photo', x: 10 },
                { title: '2. ProofScan + NLP', sub: 'Check & Translate', x: 180 },
                { title: '3. Civic Pulse', sub: 'Cluster Duplicates', x: 350 },
                { title: '4. Officer & Radar', sub: 'Triage & Risk Score', x: 520 },
                { title: '5. Smart WorkRoute', sub: 'Field Repair + Proof', x: 690 },
                { title: '6. Trust Loop', sub: 'Citizen Sign-Off', x: 860 },
              ].map((node) => (
                <g key={node.title}>
                  <rect
                    x={node.x}
                    y="18"
                    width="150"
                    height="84"
                    rx="14"
                    fill="#11223d"
                    stroke="#2dd4bf"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                  <text
                    x={node.x + 75}
                    y="54"
                    textAnchor="middle"
                    className="fill-white font-display text-[12px] font-bold"
                  >
                    {node.title}
                  </text>
                  <text
                    x={node.x + 75}
                    y="75"
                    textAnchor="middle"
                    className="fill-teal-300 font-mono text-[10px]"
                  >
                    {node.sub}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => jumpToModule('citizen', 'citizen')}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-left text-xs transition hover:bg-white/10"
            >
              <span className="font-mono text-[10px] text-teal-300">LIVE STAGE 1–2</span>
              <span className="mt-0.5 block font-bold text-white">Citizen Portal + ProofScan</span>
            </button>
            <button
              type="button"
              onClick={() => jumpToModule('civic-pulse', 'officer')}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-left text-xs transition hover:bg-white/10"
            >
              <span className="font-mono text-[10px] text-teal-300">LIVE STAGE 3–4</span>
              <span className="mt-0.5 block font-bold text-white">Civic Pulse + Officer &amp; Radar</span>
            </button>
            <button
              type="button"
              onClick={() => jumpToModule('trust-loop', 'citizen')}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-left text-xs transition hover:bg-white/10"
            >
              <span className="font-mono text-[10px] text-teal-300">LIVE STAGE 5–6</span>
              <span className="mt-0.5 block font-bold text-white">WorkRoute + Trust Loop Closure</span>
            </button>
          </div>
        </section>
      )}

      {/* 05. TECHNOLOGY STACK */}
      {isVisible(4) && (
        <section
          id="pitch-tech"
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
            <Cpu className="h-4 w-4" />
            05 • Technology Stack (Implemented vs. Planned Production Layer)
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Actual Project Stack &amp; Service Boundaries
          </h3>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 p-5 text-xs">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                <Globe2 className="h-4.5 w-4.5 text-teal-600" />
                Frontend UI &amp; Visualization
              </div>
              <ul className="mt-3 space-y-1.5 text-slate-600">
                <li>• <strong>React 19.3</strong> + <strong>Vite 8.4</strong></li>
                <li>• <strong>Tailwind CSS v4.3</strong> (`@tailwindcss/vite`)</li>
                <li>• <strong>Lucide React</strong> icons + custom SVG trend &amp; hotspot charts</li>
                <li>• <strong>oxlint</strong> + Node `node --test` integration suite</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 p-5 text-xs">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                <Database className="h-4.5 w-4.5 text-teal-600" />
                State, Persistence &amp; Backend
              </div>
              <ul className="mt-3 space-y-1.5 text-slate-600">
                <li>• <strong>Current:</strong> Shared React state + `localStorage` (`storageService.js`)</li>
                <li>• <strong>Current:</strong> Synthetic municipal dataset (`mockComplaints.js`)</li>
                <li>• <strong>Production Target:</strong> REST/FastAPI backend + PostgreSQL/PostGIS (not yet connected)</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 p-5 text-xs">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                <MapPin className="h-4.5 w-4.5 text-teal-600" />
                AI Logic &amp; GIS Mapping
              </div>
              <ul className="mt-3 space-y-1.5 text-slate-600">
                <li>• <strong>Working:</strong> Jaccard clustering, 100-pt Risk Radar, Haversine WorkRoute, `&lt;canvas&gt;` image hashing</li>
                <li>• <strong>Simulated:</strong> ProofScan vision tags, EN/HI/MR translation, Trust Loop comparison, Officer Copilot</li>
                <li>• <strong>Mapping:</strong> Custom SVG GIS ward grid (swap for OSRM/Leaflet in prod)</li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* 06. REAL-WORLD IMPACT */}
      {isVisible(5) && (
        <section
          id="pitch-impact"
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
            <CheckCircle2 className="h-4 w-4" />
            06 • Real-World Impact
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Value Delivered Across Every Municipal Stakeholder
          </h3>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                role: 'For Citizens',
                points: [
                  'File issues in English, Hindi, or Marathi without navigating department jargon.',
                  'See instant feedback if neighbors already reported the same street issue.',
                  'Hold final verification power via Trust Loop—reopen unresolved repairs with evidence.',
                ],
              },
              {
                role: 'For Municipal Officers',
                points: [
                  'Eliminate duplicate dispatch clutter through Civic Pulse clustering.',
                  'Understand why high-risk zones need preventive work via explainable Risk Radar scores.',
                  'Review English translations alongside preserved regional text and generate briefings fast.',
                ],
              },
              {
                role: 'For Field Workers',
                points: [
                  'Follow ward-batched Smart WorkRoute visit sequences instead of ad-hoc zig-zagging.',
                  'Update job progress and upload completion notes + after-photos in one flow.',
                  'Build verifiable proof of completed field work to close tickets cleanly.',
                ],
              },
            ].map((card) => (
              <div
                key={card.role}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5"
              >
                <h4 className="font-display text-base font-bold text-slate-900">{card.role}</h4>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 07. FUTURE SCOPE */}
      {isVisible(6) && (
        <section
          id="pitch-future"
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
            <Cloud className="h-4 w-4" />
            07 • Future Scope &amp; Municipal Integrations
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Path from Hackathon Prototype to City-Scale Deployment
          </h3>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: 'PostgreSQL / PostGIS + API',
                desc: 'Replace localStorage with a FastAPI/Node backend, persistent spatial indexing, and municipal ERP/311 webhooks.',
              },
              {
                title: 'Live Vision & LLM Proxy',
                desc: 'Wire ProofScan, Trust Loop comparison, and Officer Copilot through server-side Vision/RAG APIs without exposing keys.',
              },
              {
                title: 'Road-Network Routing & GIS',
                desc: 'Integrate OSRM or Google Routes API and live map tiles (Mapbox/Leaflet) for turn-by-turn crew navigation.',
              },
              {
                title: 'WhatsApp & Voice IVR Channels',
                desc: 'Connect regional speech-to-text (ASR) and messaging bots so citizens report directly over WhatsApp or phone calls.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <h4 className="font-display text-sm font-bold text-slate-900">{item.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Slide Mode Footer Navigation */}
      {deckMode === 'slide' && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-xs">
          <button
            type="button"
            disabled={activeSlideIdx === 0}
            onClick={() => setActiveSlideIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Previous Slide
          </button>
          <span className="font-mono text-xs font-semibold text-slate-500">
            Slide {activeSlideIdx + 1} / {SECTIONS.length} — {SECTIONS[activeSlideIdx].label}
          </span>
          <button
            type="button"
            disabled={activeSlideIdx === SECTIONS.length - 1}
            onClick={() => setActiveSlideIdx((i) => Math.min(SECTIONS.length - 1, i + 1))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#11223D] disabled:opacity-40"
          >
            Next Slide
            <ArrowRight className="h-3.5 w-3.5 text-teal-400" />
          </button>
        </div>
      )}
    </div>
  );
}
