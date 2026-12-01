import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { SERVER_CONFIG } from './server/config';
import {
  authenticateAdmin,
  claimInitialAdmin,
  createManagedReviewer,
  createRateLimiter,
  detectPromptInjection,
  getAdminAuthStatus,
  getAuditLogs,
  issueAdminToken,
  redactPii,
  requireAdmin,
  sanitizeUserText,
  type AuthenticatedRequest,
} from './server/security';
import { aiProvider, type RetrievedEvidenceChunk } from './server/aiProvider';
import { processAssistantQuery } from './server/assistantEngine';
import {
  getBackendServiceUrl,
  probeBackendHealth,
  queryBackendRagIfAvailable,
} from './server/backendBridge';
import {
  createDraftLegalDocument,
  getDashboardStats,
  getLegalCoverageReport,
  getPublishedLawById,
  listAllSources,
  listLawDocumentsForApi,
  recordFeedback,
  registerLegalSource,
  retrieveLegalEvidence,
  reviewLegalDocument,
  warmKnowledgeEmbeddings,
} from './server/knowledgeStore';
import {
  getAuthorityTaxonomy,
  getStoredAuthorities,
  getStoredAuthorityBySlugOrId,
  matchAuthoritiesApi,
  verifyOrUpdateAuthority,
} from './server/authorityStore';
import { ACCEPTED_AUDIO_MIME_TYPES, validateAudioPayload } from './server/voice/audioValidation';
import {
  createVoiceSession,
  deleteVoiceSession,
  getVoiceSession,
} from './server/voice/conversationService';
import { voiceProvider } from './server/voice/geminiVoiceProvider';
import { attachVoiceLiveWebSocket } from './server/voice/liveBridge';
import type { VoiceName } from './server/voice/types';
import { processVoiceLegalQuery } from './server/voice/voiceQueryService';
import { JURISDICTIONS } from './src/lib/constants/jurisdictions';
import { RIGHT_ITEMS, RIGHTS_CATEGORIES } from './src/lib/mock-data/rightsData';
import { ACTION_GUIDES, generateDemoComplaintGuide } from './src/lib/mock-data/actionAndComplaintData';
import { buildDemoDocumentAnalysis } from './src/lib/mock-data/documentsMockData';
import { LAW_CATEGORIES } from './src/lib/mock-data/lawLibraryData';
import { analyzeProblemInput } from './src/lib/services/authorityFinderService';
import type {
  AnswerLanguage,
  AuthorityFinderQuery,
  DocumentAssistanceType,
  InputLanguage,
  JurisdictionId,
  LawCategoryId,
  SupportedLocale,
  UserQuery,
} from './src/types/legal';

export function createApp() {
  const app = express();
  app.set('trust proxy', true);
  const standardJsonParser = express.json({ limit: '64kb' });
  const voiceAudioJsonParser = express.json({
    limit: `${Math.max(SERVER_CONFIG.voice.maxFileSizeMb * 2, 12)}mb`,
  });
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path === '/api/v1/voice/transcribe') {
      voiceAudioJsonParser(req, res, next);
      return;
    }
    standardJsonParser(req, res, next);
  });

  // Strict CORS without wildcard+credentials
  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    const reqHost = req.get('host');
    const isSameOrigin = Boolean(
      origin &&
        reqHost &&
        (origin === `https://${reqHost}` || origin === `http://${reqHost}`)
    );
    if (origin && (isSameOrigin || SERVER_CONFIG.corsOrigins.includes(origin))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Structured logging middleware (never logs raw user questions or sensitive fields)
  app.use((req: Request, res: Response, next: NextFunction) => {
    const requestId = crypto.randomUUID().slice(0, 8);
    const start = Date.now();
    res.setHeader('X-Request-Id', requestId);
    res.on('finish', () => {
      if (req.path.startsWith('/api/')) {
        const durationMs = Date.now() - start;
        console.log(
          JSON.stringify({
            requestId,
            method: req.method,
            path: redactPii(req.path),
            status: res.statusCode,
            durationMs,
            aiConfigured: aiProvider.isConfigured(),
          })
        );
      }
    });
    next();
  });

  const api = express.Router();
  const assistantLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 25, keyPrefix: 'assistant' });
  const authLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 15, keyPrefix: 'admin-auth' });

  // ── HEALTH & INFO ──────────────────────────────────────────────────────────
  api.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'haqooq-pakistan-api',
      environment: SERVER_CONFIG.appEnv,
      backendServiceBound: Boolean(getBackendServiceUrl()),
      timestamp: new Date().toISOString(),
    });
  });

  api.get('/db-health', async (_req, res) => {
    const stats = getDashboardStats();
    const backendService = await probeBackendHealth();
    res.json({
      status: 'ok',
      storageMode: 'in_memory_verified_store',
      pgvectorTargetConfigured: Boolean(process.env.DATABASE_URL),
      backendService,
      totalSources: stats.totalSources,
      publishedSections: stats.publishedSections,
    });
  });

  api.get('/info', (_req, res) => {
    res.json({
      name: 'Haqooq Pakistan Phase 2 API',
      version: '2.0.0',
      aiProvider: aiProvider.name,
      aiConfigured: aiProvider.isConfigured(),
      chatModel: SERVER_CONFIG.geminiChatModel,
      embeddingModel: SERVER_CONFIG.geminiEmbeddingModel,
      languages: ['en', 'ur', 'sd', 'ps', 'pa', 'roman_ur', 'roman_pa', 'mixed'],
    });
  });

  // ── AI LEGAL ASSISTANT ─────────────────────────────────────────────────────
  api.post('/assistant/query', assistantLimiter, async (req, res) => {
    try {
      const body = req.body as Partial<UserQuery>;
      const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
      if (!rawText || rawText.length < 3) {
        res.status(400).json({
          error: 'invalid_query',
          message: 'Please provide a question with at least 3 characters.',
        });
        return;
      }

      const query: UserQuery = {
        text: sanitizeUserText(rawText, 2000),
        interfaceLocale: body.interfaceLocale || 'en',
        inputLanguage: body.inputLanguage || 'auto',
        answerLanguage: body.answerLanguage || 'en',
        jurisdiction: body.jurisdiction || 'federal',
        cityOrDistrict: body.cityOrDistrict ? sanitizeUserText(body.cityOrDistrict, 80) : undefined,
        mode: body.mode === 'advanced' ? 'advanced' : 'simple',
      };

      const backendResult = await queryBackendRagIfAvailable(query);
      if (backendResult) {
        res.json({
          ...backendResult.response,
          meta: backendResult.meta,
        });
        return;
      }

      const result = await processAssistantQuery(query);
      res.json({
        ...result.response,
        meta: result.meta,
      });
    } catch {
      res.status(500).json({
        error: 'assistant_error',
        message: 'Unable to process the legal inquiry right now.',
      });
    }
  });

  api.post('/assistant/feedback', (req, res) => {
    const category = sanitizeUserText(String(req.body?.category || 'general_question'), 40);
    const subject = sanitizeUserText(String(req.body?.subject || 'Feedback'), 120);
    const saved = recordFeedback(category, subject);
    res.status(201).json({
      recordedLocally: false,
      recordedOnServer: true,
      referenceId: saved.id,
    });
  });

  // ── GLOBAL SEARCH ──────────────────────────────────────────────────────────
  api.get('/search', (req, res) => {
    const qRaw = sanitizeUserText(String(req.query.q || ''), 200);
    const q = qRaw.trim().toLowerCase();
    const jurisdiction = String(req.query.jurisdiction || 'all') as JurisdictionId | 'all';
    const typeFilter = String(req.query.type || 'all');
    const rawLimit = Number(req.query.limit || 6);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 20) : 6;

    if (!q || q.length < 2) {
      res.json({
        query: qRaw,
        totalResults: 0,
        rights: [],
        laws: [],
        authorities: [],
        detectedCategory: null,
      });
      return;
    }

    const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
    const matchesAllTokensOrPhrase = (hay: string) =>
      hay.includes(q) || (tokens.length > 0 && tokens.every((tok) => hay.includes(tok)));

    // 1. Search Legal Rights across all supported locales & categories
    const rights =
      typeFilter === 'all' || typeFilter === 'rights'
        ? RIGHT_ITEMS.filter((item) => {
            const matchesJur =
              jurisdiction === 'all' ||
              jurisdiction === 'federal' ||
              item.jurisdictions.includes(jurisdiction);
            if (!matchesJur) return false;
            const cat = RIGHTS_CATEGORIES.find((c) => c.slug === item.categorySlug);
            const hay = [
              ...Object.values(item.title || {}),
              ...Object.values(item.simpleIntro || {}),
              ...Object.values(item.whyItMatters || {}),
              ...Object.values(item.whenItApplies || {}).flat(),
              ...Object.values(item.exampleSituation || {}),
              ...Object.values(item.advancedOverview || {}),
              ...(cat ? Object.values(cat.title) : []),
              item.categorySlug,
            ]
              .join(' ')
              .toLowerCase();
            return matchesAllTokensOrPhrase(hay);
          })
            .map((item) => {
              const titleText = Object.values(item.title).join(' ').toLowerCase();
              const score = titleText.includes(q)
                ? 100
                : tokens.some((tok) => titleText.includes(tok))
                  ? 70
                  : 40;
              return { item, score };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, limit)
            .map((x) => x.item)
        : [];

    // 2. Search Verified & Published Legal Documents / Statutes only
    const laws =
      typeFilter === 'all' || typeFilter === 'laws'
        ? listLawDocumentsForApi({
            query: qRaw,
            jurisdiction,
            includeUnpublished: false,
          }).slice(0, limit)
        : [];

    // 3. Search Official Complaint Authorities (direct text + rule-based issue routing)
    let authorities: ReturnType<typeof getStoredAuthorities> = [];
    const analysis = analyzeProblemInput(qRaw);
    if (typeFilter === 'all' || typeFilter === 'authorities') {
      const directMatches = getStoredAuthorities({
        query: qRaw,
        jurisdiction,
      });
      const seenIds = new Set(directMatches.map((a) => a.id));
      const combined = [...directMatches];

      if (qRaw.length >= 3) {
        const routed = matchAuthoritiesApi({
          problemText: qRaw,
          jurisdiction,
          category: analysis.detectedCategory || 'all',
        });
        for (const r of routed.results) {
          if (!seenIds.has(r.authority.id)) {
            seenIds.add(r.authority.id);
            combined.push(r.authority);
          }
        }
      }
      authorities = combined.slice(0, limit);
    }

    res.json({
      query: qRaw,
      totalResults: rights.length + laws.length + authorities.length,
      rights,
      laws,
      authorities,
      detectedCategory: analysis.detectedCategory,
    });
  });

  // ── LEGAL RIGHTS ───────────────────────────────────────────────────────────
  api.get('/rights/categories', (_req, res) => {
    res.json({ items: RIGHTS_CATEGORIES });
  });

  api.get('/rights/search', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const categorySlug = String(req.query.category || 'all');
    const jurisdiction = String(req.query.jurisdiction || 'all') as JurisdictionId | 'all';

    const items = RIGHT_ITEMS.filter((item) => {
      const matchesCat = categorySlug === 'all' || item.categorySlug === categorySlug;
      const matchesJur =
        jurisdiction === 'all' ||
        jurisdiction === 'federal' ||
        item.jurisdictions.includes(jurisdiction);
      const matchesQuery =
        !q ||
        Object.values(item.title).some((t) => t.toLowerCase().includes(q)) ||
        Object.values(item.simpleIntro).some((t) => t.toLowerCase().includes(q)) ||
        item.categorySlug.toLowerCase().includes(q);
      return matchesCat && matchesJur && matchesQuery;
    });
    res.json({ items, total: items.length });
  });

  api.get('/rights', (req, res) => {
    const categorySlug = String(req.query.category || 'all');
    const jurisdiction = String(req.query.jurisdiction || 'all') as JurisdictionId | 'all';
    const q = String(req.query.q || '').trim().toLowerCase();
    const items = RIGHT_ITEMS.filter((item) => {
      const matchesCat = categorySlug === 'all' || item.categorySlug === categorySlug;
      const matchesJur =
        jurisdiction === 'all' ||
        jurisdiction === 'federal' ||
        item.jurisdictions.includes(jurisdiction);
      const matchesQuery =
        !q ||
        Object.values(item.title).some((t) => t.toLowerCase().includes(q)) ||
        Object.values(item.simpleIntro).some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesJur && matchesQuery;
    });
    res.json({ items, total: items.length });
  });

  api.get('/rights/:slug', (req, res) => {
    const item = RIGHT_ITEMS.find((r) => r.slug === req.params.slug);
    if (!item) {
      res.status(404).json({ error: 'not_found', message: 'Right topic not found.' });
      return;
    }
    res.json(item);
  });

  // ── LAW LIBRARY ────────────────────────────────────────────────────────────
  api.get('/laws/categories', (_req, res) => {
    res.json({ items: LAW_CATEGORIES });
  });

  api.get('/laws/search', (req, res) => {
    const q = String(req.query.q || '');
    const jurisdiction = String(req.query.jurisdiction || 'all') as JurisdictionId | 'all';
    const category = String(req.query.category || 'all') as LawCategoryId | 'all';
    const items = listLawDocumentsForApi({ query: q, jurisdiction, category });
    res.json({ items, total: items.length });
  });

  api.get('/laws', (req, res) => {
    const q = String(req.query.q || '');
    const jurisdiction = String(req.query.jurisdiction || 'all') as JurisdictionId | 'all';
    const category = String(req.query.category || 'all') as LawCategoryId | 'all';
    const items = listLawDocumentsForApi({ query: q, jurisdiction, category });
    res.json({ items, total: items.length });
  });

  api.get('/laws/:id', (req, res) => {
    const found = getPublishedLawById(req.params.id);
    if (!found) {
      res.status(404).json({ error: 'not_found', message: 'Legal document not found.' });
      return;
    }
    res.json(found);
  });

  api.post('/laws/:id/explain', assistantLimiter, async (req, res) => {
    const found = getPublishedLawById(req.params.id);
    if (!found) {
      res.status(404).json({ error: 'not_found', message: 'Legal document not found.' });
      return;
    }

    const question = sanitizeUserText(String(req.body?.question || ''), 1500);
    const answerLanguage = (req.body?.answerLanguage || 'en') as UserQuery['answerLanguage'];
    const interfaceLocale = (req.body?.interfaceLocale || 'en') as UserQuery['interfaceLocale'];
    const jurisdiction = (req.body?.jurisdiction || found.jurisdiction) as JurisdictionId;
    const mode = req.body?.mode === 'advanced' ? 'advanced' : 'simple';

    const disclaimer =
      'Legal Information Notice: This lawyer-style explanation translates Pakistani statutory rules and real examples into plain language for civic awareness. It does not establish an advocate-client relationship.';

    if (!question || question.length < 3) {
      res.json({
        law: found,
        advisorAnswer: null,
        meta: { aiUsed: false, promptInjectionFlagged: false },
        disclaimer,
      });
      return;
    }

    const injection = detectPromptInjection(question);
    const recommendedAuthority = found.lawyerExplanation?.recommendedAuthorityId
      ? getStoredAuthorityBySlugOrId(found.lawyerExplanation.recommendedAuthorityId)
      : undefined;

    const statutoryEvidence: RetrievedEvidenceChunk[] = [
      {
        sourceId: found.sourceId,
        documentId: found.id,
        title: found.title,
        provisionLabel: found.provisionReference,
        jurisdiction: found.jurisdiction,
        sourceName: found.sourceName,
        officialUrl: found.officialUrlPlaceholder,
        lastVerifiedDate: found.lastVerifiedDate,
        verificationStatus: found.verificationStatus,
        excerpt: [
          found.originalTextNotice,
          `Plain Explanation (${interfaceLocale}): ${found.simpleExplanation[interfaceLocale] || found.simpleExplanation.en}`,
          found.lawyerExplanation
            ? `Advisor Context: ${found.lawyerExplanation.howALawyerExplainsIt.en}`
            : '',
          found.lawyerExplanation?.keyProvisions
            ?.map((kp) => `${kp.section}: ${kp.meaning}`)
            .join(' | ') || '',
        ]
          .filter(Boolean)
          .join('\n'),
        score: 100,
      },
    ];

    const buildDeterministicAdvisorAnswer = () => {
      const exp = found.lawyerExplanation;
      const langKey =
        answerLanguage === 'ur' ||
        answerLanguage === 'sd' ||
        answerLanguage === 'ps' ||
        answerLanguage === 'pa'
          ? answerLanguage
          : 'en';
      const firstExample = exp?.realLifeExamples[0];
      return {
        id: `adv-${crypto.randomUUID().slice(0, 8)}`,
        detectedTopic: `${found.shortTitle} (${found.provisionReference})`,
        answerLanguage,
        jurisdictionNote: `${found.jurisdiction.toUpperCase()} · ${found.provisionReference}`,
        requiresEmergencyBanner: false,
        understandingSituation:
          exp?.howALawyerExplainsIt[langKey] ||
          found.simpleExplanation[langKey] ||
          found.simpleExplanation.en,
        possibleRights:
          exp?.keyProvisions.map((kp) => `${kp.section}: ${kp.meaning}`) || [
            found.simpleExplanation[langKey] || found.simpleExplanation.en,
          ],
        relevantLawSummary: `${found.title} — ${found.originalTextNotice}`,
        advancedLegalNotes: found.advancedAnalysis[langKey] || found.advancedAnalysis.en,
        whatYouCanDoNext:
          firstExample?.stepByStepAdvice || [
            'Preserve written receipts, dated screenshots, and witness names.',
            'Consult a licensed Pakistani advocate regarding jurisdiction and limitation dates.',
          ],
        possibleComplaintChannels: recommendedAuthority
          ? [
              `${recommendedAuthority.name}${
                recommendedAuthority.helpline ? ` — Helpline: ${recommendedAuthority.helpline}` : ''
              }`,
            ]
          : [exp?.recommendedAuthorityLabel || 'Consult the relevant Pakistani statutory forum or court.'],
        documentsToPreserve:
          exp?.commonMistakes.map((m) => `Avoid this common mistake: ${m}`) || [
            'Original agreements, receipts, and dated notices',
          ],
        whenToConsultLawyer:
          'Consult a licensed Pakistani advocate if court filings (e.g., 22-A CrPC, Section 491 Habeas Corpus, Family Suit, or Order 37 Summary Suit), arrest, or property title disputes are involved.',
        sources: [
          {
            id: found.sourceId,
            title: found.title,
            provisionLabel: found.provisionReference,
            jurisdiction: found.jurisdiction,
            sourceName: found.sourceName,
            officialUrlPlaceholder: found.officialUrlPlaceholder,
            lastVerifiedDate: found.lastVerifiedDate,
            verificationStatus: found.verificationStatus,
          },
        ],
        isDemonstration: true as const,
        generatedAt: new Date().toISOString(),
      };
    };

    if (injection.flagged || !aiProvider.isConfigured()) {
      res.json({
        law: found,
        advisorAnswer: buildDeterministicAdvisorAnswer(),
        meta: {
          aiUsed: false,
          promptInjectionFlagged: injection.flagged,
        },
        disclaimer,
      });
      return;
    }

    try {
      const aiPayload = await aiProvider.generateLegalAnalysis({
        question: `Explain like a Pakistani legal advisor using real-life examples under "${found.title}" (${found.provisionReference}). User's question: ${question}`,
        detectedLanguage: answerLanguage,
        answerLanguage,
        jurisdiction,
        mode,
        isEmergency: false,
        evidence: statutoryEvidence,
      });

      res.json({
        law: found,
        advisorAnswer: {
          id: `adv-${crypto.randomUUID().slice(0, 8)}`,
          detectedTopic: aiPayload.detectedTopic || found.shortTitle,
          answerLanguage,
          jurisdictionNote: `${found.jurisdiction.toUpperCase()} · ${found.provisionReference}`,
          requiresEmergencyBanner: false,
          understandingSituation: aiPayload.understandingSituation,
          possibleRights: aiPayload.possibleRights,
          relevantLawSummary: aiPayload.relevantLawSummary,
          advancedLegalNotes: aiPayload.advancedLegalNotes,
          whatYouCanDoNext: aiPayload.whatYouCanDoNext,
          possibleComplaintChannels:
            recommendedAuthority
              ? [
                  `${recommendedAuthority.name}${
                    recommendedAuthority.helpline ? ` — Helpline: ${recommendedAuthority.helpline}` : ''
                  }`,
                ]
              : aiPayload.possibleComplaintChannels,
          documentsToPreserve: aiPayload.documentsToPreserve,
          whenToConsultLawyer: aiPayload.whenToConsultLawyer,
          sources: [
            {
              id: found.sourceId,
              title: found.title,
              provisionLabel: found.provisionReference,
              jurisdiction: found.jurisdiction,
              sourceName: found.sourceName,
              officialUrlPlaceholder: found.officialUrlPlaceholder,
              lastVerifiedDate: found.lastVerifiedDate,
              verificationStatus: found.verificationStatus,
            },
          ],
          isDemonstration: true,
          generatedAt: new Date().toISOString(),
        },
        meta: { aiUsed: true, promptInjectionFlagged: false },
        disclaimer,
      });
    } catch {
      res.json({
        law: found,
        advisorAnswer: buildDeterministicAdvisorAnswer(),
        meta: { aiUsed: false, promptInjectionFlagged: false },
        disclaimer,
      });
    }
  });

  // ── OFFICIAL COMPLAINT AUTHORITIES ─────────────────────────────────────────
  api.get('/authorities/categories', (_req, res) => {
    res.json(getAuthorityTaxonomy());
  });

  api.get('/authorities/jurisdictions', (_req, res) => {
    res.json({ items: JURISDICTIONS });
  });

  api.get('/authorities/search', (req, res) => {
    const items = getStoredAuthorities({
      query: String(req.query.q || ''),
      jurisdiction: String(req.query.jurisdiction || 'all') as JurisdictionId | 'all',
      category: String(req.query.category || 'all'),
      level: String(req.query.level || 'all'),
      verificationStatus: String(req.query.verificationStatus || 'all'),
    });
    res.json({ items, total: items.length });
  });

  api.get('/authorities', (req, res) => {
    const items = getStoredAuthorities({
      query: String(req.query.q || ''),
      jurisdiction: String(req.query.jurisdiction || 'all') as JurisdictionId | 'all',
      category: String(req.query.category || 'all'),
      level: String(req.query.level || 'all'),
    });
    res.json({ items, total: items.length });
  });

  api.get('/authorities/:slug/complaint-procedure', (req, res) => {
    const auth = getStoredAuthorityBySlugOrId(req.params.slug);
    if (!auth) {
      res.status(404).json({ error: 'not_found', message: 'Authority not found.' });
      return;
    }
    res.json({
      id: auth.id,
      name: auth.name,
      priorSteps: auth.priorSteps || [],
      requiredDocuments: auth.requiredDocuments || [],
      complaintProcedure: auth.complaintProcedure,
      escalationOptions: auth.escalationOptions || [],
    });
  });

  api.get('/authorities/:slug/sources', (req, res) => {
    const auth = getStoredAuthorityBySlugOrId(req.params.slug);
    if (!auth) {
      res.status(404).json({ error: 'not_found', message: 'Authority not found.' });
      return;
    }
    res.json({
      id: auth.id,
      verificationStatus: auth.verificationStatus,
      lastVerified: auth.lastVerified,
      officialWebsite: auth.officialWebsite || null,
      complaintPortal: auth.complaintPortal || null,
      officialSources: auth.officialSources,
    });
  });

  api.get('/authorities/:slug', (req, res) => {
    const auth = getStoredAuthorityBySlugOrId(req.params.slug);
    if (!auth) {
      res.status(404).json({ error: 'not_found', message: 'Authority not found.' });
      return;
    }
    res.json(auth);
  });

  // ── COMPLAINT MATCHING & PREPARATION ───────────────────────────────────────
  api.post('/complaints/match', (req, res) => {
    const body = req.body as Partial<AuthorityFinderQuery>;
    const result = matchAuthoritiesApi({
      problemText: body.problemText ? sanitizeUserText(body.problemText, 1200) : '',
      category: body.category || 'all',
      jurisdiction: body.jurisdiction || 'all',
      cityOrDistrict: body.cityOrDistrict ? sanitizeUserText(body.cityOrDistrict, 80) : undefined,
      tehsil: body.tehsil ? sanitizeUserText(body.tehsil, 80) : undefined,
      respondentType: body.respondentType || 'any',
      level: body.level || 'all',
      onlineOnly: Boolean(body.onlineOnly),
      helplineOnly: Boolean(body.helplineOnly),
      officeOnly: Boolean(body.officeOnly),
      verifiedOnly: Boolean(body.verifiedOnly),
      sortBy: body.sortBy || 'best_match',
    });
    res.json(result);
  });

  api.post('/complaints/prepare', (req, res) => {
    // Draft helper only — never submits to external government systems
    const subject = sanitizeUserText(String(req.body?.subject || ''), 160);
    const description = sanitizeUserText(String(req.body?.description || ''), 3000);
    const authorityId = sanitizeUserText(String(req.body?.authorityId || ''), 80);
    const authority = authorityId ? getStoredAuthorityBySlugOrId(authorityId) : undefined;
    res.json({
      draftOnly: true,
      submittedExternally: false,
      preparedAt: new Date().toISOString(),
      targetAuthority: authority ? authority.name : 'Official Complaint Authority',
      summaryText: `Subject: ${subject}\nTarget Authority: ${authority?.name || 'Pending Selection'}\n\nFacts:\n${description}`,
    });
  });

  api.get('/complaints/categories', (_req, res) => {
    res.json(getAuthorityTaxonomy());
  });

  api.get('/complaints/guides', (_req, res) => {
    res.json({ items: ACTION_GUIDES });
  });

  api.post('/complaints/guide', (req, res) => {
    const guide = generateDemoComplaintGuide(req.body);
    res.json(guide);
  });

  api.get('/complaints/guides/:slug', (req, res) => {
    const found = ACTION_GUIDES.find((g) => g.slug === req.params.slug);
    if (!found) {
      res.status(404).json({ error: 'not_found', message: 'Action guide not found.' });
      return;
    }
    res.json(found);
  });

  // ── DOCUMENT ASSISTANCE & DRAFT TEMPLATES ──────────────────────────────────
  const VALID_DOC_TYPES: DocumentAssistanceType[] = [
    'explain_document',
    'legal_notice',
    'agreement',
    'complaint_draft',
    'application',
    'request_letter',
    'clause_review',
  ];
  const VALID_ANSWER_LANGS: AnswerLanguage[] = ['en', 'ur', 'sd', 'ps', 'pa', 'roman_ur'];

  api.post('/documents/assist', assistantLimiter, async (req, res) => {
    const rawType = String(req.body?.type || 'explain_document') as DocumentAssistanceType;
    const docType: DocumentAssistanceType = VALID_DOC_TYPES.includes(rawType)
      ? rawType
      : 'explain_document';
    const rawLang = String(req.body?.outputLanguage || 'en') as AnswerLanguage;
    const outputLanguage: AnswerLanguage = VALID_ANSWER_LANGS.includes(rawLang) ? rawLang : 'en';

    const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
    const cleanText = redactPii(sanitizeUserText(rawText, 6000));
    const fileName =
      typeof req.body?.fileName === 'string' && req.body.fileName.trim()
        ? sanitizeUserText(req.body.fileName, 120)
        : null;

    if (!cleanText && !fileName) {
      res.status(400).json({
        error: 'invalid_document_input',
        message: 'Please provide document text or select a file name for statutory assistance.',
      });
      return;
    }

    const injection = detectPromptInjection(cleanText);
    const seedQuery = cleanText || `${docType.replace(/_/g, ' ')} ${fileName || ''}`;
    const evidence = retrieveLegalEvidence({
      query: seedQuery,
      jurisdiction: 'all' as unknown as JurisdictionId,
      includePendingFallback: false,
    });

    if (injection.flagged || !aiProvider.isConfigured()) {
      res.json(buildDemoDocumentAnalysis(docType, cleanText, fileName, outputLanguage));
      return;
    }

    try {
      const aiResult = await aiProvider.generateDocumentAssistance({
        type: docType,
        text: cleanText,
        fileName,
        outputLanguage,
        evidence,
      });
      res.json({
        documentType: docType,
        outputLanguage,
        summary: aiResult.summary,
        keyPoints: aiResult.keyPoints,
        clausesToWatch: aiResult.clausesToWatch,
        generatedDraft: aiResult.generatedDraft,
        isDemonstration: true,
      });
    } catch {
      res.json(buildDemoDocumentAnalysis(docType, cleanText, fileName, outputLanguage));
    }
  });

  // ── HAQOOQ AI VOICE ASSISTANT ─────────────────────────────────────────────
  const voiceLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 24,
    keyPrefix: 'voice',
  });

  api.get('/voice/config', (_req, res) => {
    const liveSummary = voiceProvider.getLiveConfigSummary();
    res.json({
      enabled: SERVER_CONFIG.voice.enabled,
      inputEnabled: SERVER_CONFIG.voice.inputEnabled,
      outputEnabled: SERVER_CONFIG.voice.outputEnabled,
      aiConfigured: voiceProvider.isConfigured(),
      provider: voiceProvider.name,
      models: {
        transcription: SERVER_CONFIG.voice.transcriptionModel,
        tts: SERVER_CONFIG.voice.ttsModel,
        live: SERVER_CONFIG.voice.liveModel,
      },
      defaultVoice: SERVER_CONFIG.voice.defaultVoice,
      voices: [
        { id: 'Kore', label: 'Kore — Calm Civic Advisor' },
        { id: 'Zephyr', label: 'Zephyr — Warm & Clear' },
        { id: 'Charon', label: 'Charon — Measured & Formal' },
        { id: 'Puck', label: 'Puck — Conversational' },
        { id: 'Fenrir', label: 'Fenrir — Deep & Steady' },
      ],
      limits: {
        maxDurationSeconds: SERVER_CONFIG.voice.maxDurationSeconds,
        maxFileSizeMb: SERVER_CONFIG.voice.maxFileSizeMb,
        sessionTimeoutSeconds: SERVER_CONFIG.voice.sessionTimeoutSeconds,
        acceptedMimeTypes: ACCEPTED_AUDIO_MIME_TYPES,
      },
      languageSupport: {
        en: voiceProvider.getLanguageSupport('en'),
        ur: voiceProvider.getLanguageSupport('ur'),
        roman_ur: voiceProvider.getLanguageSupport('roman_ur'),
        sd: voiceProvider.getLanguageSupport('sd'),
        ps: voiceProvider.getLanguageSupport('ps'),
        pa: voiceProvider.getLanguageSupport('pa'),
      },
      liveMode: liveSummary,
      privacyDisclosure:
        'Audio is processed temporarily in-memory via the server speech provider to transcribe your question and generate spoken guidance. Recordings are never stored permanently on the server.',
    });
  });

  api.post('/voice/session', voiceLimiter, (req, res) => {
    if (!SERVER_CONFIG.voice.enabled) {
      res.status(503).json({
        error: 'voice_disabled',
        message: 'Voice assistant is currently disabled on the server.',
      });
      return;
    }

    const session = createVoiceSession({
      interfaceLocale: (req.body?.interfaceLocale || 'en') as SupportedLocale,
      inputLanguage: (req.body?.inputLanguage || 'auto') as InputLanguage,
      outputLanguage: (req.body?.outputLanguage || 'en') as AnswerLanguage,
      jurisdiction: (req.body?.jurisdiction || 'federal') as JurisdictionId,
      cityOrDistrict: req.body?.cityOrDistrict
        ? sanitizeUserText(String(req.body.cityOrDistrict), 80)
        : undefined,
      voiceName: req.body?.voiceName as VoiceName | undefined,
      mode: req.body?.mode === 'advanced' ? 'advanced' : 'simple',
    });

    res.status(201).json({
      conversation_id: session.id,
      expires_in_seconds: SERVER_CONFIG.voice.sessionTimeoutSeconds,
      jurisdiction: session.jurisdiction,
      input_language: session.inputLanguage,
      output_language: session.outputLanguage,
      voice_name: session.voiceName,
      temporary_only: true,
    });
  });

  api.delete('/voice/session/:sessionId', (req, res) => {
    const existed = deleteVoiceSession(String(req.params.sessionId || ''));
    res.json({
      cleared: true,
      session_existed: existed,
    });
  });

  api.post('/voice/transcribe', voiceLimiter, async (req, res) => {
    if (!SERVER_CONFIG.voice.enabled || !SERVER_CONFIG.voice.inputEnabled) {
      res.status(503).json({
        error: 'voice_input_disabled',
        message: 'Voice input is currently disabled. Please type your legal question instead.',
      });
      return;
    }

    const validation = validateAudioPayload({
      audioBase64: req.body?.audioBase64,
      mimeType: req.body?.mimeType,
      durationSeconds: req.body?.durationSeconds,
    });

    if (!validation.valid) {
      res.status(400).json({
        error: validation.errorCode || 'invalid_audio',
        message: validation.errorMessage || 'Invalid audio payload.',
      });
      return;
    }

    const inputLanguageHint = (req.body?.inputLanguage || 'auto') as InputLanguage;

    try {
      const result = await voiceProvider.transcribeAudio({
        audioBuffer: validation.buffer,
        mimeType: validation.normalizedMimeType,
        durationSeconds:
          req.body?.durationSeconds !== undefined ? Number(req.body.durationSeconds) : undefined,
        inputLanguageHint,
      });

      res.json({
        transcript: result.transcript,
        detected_language: result.detectedLanguage,
        confidence: result.confidence,
        speech_detected: result.speechDetected,
        unclear_audio: result.unclearAudio,
        quality_warning: result.qualityWarning,
        provider: result.provider,
        audio_retained: false,
      });
    } catch (err) {
      const msg = (err as Error)?.message || '';
      if (msg === 'VOICE_AI_UNCONFIGURED') {
        res.status(503).json({
          error: 'transcription_unavailable',
          message:
            'Server speech transcription requires an active Gemini API key. You can type your question directly below or use browser dictation.',
        });
        return;
      }
      const isAuth = /403|PERMISSION_DENIED|API_KEY_INVALID|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(msg);
      const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(msg);
      res.status(isAuth ? 503 : isQuota ? 429 : 502).json({
        error: isAuth ? 'transcription_auth_error' : isQuota ? 'rate_limited' : 'transcription_failed',
        message: isAuth
          ? 'Speech service requires a valid Gemini API key in Settings > Secrets. Please type your question below.'
          : isQuota
            ? 'Speech recognition service is temporarily busy. Please try again shortly or type your question.'
            : 'Could not transcribe audio clearly. Please re-record in a quieter environment or type your question.',
      });
    } finally {
      // Zero retention: overwrite temporary in-memory audio buffer bytes immediately
      validation.buffer.fill(0);
    }
  });

  api.post('/assistant/voice-query', voiceLimiter, async (req, res) => {
    const rawTranscript = typeof req.body?.transcript === 'string' ? req.body.transcript.trim() : '';
    if (!rawTranscript || rawTranscript.length < 3) {
      res.status(400).json({
        error: 'invalid_transcript',
        message: 'Please provide or speak a question with at least 3 characters.',
      });
      return;
    }

    const conversationId =
      typeof req.body?.conversationId === 'string' ? req.body.conversationId.trim() : undefined;
    if (conversationId && !getVoiceSession(conversationId)) {
      // Expired or unknown ID gracefully creates a clean fresh temporary session instead of failing
    }

    try {
      const response = await processVoiceLegalQuery({
        conversationId,
        transcript: rawTranscript,
        inputLanguage: (req.body?.inputLanguage || 'auto') as InputLanguage,
        detectedLanguage: req.body?.detectedLanguage as InputLanguage | undefined,
        outputLanguage: (req.body?.outputLanguage || 'en') as AnswerLanguage,
        interfaceLocale: (req.body?.interfaceLocale || 'en') as SupportedLocale,
        jurisdiction: req.body?.jurisdiction as JurisdictionId | undefined,
        cityOrDistrict: req.body?.cityOrDistrict
          ? sanitizeUserText(String(req.body.cityOrDistrict), 80)
          : undefined,
        mode: req.body?.mode === 'advanced' ? 'advanced' : 'simple',
        voiceName: req.body?.voiceName as VoiceName | undefined,
      });
      res.json(response);
    } catch {
      res.status(500).json({
        error: 'voice_query_error',
        message: 'Unable to analyze your voice query right now. Please try again.',
      });
    }
  });

  api.post('/voice/synthesize', voiceLimiter, async (req, res) => {
    const text = typeof req.body?.text === 'string' ? sanitizeUserText(req.body.text, 2400) : '';
    if (!text || text.length < 2) {
      res.status(400).json({
        error: 'invalid_speech_text',
        message: 'Please supply validated legal text to synthesize.',
      });
      return;
    }

    const language = (req.body?.language || 'en') as AnswerLanguage;
    const voiceName = req.body?.voiceName as VoiceName | undefined;

    const result = await voiceProvider.synthesizeSpeech({
      text,
      language,
      voiceName,
    });

    res.json({
      available: result.available,
      audio_base64: result.audioBase64,
      mime_type: result.mimeType,
      voice_used: result.voiceUsed,
      language_support_status: result.languageSupportStatus,
      provider: result.provider,
      unavailable_reason: result.unavailableReason,
    });
  });

  api.post('/voice/tts-stream', voiceLimiter, async (req, res) => {
    const rawSegments = Array.isArray(req.body?.segments) ? req.body.segments : [];
    const segments = rawSegments
      .slice(0, 10)
      .map((s: any, idx: number) => ({
        sectionId: sanitizeUserText(String(s?.sectionId || `sec-${idx}`), 40),
        text: sanitizeUserText(String(s?.speechText || s?.text || ''), 2000),
      }))
      .filter((s: { sectionId: string; text: string }) => s.text.length >= 2);

    if (segments.length === 0) {
      res.status(400).json({
        error: 'invalid_segments',
        message: 'Provide at least one validated text segment for progressive audio synthesis.',
      });
      return;
    }

    const language = (req.body?.language || 'en') as AnswerLanguage;
    const voiceName = req.body?.voiceName as VoiceName | undefined;

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let aborted = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        aborted = true;
      }
    });

    for (let i = 0; i < segments.length; i++) {
      if (aborted || res.writableEnded) break;
      const seg = segments[i];
      const synth = await voiceProvider.synthesizeSpeech({
        text: seg.text,
        language,
        voiceName,
      });
      if (aborted || res.writableEnded) break;

      res.write(
        `data: ${JSON.stringify({
          index: i,
          sectionId: seg.sectionId,
          available: synth.available,
          audio_base64: synth.audioBase64,
          mime_type: synth.mimeType,
          voice_used: synth.voiceUsed,
          language_support_status: synth.languageSupportStatus,
          unavailable_reason: synth.unavailableReason,
        })}\n\n`
      );

      if (!synth.available) {
        break;
      }
    }

    if (!res.writableEnded) {
      if (!aborted) {
        res.write('event: done\ndata: {}\n\n');
      }
      res.end();
    }
  });

  // ── ADMIN & LEGAL REVIEW WORKFLOW ──────────────────────────────────────────
  api.get('/admin/auth/status', (_req, res) => {
    res.json(getAdminAuthStatus());
  });

  api.post('/admin/auth/setup', authLimiter, (req, res) => {
    try {
      const username = sanitizeUserText(String(req.body?.username || ''), 64);
      const password = String(req.body?.password || '');
      if (password.length < 10) {
        res.status(400).json({
          error: 'weak_password',
          message: 'Initial admin password must be at least 10 characters.',
        });
        return;
      }
      const user = claimInitialAdmin(username, password);
      const token = issueAdminToken(user);
      res.status(201).json({
        token,
        user: { id: user.id, username: user.username, role: user.role },
      });
    } catch (err) {
      res.status(409).json({
        error: 'setup_locked',
        message: err instanceof Error ? err.message : 'Admin already configured.',
      });
    }
  });

  api.post('/admin/auth/login', authLimiter, (req, res) => {
    const username = sanitizeUserText(String(req.body?.username || ''), 64);
    const password = String(req.body?.password || '');
    const user = authenticateAdmin(username, password);
    if (!user) {
      res.status(401).json({
        error: 'invalid_credentials',
        message: 'Invalid username or passcode.',
      });
      return;
    }
    const token = issueAdminToken(user);
    res.json({ token, user });
  });

  api.post('/admin/users', requireAdmin(['super_admin']), (req: AuthenticatedRequest, res) => {
    try {
      const username = sanitizeUserText(String(req.body?.username || ''), 64);
      const password = String(req.body?.password || '');
      const role = req.body?.role;
      if (!['legal_reviewer', 'content_editor', 'source_verifier'].includes(role)) {
        res.status(400).json({ error: 'invalid_role', message: 'Invalid reviewer role.' });
        return;
      }
      if (password.length < 10) {
        res.status(400).json({ error: 'weak_password', message: 'Password must be >= 10 characters.' });
        return;
      }
      const created = createManagedReviewer(
        { username: req.adminUser!.username, role: req.adminUser!.role },
        username,
        password,
        role
      );
      res.status(201).json({ id: created.id, username: created.username, role: created.role });
    } catch (err) {
      res.status(400).json({ error: 'user_create_error', message: (err as Error).message });
    }
  });

  api.get('/admin/dashboard', requireAdmin(), (req: AuthenticatedRequest, res) => {
    res.json({
      user: req.adminUser,
      stats: getDashboardStats(),
      sources: listAllSources(),
      documents: listLawDocumentsForApi({ includeUnpublished: true }),
      authorities: getStoredAuthorities(),
    });
  });

  api.get('/admin/coverage', requireAdmin(), (_req: AuthenticatedRequest, res) => {
    res.json(getLegalCoverageReport());
  });

  api.post(
    '/admin/sources',
    requireAdmin(['super_admin', 'legal_reviewer', 'source_verifier']),
    (req: AuthenticatedRequest, res) => {
      try {
        const created = registerLegalSource(
          { username: req.adminUser!.username, role: req.adminUser!.role },
          {
            title: sanitizeUserText(String(req.body?.title || ''), 200),
            officialOrganization: sanitizeUserText(String(req.body?.officialOrganization || ''), 200),
            sourceType: req.body?.sourceType || 'act',
            originalUrl: req.body?.originalUrl || null,
            jurisdiction: req.body?.jurisdiction || 'federal',
            publicationDate: req.body?.publicationDate,
            notes: req.body?.notes ? sanitizeUserText(String(req.body.notes), 500) : '',
          }
        );
        res.status(201).json(created);
      } catch (err) {
        res.status(400).json({ error: 'source_error', message: (err as Error).message });
      }
    }
  );

  api.post(
    '/admin/documents',
    requireAdmin(['super_admin', 'legal_reviewer', 'content_editor']),
    (req: AuthenticatedRequest, res) => {
      try {
        const sec = createDraftLegalDocument(
          { username: req.adminUser!.username, role: req.adminUser!.role },
          {
            sourceId: String(req.body?.sourceId || ''),
            heading: sanitizeUserText(String(req.body?.heading || ''), 200),
            articleOrSection: sanitizeUserText(String(req.body?.articleOrSection || ''), 120),
            originalText: sanitizeUserText(String(req.body?.originalText || ''), 4000),
            simpleEnglish: sanitizeUserText(String(req.body?.simpleEnglish || ''), 1500),
            jurisdiction: req.body?.jurisdiction || 'federal',
            category: req.body?.category || 'constitution',
            keywords: Array.isArray(req.body?.keywords) ? req.body.keywords.slice(0, 20) : [],
          }
        );
        res.status(201).json(sec);
      } catch (err) {
        res.status(400).json({ error: 'document_error', message: (err as Error).message });
      }
    }
  );

  api.post(
    '/admin/documents/:id/review',
    requireAdmin(['super_admin', 'legal_reviewer']),
    (req: AuthenticatedRequest, res) => {
      try {
        const decision = req.body?.decision === 'rejected' ? 'rejected' : 'approved';
        const updated = reviewLegalDocument(
          { username: req.adminUser!.username, role: req.adminUser!.role },
          req.params.id,
          decision,
          req.body?.notes ? sanitizeUserText(String(req.body.notes), 400) : undefined
        );
        res.json(updated);
      } catch (err) {
        res.status(400).json({ error: 'review_error', message: (err as Error).message });
      }
    }
  );

  api.post(
    '/admin/documents/:id/publish',
    requireAdmin(['super_admin', 'legal_reviewer']),
    (req: AuthenticatedRequest, res) => {
      try {
        const updated = reviewLegalDocument(
          { username: req.adminUser!.username, role: req.adminUser!.role },
          req.params.id,
          'published'
        );
        res.json(updated);
      } catch (err) {
        res.status(400).json({ error: 'publish_error', message: (err as Error).message });
      }
    }
  );

  api.post(
    '/admin/authorities/:id/verify',
    requireAdmin(['super_admin', 'legal_reviewer', 'source_verifier']),
    (req: AuthenticatedRequest, res) => {
      try {
        const updated = verifyOrUpdateAuthority(
          { username: req.adminUser!.username, role: req.adminUser!.role },
          req.params.id,
          {
            verificationStatus: req.body?.verificationStatus,
            helpline: req.body?.helpline,
            officialWebsite: req.body?.officialWebsite,
            complaintPortal: req.body?.complaintPortal,
          }
        );
        res.json(updated);
      } catch (err) {
        res.status(400).json({ error: 'authority_verify_error', message: (err as Error).message });
      }
    }
  );

  api.get('/admin/audit-logs', requireAdmin(), (_req, res) => {
    res.json({ items: getAuditLogs() });
  });

  app.use('/api/v1', api);
  return app;
}

const app = createApp();

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  attachVoiceLiveWebSocket(httpServer);

  httpServer.listen(SERVER_CONFIG.port, '0.0.0.0', () => {
    console.log(`Haqooq Pakistan server listening on http://0.0.0.0:${SERVER_CONFIG.port}`);
    if (aiProvider.isConfigured()) {
      void warmKnowledgeEmbeddings((t) => aiProvider.embedText(t));
    }
  });
}

// Only start HTTP server when executed directly (allows unit-testing and Vercel Express entrypoint import)
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js'));

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start Haqooq Pakistan server:', err);
    process.exit(1);
  });
}

export default app;
