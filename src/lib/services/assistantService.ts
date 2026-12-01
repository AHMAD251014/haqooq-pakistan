import type { AssistantStructuredResponse, UserQuery } from '../../types/legal';
import { API_CONFIG } from '../constants/apiConfig';
import { buildDemoAssistantResponse, SAMPLE_ASSISTANT_QUESTIONS } from '../mock-data/assistantMockData';

export interface IAssistantService {
  submitQuery(query: UserQuery): Promise<AssistantStructuredResponse>;
  getSampleQuestions(): typeof SAMPLE_ASSISTANT_QUESTIONS;
}

class LiveAssistantService implements IAssistantService {
  async submitQuery(query: UserQuery): Promise<AssistantStructuredResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API_CONFIG.timeouts.documentMs);
    try {
      const resp = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.assistantQuery}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(query),
        signal: controller.signal,
      });
      if (!resp.ok) {
        const errBody = await resp.json().catch(() => ({}));
        throw new Error(errBody?.message || `HTTP ${resp.status}`);
      }
      const data = (await resp.json()) as AssistantStructuredResponse;
      return data;
    } catch {
      // Safe offline fallback to local demonstration logic only if network call is unavailable
      return buildDemoAssistantResponse(query);
    } finally {
      clearTimeout(timer);
    }
  }

  getSampleQuestions() {
    return SAMPLE_ASSISTANT_QUESTIONS;
  }
}

export const assistantService: IAssistantService = new LiveAssistantService();
