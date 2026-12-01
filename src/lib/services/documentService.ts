import type { AnswerLanguage, DocumentAnalysis, DocumentAssistanceType } from '../../types/legal';
import { API_CONFIG } from '../constants/apiConfig';
import { buildDemoDocumentAnalysis, DOCUMENT_TYPE_LABELS } from '../mock-data/documentsMockData';

export interface IDocumentService {
  getDocumentTypes(): typeof DOCUMENT_TYPE_LABELS;
  analyzeLocalDemo(params: {
    type: DocumentAssistanceType;
    text: string;
    fileName: string | null;
    outputLanguage: AnswerLanguage;
  }): Promise<DocumentAnalysis>;
}

class MockDocumentService implements IDocumentService {
  getDocumentTypes() {
    return DOCUMENT_TYPE_LABELS;
  }

  async analyzeLocalDemo(params: {
    type: DocumentAssistanceType;
    text: string;
    fileName: string | null;
    outputLanguage: AnswerLanguage;
  }): Promise<DocumentAnalysis> {
    await new Promise((resolve) => setTimeout(resolve, 180));
    return buildDemoDocumentAnalysis(params.type, params.text, params.fileName, params.outputLanguage);
  }
}

class LiveApiDocumentService implements IDocumentService {
  getDocumentTypes() {
    return DOCUMENT_TYPE_LABELS;
  }

  async analyzeLocalDemo(params: {
    type: DocumentAssistanceType;
    text: string;
    fileName: string | null;
    outputLanguage: AnswerLanguage;
  }): Promise<DocumentAnalysis> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), API_CONFIG.timeouts.documentMs);

    try {
      const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.documentAssist}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          type: params.type,
          text: params.text,
          fileName: params.fileName,
          outputLanguage: params.outputLanguage,
        }),
      });
      if (!response.ok) {
        throw new Error(`Document API error: ${response.status}`);
      }
      return (await response.json()) as DocumentAnalysis;
    } catch {
      return buildDemoDocumentAnalysis(params.type, params.text, params.fileName, params.outputLanguage);
    } finally {
      window.clearTimeout(timer);
    }
  }
}

export const documentService: IDocumentService =
  API_CONFIG.mode === 'frontend_demo' ? new MockDocumentService() : new LiveApiDocumentService();
