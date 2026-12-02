import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { feedbackService } from '../lib/services/feedbackService';
import type { FeedbackSubmission } from '../types/legal';
import { DemoModeBanner } from '../components/shared/DemoModeBanner';

const CATEGORIES: { id: FeedbackSubmission['category']; label: string }[] = [
  { id: 'incorrect_info', label: 'Incorrect Information Report' },
  { id: 'translation_correction', label: 'Translation Correction (Urdu / Sindhi / Pashto / Punjabi)' },
  { id: 'accessibility', label: 'Accessibility Feedback' },
  { id: 'general_question', label: 'General Question' },
  { id: 'suggestion', label: 'Platform Suggestion' },
];

export function ContactPage() {
  const { dict } = useAppSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<FeedbackSubmission['category']>('translation_correction');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [demoRef, setDemoRef] = useState<string | null>(null);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Please enter your name.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!subject.trim()) next.subject = 'Please enter a subject.';
    if (message.trim().length < 10) {
      next.message = 'Please enter at least 10 characters in your message.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await feedbackService.submitDemoFeedback({
        name,
        email,
        subject,
        category,
        message,
      });
      setDemoRef(res.referenceId);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-10 lg:py-12 space-y-6">
      <div>
        <h1 className="font-display text-[1.65rem] sm:text-4xl font-bold text-[var(--text-main)] text-balance leading-tight">
          {dict.contact.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">{dict.contact.subtitle}</p>
      </div>

      <DemoModeBanner />

      {demoRef && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 sm:p-5 flex items-start gap-3"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-main)] wrap-anywhere">
              {dict.contact.demoSuccessTitle} ({demoRef})
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] wrap-anywhere">
              {dict.contact.demoSuccessBody}
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {dict.contact.name}
            </label>
            <input
              id="contact-name"
              type="text"
              dir="auto"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(errors.name)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {dict.contact.email}
            </label>
            <input
              id="contact-email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errors.email)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contact-category" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {dict.contact.category}
            </label>
            <select
              id="contact-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as FeedbackSubmission['category'])}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="contact-subject" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {dict.contact.subject}
            </label>
            <input
              id="contact-subject"
              type="text"
              dir="auto"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              aria-invalid={Boolean(errors.subject)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            />
            {errors.subject && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.subject}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            {dict.contact.message}
          </label>
          <textarea
            id="contact-message"
            rows={5}
            dir="auto"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={Boolean(errors.message)}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
          />
          {errors.message && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-10 items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
        >
          <Send className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" aria-hidden="true" />
          <span>{dict.contact.submit}</span>
        </button>
      </form>
    </div>
  );
}
