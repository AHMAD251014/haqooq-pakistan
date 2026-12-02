import { Link } from 'react-router-dom';
import { Globe, Scale, ShieldCheck, Users } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';

export function AboutPage() {
  const { locale, dict } = useAppSettings();

  const pillars = [
    {
      icon: Scale,
      title: 'Citizen Empowerment Over Complexity',
      body: 'Haqooq Pakistan translates legal concepts into practical questions citizens actually face: what happened, which rights may apply, what evidence to preserve, and when to consult an advocate.',
    },
    {
      icon: Globe,
      title: 'Multilingual & Script-Inclusive Access',
      body: 'Designed from day one for English, Urdu, Sindhi, Pashto, and Punjabi Shahmukhi—plus Roman Urdu and mixed-language questions—so language fluency is never a barrier to understanding rights.',
    },
    {
      icon: Users,
      title: 'Built for Citizens & Legal Professionals',
      body: 'Simple Mode serves everyday citizens with plain language, while Advanced Mode gives lawyers, students, journalists, and researchers deeper procedural context and reference structure.',
    },
    {
      icon: ShieldCheck,
      title: 'Independent, Neutral & Transparent',
      body: 'Haqooq Pakistan is an independent civic legal technology initiative. It is not operated by the Government of Pakistan, is not a law firm, and never encourages unlawful retaliation or fabricated complaints.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10 lg:py-14 space-y-8 sm:space-y-10">
      <header className="border-b border-[var(--border-hairline)] pb-6 sm:pb-8">
        <p className="text-xs font-semibold text-[var(--accent-primary)] mb-2">
          {dict.about.missionLabel}
        </p>
        <h1 className="font-display text-[1.65rem] sm:text-4xl font-bold text-[var(--text-main)] text-balance leading-tight">
          {dict.about.title}
        </h1>
        <p className="mt-4 sm:mt-5 text-base sm:text-xl font-medium text-[var(--text-main)] leading-relaxed max-w-3xl wrap-anywhere">
          "{dict.about.missionStatement}"
        </p>
        <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-3xl wrap-anywhere">
          {dict.brand.independenceDisclaimer}
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6 min-w-0"
            >
              <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-subtle)] text-[var(--accent-primary)]">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-[var(--text-main)] wrap-anywhere">{p.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed wrap-anywhere">{p.body}</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-8 space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-main)]">
          Limitations & Current Phase
        </h2>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          This release is a frontend architecture demonstration. Legal entries, complaint channel guides, and AI assistant replies shown in this phase use clearly labelled demonstration content pending Phase 2 integration with verified Pakistani statutory databases.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-3">
          <Link
            to={`/${locale}/assistant`}
            className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-10 items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] text-center"
          >
            {dict.hero.primaryCta}
          </Link>
          <Link
            to={`/${locale}/contact`}
            className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-elevated)] text-center"
          >
            {dict.nav.contact}
          </Link>
        </div>
      </section>
    </div>
  );
}
