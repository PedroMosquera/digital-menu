import { describe, it, expect } from 'vitest';
import { getAdminTranslation, ADMIN_TRANSLATIONS } from '../admin-i18n';

describe('getAdminTranslation', () => {
    it('returns English translations', () => {
        expect(getAdminTranslation('en', 'addNewDish')).toBe('Add New Dish');
        expect(getAdminTranslation('en', 'cancelButton')).toBe('Cancel');
    });

    it('returns Spanish translations', () => {
        expect(getAdminTranslation('es', 'addNewDish')).toBe('Añadir Nuevo Plato');
    });

    it('returns Catalan translations', () => {
        expect(getAdminTranslation('ca', 'addNewDish')).toBe('Afegir Nou Plat');
    });

    it('covers all keys across all languages', () => {
        const keys = Object.keys(ADMIN_TRANSLATIONS.en) as (keyof typeof ADMIN_TRANSLATIONS.en)[];

        for (const key of keys) {
            expect(getAdminTranslation('en', key)).toBeTruthy();
            expect(getAdminTranslation('es', key)).toBeTruthy();
            expect(getAdminTranslation('ca', key)).toBeTruthy();
        }
    });
});
