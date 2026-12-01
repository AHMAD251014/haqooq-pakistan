/**
 * Centralized API Configuration for Haqooq Pakistan Phase 2 Backend
 *
 * Connects the React frontend to the /api/v1/* endpoints served by the backend
 * (Express + @google/genai on port 3000 in preview; FastAPI + PostgreSQL/pgvector in Phase 2 deployment).
 */

export const API_CONFIG = {
  mode: 'live_api' as 'live_api' | 'frontend_demo',
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  endpoints: {
    health: '/health',
    info: '/info',
    assistantQuery: '/assistant/query',
    assistantFeedback: '/assistant/feedback',
    rightsList: '/rights',
    rightsCategories: '/rights/categories',
    rightsDetail: '/rights/:slug',
    lawSearch: '/laws/search',
    lawExplain: '/laws/:id/explain',
    globalSearch: '/search',
    complaintGuide: '/complaints/guide',
    authoritiesList: '/authorities',
    authoritiesMatch: '/complaints/match',
    authorityDetail: '/authorities/:id',
    documentAssist: '/documents/assist',
    feedback: '/assistant/feedback',
    adminAuthStatus: '/admin/auth/status',
    adminAuthSetup: '/admin/auth/setup',
    adminAuthLogin: '/admin/auth/login',
    adminDashboard: '/admin/dashboard',
    adminCoverage: '/admin/coverage',
    adminSources: '/admin/sources',
    adminDocuments: '/admin/documents',
    adminAuditLogs: '/admin/audit-logs',
    voiceConfig: '/voice/config',
    voiceSession: '/voice/session',
    voiceTranscribe: '/voice/transcribe',
    voiceQuery: '/assistant/voice-query',
    voiceSynthesize: '/voice/synthesize',
    voiceTtsStream: '/voice/tts-stream',
    voiceLiveWs: '/api/v1/voice/live',
  },
  timeouts: {
    defaultMs: 15000,
    documentMs: 30000,
    voiceMs: 35000,
  },
} as const;
