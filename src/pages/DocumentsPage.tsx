import React, { useRef, useState } from 'react';
import { Check, Copy, FileText, Lock, Trash2, Upload } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { ANSWER_LANGUAGE_OPTIONS } from '../i18n/config';
import { documentService } from '../lib/services/documentService';
import type { AnswerLanguage, DocumentAnalysis, DocumentAssistanceType } from '../types/legal';
import { API_CONFIG } from '../lib/constants/apiConfig';
import { DemoModeBanner } from '../components/shared/DemoModeBanner';
import { ReadAloudButton } from '../components/shared/ReadAloudButton';

export function DocumentsPage() {
  const { dict, answerLanguage, setAnswerLanguage } = useAppSettings();
  const docTypes = documentService.getDocumentTypes();

  const [selectedType, setSelectedType] = useState<DocumentAssistanceType>('explain_document');
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: number } | null>(null);
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile({ name: file.name, size: file.size });
    setError(null);

    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setTextInput(reader.result.slice(0, 6000));
        }
      };
      reader.readAsText(file);
    }
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearAll = () => {
    removeSelectedFile();
    setTextInput('');
    setAnalysis(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!textInput.trim() && !selectedFile) {
      setError('Please enter document text/details or select a local file for demonstration preview.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await documentService.analyzeLocalDemo({
        type: selectedType,
        text: textInput,
        fileName: selectedFile?.name || null,
        outputLanguage: answerLanguage,
      });
      setAnalysis(result);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!analysis) return;
    try {
      await navigator.clipboard.writeText(analysis.generatedDraft);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 lg:py-12 space-y-6">
      <div>
        <h1 className="font-display text-[1.65rem] sm:text-4xl font-bold text-[var(--text-main)] text-balance leading-tight">
          {dict.documents.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
          {dict.documents.subtitle}
        </p>
      </div>

      <DemoModeBanner
        message={
          API_CONFIG.mode === 'live_api'
            ? 'Privacy-preserving statutory analysis: sensitive identifiers (CNIC, phone, email, IBAN) are redacted before AI/statutory processing and never stored on servers.'
            : dict.documents.localOnlyNotice
        }
      />

      {/* Explicit Privacy Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/5 dark:bg-amber-400/10 p-4 text-sm">
        <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-[var(--text-main)] leading-relaxed">
          {API_CONFIG.mode === 'live_api'
            ? 'Binary files (.pdf, .doc, .docx) remain strictly in your browser; only pasted or plain-text snippets are processed in-memory with automatic PII redaction.'
            : dict.documents.privacyNotice}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Controls */}
        <div className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="doc-type-select" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {dict.documents.selectType}
              </label>
              <select
                id="doc-type-select"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as DocumentAssistanceType)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
              >
                {docTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="doc-lang-select" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {dict.controls.answerLanguage}
              </label>
              <select
                id="doc-lang-select"
                value={answerLanguage}
                onChange={(e) => setAnswerLanguage(e.target.value as AnswerLanguage)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
              >
                {ANSWER_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} ({opt.nativeLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Local File Picker */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.pdf,.doc,.docx"
              onChange={handleFileChange}
              className="hidden"
              id="local-doc-file"
            />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--bg-main)] p-3.5 sm:p-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <Upload className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                {selectedFile ? (
                  <span className="text-xs font-medium text-[var(--text-main)] truncate">
                    {selectedFile.name} ({Math.max(1, Math.round(selectedFile.size / 1024))} KB — local only)
                  </span>
                ) : (
                  <span className="text-xs text-[var(--text-secondary)] wrap-anywhere">
                    {dict.documents.selectFile}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <label
                  htmlFor="local-doc-file"
                  className="inline-flex min-h-[42px] sm:min-h-0 items-center justify-center cursor-pointer rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                >
                  Choose File
                </label>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={removeSelectedFile}
                    className="inline-flex min-h-[42px] sm:min-h-0 items-center justify-center gap-1 rounded-md border border-red-500/30 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{dict.documents.removeFile}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Text Area */}
          <div>
            <label htmlFor="doc-text-area" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {dict.documents.inputLabel}
            </label>
            <textarea
              id="doc-text-area"
              rows={7}
              dir="auto"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Paste non-sensitive clauses, a notice summary, or facts for a draft template..."
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3.5 text-base sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/70"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex min-h-[44px] sm:min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)]"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dict.documents.clearButton}</span>
            </button>
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading}
              className="inline-flex min-h-[44px] sm:min-h-10 items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{dict.documents.analyzeButton}</span>
            </button>
          </div>
        </div>

        {/* Right: Output Preview */}
        <div className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6 flex flex-col justify-between min-w-0">
          {!analysis ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
              <FileText className="w-8 h-8 text-[var(--text-secondary)] mb-3" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--text-main)]">
                Demonstration preview will appear here
              </p>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)] max-w-sm">
                Select a document type, optionally attach a local file or paste text, and click "{dict.documents.analyzeButton}".
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                <span className="text-xs font-semibold text-[var(--accent-primary)]">
                  {API_CONFIG.mode === 'live_api'
                    ? 'Pakistani Statutory Assistance'
                    : dict.badges.demoMode}
                </span>
                <div className="flex items-center gap-2">
                  <ReadAloudButton
                    compact
                    language={analysis.outputLanguage}
                    text={[
                      analysis.summary,
                      analysis.keyPoints.join('. '),
                      analysis.clausesToWatch.join('. '),
                      analysis.generatedDraft,
                    ]
                      .filter(Boolean)
                      .join('. ')}
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[38px] sm:min-h-8 items-center gap-1 rounded-md border border-[var(--border-hairline)] px-3 py-1 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] whitespace-nowrap shrink-0"
                  >
                    {copied ? (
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

              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[var(--text-main)]">Summary</h2>
                <p dir="auto" className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed wrap-anywhere">
                  {analysis.summary}
                </p>
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[var(--text-main)]">Key Points</h3>
                <ul className="mt-1.5 list-disc ps-5 space-y-1 text-xs sm:text-sm text-[var(--text-secondary)] wrap-anywhere">
                  {analysis.keyPoints.map((kp) => (
                    <li key={kp}>{kp}</li>
                  ))}
                </ul>
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[var(--text-main)]">Clauses to Watch</h3>
                <ul className="mt-1.5 list-disc ps-5 space-y-1 text-xs sm:text-sm text-[var(--text-secondary)] wrap-anywhere">
                  {analysis.clausesToWatch.map((cw) => (
                    <li key={cw}>{cw}</li>
                  ))}
                </ul>
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[var(--text-main)] mb-1.5">
                  Draft / Guidance Preview
                </h3>
                <pre
                  dir="auto"
                  className="max-w-full overflow-x-auto whitespace-pre-wrap wrap-anywhere rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3.5 sm:p-4 text-xs sm:text-sm text-[var(--text-main)] font-sans leading-relaxed"
                >
                  {analysis.generatedDraft}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
