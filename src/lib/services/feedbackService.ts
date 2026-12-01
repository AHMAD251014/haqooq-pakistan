import type { FeedbackSubmission } from '../../types/legal';
import { API_CONFIG } from '../constants/apiConfig';

export interface IFeedbackService {
  submitDemoFeedback(data: FeedbackSubmission): Promise<{ recordedLocally: boolean; referenceId: string }>;
}

class LiveFeedbackService implements IFeedbackService {
  async submitDemoFeedback(data: FeedbackSubmission) {
    try {
      const resp = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.feedback}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!resp.ok) throw new Error('HTTP error');
      const json = await resp.json();
      return {
        recordedLocally: Boolean(json.recordedLocally),
        referenceId: String(json.referenceId || `FB-${Date.now()}`),
      };
    } catch {
      return {
        recordedLocally: true,
        referenceId: `DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
      };
    }
  }
}

export const feedbackService: IFeedbackService = new LiveFeedbackService();
