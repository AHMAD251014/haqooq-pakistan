import { Link } from 'react-router-dom';

export type BrandLogoVariant = 'header' | 'drawer' | 'footer';

interface BrandLogoProps {
  to: string;
  brandName: string;
  variant?: BrandLogoVariant;
  onClick?: () => void;
  className?: string;
}

const BRAND_ALT_TEXT = 'Haqooq Pakistan — Know Your Rights.';

export function BrandLogo({
  to,
  brandName,
  variant = 'header',
  onClick,
  className = '',
}: BrandLogoProps) {
  if (variant === 'footer') {
    return (
      <Link
        to={to}
        onClick={onClick}
        aria-label={BRAND_ALT_TEXT}
        className={`inline-flex items-center rounded-xl transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 dark:bg-white/95 dark:px-3.5 dark:py-2.5 dark:ring-1 dark:ring-white/15 dark:shadow-sm ${className}`}
      >
        <picture className="block shrink-0">
          <source
            srcSet="/assets/branding/haqooq-logo-full-480.webp 1x, /assets/branding/haqooq-logo-full-960.webp 2x"
            type="image/webp"
          />
          <img
            src="/assets/branding/haqooq-logo-full-480.png"
            alt={BRAND_ALT_TEXT}
            width={480}
            height={337}
            loading="lazy"
            decoding="async"
            className="h-24 sm:h-28 w-auto max-w-full object-contain select-none"
          />
        </picture>
      </Link>
    );
  }

  const isDrawer = variant === 'drawer';

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`inline-flex min-w-0 items-center gap-2 sm:gap-2.5 text-[var(--text-main)] shrink-0 ${className}`}
    >
      <span className="inline-flex items-center justify-center rounded-lg px-0.5 py-0.5 dark:bg-white/95 dark:px-1.5 dark:py-0.5 dark:ring-1 dark:ring-white/15 shrink-0">
        <picture className="block shrink-0">
          {!isDrawer && (
            <source
              media="(max-width: 639px)"
              srcSet="/assets/branding/haqooq-emblem-mobile.webp 1x, /assets/branding/haqooq-emblem-desktop.webp 2x"
              type="image/webp"
            />
          )}
          <source
            srcSet="/assets/branding/haqooq-emblem-desktop.webp 1x, /assets/branding/haqooq-emblem-hd.webp 2x"
            type="image/webp"
          />
          <img
            src="/assets/branding/haqooq-emblem-desktop.png"
            alt={BRAND_ALT_TEXT}
            width={136}
            height={96}
            decoding="async"
            fetchPriority={isDrawer ? 'auto' : 'high'}
            className={
              isDrawer
                ? 'h-8 w-auto object-contain select-none'
                : 'h-7 sm:h-9 w-auto object-contain select-none'
            }
          />
        </picture>
      </span>
      <span
        className={
          isDrawer
            ? 'font-display text-base font-bold tracking-tight truncate'
            : 'font-display text-sm sm:text-lg font-bold tracking-tight whitespace-nowrap truncate max-w-[122px] min-[380px]:max-w-[172px] sm:max-w-none'
        }
      >
        {brandName}
      </span>
    </Link>
  );
}
