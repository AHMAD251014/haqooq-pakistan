import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Scale,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { ANSWER_LANGUAGE_OPTIONS } from '../../i18n/config';
import { getJurisdictionById } from '../../lib/constants/jurisdictions';
import { LAW_CATEGORIES } from '../../lib/mock-data/lawLibraryData';
import { legalSearchService, type LawExplainResponse } from '../../lib/services/legalSearchService';
import { ReadAloudButton } from '../shared/ReadAloudButton';
import type { AnswerLanguage, LawDocument, SupportedLocale } from '../../types/legal';

interface ModalCopy {
  closeLabel: string;
  verifiedReference: string;
  officialPortalLink: string;
  statuteTextLabel: string;
  lawyerExplanationTitle: string;
  keySectionsTitle: string;
  realExamplesTitle: string;
  whatHappenedLabel: string;
  howLawAppliesLabel: string;
  stepsToTakeLabel: string;
  commonMistakesTitle: string;
  advancedLegalTitle: string;
  recommendedForumTitle: string;
  openAuthorityCta: string;
  askAdvisorTitle: string;
  askAdvisorSubtitle: string;
  askPlaceholder: string;
  askButton: string;
  askingButton: string;
  quickPrompts: string[];
  advisorResponseTitle: string;
  rightsPointsTitle: string;
  nextStepsTitle: string;
  disclaimerNote: string;
}

const MODAL_COPY: Record<SupportedLocale, ModalCopy> = {
  en: {
    closeLabel: 'Close explanation',
    verifiedReference: 'Pakistani Statutory Reference',
    officialPortalLink: 'Official Legal Portal',
    statuteTextLabel: 'Statutory Text & Scope',
    lawyerExplanationTitle: 'Lawyer / Advisor Plain-Language Explanation',
    keySectionsTitle: 'Key Sections & What They Mean in Practice',
    realExamplesTitle: 'Real-Life Pakistani Examples',
    whatHappenedLabel: 'Situation',
    howLawAppliesLabel: 'How Pakistani Law Applies',
    stepsToTakeLabel: 'Practical Steps a Lawyer Recommends',
    commonMistakesTitle: 'Common Mistakes Citizens Make (Avoid These)',
    advancedLegalTitle: 'Court & Jurisdictional Context (Advanced)',
    recommendedForumTitle: 'Relevant Official Forum / Authority',
    openAuthorityCta: 'Open Official Authority & Complaint Guide',
    askAdvisorTitle: 'Ask Legal Advisor About This Law',
    askAdvisorSubtitle:
      'Describe your specific facts under this statute to see how the law applies in your province with practical next steps.',
    askPlaceholder:
      'Ask how this law applies to your situation... (English, Urdu, or Roman Urdu)',
    askButton: 'Explain My Situation',
    askingButton: 'Analyzing...',
    quickPrompts: [
      'Give me another everyday example under this law',
      'What documents or proof must I collect first?',
      'Which court or authority applies in my province?',
    ],
    advisorResponseTitle: 'Advisor Guidance for Your Situation',
    rightsPointsTitle: 'Key Legal Points',
    nextStepsTitle: 'Recommended Next Actions',
    disclaimerNote:
      'Legal Information Notice: This explanation converts verified Pakistani statutes and real-life scenarios into plain language for awareness. It does not establish an advocate-client relationship.',
  },
  ur: {
    closeLabel: 'وضاحت بند کریں',
    verifiedReference: 'پاکستانی قانونی حوالہ',
    officialPortalLink: 'سرکاری قانونی پورٹل',
    statuteTextLabel: 'اصل قانونی متن اور دائرہ کار',
    lawyerExplanationTitle: 'وکیل / قانونی مشیر کی سادہ وضاحت',
    keySectionsTitle: 'اہم دفعات اور ان کا عملی مطلب',
    realExamplesTitle: 'پاکستان کی حقیقی مثالیں',
    whatHappenedLabel: 'واقعہ / صورتِ حال',
    howLawAppliesLabel: 'پاکستانی قانون کیسے لاگو ہوتا ہے',
    stepsToTakeLabel: 'وکیل کے تجویز کردہ عملی اقدامات',
    commonMistakesTitle: 'عام غلطیاں جن سے بچنا ضروری ہے',
    advancedLegalTitle: 'عدالتی و صوبائی دائرہ اختیار (ایڈوانسڈ)',
    recommendedForumTitle: 'متعلقہ سرکاری ادارہ / فورم',
    openAuthorityCta: 'متعلقہ شکایت اتھارٹی اور طریقہ کار دیکھیں',
    askAdvisorTitle: 'اس قانون کے بارے میں مشیر سے سوال پوچھیں',
    askAdvisorSubtitle:
      'اس قانون کے تحت اپنی صورتِ حال لکھیں تاکہ آپ کے صوبے کے مطابق عملی رہنمائی حاصل ہو سکے۔',
    askPlaceholder: 'اپنی صورتِ حال اردو، انگریزی یا رومن اردو میں لکھیں...',
    askButton: 'میری صورتِ حال سمجھائیں',
    askingButton: 'تجزیہ جاری ہے...',
    quickPrompts: [
      'اس قانون کی ایک اور عام روزمرہ مثال بتائیں',
      'مجھے سب سے پہلے کون سے ثبوت یا کاغذات جمع کرنے چاہئیں؟',
      'میرے صوبے میں کون سی عدالت یا ادارہ لگے گا؟',
    ],
    advisorResponseTitle: 'آپ کی صورتِ حال کے مطابق مشیر کی رہنمائی',
    rightsPointsTitle: 'اہم قانونی نکات',
    nextStepsTitle: 'اگلے عملی اقدامات',
    disclaimerNote:
      'قانونی اطلاع: یہ وضاحت پاکستانی قوانین کو سادہ زبان اور حقیقی مثالوں میں سمجھانے کے لیے ہے، اسے باضابطہ وکالت نامہ نہ سمجھا جائے۔',
  },
  sd: {
    closeLabel: 'بند ڪريو',
    verifiedReference: 'پاڪستاني قانوني حوالو',
    officialPortalLink: 'سرڪاري قانوني پورٽل',
    statuteTextLabel: 'قانوني متن ۽ دائرو',
    lawyerExplanationTitle: 'وڪيل / قانوني صلاحڪار جي سادي وضاحت',
    keySectionsTitle: 'اهم شقون ۽ عملي مطلب',
    realExamplesTitle: 'حقيقي پاڪستاني مثال',
    whatHappenedLabel: 'صورتحال',
    howLawAppliesLabel: 'پاڪستاني قانون ڪيئن لاڳو ٿئي ٿو',
    stepsToTakeLabel: 'عملي قدم',
    commonMistakesTitle: 'عام غلطيون جن کان بچڻ گهرجي',
    advancedLegalTitle: 'عدالتي ۽ صوبائي تفصيل',
    recommendedForumTitle: 'لاڳاپيل سرڪاري فورم',
    openAuthorityCta: 'شڪايت جو ادارو ۽ طريقو ڏسو',
    askAdvisorTitle: 'هن قانون بابت صلاحڪار کان پڇو',
    askAdvisorSubtitle: 'هن قانون هيٺ پنهنجي صورتحال لکو ته جيئن عملي رهنمائي ملي سگهي.',
    askPlaceholder: 'پنهنجو سوال لکو...',
    askButton: 'منهنجي صورتحال سمجهايو',
    askingButton: 'جاچ جاري آهي...',
    quickPrompts: [
      'هن قانون جو هڪ ٻيو روزانو مثال ڏيو',
      'سڀ کان پهرين ڪهڙا ثبوت محفوظ ڪجن؟',
      'منهنجي صوبي ۾ ڪهڙي عدالت يا ادارو لاڳو آهي؟',
    ],
    advisorResponseTitle: 'توهان جي صورتحال بابت رهنمائي',
    rightsPointsTitle: 'اهم قانوني نقطا',
    nextStepsTitle: 'اڳيان قدم',
    disclaimerNote:
      'قانوني اطلاع: هي رهنمائي رڳو آگاهي لاءِ آهي، باضابطه وڪالت جو نعم البدل ناهي.',
  },
  ps: {
    closeLabel: 'تړل',
    verifiedReference: 'د پاکستان قانوني سرچینه',
    officialPortalLink: 'رسمي قانوني پورټل',
    statuteTextLabel: 'قانوني متن او ساحه',
    lawyerExplanationTitle: 'د وکیل / حقوقي سلاکار ساده تشریح',
    keySectionsTitle: 'مهمې مادې او عملي معنا',
    realExamplesTitle: 'ریښتیني پاکستاني بېلګې',
    whatHappenedLabel: 'پېښه / وضعیت',
    howLawAppliesLabel: 'پاکستاني قانون څنګه پلي کېږي',
    stepsToTakeLabel: 'عملي ګامونه',
    commonMistakesTitle: 'عامې تېروتنې چې باید ترې ډډه وشي',
    advancedLegalTitle: 'قضایي او ولایتي صلاحیت',
    recommendedForumTitle: 'اړونده رسمي اداره',
    openAuthorityCta: 'د شکایت اداره او لارښود وګورئ',
    askAdvisorTitle: 'د دې قانون په اړه له سلاکار وپوښتئ',
    askAdvisorSubtitle: 'خپل وضعیت ولیکئ ترڅو د خپل ولایت له مخې عملي لارښوونه ترلاسه کړئ.',
    askPlaceholder: 'خپله پوښتنه ولیکئ...',
    askButton: 'زما وضعیت تشریح کړئ',
    askingButton: 'تحلیل روان دی...',
    quickPrompts: [
      'د دې قانون یوه بله ورځنۍ بېلګه راکړئ',
      'لومړی کوم اسناد او شواهد راټول کړم؟',
      'زما په ولایت کې کومه محکمه یا اداره اړونده ده؟',
    ],
    advisorResponseTitle: 'ستاسو د وضعیت لپاره مشوره',
    rightsPointsTitle: 'مهم قانوني ټکي',
    nextStepsTitle: 'راتلونکي عملي ګامونه',
    disclaimerNote:
      'قانوني خبرتیا: دا تشریح یوازې د عامه پوهاوي لپاره ده او رسمي وکیل نه نیسي.',
  },
  pa: {
    closeLabel: 'بند کرو',
    verifiedReference: 'پاکستانی قانونی حوالہ',
    officialPortalLink: 'سرکاری قانونی پورٹل',
    statuteTextLabel: 'اصل قانونی متن تے دائرہ',
    lawyerExplanationTitle: 'وکیل / قانونی مشیر دی سوکھی وضاحت',
    keySectionsTitle: 'اہم دفعات تے عملی مطلب',
    realExamplesTitle: 'پاکستان دیاں اصلی مثالاں',
    whatHappenedLabel: 'واقعہ / حال',
    howLawAppliesLabel: 'پاکستانی قانون کِویں لاگو ہوندا اے',
    stepsToTakeLabel: 'عملی قدم',
    commonMistakesTitle: 'عام غلطیاں جنہاں توں بچنا اے',
    advancedLegalTitle: 'عدالتی تے صوبائی تفصیل',
    recommendedForumTitle: 'متعلقہ سرکاری ادارہ',
    openAuthorityCta: 'متعلقہ شکایت ادارہ تے طریقہ ویکھو',
    askAdvisorTitle: 'ایس قانون بارے مشیر توں پچھو',
    askAdvisorSubtitle: 'اپنا حال لکھو تاں جو تہاڈے صوبے مطابق عملی رہنمائی مل سکے۔',
    askPlaceholder: 'اپنا سوال لکھو...',
    askButton: 'میرا حال سمجھاؤ',
    askingButton: 'جاچ جاری اے...',
    quickPrompts: [
      'ایس قانون دی اک ہور روزمرہ مثال دسّو',
      'سب توں پہلاں کہڑے ثبوت سانبھنے چاہیدے نیں؟',
      'میرے صوبے وچ کہڑی عدالت یا ادارہ لگدا اے؟',
    ],
    advisorResponseTitle: 'تہاڈے حال مطابق مشیر دی رہنمائی',
    rightsPointsTitle: 'اہم قانونی نقطے',
    nextStepsTitle: 'اگلے عملی قدم',
    disclaimerNote:
      'قانونی اطلاع: ایہہ وضاحت صرف شہری آگاہی لئی اے، باضابطہ وکالت نامہ نہیں۔',
  },
};

interface LawAdvisorModalProps {
  law: LawDocument | null;
  onClose: () => void;
}

export function LawAdvisorModal({ law, onClose }: LawAdvisorModalProps) {
  const { locale, mode, jurisdiction, answerLanguage, setAnswerLanguage } = useAppSettings();
  const copy = MODAL_COPY[locale] || MODAL_COPY.en;

  const [question, setQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [explainResult, setExplainResult] = useState<LawExplainResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setQuestion('');
    setExplainResult(null);
    setErrorMsg(null);
  }, [law?.id]);

  useEffect(() => {
    if (!law) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [law, onClose]);

  if (!law) return null;

  const jur = getJurisdictionById(law.jurisdiction);
  const cat = LAW_CATEGORIES.find((c) => c.id === law.category);
  const exp = law.lawyerExplanation;

  const runAdvisorQuery = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (trimmed.length < 3) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await legalSearchService.explainLaw(law.id, {
        question: trimmed,
        jurisdiction,
        answerLanguage,
        interfaceLocale: locale,
        mode,
      });
      setExplainResult(res);
    } catch {
      setErrorMsg('Unable to generate advisor response right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAdvisorQuery(question);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="law-advisor-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="my-2 sm:my-4 w-full max-w-4xl overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Top Header */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-main)] px-4 py-3.5 sm:px-7 sm:py-5">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)]">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.verifiedReference}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{jur.name[locale] || jur.name.en}</span>
              <span aria-hidden="true">·</span>
              <span>{cat?.label[locale] || law.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{law.year}</span>
            </div>

            <h2
              id="law-advisor-modal-title"
              className="font-display text-lg sm:text-2xl font-bold text-[var(--text-main)] leading-snug wrap-anywhere"
            >
              {law.title}
            </h2>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="font-mono-tabular text-[var(--text-secondary)] wrap-anywhere">
                {law.provisionReference}
              </span>
              {law.officialUrlPlaceholder && (
                <>
                  <span aria-hidden="true" className="text-[var(--border-hairline)]">
                    |
                  </span>
                  <a
                    href={law.officialUrlPlaceholder}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline break-all"
                  >
                    <span>{copy.officialPortalLink}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end sm:justify-start gap-2 shrink-0">
            <ReadAloudButton
              language={locale}
              text={[
                law.title,
                law.provisionReference,
                exp?.advisorHeadline[locale] || exp?.advisorHeadline.en || '',
                exp?.howALawyerExplainsIt[locale] ||
                  exp?.howALawyerExplainsIt.en ||
                  law.simpleExplanation[locale],
                exp?.keyProvisions?.map((kp) => `${kp.section}: ${kp.meaning}`).join('. ') || '',
                exp?.realLifeExamples?.[0]
                  ? `${exp.realLifeExamples[0].scenarioTitle}. ${exp.realLifeExamples[0].whatHappened}. ${exp.realLifeExamples[0].howLawApplies}. ${exp.realLifeExamples[0].stepByStepAdvice.join('. ')}`
                  : '',
                exp?.commonMistakes?.length
                  ? `${copy.commonMistakesTitle}: ${exp.commonMistakes.join('. ')}`
                  : '',
              ]
                .filter(Boolean)
                .join('. ')}
            />
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={copy.closeLabel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-7 space-y-6">
          {/* 1. Lawyer / Legal Advisor Explanation */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--accent-subtle)]/40 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-primary)]">
              <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{copy.lawyerExplanationTitle}</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--text-main)]">
              {exp?.advisorHeadline[locale] || exp?.advisorHeadline.en || law.shortTitle}
            </h3>
            <p className="text-sm sm:text-base text-[var(--text-main)] leading-relaxed">
              {exp?.howALawyerExplainsIt[locale] ||
                exp?.howALawyerExplainsIt.en ||
                law.simpleExplanation[locale]}
            </p>
          </section>

          {/* 2. Original Statutory Text + Advanced / Jurisdictional Scope */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-main)]">
                <BookOpen className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span>{copy.statuteTextLabel}</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {law.originalTextNotice}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-main)]">
                <Scale className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span>{copy.advancedLegalTitle}</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {law.advancedAnalysis[locale] || law.advancedAnalysis.en}
              </p>
              {law.relatedProvisions.length > 0 && (
                <p className="pt-2 border-t border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]">
                  {law.relatedProvisions.join(' · ')}
                </p>
              )}
            </div>
          </section>

          {/* 3. Key Sections Breakdown */}
          {exp && exp.keyProvisions.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[var(--text-main)]">{copy.keySectionsTitle}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {exp.keyProvisions.map((kp) => (
                  <div
                    key={kp.section}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 space-y-1.5"
                  >
                    <div className="text-xs font-semibold font-mono-tabular text-[var(--accent-primary)]">
                      {kp.section}
                    </div>
                    <p className="text-sm text-[var(--text-main)] leading-relaxed">{kp.meaning}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. Real-Life Pakistani Examples */}
          {exp && exp.realLifeExamples.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[var(--text-main)]">{copy.realExamplesTitle}</h3>
              <div className="space-y-4">
                {exp.realLifeExamples.map((example) => (
                  <article
                    key={example.scenarioTitle}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-5 space-y-3"
                  >
                    <h4 className="text-base font-bold text-[var(--text-main)]">
                      {example.scenarioTitle}
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-[var(--text-secondary)]">
                          {copy.whatHappenedLabel}
                        </div>
                        <p className="text-[var(--text-main)] leading-relaxed">
                          {example.whatHappened}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-[var(--accent-primary)]">
                          {copy.howLawAppliesLabel}
                        </div>
                        <p className="text-[var(--text-main)] leading-relaxed">
                          {example.howLawApplies}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
                      <div className="text-xs font-semibold text-[var(--text-main)]">
                        {copy.stepsToTakeLabel}
                      </div>
                      <ol className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                        {example.stepByStepAdvice.map((step, i) => (
                          <li key={step} className="flex items-start gap-2.5">
                            <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)] mt-0.5 shrink-0">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className="min-w-0 text-[var(--text-main)] leading-relaxed wrap-anywhere">
                              {step}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 5. Common Mistakes + Official Authority Link */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {exp && exp.commonMistakes.length > 0 && (
              <div
                className={`${
                  exp.recommendedAuthorityId ? 'lg:col-span-7' : 'lg:col-span-12'
                } rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 space-y-2.5`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-main)]">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                  <span>{copy.commonMistakesTitle}</span>
                </div>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {exp.commonMistakes.map((mistake) => (
                    <li key={mistake} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[var(--accent-primary)] font-bold">
                        —
                      </span>
                      <span className="text-[var(--text-main)] leading-relaxed">{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {exp?.recommendedAuthorityId && (
              <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                    <Building2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                    <span>{copy.recommendedForumTitle}</span>
                  </div>
                  <div className="text-sm font-bold text-[var(--text-main)]">
                    {exp.recommendedAuthorityLabel}
                  </div>
                </div>

                <Link
                  to={`/${locale}/complaint-authorities/${exp.recommendedAuthorityId}`}
                  onClick={onClose}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors"
                >
                  <span>{copy.openAuthorityCta}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            )}
          </section>

          {/* 6. Interactive Ask Legal Advisor About This Law */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-5 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-main)]">
                <MessageSquare className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span>{copy.askAdvisorTitle}</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {copy.askAdvisorSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {copy.quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => {
                    setQuestion(qp);
                    runAdvisorQuery(qp);
                  }}
                  disabled={submitting}
                  className="min-h-[36px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors text-start"
                >
                  {qp}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <textarea
                rows={3}
                dir="auto"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={copy.askPlaceholder}
                aria-label={copy.askAdvisorTitle}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/75 resize-none"
              />

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
                <select
                  aria-label="Answer language"
                  value={answerLanguage}
                  onChange={(e) => setAnswerLanguage(e.target.value as AnswerLanguage)}
                  className="min-h-[44px] sm:min-h-0 sm:h-10 w-full sm:w-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-base sm:text-xs font-medium text-[var(--text-main)]"
                >
                  {ANSWER_LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label} ({opt.nativeLabel})
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  disabled={submitting || question.trim().length < 3}
                  className="inline-flex min-h-[44px] sm:min-h-[40px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 transition-colors"
                >
                  <Send className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" aria-hidden="true" />
                  <span>{submitting ? copy.askingButton : copy.askButton}</span>
                </button>
              </div>
            </form>

            {errorMsg && (
              <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                {errorMsg}
              </p>
            )}

            {explainResult?.advisorAnswer && (
              <div className="mt-4 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{copy.advisorResponseTitle}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)]">
                      {explainResult.advisorAnswer.jurisdictionNote}
                    </span>
                    <ReadAloudButton
                      compact
                      language={explainResult.advisorAnswer.answerLanguage}
                      text={[
                        explainResult.advisorAnswer.understandingSituation,
                        explainResult.advisorAnswer.possibleRights.join('. '),
                        explainResult.advisorAnswer.whatYouCanDoNext.join('. '),
                        explainResult.advisorAnswer.whenToConsultLawyer,
                      ]
                        .filter(Boolean)
                        .join('. ')}
                    />
                  </div>
                </div>

                <p className="text-sm text-[var(--text-main)] leading-relaxed">
                  {explainResult.advisorAnswer.understandingSituation}
                </p>

                {explainResult.advisorAnswer.possibleRights.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[var(--text-main)]">
                      {copy.rightsPointsTitle}
                    </div>
                    <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
                      {explainResult.advisorAnswer.possibleRights.map((pt) => (
                        <li key={pt} className="text-[var(--text-main)] leading-relaxed">
                          • {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {explainResult.advisorAnswer.whatYouCanDoNext.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[var(--text-main)]">
                      {copy.nextStepsTitle}
                    </div>
                    <ol className="space-y-1 text-sm text-[var(--text-main)]">
                      {explainResult.advisorAnswer.whatYouCanDoNext.map((st, idx) => (
                        <li key={st} className="leading-relaxed">
                          <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)] me-2">
                            0{idx + 1}
                          </span>
                          {st}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <p className="text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-hairline)]">
                  {explainResult.advisorAnswer.whenToConsultLawyer}
                </p>
              </div>
            )}
          </section>

          {/* Footer Non-Representation Disclaimer */}
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-hairline)] pt-4">
            {copy.disclaimerNote}
          </p>
        </div>
      </div>
    </div>
  );
}
