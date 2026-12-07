/**
 * CivicAI Intelligence Service Adapter (Simulated Demo Engine)
 * ------------------------------------------------------------
 * Client-side simulated AI pipeline. Civic Pulse clustering uses real
 * token + location + category similarity logic in `./civicPulseEngine.js`.
 */

import { CATEGORIES, VOICE_PRESETS } from '../data/mockComplaints.js';
import { findBestClusterMatch } from './civicPulseEngine.js';
import { analyzeComplaintImage } from './proofScanEngine.js';
import { translateAndAnalyzeComplaint } from './multilingualEngine.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 1. ProofScan — Image Relevance, Quality & Duplicate Fingerprinting
 */
export async function analyzeImageWithProofScan({
  file = null,
  fileName = 'street_photo.jpg',
  categoryHint = 'potholes',
  existingComplaints = [],
  demoScenario = 'valid',
}) {
  return analyzeComplaintImage({
    file,
    fileName,
    selectedCategory: categoryHint,
    existingComplaints,
    demoScenario,
  });
}

/**
 * 2. Civic Pulse — Duplicate Complaint Clustering Check
 * Uses semantic keyword overlap + location/ward similarity against live tickets.
 */
export async function checkCivicPulseDuplicates({
  title = '',
  description = '',
  location = '',
  ward = '',
  category = '',
  existingComplaints = [],
}) {
  await delay(250);

  const match = findBestClusterMatch(
    { title, description, location, ward, category },
    existingComplaints
  );

  if (match) {
    return {
      isDuplicateCluster: true,
      cluster: {
        id: match.cluster.id,
        title: match.cluster.title,
        affectedArea: match.cluster.affectedArea,
        mergedReports: match.cluster.reportCount,
        similarityScore: match.similarity,
        severity: match.cluster.severity,
      },
      similarity: match.similarity,
      reasons: match.reasons,
      message: `Matched cluster ${match.cluster.id} ("${match.cluster.title}") with ${match.similarity}% similarity across ${match.cluster.reportCount} existing report(s).`,
    };
  }

  return {
    isDuplicateCluster: false,
    cluster: null,
    similarity: 18,
    reasons: [],
    message: 'No matching active cluster found. Will be registered as a standalone primary issue.',
  };
}

/**
 * Full Complaint Submission AI Triage Simulation
 */
export async function analyzeSubmittedComplaint({
  title = '',
  description = '',
  category = 'potholes',
  location = '',
  ward = '',
  selectedLanguage = 'en',
  proofResult = null,
  existingComplaints = [],
}) {
  await delay(400);

  const translation = translateAndAnalyzeComplaint({
    title,
    description,
    location,
    selectedLanguage,
    selectedCategory: category,
  });

  const effectiveCategory = translation.detectedCategory || category;
  const catObj = CATEGORIES.find((c) => c.id === effectiveCategory) || CATEGORIES[0];
  const combined = `${translation.translatedTitle} ${translation.translatedDescription} ${location}`.toLowerCase();

  let suggestedDepartment = catObj.department;
  if (combined.includes('drain') || combined.includes('pipe') || combined.includes('leak') || combined.includes('water')) {
    suggestedDepartment = 'Water Supply & Drainage';
  } else if (combined.includes('trash') || combined.includes('garbage') || combined.includes('waste') || combined.includes('bin')) {
    suggestedDepartment = 'Municipal Sanitation';
  } else if (combined.includes('light') || combined.includes('lamp') || combined.includes('dark') || combined.includes('wire')) {
    suggestedDepartment = 'Urban Electrical Grid';
  } else if (combined.includes('pothole') || combined.includes('road') || combined.includes('asphalt')) {
    suggestedDepartment = 'Public Works & Roads';
  }

  const isCritical =
    combined.includes('burst') ||
    combined.includes('flood') ||
    combined.includes('accident') ||
    combined.includes('hospital') ||
    combined.includes('school') ||
    combined.includes('deep') ||
    combined.includes('urgent') ||
    combined.includes('skid') ||
    (proofResult?.severityScore ?? 0) >= 8.5;

  const isHigh =
    !isCritical &&
    (combined.includes('overflow') ||
      combined.includes('dark') ||
      combined.includes('broken') ||
      combined.includes('leak') ||
      combined.includes('traffic') ||
      (proofResult?.severityScore ?? 0) >= 7.0);

  const suggestedPriority = isCritical ? 'Critical' : isHigh ? 'High' : 'Medium';

  const cleanDesc = translation.translatedDescription.trim().replace(/\s+/g, ' ');
  const conciseDesc = cleanDesc.length > 110 ? `${cleanDesc.slice(0, 107)}...` : cleanDesc;
  const summary = conciseDesc
    ? `${suggestedPriority}-priority ${catObj.label.toLowerCase()} incident at ${location || 'reported location'}: "${conciseDesc}" Routed to ${suggestedDepartment}.`
    : `${suggestedPriority}-priority ${catObj.label.toLowerCase()} issue logged at ${location || 'reported location'} for ${suggestedDepartment}.`;

  const duplicateMatch = await checkCivicPulseDuplicates({
    title: translation.translatedTitle,
    description: translation.translatedDescription,
    location,
    ward,
    category: effectiveCategory,
    existingComplaints,
  });

  return {
    isSimulated: true,
    suggestedDepartment,
    suggestedCategory: effectiveCategory,
    suggestedPriority,
    slaHours: catObj.slaHours,
    summary,
    translation,
    duplicateMatch,
    analyzedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

/**
 * 3. Multilingual Voice AI — Simulated Speech-to-Ticket
 */
export async function transcribeMultilingualVoice(langCode = 'hi-IN') {
  await delay(500);
  const match = VOICE_PRESETS.find((v) => v.code === langCode) || VOICE_PRESETS[0];
  return {
    ...match,
    isSimulated: true,
    confidence: 96.2,
  };
}

/**
 * 4. Civic Risk Radar — Predictive Recurrence Scoring
 */
export function computeWardRiskSummary(wards) {
  const highRiskWards = wards.filter((w) => w.riskScore >= 70);
  const avgRisk = Math.round(wards.reduce((sum, w) => sum + w.riskScore, 0) / wards.length);
  return {
    highRiskCount: highRiskWards.length,
    averageCityRisk: avgRisk,
    topAlertWard: [...wards].sort((a, b) => b.riskScore - a.riskScore)[0],
  };
}

/**
 * 5. Resolution Trust Loop — Simulated Before/After Evidence Comparison & Verification
 */
export async function compareBeforeAfterEvidence({
  category = 'potholes',
  completionNotes = '',
  hasAfterPhoto = false,
  location = '',
}) {
  await delay(450);

  const notesLen = completionNotes.trim().length;
  const baseScore = hasAfterPhoto ? 92 : 76;
  const noteBonus = notesLen >= 25 ? 4 : notesLen >= 10 ? 2 : 0;
  const consistencyScore = Math.min(97, baseScore + noteBonus);

  const categoryChecks = {
    potholes: [
      hasAfterPhoto
        ? 'Simulated visual check: surface depression replaced by continuous leveled patch.'
        : 'No after-photo uploaded; relying on officer completion notes.',
      `Location context (${location || 'reported street'}) matches original complaint coordinates.`,
      notesLen >= 15
        ? 'Completion note specifies repair material/method.'
        : 'Completion note is brief; citizen confirmation strongly recommended.',
    ],
    water: [
      hasAfterPhoto
        ? 'Simulated visual check: standing runoff and active jetting no longer visible.'
        : 'No after-photo uploaded; relying on officer valve closure note.',
      `Repair context matches ${location || 'reported junction'} pipe segment.`,
      'Recommend citizen check for residual seepage after 2 hours of line pressure.',
    ],
    garbage: [
      hasAfterPhoto
        ? 'Simulated visual check: sidewalk and bin perimeter appear cleared of scattered waste.'
        : 'No after-photo uploaded; relying on sanitation pickup log.',
      `Sanitation unit route aligns with ${location || 'reported area'}.`,
      'Citizen sign-off confirms bin accessibility and odor clearance.',
    ],
    streetlights: [
      hasAfterPhoto
        ? 'Simulated visual check: luminaire pole output shows active night illumination.'
        : 'No after-photo uploaded; relying on electrical feeder log.',
      `Pole sequence aligns with ${location || 'reported lane'}.`,
      'Citizen check verifies dusk-to-dawn relay stability.',
    ],
  };

  return {
    isSimulated: true,
    consistencyScore,
    verdict: hasAfterPhoto
      ? 'Consistent With Reported Resolution (Simulated)'
      : 'Notes-Only Verification • Photo Recommended (Simulated)',
    checks: categoryChecks[category] || categoryChecks.potholes,
  };
}

export async function submitTrustLoopVerification({
  complaintId,
  action = 'confirm', // 'confirm' | 'still_exists' | 'request_review'
  feedback = '',
  approved,
  citizenRating = 5,
}) {
  await delay(300);

  const resolvedAction =
    approved === false ? 'still_exists' : approved === true ? 'confirm' : action;

  const statusMap = {
    confirm: 'Resolved',
    still_exists: 'Reopened',
    request_review: 'Review Requested',
  };

  return {
    complaintId,
    action: resolvedAction,
    feedback,
    citizenRating,
    isSimulated: true,
    verifiedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    afterScore: resolvedAction === 'confirm' ? 97 : resolvedAction === 'request_review' ? 68 : 42,
    status: statusMap[resolvedAction] || 'Resolved',
  };
}
