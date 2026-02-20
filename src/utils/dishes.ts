import { supabase } from '../../lib/supabase';
import type { I18nText } from './i18n';

export interface Dish {
  id: string;
  title: string;
  description: string;
  title_i18n?: I18nText;
  description_i18n?: I18nText;
  price: number;
  section: string;
  image: string;
  video?: string;
  allergens?: string[];
}

export interface DishSection {
  name: string;
  items: Dish[];
}

/**
 * Fetches all dishes from Supabase
 */
export async function fetchDishes(): Promise<{ dishes: Dish[]; error: any }> {
  const { data: dishesData, error } = await supabase
    .from('dishes')
    .select('*')
    .filter('disabled', 'is', false)
    .order('section', { ascending: true })
    .order('display_order', { ascending: true })
    .order('title', { ascending: true });

  if (error) {
    console.error('Error fetching dishes from Supabase:', error);
    return { dishes: [], error };
  }

  const dishes = (dishesData ?? []).map((d: any): Dish => ({
    id: d.id,
    title: d.title,
    description: d.description,
    title_i18n: d.title_i18n,
    description_i18n: d.description_i18n,
    // Supabase may return numeric/decimal as string. Ensure it's a number for toFixed(2).
    price: typeof d.price === 'number' ? d.price : parseFloat(d.price ?? '0'),
    section: d.section,
    image: d.image_url,
    video: d.video_url ?? undefined,
    allergens: d.allergens ?? [],
  }));

  return { dishes, error: null };
}

/**
 * Groups dishes by section with custom ordering
 * Priority: Main Dishes, Drinks, Desserts, then rest alphabetically
 */
export function groupDishesBySection(dishes: Dish[]): DishSection[] {
  const sections = Array.from(new Set(dishes.map((d) => d.section)));

  // Custom section ordering: Main Dishes, Drinks, Desserts, then rest alphabetically
  const sectionPriority = ['Starters', 'Main Dishes', 'Drinks', 'Desserts'];
  const sortedSections = sections.sort((a, b) => {
    const aIndex = sectionPriority.indexOf(a);
    const bIndex = sectionPriority.indexOf(b);
    
    // If both are in priority list, sort by priority order
    if (aIndex !== -1 && bIndex !== -1) {
      return aIndex - bIndex;
    }
    // If only a is in priority list, a comes first
    if (aIndex !== -1) return -1;
    // If only b is in priority list, b comes first
    if (bIndex !== -1) return 1;
    // If neither is in priority list, sort alphabetically
    return a.localeCompare(b);
  });

  return sortedSections.map((section) => ({
    name: section,
    items: dishes.filter((d) => d.section === section),
  }));
}
