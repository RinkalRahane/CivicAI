// Hackathon Demo Accounts for CivicAI (Client-side Demo RBAC Simulation)
// Note: These are public presentation-only demo personas, not production auth credentials.

export const DEMO_ACCOUNTS = [
  {
    role: 'citizen',
    label: 'Citizen',
    name: 'Ananya Sharma',
    email: 'citizen@civicai.demo',
    passcode: 'CivicDemo@2026',
    department: 'Ward W-07 Resident',
    defaultView: 'citizen',
    summary: 'Submit multilingual grievances + photos, link to clusters, and verify completed repairs.',
    allowedViews: ['landing', 'presentation', 'overview', 'citizen', 'civic-pulse', 'trust-loop', 'map', 'ai-hub'],
  },
  {
    role: 'officer',
    label: 'Municipal Officer',
    name: 'Eng. R. Kulkarni',
    email: 'officer@civicai.demo',
    passcode: 'OfficerDemo@2026',
    department: 'Public Works & Command Ops',
    defaultView: 'officer',
    summary: 'Full command access: triage queue, Risk Radar, Officer Copilot, Analytics, and crew dispatch.',
    allowedViews: [
      'landing',
      'presentation',
      'overview',
      'citizen',
      'officer',
      'copilot',
      'work-route',
      'civic-pulse',
      'risk-radar',
      'trust-loop',
      'map',
      'analytics',
      'ai-hub',
    ],
  },
  {
    role: 'field',
    label: 'Field Worker',
    name: 'Field Crew Alpha (Unit-01)',
    email: 'field@civicai.demo',
    passcode: 'FieldDemo@2026',
    department: 'Mobile Repair & Dispatch Crew',
    defaultView: 'work-route',
    summary: 'View optimized Smart WorkRoute stops, mark tasks In Progress, and upload completion proof.',
    allowedViews: ['landing', 'presentation', 'overview', 'work-route', 'trust-loop', 'map', 'civic-pulse', 'ai-hub'],
  },
];

export function getDemoAccount(role) {
  return DEMO_ACCOUNTS.find((a) => a.role === role) || DEMO_ACCOUNTS[1];
}
