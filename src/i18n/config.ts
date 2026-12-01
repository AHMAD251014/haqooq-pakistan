import type { AnswerLanguage, InputLanguage, SupportedLocale } from '../types/legal';

export interface LocaleMeta {
  code: SupportedLocale;
  nameEnglish: string;
  nativeName: string;
  scriptName: string;
  dir: 'ltr' | 'rtl';
  sampleTagline: string;
}

export const SUPPORTED_LOCALES: SupportedLocale[] = ['en', 'ur', 'sd', 'ps', 'pa'];

export const DEFAULT_LOCALE: SupportedLocale = 'en';

export const LOCALE_META: Record<SupportedLocale, LocaleMeta> = {
  en: {
    code: 'en',
    nameEnglish: 'English',
    nativeName: 'English',
    scriptName: 'Latin',
    dir: 'ltr',
    sampleTagline: 'Know Your Rights. Understand the Law. Take Action.',
  },
  ur: {
    code: 'ur',
    nameEnglish: 'Urdu',
    nativeName: 'اردو',
    scriptName: 'Nastaliq',
    dir: 'rtl',
    sampleTagline: 'اپنے حقوق جانیں، قانون کو سمجھیں اور درست قدم اٹھائیں۔',
  },
  sd: {
    code: 'sd',
    nameEnglish: 'Sindhi',
    nativeName: 'سنڌي',
    scriptName: 'Arabic-Sindhi',
    dir: 'rtl',
    sampleTagline: 'پنهنجا حق ڄاڻو، قانون کي سمجهو ۽ صحيح قدم کڻو.',
  },
  ps: {
    code: 'ps',
    nameEnglish: 'Pashto',
    nativeName: 'پښتو',
    scriptName: 'Pashto-Arabic',
    dir: 'rtl',
    sampleTagline: 'خپل حقونه وپېژنئ، قانون درک کړئ او سم ګام واخلئ.',
  },
  pa: {
    code: 'pa',
    nameEnglish: 'Punjabi (Shahmukhi)',
    nativeName: 'پنجابی (شاہ مکھی)',
    scriptName: 'Shahmukhi',
    dir: 'rtl',
    sampleTagline: 'اپنے حق جانو، قانون نوں سمجھو تے درست قدم چکو۔',
  },
};

export const ANSWER_LANGUAGE_OPTIONS: { code: AnswerLanguage; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ur', label: 'Urdu (Script)', nativeLabel: 'اردو' },
  { code: 'roman_ur', label: 'Roman Urdu', nativeLabel: 'Roman Urdu' },
  { code: 'sd', label: 'Sindhi', nativeLabel: 'سنڌي' },
  { code: 'ps', label: 'Pashto', nativeLabel: 'پښتو' },
  { code: 'pa', label: 'Punjabi (Shahmukhi)', nativeLabel: 'پنجابی' },
];

export const INPUT_LANGUAGE_OPTIONS: { code: InputLanguage; label: string; dir: 'ltr' | 'rtl' | 'auto' }[] = [
  { code: 'auto', label: 'Auto-detect / Mixed', dir: 'auto' },
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ur', label: 'Urdu (اردو)', dir: 'rtl' },
  { code: 'roman_ur', label: 'Roman Urdu', dir: 'ltr' },
  { code: 'roman_pa', label: 'Roman Punjabi', dir: 'ltr' },
  { code: 'sd', label: 'Sindhi (سنڌي)', dir: 'rtl' },
  { code: 'ps', label: 'Pashto (پښتو)', dir: 'rtl' },
  { code: 'pa', label: 'Punjabi Shahmukhi (پنجابی)', dir: 'rtl' },
  { code: 'mixed', label: 'Mixed (Urdu + English)', dir: 'auto' },
];

export function isValidLocale(value: string | undefined): value is SupportedLocale {
  return Boolean(value && SUPPORTED_LOCALES.includes(value as SupportedLocale));
}

export function getLocaleDirection(locale: SupportedLocale): 'ltr' | 'rtl' {
  return LOCALE_META[locale]?.dir ?? 'ltr';
}
