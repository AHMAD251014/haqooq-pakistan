import { Link } from 'react-router-dom';
import { useAppSettings } from '../../context/AppSettingsContext';
import { BrandLogo } from '../shared/BrandLogo';

export function Footer() {
  const { locale, dict } = useAppSettings();

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand & Independence Disclaimer */}
          <div className="md:col-span-5 min-w-0">
            <BrandLogo to={`/${locale}`} brandName={dict.brand.name} variant="footer" />
            <p className="mt-3 text-sm text-[var(--text-main)] font-medium leading-relaxed">
              {dict.brand.tagline}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed max-w-md">
              {dict.brand.independenceDisclaimer}
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-3 min-w-0">
            <h3 className="text-xs font-semibold text-[var(--text-main)] mb-3">
              {dict.footer.rightsLibrary}
            </h3>
            <ul className="space-y-1 sm:space-y-2 text-sm">
              <li>
                <Link
                  to={`/${locale}/assistant`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.nav.assistant}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/rights`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.nav.rights}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/law-library`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.nav.lawLibrary}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/action-center`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.nav.actionCenter}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/complaint-authorities`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.nav.findAuthority}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/complaint-guide`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.footer.complaintGuide}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/documents`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.nav.documents}
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance, Policies & Support */}
          <div className="md:col-span-4 min-w-0">
            <h3 className="text-xs font-semibold text-[var(--text-main)] mb-3">
              {dict.footer.about}
            </h3>
            <ul className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-x-4 gap-y-1 sm:gap-y-2 text-sm">
              <li>
                <Link
                  to={`/${locale}/about`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.footer.about}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/contact`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.footer.contact}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/privacy`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/terms`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.footer.terms}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/disclaimer`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.footer.disclaimer}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/accessibility`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.footer.accessibility}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/settings`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
                  {dict.footer.settings}
                </Link>
              </li>
              <li>
                <Link
                  to={`/${locale}/admin`}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center py-1 sm:py-0 hover:text-[var(--text-main)] hover:underline"
                >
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
