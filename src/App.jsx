import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Layers, Lock, MapPin, ShieldCheck, UserCheck } from 'lucide-react';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import Modal from './components/shared/Modal';
import DemoLoginModal from './components/shared/DemoLoginModal';
import ProofScanPanel from './components/shared/ProofScanPanel';
import ResolutionSubmitModal from './components/shared/ResolutionSubmitModal';
import { CategoryBadge, PriorityBadge, StatusBadge } from './components/shared/StatusBadge';
import LandingView from './views/LandingView';
import PresentationView from './views/PresentationView';
import OverviewDashboard from './views/OverviewDashboard';
import CitizenPortal from './views/CitizenPortal';
import OfficerDashboard from './views/OfficerDashboard';
import CivicPulseView from './views/CivicPulseView';
import RiskRadarView from './views/RiskRadarView';
import TrustLoopView from './views/TrustLoopView';
import WorkRouteView from './views/WorkRouteView';
import OfficerCopilotView from './views/OfficerCopilotView';
import InteractiveMapView from './views/InteractiveMapView';
import AnalyticsView from './views/AnalyticsView';
import AIIntelligenceHub from './views/AIIntelligenceHub';
import {
  compareBeforeAfterEvidence,
  submitTrustLoopVerification,
} from './services/aiService';
import { buildCivicPulseClusters } from './services/civicPulseEngine';
import { buildRiskRadarIndicators } from './services/riskRadarEngine';
import { optimizeWorkRoute } from './services/workRouteEngine';
import {
  loadInitialComplaints,
  resetComplaintsStorage,
  saveComplaintsToStorage,
} from './services/storageService';
import { getDemoAccount } from './data/demoAccounts';

const NEXT_STATUS_MAP = {
  'Pending Review': 'Dispatched',
  Dispatched: 'In Progress',
  'In Progress': 'Awaiting Verification',
  'Awaiting Verification': 'Resolved',
};

const nowStamp = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

export default function App() {
  const [activeView, setActiveView] = useState('landing');
  const [userRole, setUserRole] = useState('officer');
  const [complaints, setComplaints] = useState(() => loadInitialComplaints());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [resolveTarget, setResolveTarget] = useState(null);
  const [selectedClusterId, setSelectedClusterId] = useState(null);
  const [focusedMapClusterId, setFocusedMapClusterId] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [demoLoginOpen, setDemoLoginOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    saveComplaintsToStorage(complaints);
  }, [complaints]);

  const showNotice = (msg) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 3200);
  };

  const handleResetDemo = () => {
    const fresh = resetComplaintsStorage();
    setComplaints(fresh);
    setSelectedComplaint(null);
    setResolveTarget(null);
    setSearchQuery('');
    showNotice('Demo dataset restored to baseline synthetic records.');
  };

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return complaints;
    return complaints.filter(
      (c) =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.ward.toLowerCase().includes(q) ||
        c.wardName.toLowerCase().includes(q) ||
        (c.clusterId && c.clusterId.toLowerCase().includes(q))
    );
  }, [complaints, searchQuery]);

  const clusters = useMemo(() => buildCivicPulseClusters(complaints), [complaints]);

  const riskIndicators = useMemo(
    () => buildRiskRadarIndicators(clusters, complaints),
    [clusters, complaints]
  );

  const routePlan = useMemo(() => optimizeWorkRoute(complaints), [complaints]);

  const highRiskCount = riskIndicators.filter(
    (r) => r.riskLevel === 'Critical' || r.riskLevel === 'High'
  ).length;

  const trustPendingCount = complaints.filter(
    (c) =>
      c.status === 'Awaiting Verification' ||
      c.status === 'Reopened' ||
      c.status === 'Review Requested'
  ).length;

  const openCount = complaints.filter((c) => c.status !== 'Resolved').length;
  const criticalComplaints = complaints.filter(
    (c) => c.priority === 'Critical' && c.status !== 'Resolved'
  );

  const handleSelectComplaintById = (ticketId) => {
    const found = complaints.find((c) => c.id === ticketId);
    if (found) setSelectedComplaint(found);
  };

  const handleAddComplaint = (newTicket) => {
    setComplaints((prev) => {
      if (!newTicket.clusterId) return [newTicket, ...prev];
      const updated = prev.map((c) =>
        c.clusterId === newTicket.clusterId
          ? { ...c, duplicateCount: (c.duplicateCount || 1) + 1 }
          : c
      );
      return [newTicket, ...updated];
    });
  };

  const handleUpdateStatus = (id, nextStatus) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const trustStage =
          nextStatus === 'Awaiting Verification'
            ? 'After-Photo Submitted • Citizen Sign-off Pending'
            : nextStatus === 'Resolved'
            ? 'Verified & Closed'
            : `Crew Status: ${nextStatus}`;

        const newEvent = {
          id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowStamp(),
          actor: c.assignedOfficer || 'Municipal Officer',
          role: 'Officer',
          action: `Updated Status to ${nextStatus}`,
          note: `Operational transition from ${c.status} to ${nextStatus}.`,
          status: nextStatus,
        };

        return {
          ...c,
          status: nextStatus,
          trustLoop: {
            ...c.trustLoop,
            stage: trustStage,
            afterScore:
              nextStatus === 'Awaiting Verification' || nextStatus === 'Resolved'
                ? c.trustLoop?.afterScore ?? 94
                : c.trustLoop?.afterScore,
            citizenVerified: nextStatus === 'Resolved' ? true : c.trustLoop?.citizenVerified,
            timeline: [...(c.trustLoop?.timeline || []), newEvent],
          },
        };
      })
    );
  };

  const handleAssignOfficer = (id, officer) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, assignedOfficer: officer } : c))
    );
  };

  // Officer submits completion notes + optional after-photo
  const handleOfficerSubmitResolution = async ({
    ticketId,
    completionNotes,
    afterPhotoUrl,
    afterPhotoLabel,
  }) => {
    const target = complaints.find((c) => c.id === ticketId);
    if (!target) return;

    const aiComparison = await compareBeforeAfterEvidence({
      category: target.category,
      completionNotes,
      hasAfterPhoto: Boolean(afterPhotoUrl),
      location: target.location,
    });

    const newEvent = {
      id: `tl-${Date.now()}`,
      timestamp: nowStamp(),
      actor: target.assignedOfficer || 'Municipal Officer',
      role: 'Officer',
      action: afterPhotoUrl
        ? 'Marked Resolved & Uploaded After-Photo'
        : 'Marked Resolved With Completion Notes',
      note: completionNotes,
      status: 'Awaiting Verification',
    };

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === ticketId
          ? {
              ...c,
              status: 'Awaiting Verification',
              trustLoop: {
                ...c.trustLoop,
                stage: 'Officer Resolution Submitted • Citizen Verification Pending',
                completionNotes,
                afterPhotoUrl: afterPhotoUrl || c.trustLoop?.afterPhotoUrl || null,
                afterPhotoLabel: afterPhotoLabel || c.trustLoop?.afterPhotoLabel || null,
                afterScore: aiComparison.consistencyScore,
                citizenVerified: false,
                aiComparison,
                timeline: [...(c.trustLoop?.timeline || []), newEvent],
              },
            }
          : c
      )
    );
  };

  // Citizen confirms, reopens ("still exists"), or requests review
  const handleCitizenVerify = async ({
    complaintId,
    action = 'confirm',
    feedback = '',
  }) => {
    const res = await submitTrustLoopVerification({
      complaintId,
      action,
      feedback,
    });

    const actionLabels = {
      confirm: 'Confirmed Resolution',
      still_exists: 'Reported Issue Still Exists (Reopened)',
      request_review: 'Requested Supervisor Review',
    };

    const stageLabels = {
      confirm: 'Citizen Confirmed • Resolution Trust Loop Complete',
      still_exists: 'Reopened by Citizen • Officer Review Required',
      request_review: 'Supervisor Review Requested by Citizen',
    };

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const isReopened = action === 'still_exists';
        const newEvent = {
          id: `tl-${Date.now()}`,
          timestamp: nowStamp(),
          actor: c.citizenName || 'Citizen',
          role: 'Citizen',
          action: actionLabels[action] || 'Verified Resolution',
          note:
            feedback ||
            (action === 'confirm'
              ? 'Citizen confirmed field repair is complete.'
              : 'Citizen flagged issue for follow-up inspection.'),
          status: res.status,
        };

        return {
          ...c,
          status: res.status,
          slaRemaining:
            action === 'confirm'
              ? 'Closed & Verified'
              : isReopened
              ? 'Reopened • Urgent Review'
              : 'Review Requested',
          trustLoop: {
            ...c.trustLoop,
            stage: stageLabels[action],
            citizenVerified: action === 'confirm',
            afterScore: res.afterScore,
            citizenFeedback: feedback || c.trustLoop?.citizenFeedback,
            reopenCount: isReopened
              ? (c.trustLoop?.reopenCount || 0) + 1
              : c.trustLoop?.reopenCount || 0,
            timeline: [...(c.trustLoop?.timeline || []), newEvent],
          },
        };
      })
    );
  };

  // Wrapper for quick CitizenPortal verification buttons
  const handleQuickCitizenVerify = (complaintId, action = 'confirm') =>
    handleCitizenVerify({ complaintId, action, feedback: '' });

  const handleRerunAiComparison = async (ticketId) => {
    const target = complaints.find((c) => c.id === ticketId);
    if (!target) return;

    const aiComparison = await compareBeforeAfterEvidence({
      category: target.category,
      completionNotes: target.trustLoop?.completionNotes || '',
      hasAfterPhoto: Boolean(target.trustLoop?.afterPhotoUrl),
      location: target.location,
    });

    const newEvent = {
      id: `tl-${Date.now()}`,
      timestamp: nowStamp(),
      actor: 'CivicAI Evidence Comparator',
      role: 'Simulated AI',
      action: 'Re-ran Before/After Evidence Comparison',
      note: `${aiComparison.consistencyScore}% consistency — ${aiComparison.verdict}`,
      status: target.status,
    };

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === ticketId
          ? {
              ...c,
              trustLoop: {
                ...c.trustLoop,
                afterScore: aiComparison.consistencyScore,
                aiComparison,
                timeline: [...(c.trustLoop?.timeline || []), newEvent],
              },
            }
          : c
      )
    );
  };

  const handleOpenCluster = (clusterId) => {
    setSelectedClusterId(clusterId);
    setActiveView('civic-pulse');
  };

  const handleOpenClusterOnMap = (cluster) => {
    setFocusedMapClusterId(cluster.id);
    setActiveView('map');
  };

  const handleDispatchCluster = (clusterId) => {
    const targetCluster = clusters.find((cl) => cl.id === clusterId);
    if (!targetCluster) return;
    const memberIds = new Set(targetCluster.linkedComplaints.map((m) => m.id));
    const nextStatus = NEXT_STATUS_MAP[targetCluster.status] || 'Dispatched';

    setComplaints((prev) =>
      prev.map((c) => {
        if (!memberIds.has(c.id) || c.status === 'Resolved') return c;
        const ev = {
          id: `tl-${Date.now()}-${c.id}`,
          timestamp: nowStamp(),
          actor: targetCluster.assignedOfficer || 'Municipal Officer',
          role: 'Officer',
          action: `Cluster ${clusterId} Advanced to ${nextStatus}`,
          note: 'Updated via Civic Pulse cluster dispatch.',
          status: nextStatus,
        };
        return {
          ...c,
          status: nextStatus,
          trustLoop: {
            ...c.trustLoop,
            stage:
              nextStatus === 'Resolved'
                ? 'Cluster Verified & Closed'
                : `Cluster Crew Status: ${nextStatus}`,
            timeline: [...(c.trustLoop?.timeline || []), ev],
          },
        };
      })
    );
  };

  const handleUnlinkComplaint = (ticketId) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === ticketId
          ? {
              ...c,
              clusterId: null,
              duplicateCount: 1,
              trustLoop: { ...c.trustLoop, stage: 'Unlinked • Standalone Ticket' },
            }
          : c
      )
    );
  };

  const handleLinkComplaintToCluster = (ticketId, clusterId) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === ticketId
          ? {
              ...c,
              clusterId,
              trustLoop: { ...c.trustLoop, stage: `Linked to Cluster ${clusterId}` },
            }
          : c
      )
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        userRole={userRole}
        onSwitchRole={setUserRole}
        onOpenDemoLogin={() => setDemoLoginOpen(true)}
        onResetDemo={handleResetDemo}
        openCount={openCount}
        clusterCount={clusters.length}
        highRiskCount={highRiskCount}
        trustPendingCount={trustPendingCount}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          activeView={activeView}
          userRole={userRole}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenDemoLogin={() => setDemoLoginOpen(true)}
          onQuickReport={() => setActiveView('citizen')}
          criticalComplaints={criticalComplaints}
          onSelectComplaint={setSelectedComplaint}
          onGoToOfficer={() => {
            setUserRole('officer');
            setActiveView('officer');
          }}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          {statusNotice && (
            <div className="mb-4 flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-semibold text-teal-900">
              <span>{statusNotice}</span>
              <button
                type="button"
                onClick={() => setStatusNotice('')}
                className="text-teal-700 hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {searchQuery.trim() && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-600 shadow-xs">
              <span>
                Global search filter active: <strong className="text-slate-900">“{searchQuery}”</strong>{' '}
                ({filteredComplaints.length} matching records)
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="font-semibold text-teal-700 hover:underline"
              >
                Clear Search
              </button>
            </div>
          )}

          {!getDemoAccount(userRole).allowedViews.includes(activeView) ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A1628] text-amber-300">
                <Lock className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
                Role Access Restricted ({getDemoAccount(userRole).label})
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Your active demo persona (<strong>{getDemoAccount(userRole).label}</strong>) does not
                include access to this section. Switch personas or open the Demo Login modal to
                preview Officer or Field Worker workspaces.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDemoLoginOpen(true)}
                  className="rounded-xl bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white hover:bg-[#11223D]"
                >
                  Open Demo Login (Switch Role)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView(getDemoAccount(userRole).defaultView)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Go to {getDemoAccount(userRole).label} Home
                </button>
              </div>
            </div>
          ) : (
            <>
              {activeView === 'landing' && (
                <LandingView
                  complaints={complaints}
                  clusters={clusters}
                  userRole={userRole}
                  onSwitchRole={setUserRole}
                  onNavigate={setActiveView}
                  onResetDemo={handleResetDemo}
                  onOpenDemoLogin={() => setDemoLoginOpen(true)}
                />
              )}

              {activeView === 'presentation' && (
                <PresentationView
                  onNavigate={setActiveView}
                  onSwitchRole={setUserRole}
                />
              )}

              {activeView === 'overview' && (
            <OverviewDashboard
              complaints={filteredComplaints}
              clusters={clusters}
              riskIndicators={riskIndicators}
              onSelectComplaint={setSelectedComplaint}
              onNavigate={setActiveView}
              onOpenCluster={handleOpenCluster}
            />
          )}

          {activeView === 'citizen' && (
            <CitizenPortal
              complaints={filteredComplaints}
              onSubmitComplaint={handleAddComplaint}
              onVerifyResolution={handleQuickCitizenVerify}
              onSelectComplaint={setSelectedComplaint}
              onNavigate={setActiveView}
              onOpenCluster={handleOpenCluster}
            />
          )}

          {activeView === 'officer' && (
            <OfficerDashboard
              complaints={filteredComplaints}
              clusters={clusters}
              onUpdateStatus={handleUpdateStatus}
              onAssignOfficer={handleAssignOfficer}
              onSelectComplaint={setSelectedComplaint}
              onOpenCluster={handleOpenCluster}
              onDispatchCluster={handleDispatchCluster}
              onOpenOfficerResolve={setResolveTarget}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'civic-pulse' && (
            <CivicPulseView
              clusters={clusters}
              complaints={complaints}
              selectedClusterId={selectedClusterId}
              onSelectClusterId={setSelectedClusterId}
              onSelectComplaint={setSelectedComplaint}
              onDispatchCluster={handleDispatchCluster}
              onUnlinkComplaint={handleUnlinkComplaint}
              onLinkComplaintToCluster={handleLinkComplaintToCluster}
              onOpenOnMap={handleOpenClusterOnMap}
            />
          )}

          {activeView === 'risk-radar' && (
            <RiskRadarView
              riskIndicators={riskIndicators}
              onOpenCluster={handleOpenCluster}
              onSelectComplaintById={handleSelectComplaintById}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'trust-loop' && (
            <TrustLoopView
              complaints={complaints}
              userRole={userRole}
              onCitizenVerify={handleCitizenVerify}
              onOpenOfficerResolve={setResolveTarget}
              onRerunAiComparison={handleRerunAiComparison}
              onSelectComplaint={setSelectedComplaint}
            />
          )}

          {activeView === 'work-route' && (
            <WorkRouteView
              complaints={filteredComplaints}
              onSelectComplaint={setSelectedComplaint}
              onMarkInProgress={(id) => handleUpdateStatus(id, 'In Progress')}
              onOpenOfficerResolve={setResolveTarget}
            />
          )}

          {activeView === 'copilot' && (
            <OfficerCopilotView
              complaints={complaints}
              clusters={clusters}
              riskIndicators={riskIndicators}
              routePlan={routePlan}
              onSelectComplaintById={handleSelectComplaintById}
              onOpenCluster={handleOpenCluster}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'map' && (
            <InteractiveMapView
              complaints={filteredComplaints}
              clusters={clusters}
              focusedClusterId={focusedMapClusterId}
              onSelectComplaint={setSelectedComplaint}
              onOpenCluster={handleOpenCluster}
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView
              complaints={filteredComplaints}
              clusters={clusters}
              onSelectComplaint={setSelectedComplaint}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'ai-hub' && <AIIntelligenceHub onNavigate={setActiveView} />}
            </>
          )}
        </main>
      </div>

      {/* Officer Completion Notes + After-Photo Resolution Modal */}
      <ResolutionSubmitModal
        ticket={resolveTarget}
        open={Boolean(resolveTarget)}
        onClose={() => setResolveTarget(null)}
        onSubmitResolution={handleOfficerSubmitResolution}
      />

      {/* 3-Role Hackathon Demo Login Modal */}
      <DemoLoginModal
        open={demoLoginOpen}
        onClose={() => setDemoLoginOpen(false)}
        currentRole={userRole}
        onLoginRole={(role, defaultView) => {
          setUserRole(role);
          setActiveView(defaultView);
          showNotice(`Signed in as ${getDemoAccount(role).label} (${getDemoAccount(role).name}).`);
        }}
      />

      {/* Shared Complaint + AI Inspection Modal */}
      <Modal
        open={Boolean(selectedComplaint)}
        onClose={() => setSelectedComplaint(null)}
        subtitle={selectedComplaint?.id}
        title={selectedComplaint?.title || ''}
      >
        {selectedComplaint && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  selectedComplaint.isDemoRecord === false
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {selectedComplaint.isDemoRecord === false ? 'Live Session Record' : 'Synthetic Demo Data'}
              </span>
              <CategoryBadge categoryId={selectedComplaint.category} />
              <PriorityBadge priority={selectedComplaint.priority} />
              <StatusBadge status={selectedComplaint.status} />
            </div>

            <p className="text-sm leading-relaxed text-slate-700">{selectedComplaint.description}</p>

            {selectedComplaint.wasTranslated && selectedComplaint.originalDescription && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 text-xs">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                  Translated for Officers • Original Citizen Text ({selectedComplaint.originalLanguage})
                </span>
                {selectedComplaint.originalTitle && (
                  <p className="mt-1 font-semibold text-slate-900">{selectedComplaint.originalTitle}</p>
                )}
                <p className="mt-0.5 leading-relaxed text-slate-700">
                  {selectedComplaint.originalDescription}
                </p>
              </div>
            )}

            {selectedComplaint.photoPreview && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img
                  src={selectedComplaint.photoPreview}
                  alt={selectedComplaint.title}
                  className="max-h-56 w-full object-cover"
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-teal-600" />
                <div>
                  <span className="block text-[10px] font-semibold uppercase text-slate-400">Location &amp; Ward</span>
                  <span className="font-semibold text-slate-800">
                    {selectedComplaint.location} ({selectedComplaint.ward})
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <UserCheck className="mt-0.5 h-4 w-4 text-teal-600" />
                <div>
                  <span className="block text-[10px] font-semibold uppercase text-slate-400">Assigned Officer</span>
                  <span className="font-semibold text-slate-800">{selectedComplaint.assignedOfficer}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Layers className="mt-0.5 h-4 w-4 text-teal-600" />
                <div>
                  <span className="block text-[10px] font-semibold uppercase text-slate-400">Civic Pulse Cluster</span>
                  {selectedComplaint.clusterId ? (
                    <button
                      type="button"
                      onClick={() => {
                        const cid = selectedComplaint.clusterId;
                        setSelectedComplaint(null);
                        handleOpenCluster(cid);
                      }}
                      className="font-semibold text-teal-700 hover:underline"
                    >
                      {selectedComplaint.clusterId} (Open Cluster)
                    </button>
                  ) : (
                    <span className="font-semibold text-slate-800">Standalone Incident</span>
                  )}
                </div>
              </div>
              <div>
                <span className="block text-[10px] font-semibold uppercase text-slate-400">Language Intake</span>
                <span className="font-semibold text-slate-800">{selectedComplaint.language}</span>
              </div>
            </div>

            {/* ProofScan Diagnostics */}
            <ProofScanPanel
              analysis={selectedComplaint.proofScan}
              compact
              onInspectDuplicateTicket={(ticketId) => handleSelectComplaintById(ticketId)}
            />

            {/* Resolution Trust Loop */}
            <div className="rounded-xl border border-slate-200 bg-[#0A1628] p-4 text-white">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="h-4 w-4 text-teal-400" />
                  Resolution Trust Loop
                </span>
                <span className="font-mono text-[11px] text-teal-300">
                  {selectedComplaint.trustLoop?.citizenVerified ? 'Dual Verified' : 'In Pipeline'}
                </span>
              </div>
              <p className="mt-1.5 text-slate-300">{selectedComplaint.trustLoop?.stage}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedComplaint(null);
                    setActiveView('trust-loop');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
                >
                  Open in Trust Loop Dashboard
                </button>
                {selectedComplaint.status === 'Awaiting Verification' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleQuickCitizenVerify(selectedComplaint.id, 'confirm');
                      setSelectedComplaint(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-3 py-1.5 text-xs font-semibold text-[#060E1A] hover:bg-teal-400"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirm &amp; Close Ticket
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
