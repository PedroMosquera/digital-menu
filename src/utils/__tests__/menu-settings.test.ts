import { describe, it, expect, vi } from 'vitest';

const mockMaybeSingle = vi.fn();

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: mockMaybeSingle,
        })),
      })),
    })),
  },
}));

import { fetchMenuSettings } from '../menu-settings';

describe('fetchMenuSettings', () => {
  it('returns empty menuType and sections when row is null', async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });
    const { settings } = await fetchMenuSettings();
    expect(settings.menuType).toBe('');
    expect(settings.sections).toEqual([]);
  });

  it('returns menuType from db row', async () => {
    mockMaybeSingle.mockResolvedValue({
      data: {
        restaurant_name: 'Test',
        show_prices: true,
        menu_type: 'DINNER',
        sections: ['Starters', 'Mains'],
        google_review_url: '',
        instagram_url: '',
        facebook_url: '',
        tiktok_url: '',
      },
      error: null,
    });
    const { settings } = await fetchMenuSettings();
    expect(settings.menuType).toBe('DINNER');
    expect(settings.sections).toEqual(['Starters', 'Mains']);
  });

  it('returns empty array when sections is not an array', async () => {
    mockMaybeSingle.mockResolvedValue({
      data: {
        restaurant_name: 'Test',
        show_prices: true,
        menu_type: '',
        sections: null,
        google_review_url: '',
        instagram_url: '',
        facebook_url: '',
        tiktok_url: '',
      },
      error: null,
    });
    const { settings } = await fetchMenuSettings();
    expect(settings.sections).toEqual([]);
  });
});
