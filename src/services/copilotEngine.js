/**
 * Officer Copilot — Data-Driven Rule-Based Assistant (Simulated AI / API-Ready)
 * ----------------------------------------------------------------------------
 * Reads live CivicAI complaints, Civic Pulse clusters, Civic Risk Radar
 * indicators, and Smart WorkRoute metrics to answer municipal officer queries,
 * explain priorities/risks, generate daily briefings, and draft reviewable
 * reports. Does NOT automatically mutate any complaint state.
 *
 * To connect a real LLM/RAG endpoint later: replace `buildRuleBasedCopilotReply()`
 * with `fetch('/api/ai/copilot', { method: 'POST', body: JSON.stringify(...) })`.
 */

import { CATEGORIES } from '../data/mockComplaints.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildDailyBriefingDraft({ complaints, clusters, riskIndicators, routePlan }) {
  const today = new Date().toISOString().slice(0, 10);
  const open = complaints.filter((c) => c.status !== 'Resolved');
  const critical = open.filter((c) => c.priority === 'Critical');
  const reopened = complaints.filter(
    (c) => c.status === 'Reopened' || c.status === 'Review Requested'
  );
  const awaiting = complaints.filter((c) => c.status === 'Awaiting Verification');
  const resolved = complaints.filter((c) => c.status === 'Resolved');

  const topRisk = riskIndicators[0];
  const topCluster = clusters[0];

  return [
    `CIVICAI MUNICIPAL DAILY OPERATIONS BRIEFING — ${today}`,
    `Prepared for Officer Review (Simulated AI Summary)`,
    ``,
    `1. QUEUE SNAPSHOT`,
    `- Active Open Complaints: ${open.length} (${critical.length} Critical priority)`,
    `- Civic Pulse Active Clusters: ${clusters.length} (${clusters.reduce((s, c) => s + c.dispatchesSaved, 0)} duplicate dispatches avoided)`,
    `- Trust Loop Status: ${awaiting.length} awaiting citizen sign-off | ${reopened.length} reopened/flagged | ${resolved.length} verified closed`,
    ``,
    `2. URGENT ATTENTION ITEMS`,
    ...(critical.length > 0
      ? critical.map(
          (c) =>
            `- [${c.id}] ${c.title} — ${c.location} (${c.ward}) | SLA: ${c.slaRemaining} | Officer: ${c.assignedOfficer}`
        )
      : ['- No critical priority tickets open.']),
    ...(reopened.length > 0
      ? reopened.map(
          (c) =>
            `- [REOPENED ${c.id}] ${c.title} — Feedback: "${c.trustLoop?.citizenFeedback || 'Citizen requested follow-up'}"`
        )
      : []),
    ``,
    `3. TOP RECURRING RISK & CLUSTER`,
    topCluster
      ? `- Leading Cluster: ${topCluster.id} (${topCluster.reportCount} linked reports) at ${topCluster.affectedArea}`
      : `- No active multi-report clusters.`,
    topRisk
      ? `- Highest Risk Indicator: ${topRisk.title} (${topRisk.riskScore}/100, ${topRisk.riskLevel}) — Recommended action: ${topRisk.preventiveActions[0]}`
      : '',
    routePlan?.metrics?.totalStops
      ? `- Smart WorkRoute Plan: ${routePlan.metrics.totalStops} active stops across ${routePlan.metrics.zoneCount} zones (~${routePlan.metrics.optimizedDistanceKm} km est., saving ${routePlan.metrics.savingsPct}% travel).`
      : '',
    ``,
    `Note: Please review and verify figures before external distribution.`,
  ]
    .filter(Boolean)
    .join('\n');
}

function findMentionedEntity(q, complaints, clusters, riskIndicators) {
  const ticket = complaints.find((c) => q.includes(c.id.toLowerCase()));
  if (ticket) return { type: 'ticket', item: ticket };

  const cluster = clusters.find((cl) => q.includes(cl.id.toLowerCase()));
  if (cluster) return { type: 'cluster', item: cluster };

  const wardHit = riskIndicators.find(
    (r) =>
      q.includes(r.ward.toLowerCase()) ||
      q.includes(r.wardName.toLowerCase().split(' ')[0])
  );
  if (wardHit) return { type: 'risk', item: wardHit };

  return null;
}

export async function askOfficerCopilot({
  query,
  complaints = [],
  clusters = [],
  riskIndicators = [],
  routePlan = null,
}) {
  await delay(380);

  const q = query.trim().toLowerCase();
  const open = complaints.filter((c) => c.status !== 'Resolved');
  const critical = open.filter((c) => c.priority === 'Critical');
  const reopened = complaints.filter(
    (c) => c.status === 'Reopened' || c.status === 'Review Requested'
  );
  const awaiting = complaints.filter((c) => c.status === 'Awaiting Verification');
  const resolved = complaints.filter((c) => c.status === 'Resolved');

  const entity = findMentionedEntity(q, complaints, clusters, riskIndicators);

  // 1. Draft Report or Daily Briefing
  if (
    q.includes('brief') ||
    q.includes('daily') ||
    q.includes('draft') ||
    q.includes('report') ||
    q.includes('memo')
  ) {
    const draftText = buildDailyBriefingDraft({
      complaints,
      clusters,
      riskIndicators,
      routePlan,
    });

    const links = [
      { type: 'view', id: 'officer', label: 'Officer Workspace' },
      { type: 'view', id: 'trust-loop', label: 'Trust Loop Ledger' },
      { type: 'view', id: 'risk-radar', label: 'Civic Risk Radar' },
      ...critical.slice(0, 2).map((c) => ({
        type: 'complaint',
        id: c.id,
        label: `${c.id} (${c.priority})`,
      })),
    ];

    return {
      isSimulated: true,
      title: q.includes('draft') || q.includes('report')
        ? 'Reviewable Draft Operations Report'
        : 'Daily Municipal Operations Briefing',
      summary: `Generated from live CivicAI state: ${open.length} open complaints (${critical.length} Critical), ${clusters.length} active clusters, ${reopened.length} reopened/flagged case(s), and ${resolved.length} verified closures.`,
      highlights: [
        `Urgent Backlog: ${critical.length} critical tickets require immediate SLA tracking.`,
        `Civic Pulse Savings: ${clusters.reduce((s, c) => s + c.dispatchesSaved, 0)} redundant field trips prevented across ${clusters.length} clusters.`,
        `Trust Loop Audit: ${awaiting.length} case(s) awaiting citizen sign-off and ${reopened.length} reopened for follow-up.`,
      ],
      suggestions: [
        'Review the critical SLA tickets below before dispatching secondary crews.',
        'Prioritize any reopened Trust Loop case to prevent repeat citizen escalations.',
        'Use Smart WorkRoute to batch Northgate and Harbor Tech stops into single corridor runs.',
      ],
      draftReport: draftText,
      links,
    };
  }

  // 2. Specific Ticket, Cluster, or Ward Explanation ("Why high priority / high risk?")
  if (entity) {
    if (entity.type === 'ticket') {
      const t = entity.item;
      const relatedCluster = clusters.find((cl) => cl.id === t.clusterId);
      const relatedRisk = riskIndicators.find((r) => r.clusterId === t.clusterId || r.ticketId === t.id);

      return {
        isSimulated: true,
        title: `Diagnostic Explanation: ${t.id}`,
        summary: `"${t.title}" is currently marked ${t.priority} priority (${t.status}) in ${t.wardName}.`,
        highlights: [
          `Location & Reporter: ${t.location} • Reported by ${t.citizenName} (${t.reportedAt}).`,
          `ProofScan Signal: ${t.proofScan?.confidence ?? 90}% relevance, severity ${t.proofScan?.severityScore ?? 8}/10 (${t.proofScan?.detectedIssue || 'Visual issue logged'}).`,
          relatedCluster
            ? `Cluster Amplification: Linked to ${relatedCluster.id} with ${relatedCluster.reportCount} citizen reports.`
            : 'Cluster Status: Currently tracked as a standalone complaint.',
          relatedRisk
            ? `Risk Radar Score: ${relatedRisk.riskScore}/100 (${relatedRisk.riskLevel}) — ${relatedRisk.reasonSummary}`
            : `SLA Timer: ${t.slaRemaining}.`,
        ],
        suggestions: [
          t.status === 'Reopened'
            ? 'Review citizen feedback and dispatch crew for physical root-cause repair rather than temporary patch.'
            : `Confirm crew assignment (${t.assignedOfficer}) and inspect ProofScan evidence before dispatch.`,
          relatedCluster
            ? `Coordinate repair as a single master intervention for cluster ${relatedCluster.id}.`
            : 'Log completion notes and an after-photo in Trust Loop once field work finishes.',
        ],
        links: [
          { type: 'complaint', id: t.id, label: `Inspect ${t.id}` },
          ...(relatedCluster
            ? [{ type: 'cluster', id: relatedCluster.id, label: `Open ${relatedCluster.id}` }]
            : []),
          { type: 'view', id: 'work-route', label: 'View in Smart WorkRoute' },
        ],
      };
    }

    if (entity.type === 'cluster') {
      const cl = entity.item;
      const risk = riskIndicators.find((r) => r.clusterId === cl.id);
      return {
        isSimulated: true,
        title: `Cluster Analysis: ${cl.id}`,
        summary: `${cl.id} consolidates ${cl.reportCount} related ${cl.category} complaints around ${cl.affectedArea}, saving ${cl.dispatchesSaved} duplicate crew dispatch(es).`,
        highlights: [
          `Severity & Trend: ${cl.severity} severity • ${cl.trend.label} (${cl.similarityScore}% semantic/location match).`,
          risk
            ? `Risk Radar Indicator: ${risk.riskScore}/100 (${risk.riskLevel}) — ${risk.scoreBreakdown.map((b) => `${b.factor}: ${b.points}/${b.max}`).join(', ')}.`
            : `Assigned Lead: ${cl.assignedOfficer}.`,
          `Linked Tickets: ${cl.linkedComplaints.map((m) => m.id).join(', ')}.`,
        ],
        suggestions: risk
          ? risk.preventiveActions
          : [
              `Dispatch one consolidated crew under ${cl.assignedOfficer} to resolve all ${cl.reportCount} reports together.`,
            ],
        links: [
          { type: 'cluster', id: cl.id, label: `Open ${cl.id} in Civic Pulse` },
          { type: 'view', id: 'risk-radar', label: 'Inspect Risk Radar' },
          ...cl.linkedComplaints.slice(0, 2).map((m) => ({
            type: 'complaint',
            id: m.id,
            label: m.id,
          })),
        ],
      };
    }

    if (entity.type === 'risk') {
      const r = entity.item;
      return {
        isSimulated: true,
        title: `Why ${r.wardName} Scored ${r.riskScore}/100 (${r.riskLevel} Indicator)`,
        summary: r.reasonSummary,
        highlights: r.scoreBreakdown.map((b) => `${b.factor}: ${b.points}/${b.max} pts (${b.detail})`),
        suggestions: r.preventiveActions,
        links: [
          { type: 'view', id: 'risk-radar', label: 'Open Civic Risk Radar' },
          ...(r.clusterId
            ? [{ type: 'cluster', id: r.clusterId, label: `Linked Cluster ${r.clusterId}` }]
            : []),
        ],
      };
    }
  }

  // 3. Why High Priority / Risk Radar Explanation (General)
  if (q.includes('why') || q.includes('risk') || q.includes('recurring') || q.includes('radar')) {
    const topRisks = riskIndicators.slice(0, 3);
    return {
      isSimulated: true,
      title: 'Why Top Issues Are Marked High Risk / High Priority',
      summary: `Civic Risk Radar scores issues out of 100 using Recurrence (35), Unresolved Age (25), Trend Velocity (20), and Category Hazard (20). Currently ${topRisks.length} priority corridors are highlighted:`,
      highlights: topRisks.map(
        (r) =>
          `${r.ward} (${r.riskScore}/100 • ${r.riskLevel}): ${r.recurrencePattern} — ${r.historicalCount30d} recurrences in 30d + ${r.activeClusterReports} active report(s).`
      ),
      suggestions: topRisks.map((r) => `${r.ward}: ${r.preventiveActions[0]}`),
      links: [
        { type: 'view', id: 'risk-radar', label: 'Open Civic Risk Radar' },
        ...topRisks
          .filter((r) => r.clusterId)
          .map((r) => ({ type: 'cluster', id: r.clusterId, label: r.clusterId })),
      ],
    };
  }

  // 4. Clusters & Duplicate Analysis
  if (q.includes('cluster') || q.includes('pulse') || q.includes('duplicate')) {
    return {
      isSimulated: true,
      title: `Civic Pulse Cluster Summary (${clusters.length} Active)`,
      summary: `Civic Pulse has consolidated ${clusters.reduce((s, c) => s + c.reportCount, 0)} citizen reports into ${clusters.length} shared issue clusters, avoiding ${clusters.reduce((s, c) => s + c.dispatchesSaved, 0)} redundant dispatches.`,
      highlights: clusters.map(
        (cl) =>
          `${cl.id} (${cl.severity} • ${cl.reportCount} reports): ${cl.title} at ${cl.affectedArea} — ${cl.trend.label}.`
      ),
      suggestions: [
        'Dispatch one master work crew per cluster instead of routing individual tickets.',
        'Check Civic Pulse before approving new field orders in Ward W-07 and W-04.',
      ],
      links: [
        { type: 'view', id: 'civic-pulse', label: 'Open Civic Pulse Hub' },
        ...clusters.slice(0, 3).map((cl) => ({
          type: 'cluster',
          id: cl.id,
          label: `${cl.id} (${cl.reportCount})`,
        })),
      ],
    };
  }

  // 5. Reopened / Trust Loop / Verification
  if (q.includes('reopen') || q.includes('trust') || q.includes('verify') || q.includes('feedback')) {
    return {
      isSimulated: true,
      title: 'Resolution Trust Loop & Reopened Cases',
      summary: `There are ${awaiting.length} ticket(s) awaiting citizen verification, ${reopened.length} reopened/flagged case(s), and ${resolved.length} dual-verified closures.`,
      highlights: [
        ...reopened.map(
          (c) =>
            `[FLAGGED ${c.id}] ${c.title} (${c.ward}) — Citizen feedback: "${c.trustLoop?.citizenFeedback || 'Issue persists'}"`
        ),
        ...awaiting.map(
          (c) =>
            `[AWAITING SIGN-OFF ${c.id}] ${c.title} — Consistency score: ${c.trustLoop?.afterScore ?? 94}%`
        ),
      ],
      suggestions: [
        'Review reopened tickets first—citizen feedback indicates temporary fixes are failing.',
        'Ensure crews attach clear after-repair photos when closing tickets in Trust Loop.',
      ],
      links: [
        { type: 'view', id: 'trust-loop', label: 'Open Trust Loop Dashboard' },
        ...reopened.map((c) => ({ type: 'complaint', id: c.id, label: `Inspect ${c.id}` })),
        ...awaiting.map((c) => ({ type: 'complaint', id: c.id, label: `Inspect ${c.id}` })),
      ],
    };
  }

  // 6. Practical Next Steps / Route Planning
  if (q.includes('next') || q.includes('step') || q.includes('action') || q.includes('route')) {
    const firstStop = routePlan?.orderedStops?.[0];
    return {
      isSimulated: true,
      title: 'Recommended Officer Next Steps (For Review)',
      summary: `Based on ${open.length} open complaints and ${riskIndicators.length} risk indicators, here is a prioritized action checklist for your review:`,
      highlights: [
        critical[0]
          ? `1. Immediate SLA Priority: ${critical[0].id} (${critical[0].title}) in ${critical[0].wardName} — SLA ${critical[0].slaRemaining}.`
          : '1. No critical SLA timers currently active.',
        reopened[0]
          ? `2. Reopened Follow-Up: ${reopened[0].id} (${reopened[0].title}) flagged by citizen.`
          : '2. Zero reopened complaints requiring rework.',
        firstStop
          ? `3. Field Routing: Smart WorkRoute orders ${routePlan.metrics.totalStops} stops across ${routePlan.metrics.zoneCount} zones (~${routePlan.metrics.optimizedDistanceKm} km est., starting with #1 ${firstStop.id}).`
          : '3. Field queue is clear.',
      ],
      suggestions: [
        'Approve crew dispatch on Critical clusters via Officer Workspace.',
        'Open Smart WorkRoute to assign the proximity-batched visit sequence to field crews.',
        'Schedule preventive engineering audits for Ward W-07 and W-04 from Civic Risk Radar.',
      ],
      links: [
        { type: 'view', id: 'officer', label: 'Officer Workspace' },
        { type: 'view', id: 'work-route', label: 'Open Smart WorkRoute' },
        ...(critical[0] ? [{ type: 'complaint', id: critical[0].id, label: critical[0].id }] : []),
      ],
    };
  }

  // 7. General Backlog & Affected Areas Summary (Default intelligent overview)
  const wardCounts = {};
  open.forEach((c) => {
    const key = `${c.ward} ${c.wardName}`;
    wardCounts[key] = (wardCounts[key] || 0) + 1;
  });
  const topWards = Object.entries(wardCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const catCounts = CATEGORIES.map((cat) => ({
    label: cat.label,
    count: open.filter((c) => c.category === cat.id).length,
  }));

  return {
    isSimulated: true,
    title: 'Live Backlog & Affected Areas Snapshot',
    summary: `There are currently ${open.length} open complaints (${critical.length} Critical), grouped into ${clusters.length} Civic Pulse clusters, with ${resolved.length} resolved tickets.`,
    highlights: [
      `Most Affected Wards: ${topWards.map(([w, n]) => `${w} (${n})`).join(' • ') || 'None'}`,
      `By Category: ${catCounts.map((c) => `${c.label}: ${c.count}`).join(' | ')}`,
      `Reopened / Verification Attention: ${reopened.length} reopened, ${awaiting.length} awaiting citizen sign-off.`,
    ],
    suggestions: [
      'Ask "Generate daily briefing" for an executive summary you can copy and share.',
      'Ask "Explain PULSE-NG-09" or any ticket ID (e.g., CIV-2026-4812) for priority reasoning.',
    ],
    links: [
      { type: 'view', id: 'officer', label: 'Officer Workspace' },
      { type: 'view', id: 'civic-pulse', label: 'Civic Pulse' },
      { type: 'view', id: 'map', label: 'Interactive GIS Map' },
      ...critical.slice(0, 2).map((c) => ({ type: 'complaint', id: c.id, label: c.id })),
    ],
  };
}
