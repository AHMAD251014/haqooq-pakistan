import type {
  AnswerLanguage,
  AssistantStructuredResponse,
  ExperienceMode,
  JurisdictionId,
  LawCategoryId,
  LawDocument,
  SupportedLocale,
} from '../../types/legal';
import { API_CONFIG } from '../constants/apiConfig';
import { LAW_CATEGORIES, LAW_DOCUMENTS } from '../mock-data/lawLibraryData';

export interface LawExplainResponse {
  law: LawDocument;
  advisorAnswer: AssistantStructuredResponse | null;
  meta: {
    aiUsed: boolean;
    promptInjectionFlagged: boolean;
  };
  disclaimer: string;
}

export interface ILegalSearchService {
  getCategories(): typeof LAW_CATEGORIES;
  searchLaws(params: {
    query?: string;
    jurisdiction?: JurisdictionId | 'all';
    category?: LawCategoryId | 'all';
  }): Promise<LawDocument[]>;
  getLawById(lawId: string): Promise<LawDocument | null>;
  explainLaw(
    lawId: string,
    params: {
      question: string;
      jurisdiction: JurisdictionId;
      answerLanguage: AnswerLanguage;
      interfaceLocale: SupportedLocale;
      mode: ExperienceMode;
    }
  ): Promise<LawExplainResponse>;
}

class LiveLegalSearchService implements ILegalSearchService {
  getCategories() {
    return LAW_CATEGORIES;
  }

  async searchLaws(params: {
    query?: string;
    jurisdiction?: JurisdictionId | 'all';
    category?: LawCategoryId | 'all';
  }): Promise<LawDocument[]> {
    try {
      const sp = new URLSearchParams();
      if (params.query) sp.set('q', params.query);
      if (params.jurisdiction) sp.set('jurisdiction', params.jurisdiction);
      if (params.category) sp.set('category', params.category);
      const resp = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.lawSearch}?${sp.toString()}`);
      if (!resp.ok) throw new Error('HTTP error');
      const data = await resp.json();
      return data.items || [];
    } catch {
      const q = (params.query || '').trim().toLowerCase();
      return LAW_DOCUMENTS.filter((doc) => {
        const matchesJurisdiction =
          !params.jurisdiction ||
          params.jurisdiction === 'all' ||
          doc.jurisdiction === 'federal' ||
          doc.jurisdiction === params.jurisdiction;
        const matchesCategory =
          !params.category || params.category === 'all' || doc.category === params.category;
        const hay = [
          doc.title,
          doc.shortTitle,
          doc.provisionReference,
          doc.originalTextNotice,
          ...Object.values(doc.simpleExplanation),
          ...doc.relatedProvisions,
          ...(doc.lawyerExplanation
            ? [
                ...Object.values(doc.lawyerExplanation.howALawyerExplainsIt),
                ...doc.lawyerExplanation.keyProvisions.map((kp) => `${kp.section} ${kp.meaning}`),
                ...doc.lawyerExplanation.realLifeExamples.map((ex) => `${ex.scenarioTitle} ${ex.whatHappened}`),
              ]
            : []),
        ]
          .join(' ')
          .toLowerCase();
        const matchesQuery = !q || hay.includes(q);
        return matchesJurisdiction && matchesCategory && matchesQuery;
      });
    }
  }

  async getLawById(lawId: string): Promise<LawDocument | null> {
    try {
      const resp = await fetch(`${API_CONFIG.baseUrl}/laws/${encodeURIComponent(lawId)}`);
      if (!resp.ok) throw new Error('HTTP error');
      return (await resp.json()) as LawDocument;
    } catch {
      return LAW_DOCUMENTS.find((d) => d.id === lawId) || null;
    }
  }

  async explainLaw(
    lawId: string,
    params: {
      question: string;
      jurisdiction: JurisdictionId;
      answerLanguage: AnswerLanguage;
      interfaceLocale: SupportedLocale;
      mode: ExperienceMode;
    }
  ): Promise<LawExplainResponse> {
    try {
      const endpoint = API_CONFIG.endpoints.lawExplain.replace(':id', encodeURIComponent(lawId));
      const resp = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!resp.ok) throw new Error('HTTP error');
      return (await resp.json()) as LawExplainResponse;
    } catch {
      const fallbackLaw = LAW_DOCUMENTS.find((d) => d.id === lawId) || LAW_DOCUMENTS[0];
      const exp = fallbackLaw.lawyerExplanation;
      const loc = params.interfaceLocale;
      const ansLang =
        params.answerLanguage === 'ur' ||
        params.answerLanguage === 'sd' ||
        params.answerLanguage === 'ps' ||
        params.answerLanguage === 'pa'
          ? params.answerLanguage
          : loc;
      return {
        law: fallbackLaw,
        advisorAnswer: {
          id: `offline-adv-${lawId}`,
          detectedTopic: fallbackLaw.shortTitle,
          answerLanguage: params.answerLanguage,
          jurisdictionNote: `${fallbackLaw.jurisdiction.toUpperCase()} · ${fallbackLaw.provisionReference}`,
          requiresEmergencyBanner: false,
          understandingSituation:
            exp?.howALawyerExplainsIt[ansLang] || fallbackLaw.simpleExplanation[ansLang] || fallbackLaw.simpleExplanation.en,
          possibleRights:
            exp?.keyProvisions.map((kp) => `${kp.section}: ${kp.meaning}`) || [
              fallbackLaw.simpleExplanation[ansLang],
            ],
          relevantLawSummary: `${fallbackLaw.title} — ${fallbackLaw.originalTextNotice}`,
          advancedLegalNotes: fallbackLaw.advancedAnalysis[ansLang] || fallbackLaw.advancedAnalysis.en,
          whatYouCanDoNext:
            exp?.realLifeExamples[0]?.stepByStepAdvice || [
              'Preserve dated screenshots, contracts, and receipts.',
            ],
          possibleComplaintChannels: [
            exp?.recommendedAuthorityLabel || 'Consult the applicable Pakistani statutory forum or court.',
          ],
          documentsToPreserve:
            exp?.commonMistakes.map((m) => `Avoid this common mistake: ${m}`) || [],
          whenToConsultLawyer:
            'Consult a licensed Pakistani advocate if arrest, FIRs, property titles, or court filings are involved.',
          sources: [
            {
              id: fallbackLaw.id,
              title: fallbackLaw.title,
              provisionLabel: fallbackLaw.provisionReference,
              jurisdiction: fallbackLaw.jurisdiction,
              sourceName: fallbackLaw.sourceName,
              officialUrlPlaceholder: fallbackLaw.officialUrlPlaceholder,
              lastVerifiedDate: fallbackLaw.lastVerifiedDate,
              verificationStatus: fallbackLaw.verificationStatus,
            },
          ],
          isDemonstration: true,
          generatedAt: new Date().toISOString(),
        },
        meta: { aiUsed: false, promptInjectionFlagged: false },
        disclaimer:
          'Legal Information Notice: This lawyer-style explanation translates Pakistani statutory rules and real examples into plain language for civic awareness. It does not constitute formal legal representation.',
      };
    }
  }
}

export const legalSearchService: ILegalSearchService = new LiveLegalSearchService();
