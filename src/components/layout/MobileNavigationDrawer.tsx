import { useEffect, useRef, type RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Globe, Mic, Moon, Search, Sun, X } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { useVoiceAssistant } from '../../context/VoiceAssistantContext';
import { LOCALE_META, SUPPORTED_LOCALES } from '../../i18n/config';
import type { SupportedLocale } from '../../types/legal';
import { BrandLogo } from '../shared/BrandLogo';
import { VoiceAssistantButton } from '../voice/VoiceAssistantButton';
import {
  getPrimaryNavItems,
  getSecondaryNavItems,
  isRouteActive,
} from './navigationConfig';

interface MobileNavigationDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  onSwitchLocale: (nextLocale: SupportedLocale) => void;
  triggerRef?: RefObject<HTMLButtonElement | null>;
  searchLabel: string;
  voiceLabel: string;
  signInConsoleLabel: string;
}

export function MobileNavigationDrawer({
  open,
  onClose,
  onOpenSearch,
  onSwitchLocale,
  triggerRef,
  searchLabel,
  voiceLabel,
  signInConsoleLabel,
}: MobileNavigationDrawerProps) {
  const { locale, dir, dict, theme, toggleTheme, mode, setMode, reducedMotion } =
    useAppSettings();
  const { openVoiceAssistant } = useVoiceAssistant();
  const location = useLocation();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const primaryNavItems = getPrimaryNavItems(locale, dict);
  const secondaryNavItems = getSecondaryNavItems(locale, dict, signInConsoleLabel);

  // Lock background page scroll while drawer is mounted & open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Manage keyboard Escape dismissal + accessible focus handoff
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const frame = window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.cancelAnimationFrame(frame);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef?.current?.focus();
    }
  }, [open, onClose, triggerRef]);

  const slideOffset = dir === 'rtl' ? '100%' : '-100%';
  const drawerTransition = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 360, damping: 36, mass: 0.9 };
  const backdropTransition = reducedMotion ? { duration: 0 } : { duration: 0.2 };

  return (
    <AnimatePresence>
      {open && (
        <div
          id="mobile-navigation-drawer"
          className="fixed inset-0 z-50 xl:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={dict.nav.menu}
        >
          {/* Dimmed Scrim Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={backdropTransition}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Slide-Out Drawer Surface */}
          <motion.aside
            initial={{ x: slideOffset }}
            animate={{ x: 0 }}
            exit={{ x: slideOffset }}
            transition={drawerTransition}
            className="relative z-10 flex h-[100dvh] w-80 max-w-[88vw] flex-col border-e border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Drawer Brand & Close Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5 shrink-0">
              <BrandLogo
                to={`/${locale}`}
                brandName={dict.brand.name}
                variant="drawer"
                onClick={onClose}
              />

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={dict.nav.closeMenu}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Drawer Content */}
            <div className="flex-1 overflow-y-auto px-4 py-4 pb-safe space-y-5">
              {/* Quick Search Trigger */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Search className="h-4 w-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span>{searchLabel}</span>
              </button>

              {/* Primary Navigation (consistent with Desktop top nav bar) */}
              <nav aria-label="Mobile navigation" className="space-y-4">
                <div className="flex flex-col gap-1">
                  {primaryNavItems.map((item) => {
                    const active = isRouteActive(location.pathname, item.path, item.exact);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.id}
                        to={item.path}
                        onClick={onClose}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
                            : 'text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openVoiceAssistant();
                    }}
                    className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-medium text-[var(--accent-primary)] hover:bg-[var(--accent-subtle)] transition-colors"
                  >
                    <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{voiceLabel}</span>
                  </button>
                </div>

                {/* Secondary Citizen Tools & Governance Links */}
                <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col gap-1">
                  {secondaryNavItems.map((item) => {
                    const active = isRouteActive(location.pathname, item.path, item.exact);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.id}
                        to={item.path}
                        onClick={onClose}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
                            : 'text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </nav>

              {/* Language, Mode, Theme & Primary Actions */}
              <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-col gap-3">
                {/* Language Switcher */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                    <span>{dict.controls.websiteLanguage}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SUPPORTED_LOCALES.map((code) => {
                      const meta = LOCALE_META[code];
                      const selected = code === locale;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => onSwitchLocale(code)}
                          aria-pressed={selected}
                          className={`min-h-[38px] rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                            selected
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
                          }`}
                        >
                          <span className="bidi-isolate">{meta.nativeName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Simple / Advanced Experience Mode */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {dict.controls.experienceMode}
                  </span>
                  <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-1">
                    <button
                      type="button"
                      onClick={() => setMode('simple')}
                      className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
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
                      className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        mode === 'advanced'
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {dict.controls.advancedMode}
                    </button>
                  </div>
                </div>

                {/* Light / Dark Theme Toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
                >
                  <span>{dict.controls.theme}</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-primary)]">
                    {theme === 'dark' ? (
                      <>
                        <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                        <span>{dict.controls.lightMode}</span>
                      </>
                    ) : (
                      <>
                        <Moon className="h-4 w-4" aria-hidden="true" />
                        <span>{dict.controls.darkMode}</span>
                      </>
                    )}
                  </span>
                </button>

                <VoiceAssistantButton
                  variant="secondary"
                  className="w-full"
                  onTriggerBeforeOpen={onClose}
                />

                <Link
                  to={`/${locale}/assistant`}
                  onClick={onClose}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors"
                >
                  {dict.hero.primaryCta}
                </Link>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
