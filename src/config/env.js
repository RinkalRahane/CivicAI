/**
 * Public Frontend Environment Configuration
 * -----------------------------------------
 * Only expose non-sensitive `VITE_*` variables in browser code.
 * NEVER store OpenAI, Gemini, database, or cloud storage secrets in `VITE_*`.
 * All secret keys must live on your backend API server (see `.env.example`).
 */

const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

export const APP_CONFIG = {
  appName: 'CivicAI',
  environment: metaEnv.VITE_APP_ENV || 'hackathon-demo',
  apiBaseUrl: metaEnv.VITE_API_BASE_URL || '',
  aiMode: metaEnv.VITE_AI_MODE || 'simulated', // 'simulated' | 'api'
  enableLocalPersistence: metaEnv.VITE_ENABLE_PERSISTENCE !== 'false',
  maxUploadBytes: 5 * 1024 * 1024, // 5 MB
};

export function isLiveBackendConfigured() {
  return Boolean(APP_CONFIG.apiBaseUrl && APP_CONFIG.aiMode === 'api');
}
