/**
 * Civic Pulse — Client-Side Duplicate & Related Complaint Clustering Engine
 * ---------------------------------------------------------------------------
 * Uses category matching, token/keyword overlap on description + title,
 * location/ward proximity, and coordinate distance to group related civic
 * complaints into shared issue clusters (demo-ready; swap with vector
 * embeddings on a backend later without changing component interfaces).
 */

import { CATEGORIES } from '../data/mockComplaints.js';

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'near', 'from', 'that', 'this', 'have', 'been',
  'into', 'onto', 'over', 'since', 'last', 'very', 'more', 'also', 'around',
  'road', 'street', 'area', 'issue', 'problem', 'please', 'citizen', 'reported',
]);

function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

function jaccardSimilarity(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection += 1;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

function getSharedTokens(tokensA, tokensB) {
  const setB = new Set(tokensB);
  return [...new Set(tokensA.filter((t) => setB.has(t)))];
}

const PRIORITY_RANK = { Critical: 3, High: 2, Medium: 1, Low: 0 };

/**
 * Computes similarity (0..100) and human-readable reasons between a candidate
 * complaint input and an existing complaint or cluster anchor.
 */
export function computeComplaintSimilarity(candidate, target) {
  const sameCategory = candidate.category === target.category;
  if (!sameCategory) {
    return { score: 12, reasons: [], sharedKeywords: [] };
  }

  const candDescTokens = tokenize(`${candidate.title || ''} ${candidate.description || ''}`);
  const targetDescTokens = tokenize(`${target.title || ''} ${target.description || ''}`);
  const descOverlap = jaccardSimilarity(candDescTokens, targetDescTokens);
  const sharedDesc = getSharedTokens(candDescTokens, targetDescTokens);

  const candLocTokens = tokenize(`${candidate.location || ''} ${candidate.wardName || ''}`);
  const targetLocTokens = tokenize(`${target.location || ''} ${target.wardName || ''}`);
  const locOverlap = jaccardSimilarity(candLocTokens, targetLocTokens);
  const sharedLoc = getSharedTokens(candLocTokens, targetLocTokens);

  const sameWard = Boolean(candidate.ward && target.ward && candidate.ward === target.ward);

  // Coordinate proximity bonus if both have map x/y
  let geoBonus = 0;
  if (candidate.coordinates && target.coordinates) {
    const dx = candidate.coordinates.x - target.coordinates.x;
    const dy = candidate.coordinates.y - target.coordinates.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 14) geoBonus = 18;
    else if (dist < 24) geoBonus = 10;
  }

  // Weighted similarity score (simulated NLP + geospatial fusion)
  let rawScore = 30; // base score for matching municipal category
  rawScore += Math.min(34, Math.round(descOverlap * 95));
  rawScore += Math.min(26, Math.round(locOverlap * 75));
  if (sameWard) rawScore += 10;
  rawScore += geoBonus;

  // Boost when strong shared keywords exist in both text and location
  if (sharedDesc.length >= 2) rawScore += 8;
  if (sharedLoc.length >= 1) rawScore += 8;

  const score = Math.min(98, Math.max(15, rawScore));
  const reasons = [];
  if (sameCategory) reasons.push('Same issue category');
  if (sharedLoc.length > 0) reasons.push(`Location match (${sharedLoc.slice(0, 2).join(', ')})`);
  else if (sameWard) reasons.push(`Same ward (${target.ward})`);
  if (sharedDesc.length > 0) reasons.push(`Similar description (${sharedDesc.slice(0, 3).join(', ')})`);

  return {
    score,
    reasons,
    sharedKeywords: [...new Set([...sharedLoc, ...sharedDesc])],
  };
}

/**
 * Groups the live complaints list into Civic Pulse issue clusters.
 * Any complaints sharing an explicit `clusterId` OR strong semantic/location
 * similarity (>= 62%) are grouped together.
 */
export function buildCivicPulseClusters(complaints = []) {
  const groups = new Map();

  // First pass: group complaints that already carry a clusterId
  complaints.forEach((c) => {
    if (c.clusterId) {
      if (!groups.has(c.clusterId)) groups.set(c.clusterId, []);
      groups.get(c.clusterId).push(c);
    }
  });

  // Second pass: auto-detect any unclustered complaints that strongly match an existing group
  const unclustered = complaints.filter((c) => !c.clusterId);
  const autoUsed = new Set();

  unclustered.forEach((item) => {
    let bestClusterId = null;
    let bestScore = 0;

    for (const [cid, members] of groups.entries()) {
      const anchor = members[0];
      const { score } = computeComplaintSimilarity(item, anchor);
      if (score >= 64 && score > bestScore) {
        bestScore = score;
        bestClusterId = cid;
      }
    }

    if (bestClusterId) {
      groups.get(bestClusterId).push(item);
      autoUsed.add(item.id);
    }
  });

  // Third pass: check pairs among remaining unclustered complaints
  const remaining = unclustered.filter((c) => !autoUsed.has(c.id));
  for (let i = 0; i < remaining.length; i += 1) {
    const a = remaining[i];
    if (autoUsed.has(a.id)) continue;
    const matches = [a];
    for (let j = i + 1; j < remaining.length; j += 1) {
      const b = remaining[j];
      if (autoUsed.has(b.id)) continue;
      const { score } = computeComplaintSimilarity(a, b);
      if (score >= 66) {
        matches.push(b);
        autoUsed.add(b.id);
      }
    }
    if (matches.length >= 2) {
      autoUsed.add(a.id);
      groups.set(`PULSE-AUTO-${a.ward}-${i + 1}`, matches);
    }
  }

  // Transform groups into structured cluster summaries sorted by severity + report count
  const clusters = [];
  for (const [clusterId, members] of groups.entries()) {
    const sortedMembers = [...members].sort(
      (a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]
    );
    const anchor = sortedMembers[0];
    const cat = CATEGORIES.find((c) => c.id === anchor.category) || CATEGORIES[0];

    const highestPriority = sortedMembers.reduce((top, m) =>
      PRIORITY_RANK[m.priority] > PRIORITY_RANK[top] ? m.priority : top
    , 'Medium');

    const totalReports = members.length;
    const avgX = Math.round(members.reduce((s, m) => s + (m.coordinates?.x || 50), 0) / totalReports);
    const avgY = Math.round(members.reduce((s, m) => s + (m.coordinates?.y || 50), 0) / totalReports);

    // Trend indicator based on recent reports & severity
    const openMembers = members.filter((m) => m.status !== 'Resolved').length;
    const trend =
      totalReports >= 3 || highestPriority === 'Critical'
        ? { label: `+${Math.max(2, totalReports - 1)} reports in 6h`, direction: 'surging' }
        : openMembers === 0
        ? { label: 'Resolved & Verified', direction: 'resolved' }
        : { label: `+1 related report today`, direction: 'rising' };

    const avgConfidence = Math.round(
      members.reduce((s, m) => s + (m.proofScan?.confidence || 91), 0) / totalReports
    );

    clusters.push({
      id: clusterId,
      title: anchor.title,
      category: anchor.category,
      department: cat.department,
      ward: anchor.ward,
      wardName: anchor.wardName,
      affectedArea: `${anchor.location} • ${anchor.wardName}`,
      severity: highestPriority,
      reportCount: totalReports,
      openCount: openMembers,
      dispatchesSaved: Math.max(0, totalReports - 1),
      similarityScore: Math.min(97, 84 + totalReports * 2),
      avgProofConfidence: avgConfidence,
      trend,
      coordinates: { x: avgX, y: avgY },
      assignedOfficer: anchor.assignedOfficer,
      status: openMembers === 0 ? 'Resolved' : anchor.status,
      linkedComplaints: sortedMembers.map((m, idx) => ({
        ...m,
        clusterSimilarity: idx === 0 ? 100 : computeComplaintSimilarity(m, anchor).score,
      })),
    });
  }

  return clusters.sort(
    (a, b) =>
      PRIORITY_RANK[b.severity] - PRIORITY_RANK[a.severity] || b.reportCount - a.reportCount
  );
}

/**
 * Finds the single best matching cluster for a newly drafted citizen complaint.
 */
export function findBestClusterMatch(candidate, complaints = []) {
  if (!candidate.description?.trim() && !candidate.location?.trim() && !candidate.title?.trim()) {
    return null;
  }

  const clusters = buildCivicPulseClusters(complaints);
  let best = null;

  for (const cluster of clusters) {
    if (cluster.status === 'Resolved') continue;
    const anchor = cluster.linkedComplaints[0];
    const sim = computeComplaintSimilarity(candidate, anchor);
    if (sim.score >= 54 && (!best || sim.score > best.similarity)) {
      best = {
        cluster,
        similarity: sim.score,
        reasons: sim.reasons,
        sharedKeywords: sim.sharedKeywords,
      };
    }
  }

  return best;
}

