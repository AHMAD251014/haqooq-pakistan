import type { ActionGuide, ComplaintGuide, ComplaintGuideInput } from '../../types/legal';
import { API_CONFIG } from '../constants/apiConfig';
import { ACTION_GUIDES, generateDemoComplaintGuide } from '../mock-data/actionAndComplaintData';

export interface IComplaintService {
  getActionGuides(): Promise<ActionGuide[]>;
  generateGuide(input: ComplaintGuideInput): Promise<ComplaintGuide>;
}

class LiveComplaintService implements IComplaintService {
  async getActionGuides(): Promise<ActionGuide[]> {
    try {
      const resp = await fetch(`${API_CONFIG.baseUrl}/complaints/guides`);
      if (!resp.ok) throw new Error('HTTP error');
      const data = await resp.json();
      return data.items || ACTION_GUIDES;
    } catch {
      return ACTION_GUIDES;
    }
  }

  async generateGuide(input: ComplaintGuideInput): Promise<ComplaintGuide> {
    try {
      const resp = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.complaintGuide}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!resp.ok) throw new Error('HTTP error');
      return (await resp.json()) as ComplaintGuide;
    } catch {
      return generateDemoComplaintGuide(input);
    }
  }
}

export const complaintService: IComplaintService = new LiveComplaintService();
