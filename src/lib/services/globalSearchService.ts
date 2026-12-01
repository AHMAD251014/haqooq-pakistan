import type {
  ComplaintAuthority,
  ComplaintCategoryId,
  JurisdictionId,
  LawDocument,
  RightItem,
} from '../../types/legal';
import { API_CONFIG } from '../constants/apiConfig';
import { LAW_DOCUMENTS } from '../mock-data/lawLibraryData';
import { RIGHT_ITEMS, RIGHTS_CATEGORIES } from '../mock-data/rightsData';
import { COMPLAINT_AUTHORITIES } from '../mock-data/complaintAuthoritiesData';
import { analyzeProblemInput, findComplaintAuthorities } from './authorityFinderService';

export type GlobalSearchScope = 'all' | 'rights' | 'laws' | 'authorities';

export interface GlobalSearchParams {
  query: string;
  jurisdiction?: JurisdictionId | 'all';
  type?: GlobalSearchScope;
  limit?: number;
  signal?: AbortSignal;
}

export interface GlobalSearchResult {
  query: string;
  totalResults: number;
  rights: RightItem[];
  laws: LawDocument[];
  authorities: ComplaintAuthority[];
  detectedCategory: ComplaintCategoryId | null;
  source: 'live_api' | 'local_fallback';
}

function runLocalFallbackSearch(params: GlobalSearchParams): GlobalSearchResult {
  const qRaw = params.query.trim();
  const q = qRaw.toLowerCase();
  const jurisdiction = params.jurisdiction || 'all';
  const type = params.type || 'all';
  const limit = Math.min(Math.max(params.limit || 6, 1), 20);

  if (q.length < 2) {
    return {
      query: qRaw,
      totalResults: 0,
      rights: [],
      laws: [],
      authorities: [],
      detectedCategory: null,
      source: 'local_fallback',
    };
  }

  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  const matches = (hay: string) =>
    hay.includes(q) || (tokens.length > 0 && tokens.every((tok) => hay.includes(tok)));

  const rights =
    type === 'all' || type === 'rights'
      ? RIGHT_ITEMS.filter((item) => {
          const matchesJur =
            jurisdiction === 'all' ||
            jurisdiction === 'federal' ||
            item.jurisdictions.includes(jurisdiction);
          if (!matchesJur) return false;
          const cat = RIGHTS_CATEGORIES.find((c) => c.slug === item.categorySlug);
          const hay = [
            ...Object.values(item.title),
            ...Object.values(item.simpleIntro),
            ...Object.values(item.whyItMatters),
            ...(cat ? Object.values(cat.title) : []),
            item.categorySlug,
          ]
            .join(' ')
            .toLowerCase();
          return matches(hay);
        }).slice(0, limit)
      : [];

  const laws =
    type === 'all' || type === 'laws'
      ? LAW_DOCUMENTS.filter((doc) => {
          const matchesJur =
            jurisdiction === 'all' ||
            doc.jurisdiction === 'federal' ||
            doc.jurisdiction === jurisdiction;
          if (!matchesJur) return false;
          const hay = [
            doc.title,
            doc.shortTitle,
            doc.provisionReference,
            doc.originalTextNotice,
            ...Object.values(doc.simpleExplanation),
            ...doc.relatedProvisions,
          ]
            .join(' ')
            .toLowerCase();
          return matches(hay);
        }).slice(0, limit)
      : [];

  const analysis = analyzeProblemInput(qRaw);
  let authorities: ComplaintAuthority[] = [];
  if (type === 'all' || type === 'authorities') {
    const direct = COMPLAINT_AUTHORITIES.filter((auth) => {
      const matchesJur =
        jurisdiction === 'all' ||
        auth.jurisdictions.includes('federal') ||
        auth.jurisdictions.includes(jurisdiction);
      if (!matchesJur) return false;
      const hay = [
        auth.name,
        auth.shortName || '',
        auth.organizationType,
        auth.description.en,
        ...auth.acceptedIssues,
      ]
        .join(' ')
        .toLowerCase();
      return matches(hay);
    });
    const seen = new Set(direct.map((a) => a.id));
    const combined = [...direct];

    if (qRaw.length >= 3) {
      const routed = findComplaintAuthorities({
        problemText: qRaw,
        jurisdiction,
        category: analysis.detectedCategory || 'all',
      });
      for (const r of routed.results) {
        if (!seen.has(r.authority.id)) {
          seen.add(r.authority.id);
          combined.push(r.authority);
        }
      }
    }
    authorities = combined.slice(0, limit);
  }

  return {
    query: qRaw,
    totalResults: rights.length + laws.length + authorities.length,
    rights,
    laws,
    authorities,
    detectedCategory: analysis.detectedCategory,
    source: 'local_fallback',
  };
}

class LiveGlobalSearchService {
  async search(params: GlobalSearchParams): Promise<GlobalSearchResult> {
    const clean = params.query.trim();
    if (clean.length < 2) {
      return {
        query: clean,
        totalResults: 0,
        rights: [],
        laws: [],
        authorities: [],
        detectedCategory: null,
        source: 'live_api',
      };
    }

    try {
      const sp = new URLSearchParams();
      sp.set('q', clean);
      if (params.jurisdiction) sp.set('jurisdiction', params.jurisdiction);
      if (params.type) sp.set('type', params.type);
      if (params.limit) sp.set('limit', String(params.limit));

      const resp = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.globalSearch}?${sp.toString()}`, {
        signal: params.signal,
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      return {
        query: data.query ?? clean,
        totalResults: data.totalResults ?? 0,
        rights: data.rights || [],
        laws: data.laws || [],
        authorities: data.authorities || [],
        detectedCategory: data.detectedCategory ?? null,
        source: 'live_api',
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      return runLocalFallbackSearch(params);
    }
  }
}

export const globalSearchService = new LiveGlobalSearchService();
