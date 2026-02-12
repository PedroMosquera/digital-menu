// Internationalization utilities for multi-language support

export type Language = 'en' | 'es' | 'ca';

export interface I18nText {
  en: string;
  es: string;
  ca: string;
}

export const LANGUAGES = {
  en: 'English',
  es: 'Español',
  ca: 'Català',
} as const;

export const LANGUAGE_LABELS = {
  en: 'EN',
  es: 'ES',
  ca: 'CA',
} as const;

const STORAGE_KEY = 'menu-language';
const DEFAULT_LANGUAGE: Language = 'en';

/**
 * Detect browser language and map to supported languages
 */
export function detectBrowserLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;

  const browserLang = navigator.language.toLowerCase();
  
  if (browserLang.startsWith('es')) return 'es';
  if (browserLang.startsWith('ca')) return 'ca';
  if (browserLang.startsWith('en')) return 'en';
  
  return DEFAULT_LANGUAGE;
}

/**
 * Get current language from localStorage or browser detection
 */
export function getCurrentLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;

  const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
  if (stored && isValidLanguage(stored)) {
    return stored;
  }

  const detected = detectBrowserLanguage();
  localStorage.setItem(STORAGE_KEY, detected);
  return detected;
}

/**
 * Set current language and persist to localStorage
 */
export function setCurrentLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  
  if (!isValidLanguage(lang)) {
    console.warn(`Invalid language: ${lang}. Using default.`);
    lang = DEFAULT_LANGUAGE;
  }
  
  localStorage.setItem(STORAGE_KEY, lang);
  
  // Dispatch custom event for components to react to language change
  window.dispatchEvent(new CustomEvent('languagechange', { detail: { language: lang } }));
}

/**
 * Validate if a string is a supported language
 */
export function isValidLanguage(lang: string): lang is Language {
  return lang === 'en' || lang === 'es' || lang === 'ca';
}

/**
 * Get translated text for current language
 */
export function getTranslation(i18nText: I18nText | null | undefined, fallback: string = ''): string {
  if (!i18nText) return fallback;
  
  const lang = getCurrentLanguage();
  return i18nText[lang] || i18nText.en || fallback;
}

/**
 * Create empty i18n text object
 */
export function createEmptyI18n(): I18nText {
  return {
    en: '',
    es: '',
    ca: '',
  };
}

/**
 * Check if all translations are empty
 */
export function isEmptyI18n(i18nText: I18nText | null | undefined): boolean {
  if (!i18nText) return true;
  return !i18nText.en && !i18nText.es && !i18nText.ca;
}
