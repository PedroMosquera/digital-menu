import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  isValidLanguage,
  createEmptyI18n,
  isEmptyI18n,
  getTranslation,
  detectBrowserLanguage,
  getCurrentLanguage,
  setCurrentLanguage,
  type Language,
  type I18nText,
} from '../i18n';

describe('i18n utilities', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('navigator', { language: 'en-US' });
  });

  describe('isValidLanguage', () => {
    it('returns true for valid languages', () => {
      expect(isValidLanguage('en')).toBe(true);
      expect(isValidLanguage('es')).toBe(true);
      expect(isValidLanguage('ca')).toBe(true);
    });

    it('returns false for invalid languages', () => {
      expect(isValidLanguage('fr')).toBe(false);
      expect(isValidLanguage('de')).toBe(false);
      expect(isValidLanguage('')).toBe(false);
    });
  });

  describe('createEmptyI18n', () => {
    it('returns object with empty strings for all languages', () => {
      const result = createEmptyI18n();
      
      expect(result).toEqual({
        en: '',
        es: '',
        ca: '',
      });
    });
  });

  describe('isEmptyI18n', () => {
    it('returns true for null or undefined', () => {
      expect(isEmptyI18n(null)).toBe(true);
      expect(isEmptyI18n(undefined)).toBe(true);
    });

    it('returns true when all fields are empty', () => {
      const empty: I18nText = { en: '', es: '', ca: '' };
      expect(isEmptyI18n(empty)).toBe(true);
    });

    it('returns false when any field has content', () => {
      expect(isEmptyI18n({ en: 'text', es: '', ca: '' })).toBe(false);
      expect(isEmptyI18n({ en: '', es: 'texto', ca: '' })).toBe(false);
      expect(isEmptyI18n({ en: '', es: '', ca: 'text' })).toBe(false);
    });
  });

  describe('detectBrowserLanguage', () => {
    it('detects Spanish from browser language', () => {
      vi.stubGlobal('navigator', { language: 'es-ES' });
      expect(detectBrowserLanguage()).toBe('es');
    });

    it('detects Catalan from browser language', () => {
      vi.stubGlobal('navigator', { language: 'ca-ES' });
      expect(detectBrowserLanguage()).toBe('ca');
    });

    it('detects English from browser language', () => {
      vi.stubGlobal('navigator', { language: 'en-US' });
      expect(detectBrowserLanguage()).toBe('en');
    });

    it('defaults to English for unsupported languages', () => {
      vi.stubGlobal('navigator', { language: 'fr-FR' });
      expect(detectBrowserLanguage()).toBe('en');
    });
  });

  describe('getCurrentLanguage', () => {
    it('returns stored language from localStorage', () => {
      localStorage.setItem('menu-language', 'es');
      expect(getCurrentLanguage()).toBe('es');
    });

    it('returns detected language when no stored value', () => {
      vi.stubGlobal('navigator', { language: 'ca-ES' });
      const result = getCurrentLanguage();
      
      expect(result).toBe('ca');
      expect(localStorage.getItem('menu-language')).toBe('ca');
    });

    it('falls back to detected language for invalid stored value', () => {
      localStorage.setItem('menu-language', 'invalid');
      vi.stubGlobal('navigator', { language: 'es-ES' });
      
      expect(getCurrentLanguage()).toBe('es');
    });
  });

  describe('setCurrentLanguage', () => {
    it('stores language in localStorage', () => {
      setCurrentLanguage('es');
      expect(localStorage.getItem('menu-language')).toBe('es');
    });

    it('dispatches languagechange event', () => {
      const eventSpy = vi.fn();
      window.addEventListener('languagechange', eventSpy);
      
      setCurrentLanguage('ca');
      
      expect(eventSpy).toHaveBeenCalled();
    });

    it('falls back to default for invalid language', () => {
      setCurrentLanguage('invalid' as Language);
      expect(localStorage.getItem('menu-language')).toBe('en');
    });
  });

  describe('getTranslation', () => {
    beforeEach(() => {
      localStorage.setItem('menu-language', 'es');
    });

    it('returns translation for current language', () => {
      const text: I18nText = {
        en: 'Hello',
        es: 'Hola',
        ca: 'Hola',
      };
      
      expect(getTranslation(text)).toBe('Hola');
    });

    it('falls back to English when current language missing', () => {
      const text: I18nText = {
        en: 'Hello',
        es: '',
        ca: '',
      };
      
      expect(getTranslation(text)).toBe('Hello');
    });

    it('returns fallback for null text', () => {
      expect(getTranslation(null, 'fallback')).toBe('fallback');
    });

    it('returns empty string when no fallback provided', () => {
      expect(getTranslation(null)).toBe('');
    });
  });
});
