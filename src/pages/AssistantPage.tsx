import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  Landmark,
  MessageSquarePlus,
  Paperclip,
  PanelLeft,
  Send,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { ANSWER_LANGUAGE_OPTIONS, INPUT_LANGUAGE_OPTIONS } from '../i18n/config';
import { JURISDICTIONS, getJurisdictionById } from '../lib/constants/jurisdictions';
import { assistantService } from '../lib/services/assistantService';
import { matchAuthorityForAssistantTopic } from '../lib/services/authorityFinderService';
import { SAMPLE_ASSISTANT_QUESTIONS } from '../lib/mock-data/assistantMockData';
import type {
  AnswerLanguage,
  AssistantConversation,
  AssistantMessage,
  InputLanguage,
  JurisdictionId,
} from '../types/legal';
import { DemoModeBanner } from '../components/shared/DemoModeBanner';
import { EmergencyNotice } from '../components/shared/EmergencyNotice';
import { SourceCitationCard } from '../components/shared/SourceCitationCard';
import { ReadAloudButton } from '../components/shared/ReadAloudButton';
import { VoiceAssistantButton } from '../components/voice/VoiceAssistantButton';
import type { VoiceQueryResponse } from '../types/voice';

export function AssistantPage() {
  const {
    locale,
    dict,
    answerLanguage,
    setAnswerLanguage,
    inputLanguage,
    setInputLanguage,
    jurisdiction,
    setJurisdiction,
    cityOrDistrict,
    setCityOrDistrict,
    mode,
    setMode,
  } = useAppSettings();

  const [searchParams, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = useState<AssistantConversation[]>([
    {
      id: 'conv-initial',
      title: dict.assistant.newConversation,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messages: [],
    },
  ]);
  const [activeConvId, setActiveConvId] = useState<string>('conv-initial');
  const [inputText, setInputText] = useState('');
  const [attachedNoteName, setAttachedNoteName] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [contextOpenMobile, setContextOpenMobile] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeConv = conversations.find((c) => c.id === activeConvId) || conversations[0];

  // Prefill from ?q=... when coming from Homepage or Popular Questions
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setInputText(q);
      searchParams.delete('q');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv.messages.length, loading]);

  // Close mobile drawers on Escape key & lock background scroll when open
  useEffect(() => {
    if (!sidebarOpenMobile && !contextOpenMobile) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpenMobile(false);
        setContextOpenMobile(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpenMobile, contextOpenMobile]);

  const createNewConversation = () => {
    const newId = `conv-${Date.now()}`;
    setConversations((prev) => [
      {
        id: newId,
        title: dict.assistant.newConversation,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        messages: [],
      },
      ...prev,
    ]);
    setActiveConvId(newId);
    setSidebarOpenMobile(false);
    setValidationError(null);
  };

  const clearCurrentConversation = () => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? { ...c, title: dict.assistant.newConversation, messages: [] }
          : c
      )
    );
    setValidationError(null);
  };

  const handleSubmit = async (e?: React.FormEvent, overrideText?: string) => {
    if (e) e.preventDefault();
    const raw = (overrideText ?? inputText).trim();
    if (!raw) {
      setValidationError(dict.assistant.validationEmpty);
      return;
    }
    if (raw.length < 5) {
      setValidationError(dict.assistant.validationTooShort);
      return;
    }

    setValidationError(null);
    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: attachedNoteName ? `${raw}\n[Local note attached: ${attachedNoteName}]` : raw,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      inputLanguage,
    };

    const convId = activeConv.id;
    const shortTitle = raw.length > 36 ? `${raw.slice(0, 36)}...` : raw;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              title: c.messages.length === 0 ? shortTitle : c.title,
              updatedAt: userMsg.timestamp,
              messages: [...c.messages, userMsg],
            }
          : c
      )
    );

    setInputText('');
    setAttachedNoteName(null);
    setLoading(true);

    try {
      const response = await assistantService.submitQuery({
        text: raw,
        interfaceLocale: locale,
        inputLanguage,
        answerLanguage,
        jurisdiction,
        cityOrDistrict,
        mode,
      });

      const assistantMsg: AssistantMessage = {
        id: response.id,
        role: 'assistant',
        text: response.understandingSituation,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        structured: response,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                messages: [...c.messages, assistantMsg],
              }
            : c
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const appendVoiceTurnToChat = (spokenQuestion: string, voiceRes: VoiceQueryResponse) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const convId = activeConv.id;
    const sectionById = (id: string) =>
      voiceRes.answer.sections.find((s) => s.id === id)?.text || '';

    const userMsg: AssistantMessage = {
      id: `vu-${Date.now()}`,
      role: 'user',
      text: spokenQuestion,
      timestamp,
      inputLanguage: voiceRes.input_language,
    };

    const assistantMsg: AssistantMessage = {
      id: `va-${Date.now() + 1}`,
      role: 'assistant',
      text: voiceRes.answer.summary,
      timestamp,
      structured: {
        id: `va-struct-${Date.now()}`,
        detectedTopic: voiceRes.answer.summary.slice(0, 80),
        answerLanguage: voiceRes.output_language,
        jurisdictionNote: `${voiceRes.jurisdiction_resolved.toUpperCase()} · Voice Legal Guidance`,
        requiresEmergencyBanner: voiceRes.answer.emergency,
        understandingSituation: sectionById('situation') || voiceRes.answer.summary,
        possibleRights: sectionById('rights')
          ? sectionById('rights')
              .split('\n')
              .map((line) => line.replace(/^[•\s-]+/, '').trim())
              .filter(Boolean)
          : [],
        relevantLawSummary: sectionById('laws'),
        advancedLegalNotes: '',
        whatYouCanDoNext: sectionById('next_steps')
          ? sectionById('next_steps')
              .split('\n')
              .map((line) => line.replace(/^\d+\.\s*/, '').trim())
              .filter(Boolean)
          : [],
        possibleComplaintChannels: sectionById('authorities')
          ? sectionById('authorities')
              .split('\n')
              .map((line) => line.replace(/^[•\s-]+/, '').trim())
              .filter(Boolean)
          : [],
        documentsToPreserve: sectionById('evidence')
          ? sectionById('evidence')
              .split('\n')
              .map((line) => line.replace(/^[•\s-]+/, '').trim())
              .filter(Boolean)
          : [],
        whenToConsultLawyer: sectionById('lawyer') || voiceRes.answer.disclaimer,
        sources: voiceRes.answer.legal_sources,
        isDemonstration: true,
        generatedAt: new Date().toISOString(),
      },
    };

    const shortTitle =
      spokenQuestion.length > 36 ? `${spokenQuestion.slice(0, 36)}...` : spokenQuestion;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              title: c.messages.length === 0 ? shortTitle : c.title,
              updatedAt: timestamp,
              messages: [...c.messages, userMsg, assistantMsg],
            }
          : c
      )
    );
  };

  const handleCopyResponse = async (msg: AssistantMessage) => {
    if (!msg.structured) return;
    const s = msg.structured;
    const formatted = [
      `[${dict.badges.demoMode}]`,
      `${dict.assistant.sections.understanding}: ${s.understandingSituation}`,
      `${dict.assistant.sections.rights}: ${s.possibleRights.join(' | ')}`,
      `${dict.assistant.sections.law}: ${s.relevantLawSummary}`,
      `${dict.assistant.sections.nextSteps}: ${s.whatYouCanDoNext.join(' | ')}`,
      `${dict.assistant.sections.channels}: ${s.possibleComplaintChannels.join(' | ')}`,
      `${dict.assistant.sections.evidence}: ${s.documentsToPreserve.join(' | ')}`,
      `${dict.assistant.sections.lawyer}: ${s.whenToConsultLawyer}`,
    ].join('\n\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // clipboard blocked
    }
  };

  const selectedInputDir =
    INPUT_LANGUAGE_OPTIONS.find((opt) => opt.code === inputLanguage)?.dir || 'auto';

  const currentJurisdiction = getJurisdictionById(jurisdiction);

  const ContextControlsBody = () => (
    <div className="space-y-4">
      <div>
        <label htmlFor="ctx-input-lang" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
          {dict.controls.inputLanguage}
        </label>
        <select
          id="ctx-input-lang"
          value={inputLanguage}
          onChange={(e) => setInputLanguage(e.target.value as InputLanguage)}
          className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-xs text-[var(--text-main)]"
        >
          {INPUT_LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ctx-answer-lang" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
          {dict.controls.answerLanguage}
        </label>
        <select
          id="ctx-answer-lang"
          value={answerLanguage}
          onChange={(e) => setAnswerLanguage(e.target.value as AnswerLanguage)}
          className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-xs text-[var(--text-main)]"
        >
          {ANSWER_LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.label} ({opt.nativeLabel})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ctx-jurisdiction" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
          {dict.controls.jurisdiction}
        </label>
        <select
          id="ctx-jurisdiction"
          value={jurisdiction}
          onChange={(e) => setJurisdiction(e.target.value as JurisdictionId)}
          className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-xs text-[var(--text-main)]"
        >
          {JURISDICTIONS.map((j) => (
            <option key={j.id} value={j.id}>
              {j.name[locale]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ctx-city" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
          {dict.controls.cityOrDistrict}
        </label>
        <input
          id="ctx-city"
          type="text"
          dir="auto"
          value={cityOrDistrict}
          onChange={(e) => setCityOrDistrict(e.target.value)}
          placeholder="e.g. Multan, Sukkur..."
          className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-xs text-[var(--text-main)]"
        />
      </div>

      <div>
        <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
          {dict.controls.experienceMode}
        </span>
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-1">
          <button
            type="button"
            onClick={() => setMode('simple')}
            className={`min-h-[38px] sm:min-h-0 py-1.5 text-xs font-medium rounded-md ${
              mode === 'simple'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {dict.controls.simpleMode}
          </button>
          <button
            type="button"
            onClick={() => setMode('advanced')}
            className={`min-h-[38px] sm:min-h-0 py-1.5 text-xs font-medium rounded-md ${
              mode === 'advanced'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {dict.controls.advancedMode}
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-secondary)] leading-relaxed">
        <p className="font-medium text-[var(--text-main)] mb-1">{currentJurisdiction.name[locale]}</p>
        <p>{currentJurisdiction.scopeNote[locale]}</p>
      </div>

      <EmergencyNotice compact />
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-6 py-4 sm:py-6">
      <DemoModeBanner />

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[calc(100dvh-11rem)] lg:min-h-[680px]">
        {/* Desktop Conversation Sidebar */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              {dict.assistant.sidebarTitle}
            </h2>
            <button
              type="button"
              onClick={createNewConversation}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dict.assistant.newConversation}</span>
            </button>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setActiveConvId(conv.id)}
                className={`w-full rounded-lg px-3 py-2.5 text-start text-xs transition-colors ${
                  conv.id === activeConv.id
                    ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
                    : 'text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="truncate">{conv.title}</div>
                <div className="mt-0.5 text-[11px] text-[var(--text-secondary)] font-mono-tabular">
                  {conv.updatedAt} · {conv.messages.length} msgs
                </div>
              </button>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] text-[11px] text-[var(--text-secondary)] leading-relaxed">
            Privacy: Conversations stay in memory only for this tab and are never saved to browser localStorage.
          </div>
        </aside>

        {/* Main Chat Interface */}
        <section className="lg:col-span-6 min-w-0 flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          {/* Chat Header Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3 sm:px-4 py-2.5 sm:py-3">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setSidebarOpenMobile(true)}
                aria-label={dict.assistant.sidebarTitle}
                className="lg:hidden inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-main)] shrink-0"
              >
                <PanelLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm font-semibold text-[var(--text-main)] truncate">
                  {dict.nav.assistant}
                </h1>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">
                  {mode === 'simple' ? dict.controls.simpleMode : dict.controls.advancedMode} ·{' '}
                  {currentJurisdiction.name[locale]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <VoiceAssistantButton
                variant="compact"
                className="h-10 sm:h-9"
                options={{
                  initialQuestion: inputText.trim() || undefined,
                  onResultReady: appendVoiceTurnToChat,
                }}
              />
              <button
                type="button"
                onClick={() => setContextOpenMobile(true)}
                aria-label={dict.assistant.contextPanelTitle}
                className="lg:hidden inline-flex h-10 w-10 sm:h-9 sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs font-medium text-[var(--text-main)]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={clearCurrentConversation}
                aria-label={dict.assistant.clearConversation}
                className="inline-flex h-10 w-10 sm:h-9 sm:w-auto items-center justify-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)]"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{dict.assistant.clearConversation}</span>
              </button>
            </div>
          </div>

          {/* Messages / Welcome Screen */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
            {activeConv.messages.length === 0 ? (
              <div className="py-6 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[var(--text-main)] text-balance">
                    {dict.assistant.welcomeTitle}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed max-w-xl">
                    {dict.assistant.welcomeDescription}
                  </p>
                </div>

                <div className="space-y-2">
                  {SAMPLE_ASSISTANT_QUESTIONS.map((sample) => {
                    const displayQuestion = sample.text[locale] || sample.text.en;
                    return (
                      <div
                        key={sample.id}
                        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3.5 space-y-2"
                      >
                        <button
                          type="button"
                          onClick={() => handleSubmit(undefined, displayQuestion)}
                          className="w-full text-start text-sm font-medium text-[var(--text-main)] hover:text-[var(--accent-primary)] transition-colors"
                        >
                          {displayQuestion}
                        </button>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-hairline)] text-xs">
                          <span className="text-[var(--text-secondary)]">
                            Roman Urdu sample:
                          </span>
                          <button
                            type="button"
                            dir="ltr"
                            onClick={() => handleSubmit(undefined, sample.text.roman_ur)}
                            className="text-start font-medium text-[var(--accent-primary)] hover:underline wrap-anywhere"
                          >
                            "{sample.text.roman_ur}"
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              activeConv.messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[90%] sm:max-w-[85%] rounded-xl bg-[var(--accent-primary)] px-4 py-3 text-sm text-white wrap-anywhere">
                      <p dir="auto" className="whitespace-pre-wrap leading-relaxed">
                        {msg.text}
                      </p>
                      <div className="mt-1.5 text-[11px] opacity-80 font-mono-tabular">
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                      <span className="text-xs font-semibold text-[var(--accent-primary)]">
                        {msg.structured?.sources?.length
                          ? 'Grounded Pakistani Statutory Guidance'
                          : dict.badges.demoMode}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {msg.structured && (
                          <ReadAloudButton
                            compact
                            language={msg.structured.answerLanguage}
                            text={[
                              msg.structured.understandingSituation,
                              `${dict.assistant.sections.rights}: ${msg.structured.possibleRights.join('. ')}`,
                              `${dict.assistant.sections.law}: ${msg.structured.relevantLawSummary}`,
                              mode === 'advanced' ? msg.structured.advancedLegalNotes : '',
                              `${dict.assistant.sections.nextSteps}: ${msg.structured.whatYouCanDoNext.join('. ')}`,
                              `${dict.assistant.sections.channels}: ${msg.structured.possibleComplaintChannels.join('. ')}`,
                              `${dict.assistant.sections.evidence}: ${msg.structured.documentsToPreserve.join('. ')}`,
                              `${dict.assistant.sections.lawyer}: ${msg.structured.whenToConsultLawyer}`,
                            ]
                              .filter(Boolean)
                              .join('. ')}
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyResponse(msg)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-main)] hover:bg-[var(--bg-elevated)] whitespace-nowrap shrink-0"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                              <span>{dict.documents.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{dict.documents.copyButton}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {msg.structured && (
                      <div className="space-y-5 text-sm">
                        {msg.structured.requiresEmergencyBanner && <EmergencyNotice compact />}

                        <p className="text-xs text-[var(--text-secondary)]">
                          {msg.structured.jurisdictionNote}
                        </p>

                        {/* Simple Explanation Section */}
                        <div>
                          <h3 className="font-semibold text-[var(--text-main)]">
                            {dict.assistant.sections.understanding}
                          </h3>
                          <p dir="auto" className="mt-1.5 text-[var(--text-secondary)] leading-relaxed">
                            {msg.structured.understandingSituation}
                          </p>
                        </div>

                        <div>
                          <h3 className="font-semibold text-[var(--text-main)]">
                            {dict.assistant.sections.rights}
                          </h3>
                          <ul className="mt-1.5 list-disc ps-5 space-y-1.5 text-[var(--text-secondary)]">
                            {msg.structured.possibleRights.map((r) => (
                              <li key={r} dir="auto">{r}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Legal Explanation Section */}
                        <div className="pt-4 border-t border-[var(--border-hairline)]">
                          <h3 className="font-semibold text-[var(--text-main)]">
                            {dict.assistant.sections.law}
                          </h3>
                          <p dir="auto" className="mt-1.5 text-[var(--text-secondary)] leading-relaxed">
                            {msg.structured.relevantLawSummary}
                          </p>
                          {mode === 'advanced' && (
                            <p className="mt-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-secondary)] leading-relaxed">
                              {msg.structured.advancedLegalNotes}
                            </p>
                          )}
                        </div>

                        {/* Practical Next Steps Section */}
                        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
                          <div>
                            <h3 className="font-semibold text-[var(--text-main)]">
                              {dict.assistant.sections.nextSteps}
                            </h3>
                            <ul className="mt-1.5 list-decimal ps-5 space-y-1.5 text-[var(--text-secondary)]">
                              {msg.structured.whatYouCanDoNext.map((s) => (
                                <li key={s} dir="auto">{s}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h3 className="font-semibold text-[var(--text-main)]">
                              {dict.assistant.sections.channels}
                            </h3>
                            <ul className="mt-1.5 list-disc ps-5 space-y-1 text-[var(--text-secondary)]">
                              {msg.structured.possibleComplaintChannels.map((c) => (
                                <li key={c}>{c}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Where can you report this? Authority Finder Bridge */}
                          {(() => {
                            const querySeed = `${msg.structured.detectedTopic} ${msg.structured.understandingSituation} ${msg.structured.relevantLawSummary}`;
                            const matched = matchAuthorityForAssistantTopic(querySeed, jurisdiction);
                            const authorityDeepLink = matched.category
                              ? `/${locale}/complaint-authorities?category=${encodeURIComponent(
                                  matched.category
                                )}&q=${encodeURIComponent(msg.structured.detectedTopic)}`
                              : `/${locale}/complaint-authorities?q=${encodeURIComponent(
                                  msg.structured.detectedTopic
                                )}`;

                            return (
                              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
                                <div className="flex items-center gap-2">
                                  <Landmark
                                    className="w-4 h-4 text-[var(--accent-primary)] shrink-0"
                                    aria-hidden="true"
                                  />
                                  <h3 className="font-semibold text-[var(--text-main)]">
                                    {dict.assistant.sections.reportWhere}
                                  </h3>
                                </div>

                                {matched.primary ? (
                                  <div className="space-y-2 text-xs">
                                    <p className="text-[var(--text-main)] font-semibold">
                                      {dict.authorities.rolePrimary}: {matched.primary.name}
                                    </p>
                                    <p className="text-[var(--text-secondary)] leading-relaxed">
                                      {matched.primary.simpleExplanation[locale]}
                                    </p>
                                    {matched.primary.priorSteps &&
                                      matched.primary.priorSteps.length > 0 && (
                                        <p className="text-[var(--text-secondary)]">
                                          <strong className="text-[var(--text-main)]">
                                            {dict.authorities.priorSteps}:{' '}
                                          </strong>
                                          {matched.primary.priorSteps[0]}
                                        </p>
                                      )}
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[var(--text-secondary)]">
                                      {matched.primary.helpline && (
                                        <span dir="ltr" className="font-mono-tabular font-semibold text-[var(--text-main)]">
                                          {dict.authorities.helpline}: {matched.primary.helpline}
                                        </span>
                                      )}
                                        {(matched.primary.complaintPortal ||
                                          matched.primary.officialWebsite) && (
                                          <a
                                            href={
                                              matched.primary.complaintPortal ||
                                              matched.primary.officialWebsite
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex max-w-full items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline break-all"
                                          >
                                            <span dir="ltr" className="wrap-anywhere">
                                              {matched.primary.complaintPortal ||
                                                matched.primary.officialWebsite}
                                            </span>
                                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                          </a>
                                        )}
                                    </div>
                                    {matched.secondary && (
                                      <p className="text-[var(--text-secondary)]">
                                        {dict.authorities.roleSecondary}:{' '}
                                        <Link
                                          to={`/${locale}/complaint-authorities/${matched.secondary.id}`}
                                          className="font-medium text-[var(--text-main)] hover:text-[var(--accent-primary)] hover:underline"
                                        >
                                          {matched.secondary.shortName || matched.secondary.name}
                                        </Link>
                                      </p>
                                    )}
                                  </div>
                                ) : null}

                                <div className="pt-1 flex flex-wrap items-center gap-2.5">
                                  <Link
                                    to={authorityDeepLink}
                                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors"
                                  >
                                    <span>{dict.assistant.findAuthorityCta}</span>
                                  </Link>
                                  {matched.primary && (
                                    <Link
                                      to={`/${locale}/complaint-authorities/${matched.primary.id}`}
                                      className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:border-[var(--accent-primary)]"
                                    >
                                      {dict.authorities.viewDetails}
                                    </Link>
                                  )}
                                </div>
                              </div>
                            );
                          })()}

                          <div>
                            <h3 className="font-semibold text-[var(--text-main)]">
                              {dict.assistant.sections.evidence}
                            </h3>
                            <ul className="mt-1.5 list-disc ps-5 space-y-1 text-[var(--text-secondary)]">
                              {msg.structured.documentsToPreserve.map((d) => (
                                <li key={d}>{d}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h3 className="font-semibold text-[var(--text-main)]">
                              {dict.assistant.sections.lawyer}
                            </h3>
                            <p className="mt-1.5 text-[var(--text-secondary)] leading-relaxed">
                              {msg.structured.whenToConsultLawyer}
                            </p>
                          </div>
                        </div>

                        {/* Sources Section */}
                        <div className="pt-4 border-t border-[var(--border-hairline)]">
                          <h3 className="font-semibold text-[var(--text-main)] mb-2.5">
                            {dict.assistant.sections.sources}
                          </h3>
                          <div className="space-y-2.5">
                            {msg.structured.sources.map((src) => (
                              <SourceCitationCard key={src.id} source={src} />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              )
            )}

            {loading && (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 text-xs text-[var(--text-secondary)]">
                {dict.assistant.loadingText}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:p-4 space-y-2.5"
          >
            {validationError && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {validationError}
              </p>
            )}

            {attachedNoteName && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-1.5 text-xs">
                <span className="truncate text-[var(--text-main)]">
                  Local attachment (not uploaded): {attachedNoteName}
                </span>
                <button
                  type="button"
                  onClick={() => setAttachedNoteName(null)}
                  aria-label={dict.documents.removeFile}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <textarea
              rows={2}
              dir={selectedInputDir}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={dict.assistant.inputPlaceholder}
              aria-label={dict.assistant.inputPlaceholder}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/75 resize-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setAttachedNoteName(file.name);
                    }
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] sm:min-h-0 sm:h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                >
                  <Paperclip className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{dict.assistant.attachLabel}</span>
                </button>
                <VoiceAssistantButton
                  variant="icon"
                  className="h-11 w-11 sm:h-9 sm:w-9"
                  options={{
                    initialQuestion: inputText.trim() || undefined,
                    onResultReady: appendVoiceTurnToChat,
                  }}
                />
                <span className="hidden sm:inline text-[11px] text-[var(--text-secondary)] font-mono-tabular">
                  {inputText.length} chars
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[44px] sm:h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 transition-colors shrink-0"
              >
                <span>{dict.assistant.send}</span>
                <Send className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {dict.assistant.charLimitHint}
            </p>
          </form>
        </section>

        {/* Desktop Context Panel */}
        <aside className="hidden lg:block lg:col-span-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <h2 className="text-sm font-semibold text-[var(--text-main)] mb-4">
            {dict.assistant.contextPanelTitle}
          </h2>
          <ContextControlsBody />
        </aside>
      </div>

      {/* Mobile Conversation Drawer */}
      {sidebarOpenMobile && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={dict.assistant.sidebarTitle}
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setSidebarOpenMobile(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[var(--bg-surface)] p-4 pb-safe h-[100dvh] flex flex-col border-e border-[var(--border-hairline)] shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[var(--text-main)]">
                {dict.assistant.sidebarTitle}
              </h2>
              <button
                type="button"
                onClick={() => setSidebarOpenMobile(false)}
                aria-label={dict.nav.closeMenu}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={createNewConversation}
              className="mb-3 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] py-2 text-xs font-semibold text-white"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dict.assistant.newConversation}</span>
            </button>
            <div className="space-y-1.5 overflow-y-auto flex-1">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setActiveConvId(conv.id);
                    setSidebarOpenMobile(false);
                  }}
                  className={`min-h-[44px] w-full rounded-lg px-3 py-2.5 text-start text-xs ${
                    conv.id === activeConv.id
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
                      : 'text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="truncate">{conv.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Context Drawer */}
      {contextOpenMobile && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={dict.assistant.contextPanelTitle}
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setContextOpenMobile(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-80 max-w-[90vw] bg-[var(--bg-surface)] p-4 pb-safe h-[100dvh] overflow-y-auto border-s border-[var(--border-hairline)] shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[var(--text-main)]">
                {dict.assistant.contextPanelTitle}
              </h2>
              <button
                type="button"
                onClick={() => setContextOpenMobile(false)}
                aria-label={dict.nav.closeMenu}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <ContextControlsBody />
          </div>
        </div>
      )}
    </div>
  );
}
