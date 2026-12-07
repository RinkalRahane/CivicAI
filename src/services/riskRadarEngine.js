/**
 * Civic Risk Radar — Transparent Rule-Based Risk Indicator Engine
 * ----------------------------------------------------------------
 * Combines Civic Pulse live clusters + historical ward complaint logs
 * using an explicit 100-point rubric:
 *   1. Recurrence Frequency     (0–35 pts)
 *   2. Unresolved Duration      (0–25 pts)
 *   3. Complaint Trend Velocity (0–20 pts)
 *   4. Category Hazard Weight   (0–20 pts)
 *
 * Outputs are decision-support RISK INDICATORS, not predictions of certainty.
 */

import { CATEGORIES } from '../data/mockComplaints.js';

const HISTORICAL_PATTERNS = {
  'PULSE-NG-09': {
    historicalCount30d: 14,
    unresolvedHoursBase: 28,
    trendDeltaPct: 44,
    patternLabel: 'Repeated asphalt collapse & drainage seepage along 14th Main',
    weeklyHistory: [3, 4, 5, 8, 11, 14],
    aiSummaryReason:
      'High recurrence (14 incidents in 30 days) combined with multi-hour congestion around Northgate Metro Gate 3 indicates sub-base road fatigue rather than isolated surface wear.',
    preventiveActions: [
      'Conduct ground-penetrating moisture check beneath 14th Main carriageway.',
      'Schedule full-depth asphalt milling and storm-drain re-sealing during off-peak window.',
      'Deploy temporary steel road plates until sub-base cures.',
    ],
  },
  'PULSE-HT-04': {
    historicalCount30d: 9,
    unresolvedHoursBase: 19,
    trendDeltaPct: 31,
    patternLabel: 'Recurring pressure bursts on 1998 cast-iron water feeder line',
    weeklyHistory: [1, 2, 2, 4, 6, 9],
    aiSummaryReason:
      'Critical water-loss category paired with 9 feeder-line incidents over 21 days points to nighttime pressure surges hitting aging valve joints at Junction B.',
    preventiveActions: [
      'Install automated pressure-relief telemetry valve upstream of Cyber Park Junction B.',
      'Ultrasonic wall-thickness audit on adjacent 200m cast-iron pipe segment.',
      'Issue proactive water-shutoff advisory to Harbor Tech campuses before repair.',
    ],
  },
  'PULSE-RF-12': {
    historicalCount30d: 11,
    unresolvedHoursBase: 16,
    trendDeltaPct: 26,
    patternLabel: 'Chronic morning market overflow & after-hours commercial dumping',
    weeklyHistory: [2, 3, 4, 6, 9, 11],
    aiSummaryReason:
      'Sanitation overflow recurs every 48–72 hours near Sector 4 Market Gate, showing existing bin capacity cannot absorb peak morning organic waste.',
    preventiveActions: [
      'Upgrade Bazaar Link Road station to dual-compactor smart bins with 70% fill alerts.',
      'Add a dedicated 06:30 AM pre-market sanitation sweep shift.',
      'Audit nearby commercial stalls for bulk organic waste separation.',
    ],
  },
};

const CATEGORY_WEIGHTS = {
  water: { points: 19, reason: 'Potable water loss & road undermining hazard' },
  potholes: { points: 18, reason: 'High commuter accident & vehicle damage exposure' },
  streetlights: { points: 15, reason: 'Nighttime pedestrian safety & visibility impact' },
  garbage: { points: 13, reason: 'Public hygiene & vector-borne sanitation risk' },
};

function getRiskLevel(score) {
  if (score >= 78) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 40) return 'Elevated';
  return 'Low';
}

function estimateUnresolvedHours(cluster, baseHours = 12) {
  if (cluster.status === 'Resolved') return 0;
  // Add small deterministic increment based on open complaints in the cluster
  return baseHours + cluster.openCount * 3;
}

/**
 * Generates transparent Risk Radar indicators from live Civic Pulse clusters
 * plus standalone chronic complaint history.
 */
export function buildRiskRadarIndicators(clusters = [], complaints = []) {
  const indicators = clusters.map((cluster) => {
    const history = HISTORICAL_PATTERNS[cluster.id];
    const cat = CATEGORIES.find((c) => c.id === cluster.category) || CATEGORIES[0];
    const catWeight = CATEGORY_WEIGHTS[cluster.category] || CATEGORY_WEIGHTS.potholes;

    const historical30d = history?.historicalCount30d ?? Math.max(2, cluster.reportCount * 2);
    const totalIncidents = historical30d + cluster.reportCount;

    // 1. Recurrence Score (0 - 35)
    const recurrencePoints = Math.min(35, Math.round(totalIncidents * 1.9));

    // 2. Unresolved Duration Score (0 - 25)
    const unresolvedHours = estimateUnresolvedHours(cluster, history?.unresolvedHoursBase ?? 10);
    const unresolvedPoints =
      cluster.status === 'Resolved' ? 2 : Math.min(25, Math.round((unresolvedHours / 36) * 25));

    // 3. Trend Velocity Score (0 - 20)
    const trendDeltaPct =
      cluster.status === 'Resolved'
        ? -18
        : history?.trendDeltaPct ?? (cluster.reportCount >= 3 ? 35 : 18);
    const trendPoints =
      trendDeltaPct <= 0 ? 3 : Math.min(20, Math.round(6 + (trendDeltaPct / 50) * 14));

    // 4. Category Hazard Weight (0 - 20)
    const categoryPoints = catWeight.points;

    const totalScore = Math.min(
      98,
      recurrencePoints + unresolvedPoints + trendPoints + categoryPoints
    );
    const riskLevel = getRiskLevel(totalScore);

    return {
      id: `RISK-${cluster.id}`,
      clusterId: cluster.id,
      title: cluster.title,
      category: cluster.category,
      categoryLabel: cat.label,
      department: cat.department,
      ward: cluster.ward,
      wardName: cluster.wardName,
      affectedArea: cluster.affectedArea,
      riskScore: totalScore,
      riskLevel,
      activeClusterReports: cluster.reportCount,
      historicalCount30d: historical30d,
      unresolvedHours,
      unresolvedDisplay:
        cluster.status === 'Resolved'
          ? '0h (Resolved)'
          : unresolvedHours >= 24
          ? `${(unresolvedHours / 24).toFixed(1)} days (${unresolvedHours}h)`
          : `${unresolvedHours} hrs`,
      trendDeltaPct,
      trendLabel:
        trendDeltaPct > 0 ? `+${trendDeltaPct}% vs prior 14d` : `${trendDeltaPct}% (Stabilizing)`,
      weeklyHistory: history?.weeklyHistory ?? [1, 1, 2, 2, cluster.reportCount, cluster.reportCount + 1],
      recurrencePattern:
        history?.patternLabel ??
        `Repeated ${cat.label.toLowerCase()} reports clustered near ${cluster.wardName}`,
      reasonSummary:
        history?.aiSummaryReason ??
        `Rule-based indicator flagged ${cluster.reportCount} active reports in ${cluster.wardName} with ${catWeight.reason.toLowerCase()}.`,
      preventiveActions: history?.preventiveActions ?? [
        `Inspect underlying ${cat.label.toLowerCase()} infrastructure along ${cluster.affectedArea}.`,
        `Schedule preventive maintenance audit with ${cat.department} within 72 hours.`,
      ],
      scoreBreakdown: [
        {
          factor: 'Recurrence Frequency',
          points: recurrencePoints,
          max: 35,
          detail: `${historical30d} past 30d + ${cluster.reportCount} active`,
        },
        {
          factor: 'Unresolved Duration',
          points: unresolvedPoints,
          max: 25,
          detail: cluster.status === 'Resolved' ? 'Currently closed' : `${unresolvedHours}h open window`,
        },
        {
          factor: 'Complaint Trend',
          points: trendPoints,
          max: 20,
          detail: trendDeltaPct > 0 ? `+${trendDeltaPct}% velocity` : 'Declining velocity',
        },
        {
          factor: 'Issue Category Weight',
          points: categoryPoints,
          max: 20,
          detail: catWeight.reason,
        },
      ],
    };
  });

  // Also check if Eastwood school streetlights (or any standalone high-priority ticket) warrants an indicator
  const standaloneStreetlight = complaints.find(
    (c) => !c.clusterId && c.category === 'streetlights' && c.status !== 'Resolved'
  );
  if (standaloneStreetlight) {
    indicators.push({
      id: `RISK-${standaloneStreetlight.id}`,
      clusterId: null,
      ticketId: standaloneStreetlight.id,
      title: 'School Zone Feeder Voltage Instability (Eastwood)',
      category: 'streetlights',
      categoryLabel: 'Streetlights & Power',
      department: 'Urban Electrical Grid',
      ward: standaloneStreetlight.ward,
      wardName: standaloneStreetlight.wardName,
      affectedArea: `${standaloneStreetlight.location} • ${standaloneStreetlight.wardName}`,
      riskScore: 61,
      riskLevel: 'High',
      activeClusterReports: 1,
      historicalCount30d: 5,
      unresolvedHours: 22,
      unresolvedDisplay: '22 hrs',
      trendDeltaPct: 19,
      trendLabel: '+19% vs prior 14d',
      weeklyHistory: [1, 1, 2, 1, 3, 5],
      recurrencePattern: 'Evening feeder relay trips near St. Xavier School Lane',
      reasonSummary:
        '5 evening outage logs on this residential feeder over 30 days suggest moisture ingress or relay wear near the school pedestrian crossing.',
      preventiveActions: [
        'Inspect feeder distribution pillar & surge arrestor on St. Xavier School Lane.',
        'Upgrade twilight timer relay to smart fault-reporting controller.',
      ],
      scoreBreakdown: [
        { factor: 'Recurrence Frequency', points: 14, max: 35, detail: '5 past 30d + 1 active' },
        { factor: 'Unresolved Duration', points: 16, max: 25, detail: '22h open window' },
        { factor: 'Complaint Trend', points: 16, max: 20, detail: '+19% velocity' },
        { factor: 'Issue Category Weight', points: 15, max: 20, detail: 'Nighttime pedestrian safety impact' },
      ],
    });
  }

  return indicators.sort((a, b) => b.riskScore - a.riskScore);
}

