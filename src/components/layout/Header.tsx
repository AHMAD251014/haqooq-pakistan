import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Globe, Menu, Moon, Scale, Search, Settings, Sun, X } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { LOCALE_META, SUPPORTED_LOCALES } from '../../i18n/config';
import type { SupportedLocale } from '../../types/legal';
import { GlobalSearchModal } from '../search/GlobalSearchModal';
import { VoiceAssistantButton } from '../voice/VoiceAssistantButton';

export function Header() {
  const { locale, dict, theme, toggleTheme, mode, setMode } = useAppSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Global Cmd/Ctrl+K and '/' keyboard shortcut to open search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLangMenuOpen(false);
        setMobileOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
          return;
        }
        e.preventDefault();
        setLangMenuOpen(false);
        setMobileOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const navItems = [
    { path: `/${locale}`, label: dict.nav.home, exact: true },
    { path: `/${locale}/assistant`, label: dict.nav.assistant },
    { path: `/${locale}/rights`, label: dict.nav.rights },
    { path: `/${locale}/law-library`, label: dict.nav.lawLibrary },
    { path: `/${locale}/action-center`, label: dict.nav.actionCenter },
    { path: `/${locale}/complaint-authorities`, label: dict.nav.findAuthority },
  ];

  const isActive = (path: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === path || location.pathname === `${path}/`;
    }
    return location.pathname.startsWith(path);
  };

  const switchLocalePreservingRoute = (nextLocale: SupportedLocale) => {
    const segments = location.pathname.split('/');
    if (segments.length > 1 && SUPPORTED_LOCALES.includes(segments[1] as SupportedLocale)) {
      segments[1] = nextLocale;
    } else {
      segments.splice(1, 0, nextLocale);
    }
    const nextPath = segments.join('/') || `/${nextLocale}`;
    setLangMenuOpen(false);
    setMobileOpen(false);
    navigate(`${nextPath}${location.search}`);
  };

  const searchShortcutLabel = locale === 'ur' ? 'تلاش' : locale === 'sd' ? 'ڳولا' : locale === 'ps' ? 'لټون' : locale === 'pa' ? 'کھوج' : 'Search';

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 lg:h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to={`/${locale}`}
          className="inline-flex items-center gap-2.5 text-[var(--text-main)] whitespace-nowrap shrink-0"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white shrink-0">
            <Scale className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
            {dict.brand.name}
          </span>
        </Link>

        {/* Zone 2: Desktop Single-Line Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-5 text-sm font-medium"
        >
          {navItems.map((item) => {
            const active = isActive(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  active
                    ? 'border-[var(--accent-primary)] text-[var(--text-main)] font-semibold'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:border-[var(--border-hairline)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Compact Controls + Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Global Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={`${searchShortcutLabel} (Ctrl+K)`}
            title={`${searchShortcutLabel} (Ctrl+K)`}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">{searchShortcutLabel}</span>
            <kbd className="hidden 2xl:inline font-mono-tabular text-[11px] text-[var(--text-secondary)]">
              Ctrl+K
            </kbd>
          </button>

          {/* Voice AI Trigger (Desktop) */}
          <VoiceAssistantButton variant="compact" className="hidden md:inline-flex" />

          {/* Language Switcher Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-expanded={langMenuOpen}
              aria-label={dict.controls.websiteLanguage}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
              <span className="bidi-isolate">{LOCALE_META[locale].nativeName}</span>
            </button>

            {langMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setLangMenuOpen(false)}
                  aria-hidden="true"
                />
                <div
                  role="menu"
                  aria-label={dict.controls.websiteLanguage}
                  className="absolute end-0 mt-2 z-50 w-56 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-lg"
                >
                  {SUPPORTED_LOCALES.map((code) => {
                    const meta = LOCALE_META[code];
                    const selected = code === locale;
                    return (
                      <button
                        key={code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => switchLocalePreservingRoute(code)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-sm transition-colors ${
                          selected
                            ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
                            : 'text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <span>{meta.nativeName}</span>
                        <span className="text-xs text-[var(--text-secondary)] font-normal">
                          {meta.nameEnglish}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Simple / Advanced Mode Toggle (Desktop) */}
          <button
            type="button"
            onClick={() => setMode(mode === 'simple' ? 'advanced' : 'simple')}
            aria-label={dict.controls.experienceMode}
            title={mode === 'simple' ? dict.controls.simpleModeDesc : dict.controls.advancedModeDesc}
            className="hidden sm:inline-flex h-9 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap shrink-0"
          >
            {mode === 'simple' ? dict.controls.simpleMode : dict.controls.advancedMode}
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? dict.controls.lightMode : dict.controls.darkMode}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
            )}
          </button>

          {/* Settings Link (Desktop) */}
          <Link
            to={`/${locale}/settings`}
            aria-label={dict.nav.settings}
            className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </Link>

          {/* Primary CTA (Desktop) */}
          <Link
            to={`/${locale}/assistant`}
            className="hidden md:inline-flex h-9 items-center rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.getStarted}
          </Link>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.menu}
            className="inline-flex xl:hidden h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-main)] shrink-0"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-4">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setSearchOpen(true);
            }}
            className="mb-3 flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)]"
          >
            <Search className="h-4 w-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            <span>{searchShortcutLabel}</span>
          </button>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.path, item.exact);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
                      : 'text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to={`/${locale}/complaint-guide`}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
            >
              {dict.nav.complaintGuide}
            </Link>
            <Link
              to={`/${locale}/documents`}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
            >
              {dict.nav.documents}
            </Link>
            <Link
              to={`/${locale}/about`}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
            >
              {dict.nav.about}
            </Link>
            <Link
              to={`/${locale}/contact`}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
            >
              {dict.nav.contact}
            </Link>
            <Link
              to={`/${locale}/settings`}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
            >
              {dict.nav.settings}
            </Link>
          </nav>

          <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {dict.controls.experienceMode}
              </span>
              <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-1">
                <button
                  type="button"
                  onClick={() => setMode('simple')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md ${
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
                  className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                    mode === 'advanced'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {dict.controls.advancedMode}
                </button>
              </div>
            </div>

            <VoiceAssistantButton
              variant="secondary"
              className="w-full"
              onTriggerBeforeOpen={() => setMobileOpen(false)}
            />

            <Link
              to={`/${locale}/assistant`}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white"
            >
              {dict.hero.primaryCta}
            </Link>
          </div>
        </div>
      )}
    </header>
    <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
