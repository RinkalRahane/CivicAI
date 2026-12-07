import React, { useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  FileText,
  Info,
  Layers,
  Loader2,
  Radar,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { askOfficerCopilot } from '../services/copilotEngine';

const QUICK_PROMPTS = [
  'Summarize current complaint backlog and affected areas',
  'Generate daily briefing summary',
  'Why are top issues marked high risk or critical?',
  'Summarize active Civic Pulse clusters',
  'Show reopened & verification cases in Trust Loop',
  'Suggest practical next steps for officers',
];

export default function OfficerCopilotView({
  complaints,
  clusters,
  riskIndicators,
  routePlan,
  onSelectComplaintById,
  onOpenCluster,
  onNavigate,
}) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const openCount = complaints.filter((c) => c.status !== 'Resolved').length;
  const criticalCount = complaints.filter(
    (c) => c.priority === 'Critical' && c.status !== 'Resolved'
  ).length;
  const flaggedCount = complaints.filter(
    (c) => c.status === 'Reopened' || c.status === 'Review Requested'
  ).length;

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      timestamp: 'Session Ready',
      data: {
        isSimulated: true,
        title: 'CivicAI Officer Copilot Ready (Simulated Rule Engine)',
        summary: `Connected to live project state: ${openCount} open complaints (${criticalCount} Critical), ${clusters.length} Civic Pulse clusters, ${riskIndicators.length} Risk Radar indicators, and ${flaggedCount} reopened/flagged case(s).`,
        highlights: [
          'Ask about backlog bottlenecks, specific ticket IDs (e.g., CIV-2026-4812), or clusters (e.g., PULSE-NG-09).',
          'Generate a daily operations briefing or copyable draft report for municipal review.',
        ],
        suggestions: [
          'All recommendations require human officer review—Copilot never modifies tickets automatically.',
        ],
        links: [
          { type: 'view', id: 'officer', label: 'Officer Workspace' },
          { type: 'view', id: 'risk-radar', label: 'Civic Risk Radar' },
          { type: 'view', id: 'trust-loop', label: 'Trust Loop' },
        ],
      },
    },
  ]);

  const sendPrompt = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const reply = await askOfficerCopilot({
      query: trimmed,
      complaints,
      clusters,
      riskIndicators,
      routePlan,
    });

    const botMsg = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      data: reply,
    };

    setMessages((prev) => [...prev, botMsg]);
    setLoading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const handleLinkClick = (link) => {
    if (link.type === 'complaint') onSelectComplaintById(link.id);
    else if (link.type === 'cluster') onOpenCluster(link.id);
    else if (link.type === 'view') onNavigate(link.id);
  };

  const handleCopyDraft = async (msgId, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#0A1628] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-teal-300">
                <Bot className="h-3.5 w-3.5" />
                OFFICER COPILOT
              </span>
              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                Simulated AI Assistant (Reads Live Project State)
              </span>
            </div>
            <h2 className="mt-3 font-display text-xl font-bold text-white">
              Municipal Decision Support, Risk Explanations &amp; Briefing Generator
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Query live complaint queues, Civic Pulse clusters, Risk Radar scores, and Trust Loop
              histories. Copilot generates reviewable insights and draft memos without taking
              autonomous actions.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => sendPrompt('Generate daily briefing summary')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-semibold text-[#060E1A] transition hover:bg-teal-400"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Daily Briefing
            </button>
            <button
              type="button"
              onClick={() => sendPrompt('Draft short municipal operations report')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              <FileText className="h-3.5 w-3.5 text-teal-300" />
              Draft Report
            </button>
          </div>
        </div>
      </div>

      {/* Main Chat + Live Context Sidebar */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Chat Column */}
        <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-xs xl:col-span-8">
          {/* Quick Prompts Bar */}
          <div className="border-b border-slate-100 px-5 py-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Quick Officer Prompts
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => sendPrompt(prompt)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-teal-400 hover:bg-teal-50/50 hover:text-teal-800 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Thread */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5" style={{ maxHeight: '560px' }}>
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end gap-2.5">
                    <div className="max-w-xl rounded-2xl rounded-tr-sm bg-[#0A1628] px-4 py-3 text-xs text-white shadow-xs">
                      <p className="leading-relaxed">{msg.text}</p>
                      <span className="mt-1 block text-right font-mono text-[10px] text-slate-400">
                        {msg.timestamp}
                      </span>
                    </div>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                      <User className="h-4 w-4" />
                    </div>
                  </div>
                );
              }

              const d = msg.data;
              return (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-sm border border-slate-200/90 bg-slate-50/70 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-slate-900">{d.title}</h3>
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200">
                          Simulated AI
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">{msg.timestamp}</span>
                    </div>

                    <p className="leading-relaxed text-slate-700">{d.summary}</p>

                    {d.highlights?.length > 0 && (
                      <ul className="space-y-1.5 rounded-xl border border-slate-200/70 bg-white p-3">
                        {d.highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-2 text-[11px] text-slate-700">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {d.suggestions?.length > 0 && (
                      <div className="rounded-xl border border-teal-200/80 bg-teal-50/60 p-3">
                        <p className="font-semibold text-teal-900">
                          Suggested Officer Next Steps (Review Required)
                        </p>
                        <ul className="mt-1.5 space-y-1">
                          {d.suggestions.map((s, i) => (
                            <li key={i} className="text-[11px] text-teal-950">
                              • {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Editable / Copyable Draft Report */}
                    {d.draftReport && (
                      <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-900">
                            <FileText className="h-3.5 w-3.5 text-teal-600" />
                            Reviewable Draft Report
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyDraft(msg.id, d.draftReport)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0A1628] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#11223D]"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3 w-3 text-teal-400" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 text-teal-400" />
                                Copy Report
                              </>
                            )}
                          </button>
                        </div>
                        <textarea
                          readOnly
                          rows={10}
                          value={d.draftReport}
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] leading-relaxed text-slate-800 focus:outline-none"
                        />
                      </div>
                    )}

                    {/* Clickable Deep Links */}
                    {d.links?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          Open:
                        </span>
                        {d.links.map((lk, idx) => (
                          <button
                            key={`${lk.type}-${lk.id}-${idx}`}
                            type="button"
                            onClick={() => handleLinkClick(lk)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-teal-700 transition hover:border-teal-400 hover:bg-teal-50"
                          >
                            {lk.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs font-medium text-teal-700">
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing live complaints, clusters, and Risk Radar indicators...
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="border-t border-slate-100 p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about backlog, PULSE-NG-09, CIV-2026-4812, high-risk wards, or request a draft briefing..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Ask Copilot
              </button>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400">
              <Info className="h-3 w-3 shrink-0" />
              Responsible AI guard: Copilot provides reviewable decision support using simulated
              rule-based logic in <code className="font-mono">src/services/copilotEngine.js</code> and
              never executes dispatches or closures automatically.
            </p>
          </form>
        </div>

        {/* Right Column: Live Context Inspector */}
        <div className="space-y-4 xl:col-span-4">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Live Data Connected to Copilot
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Click any item below to ask Copilot for a detailed breakdown
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                  <Layers className="h-3.5 w-3.5 text-teal-600" />
                  Civic Pulse Clusters ({clusters.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {clusters.map((cl) => (
                    <button
                      key={cl.id}
                      type="button"
                      onClick={() => sendPrompt(`Explain cluster ${cl.id}`)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-teal-700 hover:border-teal-400 hover:bg-teal-50"
                    >
                      {cl.id} ({cl.reportCount})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                  <Radar className="h-3.5 w-3.5 text-amber-600" />
                  Top Risk Radar Indicators
                </span>
                <div className="space-y-1.5">
                  {riskIndicators.slice(0, 3).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => sendPrompt(`Why is ${r.ward} marked ${r.riskLevel} risk?`)}
                      className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-[11px] hover:border-amber-300 hover:bg-amber-50/40"
                    >
                      <span className="truncate pr-2 font-semibold text-slate-800">{r.wardName}</span>
                      <span className="shrink-0 font-mono font-bold text-amber-700">
                        {r.riskScore}/100
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Ask About Urgent / Reopened Tickets
                </span>
                <div className="space-y-1.5">
                  {complaints
                    .filter((c) => c.priority === 'Critical' || c.status === 'Reopened')
                    .slice(0, 4)
                    .map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => sendPrompt(`Why is ${t.id} high priority and what should we do next?`)}
                        className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-[11px] hover:border-teal-400"
                      >
                        <span className="truncate pr-2 font-medium text-slate-800">
                          <strong className="font-mono text-teal-700">{t.id}</strong> {t.title}
                        </span>
                        <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                          {t.status}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
