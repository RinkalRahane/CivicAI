import React from 'react';
import {
  Activity,
  BarChart3,
  Bot,
  BrainCircuit,
  ClipboardCheck,
  Home,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  MapPin,
  MessageSquarePlus,
  Presentation,
  Radar,
  RotateCcw,
  Route,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DEMO_ACCOUNTS, getDemoAccount } from '../../data/demoAccounts';

const NAV_ITEMS = [
  { id: 'landing', label: 'Demo Home', icon: Home, badge: 'Start' },
  { id: 'presentation', label: 'Pitch Deck', icon: Presentation, badge: 'Slides' },
  { id: 'overview', label: 'Command Overview', icon: LayoutDashboard, badge: null },
  { id: 'citizen', label: 'Citizen Portal', icon: MessageSquarePlus, badge: 'Public' },
  { id: 'officer', label: 'Officer Workspace', icon: ClipboardCheck, badge: 'Queue' },
  { id: 'copilot', label: 'Officer Copilot', icon: Bot, badge: 'AI' },
  { id: 'work-route', label: 'Smart WorkRoute', icon: Route, badge: 'Field' },
  { id: 'civic-pulse', label: 'Civic Pulse', icon: Layers, badge: 'Clusters' },
  { id: 'risk-radar', label: 'Civic Risk Radar', icon: Radar, badge: 'Indicators' },
  { id: 'trust-loop', label: 'Trust Loop', icon: ShieldCheck, badge: 'Verify' },
  { id: 'map', label: 'Interactive GIS Map', icon: MapPin, badge: 'Live' },
  { id: 'analytics', label: 'Complaint Analytics', icon: BarChart3, badge: null },
  { id: 'ai-hub', label: 'AI Engines Hub', icon: BrainCircuit, badge: '7 Modules' },
];

export default function Sidebar({
  activeView,
  onNavigate,
  userRole = 'officer',
  onSwitchRole,
  onOpenDemoLogin,
  onResetDemo,
  openCount,
  clusterCount = 0,
  highRiskCount = 0,
  trustPendingCount = 0,
  mobileOpen,
  onCloseMobile,
}) {
  const activeAccount = getDemoAccount(userRole);
  const allowedSet = new Set(activeAccount.allowedViews);
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#060E1A]/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#0A1628] text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-md shadow-teal-950/50">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-base font-bold tracking-tight text-white">CivicAI</span>
                <span className="rounded bg-teal-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-teal-300">
                  GOV 2.4
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Municipal Command System</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3.5 py-5">
          <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400/80">
            Operations &amp; Portals
          </p>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-500/20 to-teal-500/5 text-white ring-1 ring-teal-400/30'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </span>
                  {!allowedSet.has(item.id) ? (
                    <Lock className="h-3.5 w-3.5 text-slate-500" />
                  ) : item.id === 'officer' ? (
                    <span className="rounded-full bg-teal-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-300 tabular-nums">
                      {openCount}
                    </span>
                  ) : item.id === 'civic-pulse' ? (
                    <span className="rounded-full bg-teal-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-300 tabular-nums">
                      {clusterCount}
                    </span>
                  ) : item.id === 'risk-radar' ? (
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300 tabular-nums">
                      {highRiskCount}
                    </span>
                  ) : item.id === 'trust-loop' ? (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300 tabular-nums">
                      {trustPendingCount}
                    </span>
                  ) : (
                    item.badge && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isActive ? 'bg-teal-400/20 text-teal-200' : 'bg-white/5 text-slate-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )
                  )}
                </button>
              );
            })}
          </nav>

          {/* AI Engine Telemetry Card */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#11223D]/80 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-white">
                <Activity className="h-4 w-4 text-teal-400" />
                AI Mesh Readiness
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Demo Mode
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Live client-side Civic Pulse clustering + simulated adapters for Risk Radar, ProofScan, Voice AI &amp; Trust Loop.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg bg-white/5 px-2.5 py-1.5">
                <span className="block text-slate-400">Active Clusters</span>
                <span className="font-mono font-semibold text-white tabular-nums">{clusterCount}</span>
              </div>
              <div className="rounded-lg bg-white/5 px-2.5 py-1.5">
                <span className="block text-slate-400">ProofScan Sim</span>
                <span className="font-mono font-semibold text-teal-300 tabular-nums">95.2%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer 3-Role Switcher, Demo Login & Reset */}
        <div className="space-y-2.5 border-t border-white/10 p-4">
          <div className="rounded-xl bg-white/5 p-2">
            <div className="mb-1.5 flex items-center justify-between px-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Demo Persona
              </span>
              <button
                type="button"
                onClick={onOpenDemoLogin}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-300 hover:underline"
              >
                <KeyRound className="h-3 w-3" />
                Login Modal
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => onSwitchRole(acc.role)}
                  className={`rounded-lg py-1.5 text-[10px] font-semibold transition ${
                    userRole === acc.role
                      ? 'bg-teal-500 text-[#060E1A]'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  {acc.role === 'field' ? 'Field' : acc.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onResetDemo}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5 text-teal-400" />
            Reset Demo Data
          </button>
        </div>
      </aside>
    </>
  );
}
