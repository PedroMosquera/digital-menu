import { describe, it, expect, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
    supabase: {},
}));

import { groupDishesBySection, type Dish } from '../dishes';

function makeDish(overrides: Partial<Dish> = {}): Dish {
    return {
        id: '1',
        title: 'Test',
        description: 'Desc',
        price: 10,
        section: 'Main Dishes',
        image: '',
        ...overrides,
    };
}

describe('groupDishesBySection', () => {
    it('groups dishes by their section', () => {
        const dishes: Dish[] = [
            makeDish({ id: '1', section: 'Drinks' }),
            makeDish({ id: '2', section: 'Desserts' }),
            makeDish({ id: '3', section: 'Drinks' }),
        ];

        const result = groupDishesBySection(dishes);

        expect(result).toHaveLength(2);
        const drinks = result.find((s) => s.name === 'Drinks');
        expect(drinks?.items).toHaveLength(2);
    });

    it('sorts priority sections before others', () => {
        const dishes: Dish[] = [
            makeDish({ id: '1', section: 'Zeta Section' }),
            makeDish({ id: '2', section: 'Main Dishes' }),
            makeDish({ id: '3', section: 'Desserts' }),
            makeDish({ id: '4', section: 'Starters' }),
        ];

        const result = groupDishesBySection(dishes);
        const names = result.map((s) => s.name);

        expect(names.indexOf('Starters')).toBeLessThan(names.indexOf('Main Dishes'));
        expect(names.indexOf('Main Dishes')).toBeLessThan(names.indexOf('Desserts'));
        expect(names.indexOf('Desserts')).toBeLessThan(names.indexOf('Zeta Section'));
    });

    it('returns empty array for no dishes', () => {
        expect(groupDishesBySection([])).toEqual([]);
    });

    it('uses provided sectionOrder when non-empty', () => {
        const dishes: Dish[] = [
            makeDish({ id: '1', section: 'Desserts' }),
            makeDish({ id: '2', section: 'Cocktails' }),
            makeDish({ id: '3', section: 'Starters' }),
        ];
        const result = groupDishesBySection(dishes, ['Starters', 'Cocktails', 'Desserts']);
        expect(result.map((s) => s.name)).toEqual(['Starters', 'Cocktails', 'Desserts']);
    });

    it('falls back to default priority when sectionOrder is empty', () => {
        const dishes: Dish[] = [
            makeDish({ id: '1', section: 'Desserts' }),
            makeDish({ id: '2', section: 'Main Dishes' }),
        ];
        const result = groupDishesBySection(dishes, []);
        expect(result[0].name).toBe('Main Dishes');
        expect(result[1].name).toBe('Desserts');
    });

    it('places unknown sections after provided order', () => {
        const dishes: Dish[] = [
            makeDish({ id: '1', section: 'Specials' }),
            makeDish({ id: '2', section: 'Starters' }),
        ];
        const result = groupDishesBySection(dishes, ['Starters']);
        expect(result[0].name).toBe('Starters');
        expect(result[1].name).toBe('Specials');
    });
});
