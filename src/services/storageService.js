/**
 * Client-side Demo State Persistence
 * -----------------------------------
 * Saves complaints across browser refreshes during demos and provides a
 * one-click reset back to the baseline synthetic dataset.
 */

import { APP_CONFIG } from '../config/env.js';
import { INITIAL_COMPLAINTS } from '../data/mockComplaints.js';

const STORAGE_KEY = 'civicai_complaints_state_v1';

function sanitizeForStorage(list) {
  return list.map((item) => ({
    ...item,
    // Blob URLs cannot survive a page reload, so omit transient blob references
    photoPreview:
      item.photoPreview && item.photoPreview.startsWith('blob:') ? null : item.photoPreview,
    trustLoop: item.trustLoop
      ? {
          ...item.trustLoop,
          afterPhotoUrl:
            item.trustLoop.afterPhotoUrl && item.trustLoop.afterPhotoUrl.startsWith('blob:')
              ? `demo-after-${item.category}`
              : item.trustLoop.afterPhotoUrl,
        }
      : item.trustLoop,
  }));
}

export function loadInitialComplaints() {
  if (!APP_CONFIG.enableLocalPersistence || typeof window === 'undefined') {
    return INITIAL_COMPLAINTS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_COMPLAINTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_COMPLAINTS;
  } catch {
    return INITIAL_COMPLAINTS;
  }
}

export function saveComplaintsToStorage(complaints) {
  if (!APP_CONFIG.enableLocalPersistence || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeForStorage(complaints)));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function resetComplaintsStorage() {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }
  return INITIAL_COMPLAINTS;
}
