import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileCheck, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { API_CONFIG } from '../lib/constants/apiConfig';

interface AuthStatus {
  envPasscodeConfigured: boolean;
  claimedAdminExists: boolean;
  requiresFirstRunSetup: boolean;
}

interface AdminUser {
  id: string;
  username: string;
  role: string;
}

interface DashboardData {
  user: AdminUser;
  stats: {
    totalSources: number;
    verifiedSources: number;
    totalSections: number;
    publishedSections: number;
    needsReviewSections: number;
    feedbackCount: number;
  };
  sources: Array<{
    id: string;
    title: string;
    officialOrganization: string;
    jurisdiction: string;
    verificationStatus: string;
    originalUrl: string | null;
  }>;
  documents: Array<{
    id: string;
    title: string;
    provisionReference: string;
    jurisdiction: string;
    workflowStatus: string;
    verificationStatus: string;
  }>;
  authorities: Array<{
    id: string;
    name: string;
    level: string;
    verificationStatus: string;
    lastVerified?: string;
    complaintPortal?: string;
  }>;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  entityType: string;
  entityId: string;
  newValue?: string;
  status: string;
}

interface CoverageReport {
  summary: {
    totalLegalDomains: number;
    totalSources: number;
    totalLaws: number;
    totalSectionsAndProvisions: number;
    totalRegulationsAndRules: number;
    totalStandardContractsAndManuals: number;
    totalComplaintProcedures: number;
    verifiedDocuments: number;
    pendingVerificationDocuments: number;
    supersededOrArchivedDocuments: number;
    incompleteJurisdictions: string[];
    missingLegalCategories: Array<{ id: string; label: string }>;
    failedIngestionJobs: number;
    failedRetrievalCases: Array<{
      query: string;
      primaryDomain: string;
      jurisdiction: string;
      reason: string;
      timestamp: string;
    }>;
  };
  jurisdictions: string[];
  coverageMatrix: Array<{
    domainId: string;
    code: string;
    label: string;
    isCore26: boolean;
    verifiedDocuments: number;
    totalSources: number;
    jurisdictions: Record<string, string>;
  }>;
  generatedAt: string;
}

export function AdminPage() {
  // Session token held strictly in JS/React memory (never localStorage or sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [username, setUsername] = useState('legal-admin');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [coverageReport, setCoverageReport] = useState<CoverageReport | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'documents' | 'sources' | 'authorities' | 'coverage' | 'audit'>('documents');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // New source form state
  const [newSourceTitle, setNewSourceTitle] = useState('');
  const [newSourceOrg, setNewSourceOrg] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('https://pakistancode.gov.pk/english/');
  const [newSourceJurisdiction, setNewSourceJurisdiction] = useState('federal');

  useEffect(() => {
    fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.adminAuthStatus}`)
      .then((r) => r.json())
      .then((data: AuthStatus) => setAuthStatus(data))
      .catch(() => setAuthError('Unable to reach backend admin status endpoint.'));
  }, []);

  const loadDashboard = async (bearer: string) => {
    const [dashRes, auditRes, covRes] = await Promise.all([
      fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.adminDashboard}`, {
        headers: { Authorization: `Bearer ${bearer}` },
      }),
      fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.adminAuditLogs}`, {
        headers: { Authorization: `Bearer ${bearer}` },
      }),
      fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.adminCoverage}`, {
        headers: { Authorization: `Bearer ${bearer}` },
      }),
    ]);
    if (dashRes.ok) {
      setDashboard(await dashRes.json());
    }
    if (auditRes.ok) {
      const a = await auditRes.json();
      setAuditLogs(a.items || []);
    }
    if (covRes.ok) {
      setCoverageReport(await covRes.json());
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const endpoint = authStatus?.requiresFirstRunSetup
      ? API_CONFIG.endpoints.adminAuthSetup
      : API_CONFIG.endpoints.adminAuthLogin;
    try {
      const res = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setPassword('');
      await loadDashboard(data.token);
    } catch {
      setAuthError('Network error communicating with backend authentication endpoint.');
    }
  };

  const handleReviewDoc = async (id: string, action: 'review' | 'publish') => {
    if (!token) return;
    setStatusMessage(null);
    const path =
      action === 'publish'
        ? `${API_CONFIG.baseUrl}/admin/documents/${encodeURIComponent(id)}/publish`
        : `${API_CONFIG.baseUrl}/admin/documents/${encodeURIComponent(id)}/review`;
    const res = await fetch(path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ decision: 'approved' }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatusMessage(`Updated document "${data.heading || id}" -> ${data.workflowStatus}`);
      await loadDashboard(token);
    } else {
      setStatusMessage(data.message || 'Action failed.');
    }
  };

  const handleVerifyAuthority = async (id: string, nextStatus: 'verified' | 'needs-review') => {
    if (!token) return;
    setStatusMessage(null);
    const res = await fetch(`${API_CONFIG.baseUrl}/admin/authorities/${encodeURIComponent(id)}/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ verificationStatus: nextStatus }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatusMessage(`Authority "${data.name}" updated to ${data.verificationStatus}`);
      await loadDashboard(token);
    } else {
      setStatusMessage(data.message || 'Authority update failed.');
    }
  };

  const handleCreateSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setStatusMessage(null);
    const res = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.adminSources}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: newSourceTitle,
        officialOrganization: newSourceOrg,
        originalUrl: newSourceUrl || null,
        jurisdiction: newSourceJurisdiction,
        sourceType: 'act',
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewSourceTitle('');
      setNewSourceOrg('');
      setStatusMessage(`Registered source "${data.title}" (status: ${data.verificationStatus}).`);
      await loadDashboard(token);
    } else {
      setStatusMessage(data.message || 'Source registration rejected.');
    }
  };

  if (!token || !dashboard) {
    return (
      <div className="mx-auto max-w-md px-4 py-8 sm:py-12 space-y-6">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-5">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white">
              {authStatus?.requiresFirstRunSetup ? (
                <UserPlus className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-[var(--text-main)] wrap-anywhere">
                {authStatus?.requiresFirstRunSetup
                  ? 'Initial Legal Admin Setup'
                  : 'Legal Review & Verification Console'}
              </h1>
              <p className="text-xs text-[var(--text-secondary)] wrap-anywhere">
                {authStatus?.requiresFirstRunSetup
                  ? 'Claim the initial Super Admin account for this session.'
                  : 'Sign in to review legal sources, publish statutes, and verify official complaint portals.'}
              </p>
            </div>
          </div>

          {authError && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300 wrap-anywhere">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-main)] mb-1">
                Reviewer Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-main)] mb-1">
                {authStatus?.requiresFirstRunSetup ? 'Create Password (min 10 characters)' : 'Passcode / Password'}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors"
            >
              {authStatus?.requiresFirstRunSetup ? 'Claim Admin Access' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--accent-primary)]">
            Haqooq Pakistan Administration
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] wrap-anywhere">
            Legal Review & Authority Verification
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)] wrap-anywhere">
            Signed in as {dashboard.user.username} · Role: {dashboard.user.role}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setToken(null);
            setDashboard(null);
          }}
          className="min-h-[40px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)] shrink-0"
        >
          Sign Out
        </button>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-secondary)]">Verified Sources</p>
          <p className="mt-1 font-display text-2xl font-bold text-[var(--text-main)] font-mono-tabular">
            {dashboard.stats.verifiedSources} / {dashboard.stats.totalSources}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-secondary)]">Published Sections</p>
          <p className="mt-1 font-display text-2xl font-bold text-[var(--text-main)] font-mono-tabular">
            {dashboard.stats.publishedSections}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-secondary)]">Needs Review</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono-tabular">
            {dashboard.stats.needsReviewSections}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-secondary)]">Authorities Tracked</p>
          <p className="mt-1 font-display text-2xl font-bold text-[var(--text-main)] font-mono-tabular">
            {dashboard.authorities.length}
          </p>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="flex items-start sm:items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300 wrap-anywhere"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] pb-3">
        {(['documents', 'sources', 'authorities', 'coverage', 'audit'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`min-h-[40px] sm:min-h-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab
                ? 'bg-[var(--accent-primary)] text-white'
                : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-main)]'
            }`}
          >
            {tab === 'documents'
              ? 'Legal Documents'
              : tab === 'sources'
                ? 'Source Registry'
                : tab === 'authorities'
                  ? 'Complaint Authorities'
                  : tab === 'coverage'
                    ? 'Coverage Matrix (37×8)'
                    : `Audit Logs (${auditLogs.length})`}
          </button>
        ))}
      </div>

      {activeTab === 'documents' && (
        <div className="space-y-3">
          {dashboard.documents.map((doc) => (
            <div
              key={doc.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[var(--text-main)] wrap-anywhere">{doc.title}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)] wrap-anywhere">
                  {doc.provisionReference} · {doc.jurisdiction.toUpperCase()} · Workflow: {doc.workflowStatus} · Status: {doc.verificationStatus}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {doc.workflowStatus !== 'published' && (
                  <button
                    type="button"
                    onClick={() => handleReviewDoc(doc.id, 'publish')}
                    className="inline-flex w-full sm:w-auto min-h-[40px] sm:min-h-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                  >
                    <FileCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Approve & Publish</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'sources' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateSource}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <h2 className="sm:col-span-2 text-sm font-bold text-[var(--text-main)]">
              Register Official Legal Source (Allowlisted Domains Only)
            </h2>
            <input
              type="text"
              required
              placeholder="Source Title (e.g., Punjab Consumer Protection Act 2005)"
              value={newSourceTitle}
              onChange={(e) => setNewSourceTitle(e.target.value)}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-xs text-[var(--text-main)]"
            />
            <input
              type="text"
              required
              placeholder="Official Organization"
              value={newSourceOrg}
              onChange={(e) => setNewSourceOrg(e.target.value)}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-xs text-[var(--text-main)]"
            />
            <input
              type="url"
              placeholder="Official URL (e.g., https://punjablaws.gov.pk/...)"
              value={newSourceUrl}
              onChange={(e) => setNewSourceUrl(e.target.value)}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-xs text-[var(--text-main)]"
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={newSourceJurisdiction}
                onChange={(e) => setNewSourceJurisdiction(e.target.value)}
                className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-xs text-[var(--text-main)]"
              >
                <option value="federal">Federal</option>
                <option value="punjab">Punjab</option>
                <option value="sindh">Sindh</option>
                <option value="kp">Khyber Pakhtunkhwa</option>
                <option value="balochistan">Balochistan</option>
                <option value="ict">ICT</option>
                <option value="gb">Gilgit-Baltistan</option>
                <option value="ajk">AJK</option>
              </select>
              <button
                type="submit"
                className="min-h-[44px] sm:min-h-0 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white"
              >
                Register
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {dashboard.sources.map((src) => (
              <div
                key={src.id}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 min-w-0"
              >
                <h3 className="text-sm font-semibold text-[var(--text-main)] wrap-anywhere">{src.title}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)] wrap-anywhere">
                  {src.officialOrganization} · {src.jurisdiction.toUpperCase()} · Status: {src.verificationStatus}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'authorities' && (
        <div className="space-y-3">
          {dashboard.authorities.map((auth) => (
            <div
              key={auth.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[var(--text-main)] wrap-anywhere">{auth.name}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)] wrap-anywhere">
                  {auth.level.toUpperCase()} · Status: {auth.verificationStatus} · Last Verified: {auth.lastVerified || 'Pending'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    handleVerifyAuthority(
                      auth.id,
                      auth.verificationStatus === 'verified' ? 'needs-review' : 'verified'
                    )
                  }
                  className="inline-flex w-full sm:w-auto min-h-[40px] sm:min-h-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)]"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  <span>
                    {auth.verificationStatus === 'verified' ? 'Flag Needs Review' : 'Mark Verified'}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'coverage' && coverageReport && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              ['Total Legal Domains', coverageReport.summary.totalLegalDomains],
              ['Total Tracked Sources', coverageReport.summary.totalSources],
              ['Statutory Laws (Acts/Ord.)', coverageReport.summary.totalLaws],
              ['Sections & Provisions', coverageReport.summary.totalSectionsAndProvisions],
              ['Regulations & Rules', coverageReport.summary.totalRegulationsAndRules],
              ['Standard Contracts & Manuals', coverageReport.summary.totalStandardContractsAndManuals],
              ['Complaint Procedures', coverageReport.summary.totalComplaintProcedures],
              ['Verified Documents', coverageReport.summary.verifiedDocuments],
              ['Pending Verification', coverageReport.summary.pendingVerificationDocuments],
              ['Superseded / Archived', coverageReport.summary.supersededOrArchivedDocuments],
              ['Incomplete Jurisdictions', coverageReport.summary.incompleteJurisdictions.length],
              ['Missing Legal Categories', coverageReport.summary.missingLegalCategories.length],
              ['Failed Ingestion Jobs', coverageReport.summary.failedIngestionJobs],
              ['Failed Retrieval Cases', coverageReport.summary.failedRetrievalCases.length],
            ].map(([label, val]) => (
              <div
                key={String(label)}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 min-w-0"
              >
                <p className="text-[11px] text-[var(--text-secondary)] wrap-anywhere">{label}</p>
                <p className="mt-1 font-display text-lg font-bold text-[var(--text-main)] font-mono-tabular">
                  {val}
                </p>
              </div>
            ))}
          </div>

          {coverageReport.summary.incompleteJurisdictions.length > 0 && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-[var(--text-main)] space-y-1 wrap-anywhere">
              <p className="font-semibold">
                Provincial / Territorial Coverage Gaps (Direct Verified Docs &lt; 2):{' '}
                {coverageReport.summary.incompleteJurisdictions.map((j) => j.toUpperCase()).join(', ')}
              </p>
              {coverageReport.summary.missingLegalCategories.length > 0 && (
                <p className="text-[var(--text-secondary)]">
                  Unpopulated / Not-Yet-Researched Categories:{' '}
                  {coverageReport.summary.missingLegalCategories.map((c) => c.label).join(', ')}
                </p>
              )}
            </div>
          )}

          {/* Mobile Stacked Coverage Cards (< md) */}
          <div className="md:hidden space-y-3">
            {coverageReport.coverageMatrix.map((row) => (
              <div
                key={row.domainId}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3 min-w-0"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--text-main)] wrap-anywhere">
                    <span className="me-1.5 font-mono-tabular text-[var(--text-secondary)]">{row.code}.</span>
                    {row.label}
                  </h3>
                  <span className="shrink-0 font-mono-tabular text-[11px] font-semibold text-[var(--accent-primary)]">
                    {row.verifiedDocuments} docs
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {coverageReport.jurisdictions.map((j) => {
                    const status = row.jurisdictions[j] || 'not_yet_researched';
                    const badgeCls =
                      status === 'sources_verified'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : status === 'domain_supported'
                          ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                          : status === 'coverage_incomplete'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : status === 'sources_collected'
                              ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                              : 'bg-zinc-500/15 text-[var(--text-secondary)]';
                    return (
                      <div
                        key={j}
                        className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2 py-1.5 flex items-center justify-between gap-1.5 min-w-0"
                      >
                        <span className="text-[10px] font-semibold uppercase text-[var(--text-secondary)] shrink-0">
                          {j}
                        </span>
                        <span className={`truncate rounded px-1.5 py-0.5 text-[10px] font-medium ${badgeCls}`}>
                          {status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop 37x8 Coverage Matrix Table (md+) */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Domain (37)</th>
                  <th className="px-2 py-2.5 font-semibold">Docs</th>
                  {coverageReport.jurisdictions.map((j) => (
                    <th key={j} className="px-2 py-2.5 font-semibold uppercase">
                      {j}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {coverageReport.coverageMatrix.map((row) => (
                  <tr key={row.domainId}>
                    <td className="px-3 py-2 font-medium text-[var(--text-main)]">
                      <span className="me-1.5 font-mono-tabular text-[var(--text-secondary)]">{row.code}.</span>
                      {row.label}
                    </td>
                    <td className="px-2 py-2 font-mono-tabular text-[var(--text-secondary)]">
                      {row.verifiedDocuments}
                    </td>
                    {coverageReport.jurisdictions.map((j) => {
                      const status = row.jurisdictions[j] || 'not_yet_researched';
                      const badgeCls =
                        status === 'sources_verified'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : status === 'domain_supported'
                            ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                            : status === 'coverage_incomplete'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : status === 'sources_collected'
                                ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                : 'bg-zinc-500/15 text-[var(--text-secondary)]';
                      return (
                        <td key={j} className="px-2 py-2">
                          <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-medium ${badgeCls}`}>
                            {status.replace(/_/g, ' ')}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="space-y-2.5">
          {auditLogs.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">No audit events recorded yet.</p>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs min-w-0 wrap-anywhere"
              >
                <span className="font-semibold text-[var(--text-main)]">{log.action}</span>{' '}
                <span className="text-[var(--text-secondary)]">
                  by {log.actor} ({log.role}) · {log.entityType}:{log.entityId} · {log.timestamp}
                </span>
                {log.newValue && (
                  <p className="mt-1 text-[var(--text-secondary)] font-mono-tabular wrap-anywhere">{log.newValue}</p>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
