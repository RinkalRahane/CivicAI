/**
 * Input & File Upload Validation Helpers
 * --------------------------------------
 * Validates citizen submissions, officer completion notes, and image uploads.
 */

import { APP_CONFIG } from '../config/env.js';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a JPEG, PNG, or WebP image.',
    };
  }
  if (file.size > APP_CONFIG.maxUploadBytes) {
    return {
      valid: false,
      error: 'Image exceeds the 5 MB upload limit. Please select a smaller photo.',
    };
  }
  return { valid: true, error: null };
}

export function validateComplaintSubmission({ description = '', location = '' }) {
  const cleanDesc = description.trim();
  const cleanLoc = location.trim();

  if (cleanDesc.length < 10) {
    return {
      valid: false,
      error: 'Please enter at least 10 characters describing the civic issue.',
    };
  }
  if (cleanLoc.length < 3) {
    return {
      valid: false,
      error: 'Please provide a valid street name or nearby landmark (at least 3 characters).',
    };
  }
  if (cleanDesc.length > 1200) {
    return {
      valid: false,
      error: 'Description is too long (maximum 1,200 characters).',
    };
  }
  return { valid: true, error: null };
}

export function validateOfficerResolutionNotes(notes = '') {
  const clean = notes.trim();
  if (clean.length < 8) {
    return {
      valid: false,
      error: 'Please enter at least 8 characters of officer completion notes.',
    };
  }
  return { valid: true, error: null };
}
