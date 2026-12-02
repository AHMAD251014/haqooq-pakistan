import { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, ShieldAlert } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { JURISDICTIONS, getJurisdictionById } from '../../lib/constants/jurisdictions';
import { COMPLAINT_CATEGORIES, getComplaintCategoryById } from '../../lib/mock-data/complaintCategoriesData';
import type { ComplaintAuthority, ComplaintCategoryId, JurisdictionId } from '../../types/legal';

interface ComplaintPreparationFormProps {
  selectedAuthority?: ComplaintAuthority | null;
  initialCategory?: ComplaintCategoryId;
  initialDescription?: string;
}

const DEFAULT_CHECKLIST = [
  'Copy of written prior complaint / application (if applicable)',
  'Dated screenshots / photos / audio or video reference logs',
  'Billing account, reference number, or transaction receipt (TID)',
  'Names / designations / dates of relevant officials or representatives',
];

export function ComplaintPreparationForm({
  selectedAuthority,
  initialCategory,
  initialDescription = '',
}: ComplaintPreparationFormProps) {
  const { locale, dict, jurisdiction, cityOrDistrict } = useAppSettings();

  const [subject, setSubject] = useState(
    selectedAuthority ? `Formal Complaint — ${selectedAuthority.shortName || selectedAuthority.name}` : ''
  );
  const [category, setCategory] = useState<ComplaintCategoryId>(
    initialCategory || selectedAuthority?.categories[0] || 'government_departments'
  );
  const [formJurisdiction, setFormJurisdiction] = useState<JurisdictionId>(jurisdiction);
  const [city, setCity] = useState(cityOrDistrict);
  const [respondentName, setRespondentName] = useState(
    selectedAuthority ? selectedAuthority.name : ''
  );
  const [incidentDate, setIncidentDate] = useState('');
  const [description, setDescription] = useState(initialDescription);
  const [previousRef, setPreviousRef] = useState('');
  const [checkedDocs, setCheckedDocs] = useState<string[]>([DEFAULT_CHECKLIST[1]]);
  const [copied, setCopied] = useState(false);

  const checklistOptions = useMemo(() => {
    const authDocs = selectedAuthority?.requiredDocuments || [];
    return Array.from(new Set([...authDocs, ...DEFAULT_CHECKLIST]));
  }, [selectedAuthority]);

  const toggleDoc = (doc: string) => {
    setCheckedDocs((prev) =>
      prev.includes(doc) ? prev.filter((item) => item !== doc) : [...prev, doc]
    );
  };

  const formattedDraft = useMemo(() => {
    const catMeta = getComplaintCategoryById(category);
    const jurMeta = getJurisdictionById(formJurisdiction);
    const lines = [
      `TO: ${respondentName || (selectedAuthority?.name ?? '[Target Official Authority]')}`,
      `SUBJECT: ${subject || '[Enter concise complaint subject]'}`,
      `CATEGORY: ${catMeta.title.en}`,
      `JURISDICTION: ${jurMeta.name.en}${city ? ` — ${city}` : ''}`,
      `INCIDENT DATE: ${incidentDate || '[Specify date]'}`,
      `PREVIOUS COMPLAINT REF: ${previousRef || 'None / First submission'}`,
      '',
      'FACTUAL SUMMARY:',
      description || '[Write chronological facts clearly without sensitive PIN/OTP/bank credentials.]',
      '',
      'SUPPORTING DOCUMENTS TO ATTACH ON OFFICIAL PORTAL:',
      ...(checkedDocs.length > 0 ? checkedDocs.map((d) => `- ${d}`) : ['- [Select applicable evidence]']),
      '',
      'NOTE: Prepared locally via Haqooq Pakistan Complaint Preparation Organizer. Verify identity & CNIC details only on the official .gov.pk / .org.pk authority portal.',
    ];
    return lines.join('\n');
  }, [
    category,
    checkedDocs,
    city,
    description,
    formJurisdiction,
    incidentDate,
    previousRef,
    respondentName,
    selectedAuthority,
    subject,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedDraft);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([formattedDraft], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `complaint-draft-${category}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const portalUrl = selectedAuthority?.complaintPortal || selectedAuthority?.officialWebsite;

  return (
    <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-8 space-y-6 min-w-0">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--text-main)]">
          {dict.authorities.prepareTitle}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          {dict.authorities.prepareSubtitle}
        </p>
      </div>

      {/* Explicit Non-Submission & Privacy Safeguards */}
      <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 dark:bg-amber-400/10 p-4 space-y-2 text-xs text-[var(--text-main)]">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 leading-relaxed">
            <p className="font-semibold">{dict.authorities.prepareNonSubmissionNotice}</p>
            <p className="text-[var(--text-secondary)]">{dict.authorities.preparePrivacyNotice}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Fields */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          <div>
            <label htmlFor="prep-subject" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.authorities.fieldSubject}
            </label>
            <input
              id="prep-subject"
              type="text"
              dir="auto"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Complaint regarding unauthorized account deduction / online harassment"
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prep-category" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                {dict.authorities.fieldCategory}
              </label>
              <select
                id="prep-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategoryId)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
              >
                {COMPLAINT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title[locale]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prep-province" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                {dict.authorities.fieldProvince}
              </label>
              <select
                id="prep-province"
                value={formJurisdiction}
                onChange={(e) => setFormJurisdiction(e.target.value as JurisdictionId)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
              >
                {JURISDICTIONS.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.name[locale]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prep-city" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                {dict.authorities.fieldCity}
              </label>
              <input
                id="prep-city"
                type="text"
                dir="auto"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Lahore, Karachi, Peshawar"
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
              />
            </div>

            <div>
              <label htmlFor="prep-date" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                {dict.authorities.fieldDate}
              </label>
              <input
                id="prep-date"
                type="date"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prep-respondent" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                {dict.authorities.fieldRespondent}
              </label>
              <input
                id="prep-respondent"
                type="text"
                dir="auto"
                value={respondentName}
                onChange={(e) => setRespondentName(e.target.value)}
                placeholder="Organization, branch, or official office"
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
              />
            </div>

            <div>
              <label htmlFor="prep-ref" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                {dict.authorities.fieldPrevRef}
              </label>
              <input
                id="prep-ref"
                type="text"
                dir="ltr"
                value={previousRef}
                onChange={(e) => setPreviousRef(e.target.value)}
                placeholder="e.g. Ticket #12345"
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prep-description" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.authorities.fieldDescription}
            </label>
            <textarea
              id="prep-description"
              rows={5}
              dir="auto"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write clear dates, location, and exact sequence of events. Do not include CNIC, passwords, OTPs, or bank PINs."
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              {dict.authorities.fieldDocsChecklist}
            </span>
            <div className="space-y-2">
              {checklistOptions.map((doc) => (
                <label
                  key={doc}
                  className="flex min-h-[44px] items-start gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-main)] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checkedDocs.includes(doc)}
                    onChange={() => toggleDoc(doc)}
                    className="accent-[var(--accent-primary)] mt-0.5 shrink-0"
                  />
                  <span className="min-w-0 wrap-anywhere">{doc}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Live Draft Preview */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 space-y-3 min-w-0">
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              {dict.authorities.draftPreviewTitle}
            </h3>
            <pre
              dir="auto"
              className="max-w-full overflow-x-auto whitespace-pre-wrap wrap-anywhere font-mono text-xs text-[var(--text-secondary)] leading-relaxed bg-[var(--bg-surface)] rounded-lg border border-[var(--border-hairline)] p-3.5 max-h-[380px] overflow-y-auto"
            >
              {formattedDraft}
            </pre>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-normal sm:whitespace-nowrap text-center"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{dict.authorities.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{dict.authorities.copyDraft}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-normal sm:whitespace-nowrap text-center"
              >
                <Download className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span>{dict.authorities.downloadTxt}</span>
              </button>

              {portalUrl && (
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={dict.authorities.externalWarning}
                  className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-normal sm:whitespace-nowrap text-center"
                >
                  <span>{dict.authorities.visitPortal}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
