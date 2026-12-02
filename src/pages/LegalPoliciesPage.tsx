import { useAppSettings } from '../context/AppSettingsContext';
import { DemoModeBanner } from '../components/shared/DemoModeBanner';

type PolicyType = 'privacy' | 'terms' | 'disclaimer' | 'accessibility';

interface LegalPoliciesPageProps {
  type: PolicyType;
}

const POLICY_CONTENT: Record<
  PolicyType,
  { title: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy (Draft — Pending Legal Review)',
    sections: [
      {
        heading: '1. Minimal Data Collection Principle',
        body: 'Haqooq Pakistan does not require registration, CNIC numbers, or personal identity documents to browse public legal information. Users are advised never to enter passwords, bank PINs, or unnecessary personal details into assistant or document forms.',
      },
      {
        heading: '2. Browser-Only Storage Practices',
        body: 'In this frontend demonstration phase, legal conversations in the AI Assistant are kept strictly in active tab memory and are never persisted to browser localStorage. Local document files selected in Document Assistance remain solely in your browser and are never transmitted to an external server.',
      },
      {
        heading: '3. Future Backend Safeguards',
        body: 'Before public launch with a backend server, this draft policy will be reviewed by legal counsel to specify data retention windows, encryption standards, and deletion workflows.',
      },
    ],
  },
  terms: {
    title: 'Terms of Use (Draft — Pending Legal Review)',
    sections: [
      {
        heading: '1. Educational & Informational Purpose',
        body: 'Haqooq Pakistan provides general civic legal education and demonstration workflows. Accessing this website does not create an attorney-client relationship.',
      },
      {
        heading: '2. Lawful & Responsible Use',
        body: 'Users agree not to use the platform to fabricate complaints, harass individuals, or pursue unlawful retaliation. All guidance is intended strictly for peaceful, lawful civic action.',
      },
      {
        heading: '3. Jurisdiction & Verification',
        body: 'Laws in Pakistan vary across Federal, Sindh, Punjab, Khyber Pakhtunkhwa, Balochistan, ICT, Gilgit-Baltistan, and Azad Jammu & Kashmir jurisdictions. Users should verify applicable provisions before acting.',
      },
    ],
  },
  disclaimer: {
    title: 'Legal Disclaimer (Draft — Pending Legal Review)',
    sections: [
      {
        heading: '1. No Government Affiliation',
        body: 'Haqooq Pakistan is an independent platform. It is not affiliated with, endorsed by, or operated by the Government of Pakistan, any provincial government, court, police service, or statutory authority.',
      },
      {
        heading: '2. Not a Law Firm or Legal Advice',
        body: 'Nothing on this platform constitutes formal legal advice or representation. Demonstration content in Phase 1 is not legally verified and must not be relied upon as a substitute for advice from a licensed Pakistani advocate.',
      },
      {
        heading: '3. Emergency Situations',
        body: 'Do not rely on an informational website during an active life-safety emergency. Prioritize immediate physical safety and verified emergency authorities.',
      },
    ],
  },
  accessibility: {
    title: 'Accessibility Statement & Support',
    sections: [
      {
        heading: '1. Multilingual & Script Accessibility',
        body: 'Haqooq Pakistan supports right-to-left (RTL) reading in Urdu (Nastaliq), Sindhi, Pashto, and Punjabi Shahmukhi alongside left-to-right (LTR) English and Roman Urdu input.',
      },
      {
        heading: '2. Assistive Technology & Controls',
        body: 'The platform uses semantic HTML landmarks, visible keyboard focus indicators, WCAG AA contrast across Light and Dark themes, adjustable text sizing (Normal, Large, Extra Large), and a Reduced Motion setting.',
      },
      {
        heading: '3. Feedback',
        body: 'If you encounter an accessibility barrier, font rendering problem, or screen-reader issue, please share it via the Contact & Feedback page.',
      },
    ],
  },
};

export function LegalPoliciesPage({ type }: LegalPoliciesPageProps) {
  const { dict } = useAppSettings();
  const content = POLICY_CONTENT[type];

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10 lg:py-14 space-y-6">
      <DemoModeBanner message={dict.badges.draftNotice} />

      <article className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-10 space-y-6 min-w-0">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] text-balance wrap-anywhere">
          {content.title}
        </h1>

        <div className="space-y-6 pt-2">
          {content.sections.map((sec) => (
            <section key={sec.heading} className="min-w-0">
              <h2 className="text-lg font-semibold text-[var(--text-main)] wrap-anywhere">{sec.heading}</h2>
              <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-3xl wrap-anywhere">
                {sec.body}
              </p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
