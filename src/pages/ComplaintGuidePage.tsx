import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Landmark, RotateCcw } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { JURISDICTIONS } from '../lib/constants/jurisdictions';
import { complaintService } from '../lib/services/complaintService';
import type { ComplaintCategoryId, ComplaintGuide, JurisdictionId } from '../types/legal';
import { DemoModeBanner } from '../components/shared/DemoModeBanner';
import { ReadAloudButton } from '../components/shared/ReadAloudButton';

const WIZARD_CATEGORY_MAP: Record<string, ComplaintCategoryId> = {
  'Police Conduct or Refusal to Register FIR': 'police_law_enforcement',
  'Cyber Harassment / Online Blackmail': 'cybercrime',
  'Unpaid Salary / Workplace Violation': 'employment_labour',
  'Consumer Product or Service Dispute': 'consumer_complaints',
  'Landlord / Tenancy & Security Deposit': 'property_land',
  'Public Office Delay / Bribery Demand': 'corruption_misconduct',
  'Financial / Mobile Banking Fraud': 'banking_finance',
};

const COMPLAINT_CATEGORIES = [
  'Police Conduct or Refusal to Register FIR',
  'Cyber Harassment / Online Blackmail',
  'Unpaid Salary / Workplace Violation',
  'Consumer Product or Service Dispute',
  'Landlord / Tenancy & Security Deposit',
  'Public Office Delay / Bribery Demand',
  'Financial / Mobile Banking Fraud',
];

const AUTHORITY_TYPES = [
  'Individual / Private Employer / Business',
  'Police Official / Law Enforcement Station',
  'Provincial or Federal Government Department',
  'Bank / Financial Institution / Telecom',
  'Online Anonymous Account / Digital Platform',
];

export function ComplaintGuidePage() {
  const { locale, dict, jurisdiction, setJurisdiction, cityOrDistrict, setCityOrDistrict } =
    useAppSettings();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [categoryId, setCategoryId] = useState(COMPLAINT_CATEGORIES[0]);
  const [authorityType, setAuthorityType] = useState(AUTHORITY_TYPES[0]);
  const [guide, setGuide] = useState<ComplaintGuide | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await complaintService.generateGuide({
        categoryId,
        jurisdiction,
        cityOrDistrict,
        authorityType,
      });
      setGuide(result);
      setStep(4);
    } finally {
      setLoading(false);
    }
  };

  const resetWizard = () => {
    setGuide(null);
    setStep(1);
  };

  const stepsMeta = [
    { num: 1, label: dict.complaintGuide.step1 },
    { num: 2, label: dict.complaintGuide.step2 },
    { num: 3, label: dict.complaintGuide.step3 },
    { num: 4, label: dict.complaintGuide.step4 },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10 lg:py-12 space-y-6">
      <div>
        <h1 className="font-display text-[1.65rem] sm:text-4xl font-bold text-[var(--text-main)] text-balance leading-tight">
          {dict.complaintGuide.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
          {dict.complaintGuide.subtitle}
        </p>
      </div>

      <DemoModeBanner message={dict.complaintGuide.demoSubmissionNote} />

      {/* Progress Stepper */}
      <nav aria-label="Complaint preparation steps" className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-4 gap-2">
        {stepsMeta.map((s) => {
          const active = step === s.num;
          const completed = step > s.num;
          return (
            <div
              key={s.num}
              className={`rounded-lg border px-3 py-2.5 text-xs min-w-0 wrap-anywhere ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
                  : completed
                    ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-main)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-secondary)]'
              }`}
            >
              <span className="font-mono-tabular me-1.5">{String(s.num).padStart(2, '0')}</span>
              <span>{s.label}</span>
            </div>
          );
        })}
      </nav>

      {/* Wizard Card */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-8 min-w-0">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-main)]">
              {dict.complaintGuide.step1}
            </h2>
            <div className="space-y-2">
              {COMPLAINT_CATEGORIES.map((cat) => (
                <label
                  key={cat}
                  className={`flex min-h-[48px] items-center gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                    categoryId === cat
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-main)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="complaint-cat"
                    value={cat}
                    checked={categoryId === cat}
                    onChange={() => setCategoryId(cat)}
                    className="shrink-0 accent-[var(--accent-primary)]"
                  />
                  <span className="text-sm font-medium text-[var(--text-main)] min-w-0 wrap-anywhere">{cat}</span>
                </label>
              ))}
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-10 items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
              >
                <span>{dict.complaintGuide.nextStep}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-main)]">
              {dict.complaintGuide.step2}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {dict.controls.languageJurisdictionNote}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cg-province" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {dict.controls.jurisdiction}
                </label>
                <select
                  id="cg-province"
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value as JurisdictionId)}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
                >
                  {JURISDICTIONS.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.name[locale]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cg-city" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {dict.controls.cityOrDistrict}
                </label>
                <input
                  id="cg-city"
                  type="text"
                  dir="auto"
                  value={cityOrDistrict}
                  onChange={(e) => setCityOrDistrict(e.target.value)}
                  placeholder="e.g. Hyderabad, Quetta, Mardan..."
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
                />
              </div>
            </div>
            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex min-h-[44px] sm:min-h-10 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-main)]"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                <span>{dict.complaintGuide.prevStep}</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex min-h-[44px] sm:min-h-10 items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
              >
                <span>{dict.complaintGuide.nextStep}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-main)]">
              {dict.complaintGuide.step3}
            </h2>
            <div className="space-y-2">
              {AUTHORITY_TYPES.map((auth) => (
                <label
                  key={auth}
                  className={`flex min-h-[48px] items-center gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                    authorityType === auth
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-main)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="authority-type"
                    value={auth}
                    checked={authorityType === auth}
                    onChange={() => setAuthorityType(auth)}
                    className="shrink-0 accent-[var(--accent-primary)]"
                  />
                  <span className="text-sm font-medium text-[var(--text-main)] min-w-0 wrap-anywhere">{auth}</span>
                </label>
              ))}
            </div>
            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex min-h-[44px] sm:min-h-10 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-main)]"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                <span>{dict.complaintGuide.prevStep}</span>
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                className="inline-flex min-h-[44px] sm:min-h-10 items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                <span>{dict.complaintGuide.generateGuide}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && guide && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
              <div>
                <span
                  className={`text-xs font-semibold ${
                    guide.verificationStatus === 'verified_reference'
                      ? 'text-[var(--accent-primary)]'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {guide.verificationStatus === 'verified_reference'
                    ? 'Verified Pakistani Reference'
                    : dict.badges.pendingVerification}
                </span>
                <h2 className="mt-1 text-xl font-bold text-[var(--text-main)]">
                  {categoryId}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ReadAloudButton
                  compact
                  text={[
                    categoryId,
                    guide.issueDescription,
                    guide.jurisdictionReminder,
                    guide.responsibleAuthorityNote,
                    guide.preparationSteps.join('. '),
                    guide.documentsChecklist.join('. '),
                    guide.submissionChannelsNote,
                  ]
                    .filter(Boolean)
                    .join('. ')}
                />
                <button
                  type="button"
                  onClick={resetWizard}
                  className="inline-flex min-h-[40px] sm:min-h-8 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{dict.complaintGuide.startOver}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm text-[var(--text-secondary)] wrap-anywhere">
              <p>{guide.issueDescription}</p>
              <p className="font-medium text-[var(--text-main)]">{guide.jurisdictionReminder}</p>
              <p>{guide.responsibleAuthorityNote}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[var(--text-main)] mb-2">
                  Steps to Prepare Your Complaint
                </h3>
                <ol className="list-decimal ps-5 space-y-1.5 text-sm text-[var(--text-secondary)] wrap-anywhere">
                  {guide.preparationSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[var(--text-main)] mb-2">
                  Documents to Organize
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] wrap-anywhere">
                  {guide.documentsChecklist.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[var(--text-main)] mb-2">
                Important Information to Record
              </h3>
              <ul className="list-disc ps-5 space-y-1 text-sm text-[var(--text-secondary)] wrap-anywhere">
                {guide.informationToRecord.map((info) => (
                  <li key={info}>{info}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 text-xs text-[var(--text-secondary)] space-y-2 min-w-0 wrap-anywhere">
              <p className="font-semibold text-[var(--text-main)]">
                Verified Submission Channels & Follow-Up
              </p>
              <p>{guide.submissionChannelsNote}</p>
              <p>{guide.professionalAssistanceAdvice}</p>
              <div className="pt-2">
                <Link
                  to={`/${locale}/complaint-authorities?category=${encodeURIComponent(
                    WIZARD_CATEGORY_MAP[categoryId] || 'government_departments'
                  )}`}
                  className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-normal sm:whitespace-nowrap text-center"
                >
                  <Landmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{dict.assistant.findAuthorityCta}</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
