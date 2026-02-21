import { describe, it, expect, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
    supabase: {},
}));

import { getSuccessMessage } from '../admin-handlers';

describe('getSuccessMessage', () => {
    function urlWith(params: string): URL {
        return new URL(`https://example.com/admin?${params}`);
    }

    it('returns message for dish_created', () => {
        expect(getSuccessMessage(urlWith('dish_created=true'))).toBe('Dish created successfully!');
    });

    it('returns message for dish_updated', () => {
        expect(getSuccessMessage(urlWith('dish_updated=true'))).toBe('Dish updated successfully!');
    });

    it('returns message for dish_deleted', () => {
        expect(getSuccessMessage(urlWith('dish_deleted=true'))).toBe('Dish deleted successfully!');
    });

    it('returns message for settings_updated', () => {
        expect(getSuccessMessage(urlWith('settings_updated=true'))).toBe('Menu settings updated successfully!');
    });

    it('returns empty string when no success param is present', () => {
        expect(getSuccessMessage(urlWith(''))).toBe('');
    });
});
