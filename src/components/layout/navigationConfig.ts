import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Building2,
  Compass,
  FileCheck2,
  FileText,
  Home,
  Info,
  Mail,
  MessageSquare,
  Scale,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import type { Dictionary } from '../../i18n/useTranslation';
import type { SupportedLocale } from '../../types/legal';

export interface NavRouteItem {
  id: string;
  path: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export function getPrimaryNavItems(locale: SupportedLocale, dict: Dictionary): NavRouteItem[] {
  return [
    { id: 'home', path: `/${locale}`, label: dict.nav.home, icon: Home, exact: true },
    { id: 'assistant', path: `/${locale}/assistant`, label: dict.nav.assistant, icon: MessageSquare },
    { id: 'rights', path: `/${locale}/rights`, label: dict.nav.rights, icon: Scale },
    { id: 'law-library', path: `/${locale}/law-library`, label: dict.nav.lawLibrary, icon: BookOpen },
    { id: 'action-center', path: `/${locale}/action-center`, label: dict.nav.actionCenter, icon: Compass },
    {
      id: 'complaint-authorities',
      path: `/${locale}/complaint-authorities`,
      label: dict.nav.findAuthority,
      icon: Building2,
    },
  ];
}

export function getSecondaryNavItems(
  locale: SupportedLocale,
  dict: Dictionary,
  signInConsoleLabel: string
): NavRouteItem[] {
  return [
    {
      id: 'complaint-guide',
      path: `/${locale}/complaint-guide`,
      label: dict.nav.complaintGuide,
      icon: FileCheck2,
    },
    { id: 'documents', path: `/${locale}/documents`, label: dict.nav.documents, icon: FileText },
    { id: 'about', path: `/${locale}/about`, label: dict.nav.about, icon: Info },
    { id: 'contact', path: `/${locale}/contact`, label: dict.nav.contact, icon: Mail },
    { id: 'settings', path: `/${locale}/settings`, label: dict.nav.settings, icon: Settings },
    { id: 'admin', path: `/${locale}/admin`, label: signInConsoleLabel, icon: ShieldCheck },
  ];
}

export function isRouteActive(pathname: string, path: string, exact?: boolean): boolean {
  if (exact) {
    return pathname === path || pathname === `${path}/`;
  }
  return pathname.startsWith(path);
}
