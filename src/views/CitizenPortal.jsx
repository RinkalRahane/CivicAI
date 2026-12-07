import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  FileText,
  Globe2,
  Info,
  Layers,
  Link2,
  Loader2,
  MapPin,
  Mic,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { CATEGORIES, VOICE_PRESETS, WARDS } from '../data/mockComplaints';
import {
  analyzeImageWithProofScan,
  analyzeSubmittedComplaint,
  transcribeMultilingualVoice,
} from '../services/aiService';
import { findBestClusterMatch } from '../services/civicPulseEngine';
import {
  CITIZEN_UI_COPY,
  LANGUAGE_SAMPLES,
  SUPPORTED_LANGUAGES,
} from '../services/multilingualEngine';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/shared/StatusBadge';
import ProofScanPanel from '../components/shared/ProofScanPanel';
import { validateComplaintSubmission, validateImageFile } from '../utils/validation';

export default function CitizenPortal({
  complaints,
  onSubmitComplaint,
  onVerifyResolution,
  onSelectComplaint,
  onNavigate,
  onOpenCluster,
}) {
  const [uiLang, setUiLang] = useState('en');
  const copy = CITIZEN_UI_COPY[uiLang] || CITIZEN_UI_COPY.en;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('potholes');
  const [ward, setWard] = useState('W-07');
  const [location, setLocation] = useState('');
  const [citizenName, setCitizenName] = useState('');
  const [languageUsed, setLanguageUsed] = useState('English');

  // 'link' = attach to suggested existing cluster, 'separate' = create standalone ticket
  const [clusterChoice, setClusterChoice] = useState('link');

  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceResult, setVoiceResult] = useState(null);

  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoName, setPhotoName] = useState('');
  const [proofLoading, setProofLoading] = useState(false);
  const [proofResult, setProofResult] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submissionAnalysis, setSubmissionAnalysis] = useState(null);

  // Live Civic Pulse matching as citizen fills description, category, or location
  const liveClusterMatch = useMemo(() => {
    return findBestClusterMatch(
      { title, description, category, location, ward },
      complaints
    );
  }, [title, description, category, location, ward, complaints]);

  const handleVoiceSimulate = async (langCode) => {
    setVoiceLoading(true);
    const res = await transcribeMultilingualVoice(langCode);
    setVoiceResult(res);
    const shortLang = langCode.split('-')[0];
    if (shortLang === 'hi' || shortLang === 'mr' || shortLang === 'en') {
      setUiLang(shortLang);
    }
    setLanguageUsed(
      shortLang === 'en' ? 'English' : `${res.lang.split(' ')[0]} -> English (Simulated)`
    );
    setCategory(res.detectedCategory);
    setLocation(res.detectedLocation);
    setTitle('');
    setDescription(res.transcriptOriginal);
    setClusterChoice('link');
    setVoiceLoading(false);
  };

  const handleLoadWrittenSample = (langCode) => {
    const sample = LANGUAGE_SAMPLES[langCode];
    if (!sample) return;
    setUiLang(langCode);
    setTitle(sample.title);
    setDescription(sample.description);
    setLocation(sample.location);
    setCategory(sample.category);
    setLanguageUsed(
      langCode === 'hi' ? 'Hindi -> English (Simulated)' : 'Marathi -> English (Simulated)'
    );
    setClusterChoice('link');
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      setFormError(check.error);
      e.target.value = '';
      return;
    }
    setFormError('');
    const objectUrl = URL.createObjectURL(file);
    setPhotoPreview(objectUrl);
    setPhotoName(file.name);
    setProofLoading(true);
    try {
      const analysis = await analyzeImageWithProofScan({
        file,
        fileName: file.name,
        categoryHint: category,
        existingComplaints: complaints,
        demoScenario: 'valid',
      });
      setProofResult(analysis);
    } catch {
      setFormError('ProofScan image check encountered an error. You can still submit your complaint.');
    } finally {
      setProofLoading(false);
    }
  };

  const handleSampleProofScan = async (scenario = 'valid') => {
    setFormError('');
    setPhotoPreview('sample');
    const demoNames = {
      valid: `${category}_capture_gps.jpg`,
      mismatch: 'wrong_category_demo.jpg',
      duplicate: 'reused_evidence_demo.jpg',
    };
    const pickedName = demoNames[scenario] || 'street_capture_gps.jpg';
    setPhotoName(pickedName);
    setProofLoading(true);
    try {
      const analysis = await analyzeImageWithProofScan({
        fileName: pickedName,
        categoryHint: category,
        existingComplaints: complaints,
        demoScenario: scenario,
      });
      setProofResult(analysis);
    } catch {
      setFormError('Failed to run demo ProofScan check.');
    } finally {
      setProofLoading(false);
    }
  };

  const clearPhoto = () => {
    setPhotoPreview(null);
    setPhotoName('');
    setProofResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateComplaintSubmission({ description, location });
    if (!validation.valid) {
      setFormError(validation.error);
      return;
    }
    setFormError('');
    setSubmitting(true);

    try {
      const effectiveTitle =
        title.trim() ||
        (description.trim().length > 52
          ? `${description.trim().slice(0, 52)}...`
          : description.trim());

      const aiAnalysis = await analyzeSubmittedComplaint({
        title: effectiveTitle,
        description: description.trim(),
        category,
        location: location.trim(),
        ward,
        selectedLanguage: uiLang,
        proofResult,
        existingComplaints: complaints,
      });

      const tr = aiAnalysis.translation;
      const finalEnglishTitle = tr?.translatedTitle || effectiveTitle;
      const finalEnglishDescription = tr?.translatedDescription || description.trim();
      const finalCategory = aiAnalysis.suggestedCategory || category;

      const selectedWard = WARDS.find((w) => w.id === ward) || WARDS[0];
      const shouldLinkCluster = Boolean(liveClusterMatch && clusterChoice === 'link');
      const matchedCluster = liveClusterMatch?.cluster || null;

      const newTicket = {
        id: `CIV-2026-${Math.floor(4820 + Math.random() * 170)}`,
        isDemoRecord: false,
        recordOrigin: 'live-session',
        title: finalEnglishTitle,
        description: finalEnglishDescription,
        category: finalCategory,
        ward: shouldLinkCluster ? matchedCluster.ward : selectedWard.id,
        wardName: shouldLinkCluster ? matchedCluster.wardName : selectedWard.name,
        location: location.trim(),
        coordinates: shouldLinkCluster
          ? {
              x: Math.min(88, Math.max(12, matchedCluster.coordinates.x + (Math.random() * 4 - 2))),
              y: Math.min(88, Math.max(12, matchedCluster.coordinates.y + (Math.random() * 4 - 2))),
              lat: 28.61 + Math.random() * 0.03,
              lng: 77.2 + Math.random() * 0.04,
            }
          : {
              x: Math.floor(22 + Math.random() * 58),
              y: Math.floor(22 + Math.random() * 58),
              lat: 28.61 + Math.random() * 0.03,
              lng: 77.2 + Math.random() * 0.04,
            },
        status: shouldLinkCluster ? matchedCluster.status : 'Pending Review',
        priority: aiAnalysis.suggestedPriority,
        reportedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        slaRemaining: `${aiAnalysis.slaHours}h 00m`,
        assignedOfficer: shouldLinkCluster
          ? matchedCluster.assignedOfficer
          : `Queue: ${aiAnalysis.suggestedDepartment}`,
        citizenName: citizenName.trim() || 'Verified Citizen',
        language: tr?.wasTranslated
          ? `${tr.detectedLanguageLabel} -> English (Simulated)`
          : languageUsed,
        wasTranslated: Boolean(tr?.wasTranslated),
        originalLanguage: tr?.detectedLanguageLabel || 'English',
        originalTitle: tr?.originalTitle || effectiveTitle,
        originalDescription: tr?.originalDescription || description.trim(),
        photoPreview: photoPreview && photoPreview !== 'sample' ? photoPreview : null,
        clusterId: shouldLinkCluster ? matchedCluster.id : null,
        duplicateCount: shouldLinkCluster ? matchedCluster.reportCount + 1 : 1,
        proofScan: proofResult || {
          verified: true,
          confidence: 91.2,
          detectedIssue: 'Citizen Submission • Metadata Logged (Simulated)',
          severityScore: aiAnalysis.suggestedPriority === 'Critical' ? 8.8 : 7.4,
          authenticity: 'Simulated Portal Check',
        },
        trustLoop: {
          stage: shouldLinkCluster
            ? `Linked to Cluster ${matchedCluster.id}`
            : 'Submitted • Awaiting Officer Dispatch',
          citizenVerified: false,
          beforeScore: 20,
          afterScore: null,
          completionNotes: '',
          afterPhotoUrl: null,
          afterPhotoLabel: null,
          citizenFeedback: '',
          reopenCount: 0,
          aiComparison: null,
          timeline: [
            {
              id: `tl-${Date.now()}`,
              timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
              actor: citizenName.trim() || 'Verified Citizen',
              role: 'Citizen',
              action: shouldLinkCluster
                ? `Submitted Complaint & Linked to ${matchedCluster.id}`
                : 'Submitted Civic Complaint',
              note: effectiveTitle,
              status: shouldLinkCluster ? matchedCluster.status : 'Pending Review',
            },
          ],
        },
      };

      onSubmitComplaint(newTicket);
      setSubmissionAnalysis({
        ticket: newTicket,
        analysis: aiAnalysis,
        linkedCluster: shouldLinkCluster ? matchedCluster : null,
        wasSuggestedButSeparated: Boolean(liveClusterMatch && clusterChoice === 'separate'),
      });
      setTitle('');
      setDescription('');
      setLocation('');
      setCitizenName('');
      setClusterChoice('link');
      clearPhoto();
      setVoiceResult(null);
    } catch {
      setFormError('Unable to process complaint submission right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const pendingTrustTickets = complaints.filter((c) => c.status === 'Awaiting Verification');

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      {/* Left 2 Columns: Citizen Complaint Submission Form + Post-Submission AI Panel */}
      <div className="space-y-6 xl:col-span-2">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {copy.heading}
              </h2>
              <p className="text-xs text-slate-500">{copy.subheading}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Citizen Portal Language Selector (EN / HI / MR) */}
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setUiLang(lang.code);
                      setLanguageUsed(lang.label);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      uiLang === lang.code
                        ? 'bg-[#0A1628] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lang.nativeLabel.split(' ')[0]}
                  </button>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Simulated AI
              </span>
            </div>
          </div>

          {/* Multilingual Voice & Written Sample Intake Bar */}
          {formError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{formError}</span>
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A1628] text-teal-400">
                  <Mic className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900">{copy.voiceTitle}</p>
                  <p className="text-[11px] text-slate-500">{copy.voiceSub}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleLoadWrittenSample('hi')}
                  className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 hover:bg-teal-100"
                >
                  <Globe2 className="h-3 w-3" />
                  Try Hindi Text
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadWrittenSample('mr')}
                  className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 hover:bg-teal-100"
                >
                  <Globe2 className="h-3 w-3" />
                  Try Marathi Text
                </button>
                {VOICE_PRESETS.map((preset) => (
                  <button
                    key={preset.code}
                    type="button"
                    disabled={voiceLoading}
                    onClick={() => handleVoiceSimulate(preset.code)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-teal-400 hover:text-teal-700 disabled:opacity-50"
                  >
                    <Mic className="h-3 w-3 text-teal-600" />
                    {preset.lang.split(' ')[0]} Voice
                  </button>
                ))}
              </div>
            </div>

            {voiceLoading && (
              <div className="mt-3 flex items-center gap-2 text-xs font-medium text-teal-700">
                <Loader2 className="h-4 w-4 animate-spin" />
                Simulating speech transcription and entity extraction...
              </div>
            )}

            {voiceResult && !voiceLoading && (
              <div className="mt-3 rounded-xl border border-teal-200 bg-white p-3 text-xs">
                <p className="text-[11px] font-semibold text-teal-700">
                  Simulated {voiceResult.lang} Transcript ({voiceResult.confidence}% confidence)
                </p>
                <p className="mt-1 italic text-slate-500">“{voiceResult.transcriptOriginal}”</p>
                <p className="mt-1 font-medium text-slate-800">
                  Translated: “{voiceResult.transcriptEnglish}”
                </p>
              </div>
            )}
          </div>

          {/* Category Cards */}
          <div className="mt-5">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              {copy.stepCategory}
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {CATEGORIES.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">{cat.label}</p>
                    <p className="mt-1 text-[10px] text-slate-500">SLA: {cat.slaHours}h</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form Fields */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {copy.titleLabel} <span className="font-normal text-slate-400">{copy.titleOptional}</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={copy.titlePlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {copy.descLabel}
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={copy.descPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {copy.locLabel}
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={copy.locPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3.5 pl-9 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">{copy.wardLabel}</label>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
              >
                {WARDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.id} — {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">{copy.nameLabel}</label>
              <input
                type="text"
                value={citizenName}
                onChange={(e) => setCitizenName(e.target.value)}
                placeholder={copy.namePlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
              />
            </div>

            {/* ProofScan Upload & Interactive Demo Scenarios */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {copy.photoLabel}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex min-w-[140px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-teal-500 hover:bg-teal-50/40">
                  <UploadCloud className="h-4 w-4 text-teal-600" />
                  <span className="truncate">{photoName || 'Choose Image'}</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => handleSampleProofScan('valid')}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-[11px] font-semibold text-teal-700 hover:bg-teal-50"
                >
                  Valid Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleProofScan('mismatch')}
                  className="rounded-xl border border-amber-200 bg-amber-50/70 px-2.5 py-2.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                >
                  Test Mismatch
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleProofScan('duplicate')}
                  className="rounded-xl border border-rose-200 bg-rose-50/70 px-2.5 py-2.5 text-[11px] font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Test Duplicate
                </button>
              </div>
            </div>
          </div>

          {/* LIVE CIVIC PULSE CLUSTER MATCH SUGGESTION */}
          {liveClusterMatch && (
            <div className="mt-5 rounded-2xl border border-teal-400/70 bg-gradient-to-br from-[#0A1628] to-[#11223D] p-4 text-white shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-teal-300">
                        Civic Pulse Match Detected
                      </span>
                      <span className="rounded-full bg-teal-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-teal-200">
                        {liveClusterMatch.similarity}% match
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                        {liveClusterMatch.cluster.id} • {liveClusterMatch.cluster.reportCount} reports
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-white">
                      {liveClusterMatch.cluster.title} ({liveClusterMatch.cluster.affectedArea})
                    </p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Signals: {liveClusterMatch.reasons.join(' • ')}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCluster(liveClusterMatch.cluster.id)}
                  className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-teal-300 hover:bg-white/10"
                >
                  Inspect Cluster
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => setClusterChoice('link')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    clusterChoice === 'link'
                      ? 'bg-teal-500 text-[#060E1A]'
                      : 'bg-white/10 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Link to Existing Cluster (Recommended)
                </button>
                <button
                  type="button"
                  onClick={() => setClusterChoice('separate')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    clusterChoice === 'separate'
                      ? 'bg-white text-[#0A1628]'
                      : 'bg-white/10 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  Treat as Separate Issue
                </button>
              </div>
            </div>
          )}

          {/* Photo Preview + ProofScan Visual Analysis Panel */}
          {(proofLoading || proofResult) && (
            <div className="mt-4 space-y-3">
              {proofLoading ? (
                <div className="flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50/50 p-4 text-xs font-semibold text-teal-800">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  ProofScan inspecting image dimensions, visual elements &amp; duplicate fingerprint...
                </div>
              ) : (
                <>
                  {photoPreview && (
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center gap-3">
                        {photoPreview !== 'sample' ? (
                          <img
                            src={photoPreview}
                            alt="Uploaded civic evidence"
                            className="h-12 w-12 rounded-lg object-cover ring-1 ring-teal-300"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0A1628] text-teal-400">
                            <Camera className="h-5 w-5" />
                          </div>
                        )}
                        <div className="text-xs">
                          <p className="font-semibold text-slate-900">{photoName}</p>
                          <p className="text-[11px] text-slate-500">
                            {proofResult.dimensions} • Fingerprint {proofResult.fingerprint.slice(0, 18)}...
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearPhoto}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  )}

                  <ProofScanPanel
                    analysis={proofResult}
                    onApplySuggestedCategory={(suggested) => {
                      setCategory(suggested);
                      setProofResult((prev) =>
                        prev
                          ? {
                              ...prev,
                              categoryMismatch: false,
                              mismatchWarning: null,
                              relevanceScore: 94,
                              confidence: 94,
                              verified: !prev.isDuplicateImage,
                            }
                          : null
                      );
                    }}
                    onInspectDuplicateTicket={(ticketId) => {
                      const found = complaints.find((c) => c.id === ticketId);
                      if (found) onSelectComplaint(found);
                    }}
                  />
                </>
              )}
            </div>
          )}

          {/* Submit Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-[11px] text-slate-500">
              {liveClusterMatch && clusterChoice === 'link'
                ? `Will link to cluster ${liveClusterMatch.cluster.id} instead of creating a duplicate dispatch.`
                : 'Submitting updates Civic Pulse, Officer Workspace & GIS Map immediately.'}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {liveClusterMatch && clusterChoice === 'link' ? copy.linkBtn : copy.submitBtn}
            </button>
          </div>
        </form>

        {/* Post-Submission AI Analysis Panel */}
        {submissionAnalysis && (
          <div className="rounded-2xl border border-teal-300 bg-white p-6 shadow-md">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      AI Triage Analysis Panel
                    </h3>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200">
                      Simulated AI Preview
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Ticket <span className="font-mono font-semibold text-teal-700">{submissionAnalysis.ticket.id}</span>{' '}
                    {submissionAnalysis.linkedCluster
                      ? `linked into cluster ${submissionAnalysis.linkedCluster.id}`
                      : 'added as a primary ticket'}{' '}
                    at {submissionAnalysis.analysis.analyzedAt}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {submissionAnalysis.linkedCluster && (
                  <button
                    type="button"
                    onClick={() => onOpenCluster(submissionAnalysis.linkedCluster.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-700"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    View Cluster in Civic Pulse
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSelectComplaint(submissionAnalysis.ticket)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Inspect Ticket
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('officer')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#11223D]"
                >
                  Officer Workspace
                  <ArrowRight className="h-3.5 w-3.5 text-teal-400" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <Building2 className="h-3.5 w-3.5 text-teal-600" />
                  Suggested Department
                </div>
                <p className="mt-1.5 font-display text-sm font-bold text-slate-900">
                  {submissionAnalysis.analysis.suggestedDepartment}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Target SLA: {submissionAnalysis.analysis.slaHours} hours
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                  Assigned Priority
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <PriorityBadge priority={submissionAnalysis.analysis.suggestedPriority} />
                  <span className="text-[11px] text-slate-500">Based on hazard keywords &amp; severity</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 sm:col-span-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <FileText className="h-3.5 w-3.5 text-teal-600" />
                  Short AI Summary (English Officer Routing)
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-800">
                  {submissionAnalysis.analysis.summary}
                </p>
                {submissionAnalysis.ticket.wasTranslated && (
                  <div className="mt-2.5 rounded-lg border border-slate-200 bg-white p-2.5 text-[11px]">
                    <span className="font-semibold text-teal-700">
                      Preserved Original ({submissionAnalysis.ticket.originalLanguage}):
                    </span>{' '}
                    <span className="text-slate-600">
                      {submissionAnalysis.ticket.originalDescription}
                    </span>
                  </div>
                )}
              </div>

              <div
                className={`rounded-xl border p-4 sm:col-span-2 ${
                  submissionAnalysis.linkedCluster
                    ? 'border-teal-300 bg-teal-50/70'
                    : submissionAnalysis.analysis.duplicateMatch.isDuplicateCluster
                    ? 'border-amber-200 bg-amber-50/70'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                    <Layers className="h-3.5 w-3.5 text-teal-700" />
                    Civic Pulse Clustering Result
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-800 ring-1 ring-slate-200">
                    {submissionAnalysis.analysis.duplicateMatch.similarity}% Match
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-slate-800">
                  {submissionAnalysis.linkedCluster
                    ? `Successfully linked to cluster ${submissionAnalysis.linkedCluster.id} ("${submissionAnalysis.linkedCluster.title}"). Cluster now holds ${submissionAnalysis.linkedCluster.reportCount + 1} consolidated citizen reports.`
                    : submissionAnalysis.wasSuggestedButSeparated
                    ? 'A related cluster was detected, and you chose to register this as a separate standalone issue.'
                    : submissionAnalysis.analysis.duplicateMatch.message}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
              <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              Simulated frontend triage + token-similarity clustering via{' '}
              <code className="font-mono text-slate-700">src/services/civicPulseEngine.js</code>.
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Resolution Trust Loop + Citizen Tracker */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200/90 bg-[#0A1628] p-5 text-white shadow-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-teal-400" />
            <h3 className="font-display text-base font-bold">Resolution Trust Loop</h3>
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Verify completed field work before a municipal ticket can be permanently closed.
          </p>

          <div className="mt-4 space-y-3">
            {pendingTrustTickets.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300">
                All repaired complaints have been verified by citizens!
              </div>
            ) : (
              pendingTrustTickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold text-teal-300">{t.id}</span>
                    <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                      Sign-Off Needed
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-white">{t.title}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Simulated After-Repair Score:{' '}
                    <span className="font-mono text-emerald-300">{t.trustLoop?.afterScore ?? 95}/100</span>
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onVerifyResolution(t.id, 'confirm')}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-500 px-3 py-1.5 text-xs font-semibold text-[#060E1A] transition hover:bg-teal-400"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      Confirm Fixed
                    </button>
                    <button
                      type="button"
                      onClick={() => onVerifyResolution(t.id, 'still_exists')}
                      className="rounded-lg bg-rose-600/90 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-rose-500"
                    >
                      Still Exists
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('trust-loop')}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-teal-300 transition hover:bg-white/10"
          >
            Open Full Trust Loop Ledger
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900">Recent Citizen Feed</h3>
          <p className="text-xs text-slate-500">Live shared-state grievance ledger</p>
          <div className="mt-4 space-y-3">
            {complaints.slice(0, 5).map((c) => (
              <div
                key={c.id}
                onClick={() => onSelectComplaint(c)}
                className="cursor-pointer rounded-xl border border-slate-200/80 p-3 transition hover:border-teal-300 hover:bg-slate-50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-teal-700">{c.id}</span>
                  <StatusBadge status={c.status} />
                </div>
                <p className="mt-1.5 text-xs font-semibold text-slate-900">{c.title}</p>
                <div className="mt-2 flex items-center justify-between">
                  <CategoryBadge categoryId={c.category} />
                  <span className="text-[11px] text-slate-500">{c.ward}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
