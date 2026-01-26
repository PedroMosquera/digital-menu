import { supabase } from '../../lib/supabase';

export interface MenuSettings {
  restaurantName: string;
  showPrices: boolean;
  googleReviewUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
}

const DEFAULT_MENU_SETTINGS: MenuSettings = {
  restaurantName: 'Restaurant',
  showPrices: true,
  googleReviewUrl: '',
  instagramUrl: '',
  facebookUrl: '',
  tiktokUrl: '',
};

function normalizeString(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim();
}

export async function fetchMenuSettings(): Promise<{ settings: MenuSettings; error: any }> {
  const { data, error } = await supabase
    .from('menu_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error || !data) {
    return { settings: DEFAULT_MENU_SETTINGS, error };
  }

  const settings: MenuSettings = {
    restaurantName: normalizeString(data.restaurant_name) || DEFAULT_MENU_SETTINGS.restaurantName,
    showPrices: typeof data.show_prices === 'boolean' ? data.show_prices : DEFAULT_MENU_SETTINGS.showPrices,
    googleReviewUrl: normalizeString(data.google_review_url),
    instagramUrl: normalizeString(data.instagram_url),
    facebookUrl: normalizeString(data.facebook_url),
    tiktokUrl: normalizeString(data.tiktok_url),
  };

  return { settings, error: null };
}

export async function upsertMenuSettings(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const restaurantName = normalizeString(formData.get('restaurant_name'));
  const showPricesRaw = formData.get('show_prices');
  const showPrices = showPricesRaw === 'true' || showPricesRaw === 'on';

  const payload = {
    id: 1,
    restaurant_name: restaurantName,
    show_prices: showPrices,
    google_review_url: normalizeString(formData.get('google_review_url')),
    instagram_url: normalizeString(formData.get('instagram_url')),
    facebook_url: normalizeString(formData.get('facebook_url')),
    tiktok_url: normalizeString(formData.get('tiktok_url')),
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from('menu_settings')
    .upsert(payload, { onConflict: 'id' });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
