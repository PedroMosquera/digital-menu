import type { I18nText } from './i18n';

export const ALLERGENS = {
  gluten: {
    en: 'Gluten',
    es: 'Gluten',
    ca: 'Gluten',
  },
  crustaceans: {
    en: 'Crustaceans',
    es: 'Crustáceos',
    ca: 'Crustacis',
  },
  egg: {
    en: 'Egg',
    es: 'Huevo',
    ca: 'Ou',
  },
  fish: {
    en: 'Fish',
    es: 'Pescado',
    ca: 'Peix',
  },
  peanuts: {
    en: 'Peanuts',
    es: 'Cacahuetes',
    ca: 'Cacauets',
  },
  soy: {
    en: 'Soya',
    es: 'Soja',
    ca: 'Soja',
  },
  dairy: {
    en: 'Dairy',
    es: 'Lácteos',
    ca: 'Lactis',
  },
  nuts: {
    en: 'Nuts',
    es: 'Frutos de cáscara',
    ca: 'Fruits secs',
  },
  celery: {
    en: 'Celery',
    es: 'Apio',
    ca: 'Api',
  },
  mustard: {
    en: 'Mustard',
    es: 'Mostaza',
    ca: 'Mostassa',
  },
  sesame: {
    en: 'Sesame',
    es: 'Sésamo',
    ca: 'Sèsam',
  },
  sulfites: {
    en: 'Sulfites',
    es: 'Sulfitos',
    ca: 'Sulfits',
  },
  lupin: {
    en: 'Lupin bean',
    es: 'Altramuces',
    ca: 'Tramús',
  },
  mollusks: {
    en: 'Mollusks',
    es: 'Moluscos',
    ca: 'Mol·luscs',
  },
} as const;

export type AllergenId = keyof typeof ALLERGENS;

export function getAllergenName(allergenId: AllergenId, lang: 'en' | 'es' | 'ca'): string {
  return ALLERGENS[allergenId]?.[lang] || allergenId;
}

export function isValidAllergen(id: string): id is AllergenId {
  return id in ALLERGENS;
}
