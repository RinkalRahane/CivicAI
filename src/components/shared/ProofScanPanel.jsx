import React from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  CopyCheck,
  Info,
  Sparkles,
  Tag,
} from 'lucide-react';

export default function ProofScanPanel({
  analysis,
  onApplySuggestedCategory,
  onInspectDuplicateTicket,
  compact = false,
}) {
  if (!analysis) return null;

  const relevance = analysis.relevanceScore ?? analysis.confidence ?? 90;
  const qualityScore = analysis.qualityScore ?? 88;
  const elements = analysis.detectedElements || ['Roadway Surface', 'Civic Infrastructure'];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0A1628] text-teal-400">
            <Camera className="h-4 w-4" />
          </span>
          <h4 className="font-display text-sm font-bold text-slate-900">ProofScan Image Analysis</h4>
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200">
            Demo Logic (API-Ready)
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            analysis.categoryMismatch || analysis.isDuplicateImage
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
          }`}
        >
          {analysis.categoryMismatch || analysis.isDuplicateImage ? (
            <>
              <AlertTriangle className="h-3 w-3" />
              Review Flagged
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3 w-3" />
              Checks Passed
            </>
          )}
        </span>
      </div>

      {/* Category Mismatch Warning */}
      {analysis.categoryMismatch && analysis.mismatchWarning && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Category Mismatch Warning</p>
              <p className="text-[11px] text-amber-900">{analysis.mismatchWarning}</p>
            </div>
          </div>
          {onApplySuggestedCategory && analysis.detectedCategory && (
            <button
              type="button"
              onClick={() => onApplySuggestedCategory(analysis.detectedCategory)}
              className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
            >
              Switch to {analysis.detectedCategoryLabel}
            </button>
          )}
        </div>
      )}

      {/* Duplicate / Reused Image Warning */}
      {analysis.isDuplicateImage && analysis.duplicateWarning && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-950">
          <div className="flex items-start gap-2">
            <CopyCheck className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-bold">Possible Duplicate / Reused Image Warning</p>
              <p className="text-[11px] text-rose-900">{analysis.duplicateWarning}</p>
            </div>
          </div>
          {onInspectDuplicateTicket && analysis.duplicateTicketId && (
            <button
              type="button"
              onClick={() => onInspectDuplicateTicket(analysis.duplicateTicketId)}
              className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
            >
              View {analysis.duplicateTicketId}
            </button>
          )}
        </div>
      )}

      {/* Relevance Score + Quality Assessment */}
      <div className={`mt-3 grid grid-cols-1 gap-3 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">Image Relevance Score</span>
            <span
              className={`font-mono font-bold ${
                relevance >= 75 ? 'text-teal-700' : 'text-amber-700'
              }`}
            >
              {relevance}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full ${
                relevance >= 75 ? 'bg-teal-600' : 'bg-amber-500'
              }`}
              style={{ width: `${relevance}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {analysis.detectedIssue || 'Visual issue matched'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">Image Quality Assessment</span>
            <span className="font-mono font-bold text-slate-800">{qualityScore}/100</span>
          </div>
          <p className="mt-1.5 text-xs font-bold text-slate-900">
            {analysis.qualityAssessment || 'Clear & Readable'}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
            {analysis.dimensions || 'Metadata verified'} • {analysis.fileName || 'uploaded_image.jpg'}
          </p>
        </div>
      </div>

      {/* Detected Visual Elements */}
      <div className="mt-3">
        <span className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <Tag className="h-3 w-3 text-teal-600" />
          Detected Visual Elements
        </span>
        <div className="flex flex-wrap gap-1.5">
          {elements.map((el) => (
            <span
              key={el}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700"
            >
              {el}
            </span>
          ))}
        </div>
      </div>

      {/* AI Explanation */}
      <div className="mt-3 rounded-xl border border-slate-200/80 bg-[#0A1628] p-3 text-xs text-slate-200">
        <div className="flex items-center gap-1.5 font-semibold text-teal-300">
          <Sparkles className="h-3.5 w-3.5" />
          ProofScan Explanation (Simulated)
        </div>
        <p className="mt-1 leading-relaxed text-slate-300">
          {analysis.explanation ||
            'Simulated analysis evaluates category relevance, image clarity, and perceptual fingerprint uniqueness.'}
        </p>
      </div>

      <p className="mt-2.5 flex items-center gap-1.5 text-[10px] text-slate-400">
        <Info className="h-3 w-3 shrink-0" />
        Client-side image inspection + demo vision logic in{' '}
        <code className="font-mono text-slate-600">src/services/proofScanEngine.js</code> (swap for live Vision API anytime).
      </p>
    </div>
  );
}

