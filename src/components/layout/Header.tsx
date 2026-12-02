import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Globe,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { LOCALE_META, SUPPORTED_LOCALES } from '../../i18n/config';
import type { SupportedLocale } from '../../types/legal';
import { GlobalSearchModal } from '../search/GlobalSearchModal';
import { BrandLogo } from '../shared/BrandLogo';
import { VoiceAssistantButton } from '../voice/VoiceAssistantButton';
import { MobileNavigationDrawer } from './MobileNavigationDrawer';
import { getPrimaryNavItems, isRouteActive } from './navigationConfig';

export function Header() {
  const { locale, dict, theme, toggleTheme, mode, setMode } = useAppSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Global Cmd/Ctrl+K, '/' search, and Escape drawer close
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setLangMenuOpen(false);
        return;
      }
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

  // Close mobile drawer automatically on route changes
  useEffect(() => {
    setMobileOpen(false);
    setLangMenuOpen(false);
  }, [location.pathname, location.search]);

  const navItems = getPrimaryNavItems(locale, dict);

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

  const searchShortcutLabel =
    locale === 'ur'
      ? 'تلاش'
      : locale === 'sd'
        ? 'ڳولا'
        : locale === 'ps'
          ? 'لټون'
          : locale === 'pa'
            ? 'کھوج'
            : 'Search';

  const voiceNavLabel =
    locale === 'ur'
      ? 'AI وائس اسسٹنٹ'
      : locale === 'sd'
        ? 'AI وائس اسسٽنٽ'
        : locale === 'ps'
          ? 'AI غږیز مرستیال'
          : locale === 'pa'
            ? 'AI وائس اسسٹنٹ'
            : 'AI Voice Assistant';

  const signInConsoleLabel =
    locale === 'ur'
      ? 'سائن ان / جائزہ کنسول'
      : locale === 'sd'
        ? 'سائن ان / پروفائل'
        : locale === 'ps'
          ? 'ننوتل / پروفایل'
          : locale === 'pa'
            ? 'سائن ان / پروفائل'
            : 'Sign In / Reviewer Console';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 lg:h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6">
          {/* Zone 1: Single-line Brand Logo & Wordmark (links to homepage) */}
          <BrandLogo to={`/${locale}`} brandName={dict.brand.name} variant="header" />

          {/* Zone 2: Desktop Single-Line Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-5 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = isRouteActive(location.pathname, item.path, item.exact);
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  aria-current={active ? 'page' : undefined}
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
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Mobile AI Assistant Shortcut (< md) */}
            <Link
              to={`/${locale}/assistant`}
              aria-label={dict.nav.assistant}
              title={dict.nav.assistant}
              className="inline-flex md:hidden h-10 sm:h-9 min-w-[40px] items-center justify-center gap-1 rounded-lg bg-[var(--accent-primary)] px-2 sm:px-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden min-[410px]:inline">AI</span>
            </Link>

            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={`${searchShortcutLabel} (Ctrl+K)`}
              title={`${searchShortcutLabel} (Ctrl+K)`}
              className="hidden min-[430px]:inline-flex h-10 sm:h-9 min-w-[40px] sm:min-w-0 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap shrink-0"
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
                className="inline-flex h-10 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2 sm:px-2.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap shrink-0"
              >
                <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span className="hidden min-[380px]:inline bidi-isolate">
                  {LOCALE_META[locale].nativeName}
                </span>
                <span className="min-[380px]:hidden font-mono-tabular text-[11px] uppercase">
                  {locale}
                </span>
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
                    className="absolute end-0 mt-2 z-50 w-56 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-lg"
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
                          className={`flex min-h-[42px] sm:min-h-0 w-full items-center justify-between rounded-lg px-3 py-2 text-start text-sm transition-colors ${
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

            {/* Simple / Advanced Mode Toggle (Desktop / Tablet) */}
            <button
              type="button"
              onClick={() => setMode(mode === 'simple' ? 'advanced' : 'simple')}
              aria-label={dict.controls.experienceMode}
              title={mode === 'simple' ? dict.controls.simpleModeDesc : dict.controls.advancedModeDesc}
              className="hidden sm:inline-flex h-9 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap shrink-0"
            >
              {mode === 'simple' ? dict.controls.simpleMode : dict.controls.advancedMode}
            </button>

            {/* Theme Toggle (Hidden only on ultra-narrow <370px where it moves into drawer, shown >=370px) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? dict.controls.lightMode : dict.controls.darkMode}
              className="hidden min-[370px]:inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
              )}
            </button>

            {/* Settings Link (Desktop / Tablet) */}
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
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.menu}
              className="inline-flex xl:hidden h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-main)] hover:bg-[var(--bg-elevated)] shrink-0"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <MobileNavigationDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
        onSwitchLocale={switchLocalePreservingRoute}
        triggerRef={mobileTriggerRef}
        searchLabel={searchShortcutLabel}
        voiceLabel={voiceNavLabel}
        signInConsoleLabel={signInConsoleLabel}
      />

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
