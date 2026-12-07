# CivicAI — Intelligent Civic Grievance & Resolution System

**CivicAI** is a smart-city municipal grievance & operations platform built for the **Homing Automation Hackathon**. It connects citizen reporting with officer triage, duplicate clustering, risk scoring, route planning, AI decision support, and verified closure in a unified React + Vite application.

---

## Core Modules

- **Product & Demo Hub (`LandingView`)** — Platform overview, live demo/session record counters, 4-step guided demonstration workflow, and one-click **Reset Demo Data**.
- **Citizen Portal (`CitizenPortal`)** — Supports **English, Hindi (हिन्दी), and Marathi (मराठी)** UI & complaint text, simulated multilingual translation (preserving original text), voice sample intake, **ProofScan AI** photo inspection, and real-time **Civic Pulse** cluster-linking suggestions.
- **ProofScan AI (`proofScanEngine.js`)** — Inspects uploaded image dimensions/brightness, generates an offscreen `<canvas>` perceptual fingerprint for duplicate-image detection, checks category relevance, and provides interactive demo mismatch/duplicate triggers.
- **Civic Pulse (`civicPulseEngine.js` + `CivicPulseView`)** — Groups overlapping citizen reports using category matching, Jaccard token overlap, and geospatial proximity into shared issue clusters.
- **Civic Risk Radar (`riskRadarEngine.js` + `RiskRadarView`)** — Transparent 100-point rule-based risk indicators combining Recurrence (`35`), Unresolved Age (`25`), Trend Velocity (`20`), and Category Hazard (`20`), with preventive maintenance recommendations.
- **Officer Workspace (`OfficerDashboard`)** — English-first triage queue with status transitions, crew assignment, cluster/ProofScan filters, and **Translated + Show Original** toggles.
- **Smart WorkRoute (`workRouteEngine.js` + `WorkRouteView`)** — Geographic ward batching and Haversine + urgency visit-order planning on an interactive route map.
- **Resolution Trust Loop (`TrustLoopView` + `ResolutionSubmitModal`)** — Officers submit completion notes and optional after-photos; simulated AI compares before/after evidence; citizens confirm resolution, reopen unresolved issues, or request review with a full audit timeline.
- **Officer Copilot (`copilotEngine.js` + `OfficerCopilotView`)** — Data-driven assistant reading live app state to explain priorities/risks, generate daily briefings, and draft copyable reports requiring officer review.
- **Civic Analytics (`analyticsEngine.js` + `AnalyticsView`)** — Live KPIs, date/ward/department/category filters, trend charts, department SLA breakdown, hotspot map, and data-driven insights.

---

## Local Setup & Commands

```bash
# 1. Install dependencies
npm install

# 2. Copy public environment template (optional)
cp .env.example .env.local

# 3. Start local dev server
npm run dev

# 4. Run lint, automated integration tests, and production build
npm run lint
npm test
npm run build
```

---

## Hackathon Demo Guide & Demo Accounts (3–5 Minute Presentation)

1. Run `npm run dev` and open the URL printed by Vite (default `http://localhost:5173`).
2. You will land on **Demo Home**, which includes the **6-Stage Guided Presentation Journey**, **One-Click Demo Personas**, and a **Reset Demo Data** button so you can repeat the demo cleanly anytime.
3. Click **Demo Login** (top bar or sidebar) to switch or sign in with any of the 3 demo accounts:

| Role | Demo Email | Passcode | Primary Presentation Focus |
| :--- | :--- | :--- | :--- |
| **Citizen** | `citizen@civicai.demo` | `CivicDemo@2026` | Submit EN/HI/MR complaint, test ProofScan & Civic Pulse linking, verify closure in Trust Loop |
| **Municipal Officer** | `officer@civicai.demo` | `OfficerDemo@2026` | Triage queue, Civic Risk Radar, Officer Copilot briefings, Civic Analytics & GIS Map |
| **Field Worker** | `field@civicai.demo` | `FieldDemo@2026` | Smart WorkRoute visit sequence, mark tasks In Progress, upload completion notes & after-photo |

### Suggested 4-Minute Live Demo Flow
1. **Citizen (`citizen@civicai.demo`)**: Open **Citizen Portal** → switch to **हिन्दी** → click **Try Hindi Text** → click **Test Mismatch** then **Valid Demo** in ProofScan → click **Link Report to Cluster** (`PULSE-NG-09`).
2. **Municipal Officer (`officer@civicai.demo`)**: Open **Civic Pulse** to show the updated cluster, check **Civic Risk Radar** (`Why This Risk Received X/100`), open **Officer Workspace** (click **Translated** to show original Hindi preserved), and click **Daily Briefing** in **Officer Copilot**.
3. **Field Worker (`field@civicai.demo`)**: Open **Smart WorkRoute**, show proximity + urgency sequencing, mark a stop **In Progress**, then click **Mark Completed** to upload completion notes + demo after-photo.
4. **Citizen (`citizen@civicai.demo`)**: Open **Trust Loop**, inspect side-by-side before/after evidence + simulated comparison, and click **Confirm Resolution** (or **Issue Still Exists** to show the reopen audit trail). Click **Reset Demo Data** before the next judge!

---

## Environment Variables & Security Notes

See [`.env.example`](.env.example). Only non-sensitive public variables (`VITE_*`) belong in the frontend:

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | *(empty)* | Optional backend API base URL (e.g. `https://api.yourdomain.com`) |
| `VITE_AI_MODE` | `simulated` | `simulated` (client-side demo engines) or `api` (backend proxy) |
| `VITE_APP_ENV` | `hackathon-demo` | Environment label |
| `VITE_ENABLE_PERSISTENCE` | `true` | Persist demo state across refreshes in `localStorage` |

> **Security**: Never put OpenAI, Gemini, database credentials, or cloud storage secrets in `VITE_*` variables. When moving beyond demo mode, proxy all LLM/vision/translation calls through a backend server.

---

## Production Deployment (Vercel / Netlify / Static Hosting)

CivicAI builds to a standard static bundle in `dist/`:

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Node version**: `20+` (verified on Node `v24.20.0`)

### Missing Integrations Required for Live Government Production

1. **Backend Database & API**: FastAPI / Node + PostgreSQL (PostGIS) to replace `localStorage` persistence and `INITIAL_COMPLAINTS`.
2. **Authentication & RBAC**: JWT / OAuth2 municipal SSO replacing the client-side Citizen/Officer demo role switcher.
3. **Cloud Object Storage**: S3 / GCS signed uploads for citizen before-photos and officer after-photos instead of browser `blob:` URLs.
4. **Live Vision & LLM APIs**: Connect `src/services/proofScanEngine.js`, `src/services/multilingualEngine.js`, `src/services/copilotEngine.js`, and `src/services/aiService.js` to backend endpoints holding your Vision/LLM API keys.
5. **Road-Network Routing API**: Replace the `1.28×` Haversine urban grid estimate in `src/services/workRouteEngine.js` with OSRM or Google Routes API for turn-by-turn road distances.
