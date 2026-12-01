import { Link } from 'react-router-dom';
import { Scale } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';

export function Footer() {
  const { locale, dict } = useAppSettings();

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand & Independence Disclaimer */}
          <div className="md:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-[var(--text-main)]">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent-primary)] text-white">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-display text-base font-bold">{dict.brand.name}</span>
            </div>
            <p className="mt-3 text-sm text-[var(--text-main)] font-medium leading-relaxed">
              {dict.brand.tagline}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed max-w-md">
              {dict.brand.independenceDisclaimer}
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[var(--text-main)] mb-3">
              {dict.footer.rightsLibrary}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to={`/${locale}/assistant`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.nav.assistant}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/rights`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.nav.rights}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/law-library`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.nav.lawLibrary}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/action-center`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.nav.actionCenter}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/complaint-authorities`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.nav.findAuthority}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/complaint-guide`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.footer.complaintGuide}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/documents`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.nav.documents}
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance, Policies & Support */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-[var(--text-main)] mb-3">
              {dict.footer.about}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <li>
                <Link to={`/${locale}/about`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.footer.about}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/contact`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.footer.contact}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/privacy`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/terms`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.footer.terms}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/disclaimer`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.footer.disclaimer}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/accessibility`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.footer.accessibility}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/settings`} className="hover:text-[var(--text-main)] hover:underline">
                  {dict.footer.settings}
                </Link>
              </li>
              <li>
                <Link to={`/${locale}/admin`} className="hover:text-[var(--text-main)] hover:underline">
                  Reviewer Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <span>{dict.footer.copyright}</span>
          <span>{dict.badges.demoMode}</span>
        </div>
      </div>
    </footer>
  );
}
