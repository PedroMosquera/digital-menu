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

export function setCurrentLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  
  if (!isValidLanguage(lang)) {
    console.warn(`Invalid language: ${lang}. Using default.`);
    lang = DEFAULT_LANGUAGE;
  }
  
  localStorage.setItem(STORAGE_KEY, lang);
  window.dispatchEvent(new CustomEvent('languagechange', { detail: { language: lang } }));
}

export function isValidLanguage(lang: string): lang is Language {
  return ['en', 'es', 'ca'].includes(lang);
}

export function getTranslation(i18nText: I18nText | null | undefined, fallback: string = ''): string {
  if (!i18nText) return fallback;
  
  const lang = getCurrentLanguage();
  return i18nText[lang] || i18nText.en || '';
}

export function createEmptyI18n(): I18nText {
  return {
    en: '',
    es: '',
    ca: '',
  };
}

export function isEmptyI18n(i18nText: I18nText | null | undefined): boolean {
  if (!i18nText) return true;
  return !i18nText.en && !i18nText.es && !i18nText.ca;
}

// Section name translations for public menu
export const SECTION_TRANSLATIONS: Record<string, I18nText> = {
  'Starters': {
    en: 'Starters',
    es: 'Entrantes',
    ca: 'Entrants',
  },
  'Main Dishes': {
    en: 'Main Dishes',
    es: 'Platos Principales',
    ca: 'Plats Principals',
  },
  'Drinks': {
    en: 'Drinks',
    es: 'Bebidas',
    ca: 'Begudes',
  },
  'Desserts': {
    en: 'Desserts',
    es: 'Postres',
    ca: 'Postres',
  },
  'Appetizers': {
    en: 'Appetizers',
    es: 'Aperitivos',
    ca: 'Aperitius',
  },
};

export const UI_TRANSLATIONS: Record<string, I18nText> = {
  'loading': {
    en: 'Loading...',
    es: 'Cargando...',
    ca: 'Carregant...',
  },
  'tap_for_description': {
    en: 'tap for full description',
    es: 'toca para ver descripción',
    ca: 'toca per veure descripció',
  },
  'failed_to_load_video': {
    en: 'Failed to load video',
    es: 'Error al cargar el vídeo',
    ca: 'Error en carregar el vídeo',
  },
  'retry': {
    en: 'Retry',
    es: 'Reintentar',
    ca: 'Tornar a intentar',
  },
};

export function getUITranslation(key: string): string {
  const lang = getCurrentLanguage();
  const entry = UI_TRANSLATIONS[key];
  if (!entry) return key;
  return entry[lang] || entry.en;
}

/**
 * Get translated section name
 */
export function getSectionTranslation(sectionName: string): string {
  const translations = SECTION_TRANSLATIONS[sectionName];
  if (!translations) return sectionName;
  
  const lang = getCurrentLanguage();
  return translations[lang] || translations.en || sectionName;
}
