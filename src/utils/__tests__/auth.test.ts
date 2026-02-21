import { describe, it, expect, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
    supabase: {},
}));

import { getUserRole, canCreateDishes, canEditDishes, canEditMedia } from '../auth';
import type { User } from '@supabase/supabase-js';

function fakeUser(metadata: Record<string, boolean> = {}): User {
    return { user_metadata: metadata } as unknown as User;
}

describe('getUserRole', () => {
    it('returns null for null user', () => {
        expect(getUserRole(null)).toBeNull();
    });

    it('returns admin when is_admin is true', () => {
        expect(getUserRole(fakeUser({ is_admin: true }))).toBe('admin');
    });

    it('returns client when is_client is true', () => {
        expect(getUserRole(fakeUser({ is_client: true }))).toBe('client');
    });

    it('returns null when no role flags are set', () => {
        expect(getUserRole(fakeUser())).toBeNull();
    });

    it('prefers admin over client when both are set', () => {
        expect(getUserRole(fakeUser({ is_admin: true, is_client: true }))).toBe('admin');
    });
});

describe('canCreateDishes', () => {
    it('returns true for admin', () => {
        expect(canCreateDishes(fakeUser({ is_admin: true }))).toBe(true);
    });

    it('returns false for client', () => {
        expect(canCreateDishes(fakeUser({ is_client: true }))).toBe(false);
    });

    it('returns false for null', () => {
        expect(canCreateDishes(null)).toBe(false);
    });
});

describe('canEditDishes', () => {
    it('returns true for admin', () => {
        expect(canEditDishes(fakeUser({ is_admin: true }))).toBe(true);
    });

    it('returns true for client', () => {
        expect(canEditDishes(fakeUser({ is_client: true }))).toBe(true);
    });

    it('returns false for null', () => {
        expect(canEditDishes(null)).toBe(false);
    });
});

describe('canEditMedia', () => {
    it('returns true only for admin', () => {
        expect(canEditMedia(fakeUser({ is_admin: true }))).toBe(true);
    });

    it('returns false for client', () => {
        expect(canEditMedia(fakeUser({ is_client: true }))).toBe(false);
    });
});
