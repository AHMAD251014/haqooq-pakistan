import type { JurisdictionId, RightItem, RightsCategory } from '../../types/legal';
import { API_CONFIG } from '../constants/apiConfig';
import { RIGHT_ITEMS, RIGHTS_CATEGORIES } from '../mock-data/rightsData';

export interface IRightsService {
  getCategories(): Promise<RightsCategory[]>;
  searchRights(params: {
    query?: string;
    categorySlug?: string;
    jurisdiction?: JurisdictionId | 'all';
  }): Promise<RightItem[]>;
  getRightBySlug(slug: string): Promise<RightItem | null>;
}

class LiveRightsService implements IRightsService {
  async getCategories(): Promise<RightsCategory[]> {
    try {
      const resp = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.rightsCategories}`);
      if (!resp.ok) throw new Error('HTTP error');
      const data = await resp.json();
      return data.items || RIGHTS_CATEGORIES;
    } catch {
      return RIGHTS_CATEGORIES;
    }
  }

  async searchRights(params: {
    query?: string;
    categorySlug?: string;
    jurisdiction?: JurisdictionId | 'all';
  }): Promise<RightItem[]> {
    try {
      const sp = new URLSearchParams();
      if (params.query) sp.set('q', params.query);
      if (params.categorySlug) sp.set('category', params.categorySlug);
      if (params.jurisdiction) sp.set('jurisdiction', params.jurisdiction);
      const resp = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.rightsList}?${sp.toString()}`);
      if (!resp.ok) throw new Error('HTTP error');
      const data = await resp.json();
      return data.items || [];
    } catch {
      const q = (params.query || '').trim().toLowerCase();
      return RIGHT_ITEMS.filter((item) => {
        const matchesCat =
          !params.categorySlug || params.categorySlug === 'all' || item.categorySlug === params.categorySlug;
        const matchesJurisdiction =
          !params.jurisdiction ||
          params.jurisdiction === 'all' ||
          params.jurisdiction === 'federal' ||
          item.jurisdictions.includes(params.jurisdiction);
        const matchesQuery =
          !q ||
          Object.values(item.title).some((t) => t.toLowerCase().includes(q)) ||
          Object.values(item.simpleIntro).some((t) => t.toLowerCase().includes(q)) ||
          item.categorySlug.toLowerCase().includes(q);
        return matchesCat && matchesJurisdiction && matchesQuery;
      });
    }
  }

  async getRightBySlug(slug: string): Promise<RightItem | null> {
    try {
      const resp = await fetch(`${API_CONFIG.baseUrl}/rights/${encodeURIComponent(slug)}`);
      if (!resp.ok) throw new Error('HTTP error');
      return (await resp.json()) as RightItem;
    } catch {
      return RIGHT_ITEMS.find((r) => r.slug === slug) || null;
    }
  }
}

export const rightsService: IRightsService = new LiveRightsService();
