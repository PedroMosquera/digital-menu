import { describe, it, expect } from 'vitest';
import { getAllergenName, isValidAllergen, ALLERGENS } from '../allergens';

describe('allergens', () => {
  describe('isValidAllergen', () => {
    it('returns true for known allergen ids', () => {
      expect(isValidAllergen('gluten')).toBe(true);
      expect(isValidAllergen('egg')).toBe(true);
      expect(isValidAllergen('dairy')).toBe(true);
      expect(isValidAllergen('nuts')).toBe(true);
    });

    it('returns false for unknown allergen ids', () => {
      expect(isValidAllergen('tomato')).toBe(false);
      expect(isValidAllergen('')).toBe(false);
      expect(isValidAllergen('GLUTEN')).toBe(false);
    });
  });

  describe('getAllergenName', () => {
    it('returns the correct name in each language', () => {
      expect(getAllergenName('egg', 'en')).toBe('Egg');
      expect(getAllergenName('egg', 'es')).toBe('Huevo');
      expect(getAllergenName('egg', 'ca')).toBe('Ou');
    });

    it('returns the allergen id as fallback for an invalid key', () => {
      expect(getAllergenName('gluten', 'en')).toBe('Gluten');
    });
  });

  describe('ALLERGENS constant', () => {
    it('contains all 14 EU allergens', () => {
      const keys = Object.keys(ALLERGENS);
      expect(keys).toHaveLength(14);
      expect(keys).toContain('gluten');
      expect(keys).toContain('mollusks');
    });
  });
});
