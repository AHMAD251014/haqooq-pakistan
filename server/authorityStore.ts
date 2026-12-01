import type {
  AuthorityVerificationStatus,
  ComplaintAuthority,
  JurisdictionId,
} from '../src/types/legal';
import { COMPLAINT_AUTHORITIES } from '../src/lib/mock-data/complaintAuthoritiesData';
import {
  COMPLAINT_CATEGORIES,
  RESPONDENT_OPTIONS,
} from '../src/lib/mock-data/complaintCategoriesData';
import { findComplaintAuthorities } from '../src/lib/services/authorityFinderService';
import { isAllowlistedOfficialDomain, recordAuditLog, type AdminRole } from './security';

// Mutable runtime overlay copy so admin verification/updates work live with audit logs
const authoritiesStore: ComplaintAuthority[] = COMPLAINT_AUTHORITIES.map((a) => ({
  ...a,
  jurisdictions: [...a.jurisdictions],
  categories: [...a.categories],
  respondentTypes: [...a.respondentTypes],
  acceptedIssues: [...a.acceptedIssues],
  excludedIssues: [...a.excludedIssues],
  officialSources: [...a.officialSources],
}));

export function getStoredAuthorities(params?: {
  query?: string;
  jurisdiction?: JurisdictionId | 'all';
  category?: string;
  level?: string;
  verificationStatus?: string;
}): ComplaintAuthority[] {
  const q = (params?.query || '').trim().toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  return authoritiesStore.filter((auth) => {
    if (
      params?.jurisdiction &&
      params.jurisdiction !== 'all' &&
      !auth.jurisdictions.includes('federal') &&
      !auth.jurisdictions.includes(params.jurisdiction)
    ) {
      return false;
    }
    if (
      params?.category &&
      params.category !== 'all' &&
      !auth.categories.includes(params.category as ComplaintAuthority['categories'][number])
    ) {
      return false;
    }
    if (params?.level && params.level !== 'all' && auth.level !== params.level) {
      return false;
    }
    if (
      params?.verificationStatus &&
      params.verificationStatus !== 'all' &&
      auth.verificationStatus !== params.verificationStatus
    ) {
      return false;
    }
    if (!q) return true;
    const hay = [
      auth.name,
      auth.shortName || '',
      auth.organizationType,
      ...Object.values(auth.description || {}),
      ...auth.acceptedIssues,
      auth.helpline || '',
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q) || (tokens.length > 0 && tokens.every((tok) => hay.includes(tok)));
  });
}

export function getStoredAuthorityBySlugOrId(idOrSlug: string): ComplaintAuthority | undefined {
  return authoritiesStore.find((a) => a.id === idOrSlug);
}

export function verifyOrUpdateAuthority(
  actor: { username: string; role: AdminRole },
  id: string,
  updates: {
    verificationStatus?: AuthorityVerificationStatus;
    helpline?: string;
    officialWebsite?: string;
    complaintPortal?: string;
    notes?: string[];
  }
): ComplaintAuthority {
  if (actor.role === 'content_editor' && updates.verificationStatus) {
    throw new Error('Content Editors cannot mark authorities verified without Reviewer/Verifier permission.');
  }
  const auth = authoritiesStore.find((a) => a.id === id);
  if (!auth) {
    throw new Error('Complaint authority not found.');
  }
  if (updates.officialWebsite && !isAllowlistedOfficialDomain(updates.officialWebsite)) {
    throw new Error('Official website must belong to an approved official Pakistani domain.');
  }
  if (updates.complaintPortal && !isAllowlistedOfficialDomain(updates.complaintPortal)) {
    throw new Error('Complaint portal must belong to an approved official Pakistani domain.');
  }

  const prev = `${auth.verificationStatus}|${auth.helpline || ''}|${auth.complaintPortal || ''}`;
  if (updates.verificationStatus) {
    auth.verificationStatus = updates.verificationStatus;
    auth.lastVerified = new Date().toISOString().slice(0, 10);
  }
  if (updates.helpline !== undefined) auth.helpline = updates.helpline;
  if (updates.officialWebsite !== undefined) auth.officialWebsite = updates.officialWebsite;
  if (updates.complaintPortal !== undefined) auth.complaintPortal = updates.complaintPortal;
  if (updates.notes !== undefined) auth.notes = updates.notes;

  recordAuditLog({
    actor: actor.username,
    role: actor.role,
    action: 'verify_or_update_authority',
    entityType: 'complaint_authority',
    entityId: auth.id,
    previousValue: prev,
    newValue: `${auth.verificationStatus}|${auth.helpline || ''}|${auth.complaintPortal || ''}`,
    status: 'approved',
  });
  return auth;
}

export function matchAuthoritiesApi(payload: Parameters<typeof findComplaintAuthorities>[0]) {
  return findComplaintAuthorities(payload);
}

export function getAuthorityTaxonomy() {
  return {
    categories: COMPLAINT_CATEGORIES,
    respondentTypes: RESPONDENT_OPTIONS,
  };
}
