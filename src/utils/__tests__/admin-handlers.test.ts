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
        expect(getSuccessMessage(urlWith('dish_created=true'))).toBe('dishCreated');
    });

    it('returns message for dish_updated', () => {
        expect(getSuccessMessage(urlWith('dish_updated=true'))).toBe('dishUpdated');
    });

    it('returns message for dish_deleted', () => {
        expect(getSuccessMessage(urlWith('dish_deleted=true'))).toBe('dishDeleted');
    });

    it('returns message for settings_updated', () => {
        expect(getSuccessMessage(urlWith('settings_updated=true'))).toBe('settingsUpdated');
    });

    it('returns empty string when no success param is present', () => {
        expect(getSuccessMessage(urlWith(''))).toBe('');
    });
});
