import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getDictionary, type Dictionary } from '../i18n/useTranslation';
import { getLocaleDirection } from '../i18n/config';
import type {
  AnswerLanguage,
  ExperienceMode,
  InputLanguage,
  JurisdictionId,
  SupportedLocale,
  TextSizeSetting,
} from '../types/legal';

interface AppSettingsContextValue {
  locale: SupportedLocale;
  dir: 'ltr' | 'rtl';
  dict: Dictionary;
  answerLanguage: AnswerLanguage;
  setAnswerLanguage: (lang: AnswerLanguage) => void;
  inputLanguage: InputLanguage;
  setInputLanguage: (lang: InputLanguage) => void;
  mode: ExperienceMode;
  setMode: (mode: ExperienceMode) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  jurisdiction: JurisdictionId;
  setJurisdiction: (j: JurisdictionId) => void;
  cityOrDistrict: string;
  setCityOrDistrict: (city: string) => void;
  textSize: TextSizeSetting;
  setTextSize: (size: TextSizeSetting) => void;
  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;
}

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

interface AppSettingsProviderProps {
  locale: SupportedLocale;
  children: React.ReactNode;
}

const THEME_STORAGE_KEY = 'haqooq_pk_theme';

export function AppSettingsProvider({ locale, children }: AppSettingsProviderProps) {
  const [answerLanguage, setAnswerLanguage] = useState<AnswerLanguage>(locale);
  const [inputLanguage, setInputLanguage] = useState<InputLanguage>('auto');
  const [mode, setMode] = useState<ExperienceMode>('simple');
  const [jurisdiction, setJurisdiction] = useState<JurisdictionId>('federal');
  const [cityOrDistrict, setCityOrDistrict] = useState<string>('');
  const [textSize, setTextSize] = useState<TextSizeSetting>('normal');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light';
  });

  const dir = getLocaleDirection(locale);
  const dict = useMemo(() => getDictionary(locale), [locale]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
  }, [locale, dir]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
  }, [textSize]);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? 'true' : 'false';
  }, [reducedMotion]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const value = useMemo<AppSettingsContextValue>(
    () => ({
      locale,
      dir,
      dict,
      answerLanguage,
      setAnswerLanguage,
      inputLanguage,
      setInputLanguage,
      mode,
      setMode,
      theme,
      setTheme,
      toggleTheme,
      jurisdiction,
      setJurisdiction,
      cityOrDistrict,
      setCityOrDistrict,
      textSize,
      setTextSize,
      reducedMotion,
      setReducedMotion,
    }),
    [
      locale,
      dir,
      dict,
      answerLanguage,
      inputLanguage,
      mode,
      theme,
      jurisdiction,
      cityOrDistrict,
      textSize,
      reducedMotion,
    ]
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings(): AppSettingsContextValue {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) {
    throw new Error('useAppSettings must be used inside AppSettingsProvider');
  }
  return ctx;
}
