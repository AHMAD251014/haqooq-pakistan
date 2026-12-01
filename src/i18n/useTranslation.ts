import en from './dictionaries/en.json';
import ur from './dictionaries/ur.json';
import sd from './dictionaries/sd.json';
import ps from './dictionaries/ps.json';
import pa from './dictionaries/pa.json';
import type { SupportedLocale } from '../types/legal';

export type Dictionary = typeof en;

const DICTIONARIES: Record<SupportedLocale, Dictionary> = {
  en,
  ur: ur as Dictionary,
  sd: sd as Dictionary,
  ps: ps as Dictionary,
  pa: pa as Dictionary,
};

export function getDictionary(locale: SupportedLocale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}

/**
 * Safely resolves dot-delimited translation keys and warns in dev if a key is missing.
 */
export function resolveKey(dict: Dictionary, path: string): string {
  const parts = path.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      if (import.meta.env.DEV) {
        console.warn(`[i18n] Missing translation key: "${path}"`);
      }
      return `[Missing: ${path}]`;
    }
  }
  return typeof current === 'string' ? current : `[Invalid key: ${path}]`;
}
