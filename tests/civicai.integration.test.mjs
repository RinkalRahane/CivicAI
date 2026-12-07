import test from 'node:test';
import assert from 'node:assert/strict';

import { INITIAL_COMPLAINTS } from '../src/data/mockComplaints.js';
import { DEMO_ACCOUNTS, getDemoAccount } from '../src/data/demoAccounts.js';
import {
  buildCivicPulseClusters,
  computeComplaintSimilarity,
  findBestClusterMatch,
} from '../src/services/civicPulseEngine.js';
import { buildRiskRadarIndicators } from '../src/services/riskRadarEngine.js';
import { analyzeComplaintImage } from '../src/services/proofScanEngine.js';
import { optimizeWorkRoute } from '../src/services/workRouteEngine.js';
import {
  computeCivicAnalytics,
  filterComplaintsForAnalytics,
} from '../src/services/analyticsEngine.js';
import { translateAndAnalyzeComplaint } from '../src/services/multilingualEngine.js';
import { askOfficerCopilot } from '../src/services/copilotEngine.js';
import {
  analyzeSubmittedComplaint,
  compareBeforeAfterEvidence,
  submitTrustLoopVerification,
} from '../src/services/aiService.js';
import {
  validateComplaintSubmission,
  validateImageFile,
  validateOfficerResolutionNotes,
} from '../src/utils/validation.js';

test('Demo dataset tags every baseline complaint as synthetic demo data', () => {
  assert.ok(INITIAL_COMPLAINTS.length >= 9);
  for (const item of INITIAL_COMPLAINTS) {
    assert.equal(item.isDemoRecord, true);
    assert.equal(item.recordOrigin, 'synthetic-demo');
  }
});

test('Civic Pulse clusters related complaints and detects duplicate match for new submission', () => {
  const clusters = buildCivicPulseClusters(INITIAL_COMPLAINTS);
  assert.ok(clusters.length >= 3);

  const ngCluster = clusters.find((c) => c.id === 'PULSE-NG-09');
  assert.ok(ngCluster);
  assert.equal(ngCluster.reportCount, 3);

  const match = findBestClusterMatch(
    {
      title: 'Large pothole near Northgate Metro Gate 3',
      description: 'Asphalt crater causing bikes to skid outside Metro Gate 3',
      location: 'Northgate Metro Gate 3',
      ward: 'W-07',
      category: 'potholes',
    },
    INITIAL_COMPLAINTS
  );
  assert.ok(match);
  assert.equal(match.cluster.id, 'PULSE-NG-09');
  assert.ok(match.similarity >= 54);

  const simDiffCat = computeComplaintSimilarity(
    { category: 'water', title: 'Leak', description: 'Water pipe', location: 'Northgate' },
    ngCluster.linkedComplaints[0]
  );
  assert.ok(simDiffCat.score < 30);
});

test('Civic Risk Radar scores clusters transparently with exact 4-factor sum', () => {
  const clusters = buildCivicPulseClusters(INITIAL_COMPLAINTS);
  const indicators = buildRiskRadarIndicators(clusters, INITIAL_COMPLAINTS);
  assert.ok(indicators.length >= 3);

  for (const ind of indicators) {
    const sum = ind.scoreBreakdown.reduce((acc, part) => acc + part.points, 0);
    assert.equal(ind.riskScore, Math.min(98, sum));
    assert.ok(ind.preventiveActions.length >= 1);
  }
});

test('ProofScan detects valid, mismatched, and duplicate image scenarios', async () => {
  const valid = await analyzeComplaintImage({
    fileName: 'pothole_road.jpg',
    selectedCategory: 'potholes',
    existingComplaints: INITIAL_COMPLAINTS,
    demoScenario: 'valid',
  });
  assert.equal(valid.categoryMismatch, false);
  assert.equal(valid.isDuplicateImage, false);
  assert.ok(valid.relevanceScore >= 85);

  const mismatch = await analyzeComplaintImage({
    fileName: 'wrong.jpg',
    selectedCategory: 'water',
    existingComplaints: INITIAL_COMPLAINTS,
    demoScenario: 'mismatch',
  });
  assert.equal(mismatch.categoryMismatch, true);
  assert.ok(mismatch.mismatchWarning);

  const duplicate = await analyzeComplaintImage({
    fileName: 'dup.jpg',
    selectedCategory: 'potholes',
    existingComplaints: INITIAL_COMPLAINTS,
    demoScenario: 'duplicate',
  });
  assert.equal(duplicate.isDuplicateImage, true);
  assert.equal(duplicate.duplicateTicketId, INITIAL_COMPLAINTS[0].id);
});

test('Smart WorkRoute groups stops by ward and orders active tasks with distance metrics', () => {
  const plan = optimizeWorkRoute(INITIAL_COMPLAINTS, { officerFilter: 'all', mode: 'balanced' });
  assert.ok(plan.orderedStops.length >= 6);
  assert.ok(plan.zoneGroups.length >= 3);
  assert.ok(plan.metrics.optimizedDistanceKm > 0);
  assert.equal(plan.orderedStops[0].stopNumber, 1);
});

test('Multilingual Intelligence translates Hindi and Marathi inputs into English while preserving original text', async () => {
  const hindi = translateAndAnalyzeComplaint({
    title: 'नॉर्थगेट मेट्रो गेट 3 के पास गहरा गड्ढा',
    description: 'नॉर्थगेट मेट्रो गेट 3 के पास मुख्य सड़क पर बड़ा गड्ढा है, गाड़ियां फिसल रही हैं।',
    location: 'Northgate Metro Gate 3',
    selectedLanguage: 'hi',
    selectedCategory: 'garbage', // intentionally wrong to verify auto-reclassification
  });
  assert.equal(hindi.wasTranslated, true);
  assert.equal(hindi.detectedLanguageCode, 'hi');
  assert.equal(hindi.detectedCategory, 'potholes');
  assert.ok(hindi.translatedDescription.toLowerCase().includes('pothole'));
  assert.ok(hindi.originalDescription.includes('गड्ढा'));

  const marathiAnalysis = await analyzeSubmittedComplaint({
    title: 'स्कूल लेनजवळ पाण्याच्या पाईपमधून मोठी गळती',
    description: 'स्कूल लेन ईस्टवूड येथे सकाळपासून पाण्याच्या पाईपमधून पाणी वाहत आहे.',
    category: 'potholes',
    location: 'School Lane Eastwood',
    selectedLanguage: 'mr',
    existingComplaints: INITIAL_COMPLAINTS,
  });
  assert.equal(marathiAnalysis.suggestedCategory, 'water');
  assert.equal(marathiAnalysis.suggestedDepartment, 'Water Supply & Drainage');
  assert.equal(marathiAnalysis.translation.detectedLanguageCode, 'mr');
});

test('Civic Analytics updates counts dynamically on filter and new complaint injection', () => {
  const clusters = buildCivicPulseClusters(INITIAL_COMPLAINTS);
  const baseAnalytics = computeCivicAnalytics(INITIAL_COMPLAINTS, clusters);
  assert.equal(baseAnalytics.kpis.total, INITIAL_COMPLAINTS.length);
  assert.ok(baseAnalytics.kpis.reopened >= 1);

  const waterOnly = filterComplaintsForAnalytics(INITIAL_COMPLAINTS, { category: 'water' });
  assert.ok(waterOnly.length < INITIAL_COMPLAINTS.length);
  for (const item of waterOnly) {
    assert.equal(item.category, 'water');
  }
});

test('Trust Loop comparison and verification transitions support confirm, reopen, and review', async () => {
  const cmp = await compareBeforeAfterEvidence({
    category: 'potholes',
    completionNotes: 'Filled crater with hot-mix asphalt and compacted surface.',
    hasAfterPhoto: true,
    location: 'Northgate Metro Gate 3',
  });
  assert.equal(cmp.isSimulated, true);
  assert.ok(cmp.consistencyScore >= 90);

  const reopen = await submitTrustLoopVerification({
    complaintId: 'CIV-2026-4812',
    action: 'still_exists',
    feedback: 'Patch washed out after rain.',
  });
  assert.equal(reopen.status, 'Reopened');

  const confirm = await submitTrustLoopVerification({
    complaintId: 'CIV-2026-4798',
    action: 'confirm',
  });
  assert.equal(confirm.status, 'Resolved');
});

test('Officer Copilot answers queries from live state without mutating complaints', async () => {
  const snapshot = JSON.stringify(INITIAL_COMPLAINTS);
  const clusters = buildCivicPulseClusters(INITIAL_COMPLAINTS);
  const risks = buildRiskRadarIndicators(clusters, INITIAL_COMPLAINTS);
  const routePlan = optimizeWorkRoute(INITIAL_COMPLAINTS);

  const briefing = await askOfficerCopilot({
    query: 'Generate daily briefing summary',
    complaints: INITIAL_COMPLAINTS,
    clusters,
    riskIndicators: risks,
    routePlan,
  });
  assert.equal(briefing.isSimulated, true);
  assert.ok(briefing.draftReport.includes('CIVICAI MUNICIPAL DAILY OPERATIONS BRIEFING'));
  assert.ok(briefing.links.length >= 2);

  const ticketExplain = await askOfficerCopilot({
    query: 'Why is CIV-2026-4812 high priority?',
    complaints: INITIAL_COMPLAINTS,
    clusters,
    riskIndicators: risks,
    routePlan,
  });
  assert.ok(ticketExplain.title.includes('CIV-2026-4812'));
  assert.equal(JSON.stringify(INITIAL_COMPLAINTS), snapshot);
});

test('Input and upload validation enforces minimum fields and safe image limits', () => {
  assert.equal(validateComplaintSubmission({ description: 'short', location: 'Main' }).valid, false);
  assert.equal(
    validateComplaintSubmission({ description: 'Deep pothole blocking lane', location: 'Main Rd' }).valid,
    true
  );
  assert.equal(validateOfficerResolutionNotes('ok').valid, false);
  assert.equal(validateOfficerResolutionNotes('Replaced valve gasket and tested pressure').valid, true);
  assert.equal(validateImageFile({ type: 'application/pdf', size: 1024 }).valid, false);
  assert.equal(validateImageFile({ type: 'image/jpeg', size: 10 * 1024 * 1024 }).valid, false);
  assert.equal(validateImageFile({ type: 'image/png', size: 500 * 1024 }).valid, true);
});

test('Demo accounts cover Citizen, Municipal Officer, and Field Worker roles with scoped permissions', () => {
  assert.equal(DEMO_ACCOUNTS.length, 3);
  const citizen = getDemoAccount('citizen');
  const officer = getDemoAccount('officer');
  const field = getDemoAccount('field');

  assert.equal(citizen.allowedViews.includes('officer'), false);
  assert.equal(citizen.allowedViews.includes('citizen'), true);
  assert.equal(citizen.allowedViews.includes('presentation'), true);
  assert.equal(field.allowedViews.includes('work-route'), true);
  assert.equal(field.allowedViews.includes('presentation'), true);
  assert.equal(field.allowedViews.includes('copilot'), false);
  assert.equal(officer.allowedViews.includes('copilot'), true);
  assert.equal(officer.allowedViews.includes('presentation'), true);
});
