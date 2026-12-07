import React, { useState } from 'react';
import { AlertCircle, Camera, CheckCircle2, Loader2, Sparkles, Trash2, UploadCloud } from 'lucide-react';
import Modal from './Modal';
import { CategoryBadge, PriorityBadge } from './StatusBadge';
import { validateImageFile, validateOfficerResolutionNotes } from '../../utils/validation';

export default function ResolutionSubmitModal({
  ticket,
  open,
  onClose,
  onSubmitResolution,
}) {
  const [completionNotes, setCompletionNotes] = useState('');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState(null);
  const [afterPhotoLabel, setAfterPhotoLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  if (!ticket) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      setFormError(check.error);
      e.target.value = '';
      return;
    }
    setFormError('');
    setAfterPhotoUrl(URL.createObjectURL(file));
    setAfterPhotoLabel(file.name);
  };

  const handleUseDemoPhoto = () => {
    setFormError('');
    setAfterPhotoUrl(`demo-after-${ticket.category}`);
    setAfterPhotoLabel(`${ticket.id.toLowerCase()}_after_repair.jpg`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const noteCheck = validateOfficerResolutionNotes(completionNotes);
    if (!noteCheck.valid) {
      setFormError(noteCheck.error);
      return;
    }
    setFormError('');
    setSubmitting(true);
    try {
      await onSubmitResolution({
        ticketId: ticket.id,
        completionNotes: completionNotes.trim(),
        afterPhotoUrl,
        afterPhotoLabel,
      });
      setCompletionNotes('');
      setAfterPhotoUrl(null);
      setAfterPhotoLabel('');
      onClose();
    } catch {
      setFormError('Failed to submit officer completion proof. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      subtitle={`Officer Resolution Submission • ${ticket.id}`}
      title={ticket.title}
    >
      <form onSubmit={handleSubmit} className="space-y-5 text-xs">
        {formError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{formError}</span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge categoryId={ticket.category} />
          <PriorityBadge priority={ticket.priority} />
          <span className="text-slate-500">{ticket.location}</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="font-semibold text-slate-800">Original Complaint Summary</p>
          <p className="mt-1 leading-relaxed text-slate-600">{ticket.description}</p>
        </div>

        <div>
          <label className="mb-1.5 block font-semibold text-slate-800">
            Officer Completion Notes *
          </label>
          <textarea
            rows={3}
            required
            value={completionNotes}
            onChange={(e) => setCompletionNotes(e.target.value)}
            placeholder="Describe repair work completed, materials/parts replaced, and safety verification..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-semibold text-slate-800">
            After-Repair Photo Evidence <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-teal-500 hover:bg-teal-50/40">
              <UploadCloud className="h-4 w-4 text-teal-600" />
              <span className="truncate">{afterPhotoLabel || 'Upload After-Repair Photo'}</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
            <button
              type="button"
              onClick={handleUseDemoPhoto}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
            >
              Use Demo After-Photo
            </button>
          </div>

          {afterPhotoUrl && (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/50 p-3">
              <div className="flex items-center gap-3">
                {!afterPhotoUrl.startsWith('demo-') ? (
                  <img
                    src={afterPhotoUrl}
                    alt="After repair preview"
                    className="h-12 w-12 rounded-lg object-cover ring-1 ring-teal-300"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0A1628] text-teal-400">
                    <Camera className="h-5 w-5" />
                  </div>
                )}
                <div>
                  <p className="font-semibold text-slate-900">{afterPhotoLabel}</p>
                  <p className="text-[11px] text-teal-700">Ready for simulated Before/After comparison</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAfterPhotoUrl(null);
                  setAfterPhotoLabel('');
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-rose-600"
                title="Remove after-photo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#0A1628] p-3.5 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-teal-400" />
            <span className="text-[11px] text-slate-200">
              Submitting moves ticket to <strong>Awaiting Verification</strong> and runs simulated evidence check.
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Submit Resolution for Citizen Sign-Off
          </button>
        </div>
      </form>
    </Modal>
  );
}

