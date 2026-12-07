/**
 * ProofScan AI — Image Analysis & Authenticity Module (API-Ready Adapter)
 * -----------------------------------------------------------------------
 * Performs lightweight browser-side image inspection (dimensions, brightness,
 * perceptual pixel fingerprint for duplicate-image detection) combined with
 * clearly labeled demo classification logic.
 *
 * To connect a real Vision AI backend (FastAPI / Gemini Vision / OpenAI):
 * replace `runDemoVisionClassifier(...)` inside `analyzeComplaintImage()`
 * with a `fetch('/api/ai/proofscan', { method: 'POST', body: formData })`.
 */

import { CATEGORIES } from '../data/mockComplaints.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const CATEGORY_VISUAL_PROFILES = {
  potholes: {
    detectedIssue: 'Asphalt Surface Crater & Roadway Cracking',
    elements: ['Cracked Asphalt', 'Surface Depression', 'Roadway Markings', 'Curb Edge'],
    explanation:
      'Demo classifier matched roadway texture patterns and surface depression contours consistent with Potholes & Roads.',
  },
  garbage: {
    detectedIssue: 'Overflowing Municipal Bin & Roadside Waste Scatter',
    elements: ['Waste Bags', 'Municipal Bin', 'Sidewalk Scatter', 'Organic Debris'],
    explanation:
      'Demo classifier detected high-clutter solid waste containers and roadside accumulation matching Waste & Sanitation.',
  },
  water: {
    detectedIssue: 'Surface Water Pooling & Pressurized Pipe Seepage',
    elements: ['Standing Water', 'Reflective Wet Asphalt', 'Valve/Pipe Rim', 'Curb Runoff'],
    explanation:
      'Demo classifier identified reflective water pooling and curb runoff consistent with Water Leakage.',
  },
  streetlights: {
    detectedIssue: 'Unlit Streetlight Pole & Low-Lux Corridor',
    elements: ['Streetlight Pole', 'Dark Luminaire Head', 'Low Ambient Lux', 'Pedestrian Lane'],
    explanation:
      'Demo classifier detected low ambient illumination around an overhead pole structure matching Streetlights & Power.',
  },
};

/**
 * Computes real browser image dimensions, brightness, and a compact
 * perceptual signature on an offscreen canvas so uploaded duplicates are caught.
 */
async function inspectBrowserImage(file) {
  if (!file || typeof window === 'undefined') {
    return null;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 8;
        canvas.height = 8;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 8, 8);
        const pixels = ctx.getImageData(0, 0, 8, 8).data;

        let lumSum = 0;
        const lumVals = [];
        for (let i = 0; i < pixels.length; i += 4) {
          const lum = Math.round(0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]);
          lumSum += lum;
          lumVals.push(lum);
        }
        const avgLum = Math.round(lumSum / lumVals.length);
        const hashBits = lumVals.map((v) => (v >= avgLum ? '1' : '0')).join('');

        const qualityLabel =
          img.naturalWidth < 400 || img.naturalHeight < 300
            ? 'Low Resolution'
            : avgLum < 32
            ? 'Very Dark / Low Light'
            : 'Clear & High Resolution';

        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          avgBrightness: avgLum,
          qualityAssessment: qualityLabel,
          qualityScore: qualityLabel === 'Clear & High Resolution' ? 92 : qualityLabel === 'Very Dark / Low Light' ? 68 : 54,
          fingerprint: `ahash:${hashBits.slice(0, 24)}:${file.size}`,
          objectUrl,
        });
      } catch {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          avgBrightness: 120,
          qualityAssessment: 'Clear & Readable',
          qualityScore: 86,
          fingerprint: `meta:${file.name}:${file.size}`,
          objectUrl,
        });
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    img.src = objectUrl;
  });
}

function inferCategoryFromFilename(fileName = '') {
  const lower = fileName.toLowerCase();
  if (lower.includes('pothole') || lower.includes('road') || lower.includes('crack')) return 'potholes';
  if (lower.includes('garbage') || lower.includes('trash') || lower.includes('waste') || lower.includes('bin'))
    return 'garbage';
  if (lower.includes('water') || lower.includes('leak') || lower.includes('pipe') || lower.includes('flood'))
    return 'water';
  if (lower.includes('light') || lower.includes('lamp') || lower.includes('pole') || lower.includes('dark'))
    return 'streetlights';
  return null;
}

/**
 * Main ProofScan entrypoint (swap internals for real Vision API later).
 */
export async function analyzeComplaintImage({
  file = null,
  fileName = 'street_capture.jpg',
  selectedCategory = 'potholes',
  existingComplaints = [],
  demoScenario = 'valid', // 'valid' | 'mismatch' | 'duplicate' | 'low_quality'
}) {
  await delay(500);

  const browserStats = file ? await inspectBrowserImage(file) : null;
  const effectiveName = file?.name || fileName;
  const fingerprint =
    browserStats?.fingerprint ||
    (demoScenario === 'duplicate'
      ? existingComplaints[0]?.proofScan?.fingerprint || 'demo-hash-4812'
      : `demo:${effectiveName}:${selectedCategory}`);

  // 1. Check for possible reused / duplicate image in current dataset
  const matchedDuplicateTicket =
    demoScenario === 'duplicate'
      ? existingComplaints[0]
      : existingComplaints.find(
          (c) =>
            c.proofScan?.fingerprint &&
            (c.proofScan.fingerprint === fingerprint ||
              (c.proofScan.fileName && c.proofScan.fileName === effectiveName && file))
        );

  const isDuplicateImage = Boolean(matchedDuplicateTicket);

  // 2. Determine detected visual category (supports filename cue or mismatch simulation)
  let detectedCategory = selectedCategory;
  if (demoScenario === 'mismatch') {
    detectedCategory = selectedCategory === 'water' ? 'potholes' : 'water';
  } else if (file) {
    const inferred = inferCategoryFromFilename(effectiveName);
    if (inferred) detectedCategory = inferred;
  }

  const categoryMismatch = detectedCategory !== selectedCategory;
  const profile = CATEGORY_VISUAL_PROFILES[detectedCategory] || CATEGORY_VISUAL_PROFILES.potholes;
  const detectedCatLabel = CATEGORIES.find((c) => c.id === detectedCategory)?.label || detectedCategory;
  const selectedCatLabel = CATEGORIES.find((c) => c.id === selectedCategory)?.label || selectedCategory;

  // 3. Quality assessment
  const qualityAssessment =
    demoScenario === 'low_quality'
      ? 'Blurry / Low Resolution (Demo)'
      : browserStats?.qualityAssessment || 'Clear & Well-Lit (Demo Sample)';
  const qualityScore =
    demoScenario === 'low_quality' ? 46 : browserStats?.qualityScore || 91;

  // 4. Relevance score
  const relevanceScore = categoryMismatch ? 31 : demoScenario === 'low_quality' ? 68 : 94;
  const severityScore = categoryMismatch ? 4.5 : selectedCategory === 'water' ? 9.1 : 8.4;

  // 5. Honest AI Explanation
  let explanation = profile.explanation;
  if (categoryMismatch) {
    explanation = `Mismatch flagged by demo logic: visual elements (${profile.elements
      .slice(0, 2)
      .join(', ')}) align more closely with "${detectedCatLabel}" than the selected "${selectedCatLabel}" category.`;
  } else if (isDuplicateImage) {
    explanation = `Possible reused photo detected: image signature matches existing complaint ${matchedDuplicateTicket.id} ("${matchedDuplicateTicket.title}"). Verify whether this is a new incident or duplicate upload.`;
  } else if (demoScenario === 'low_quality') {
    explanation =
      'Image resolution or motion blur is below recommended threshold; officers may need a clearer close-up photo.';
  }

  return {
    isSimulated: true,
    verified: !categoryMismatch && !isDuplicateImage && qualityScore >= 60,
    fileName: effectiveName,
    previewUrl: browserStats?.objectUrl || null,
    dimensions: browserStats ? `${browserStats.width}×${browserStats.height}px` : '1280×720px (Demo)',
    fingerprint,
    relevanceScore,
    confidence: relevanceScore,
    qualityAssessment,
    qualityScore,
    detectedIssue: profile.detectedIssue,
    detectedElements: profile.elements,
    detectedCategory,
    detectedCategoryLabel: detectedCatLabel,
    categoryMismatch,
    mismatchWarning: categoryMismatch
      ? `Uploaded photo appears to show "${detectedCatLabel}" rather than "${selectedCatLabel}".`
      : null,
    isDuplicateImage,
    duplicateWarning: isDuplicateImage
      ? `Matches image fingerprint from ticket ${matchedDuplicateTicket.id} (${matchedDuplicateTicket.location}).`
      : null,
    duplicateTicketId: matchedDuplicateTicket?.id || null,
    severityScore,
    authenticity: isDuplicateImage
      ? 'Flagged: Possible Reused Photo (Demo)'
      : 'Browser Metadata + Demo Check Passed',
    explanation,
  };
}

