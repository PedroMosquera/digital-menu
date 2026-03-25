import { supabase } from '../../lib/supabase';
import { getAuthenticatedUser, getUserRole, canCreateDishes, canEditMedia, uploadFile, deleteFile } from './auth';
import type { I18nText } from './i18n';

export interface AdminDish {
  id: string;
  title: string;
  description: string;
  title_i18n?: I18nText;
  description_i18n?: I18nText;
  price: number;
  section: string;
  disabled: boolean;
  image: string;
  video?: string;
  image_url: string;
  video_url: string;
  allergens?: string[];
}

export interface FormProcessingResult {
  success: boolean;
  redirectUrl?: string;
  error?: string;
}

export async function processCreateDish(formData: FormData): Promise<FormProcessingResult> {
  // SERVER-SIDE AUTHORIZATION: Only admins can create dishes
  const user = await getAuthenticatedUser();
  if (!canCreateDishes(user)) {
    return { success: false, error: 'Unauthorized: Only admins can create dishes' };
  }

  const price = parseFloat(formData.get('price') as string);
  const section = formData.get('section') as string;
  const disabled = formData.get('disabled') != null;
  const imageFile = formData.get('image') as File;
  const videoFile = formData.get('video') as File;

  const titleEn = (formData.get('title_en') as string) || '';
  const titleEs = (formData.get('title_es') as string) || '';
  const titleCa = (formData.get('title_ca') as string) || '';
  const descEn = (formData.get('description_en') as string) || '';
  const descEs = (formData.get('description_es') as string) || '';
  const descCa = (formData.get('description_ca') as string) || '';

  const hasLangFields = !!(titleEn || titleEs || titleCa);

  const title = titleEn || (formData.get('title') as string) || '';
  const description = descEn || (formData.get('description') as string) || '';

  let title_i18n: I18nText | undefined;
  let description_i18n: I18nText | undefined;

  if (hasLangFields) {
    title_i18n = { en: titleEn, es: titleEs, ca: titleCa };
    description_i18n = { en: descEn, es: descEs, ca: descCa };
  } else {
    const titleI18nStr = formData.get('title_i18n') as string;
    const descriptionI18nStr = formData.get('description_i18n') as string;
    try {
      if (titleI18nStr) title_i18n = JSON.parse(titleI18nStr);
      if (descriptionI18nStr) description_i18n = JSON.parse(descriptionI18nStr);
    } catch (e) {
      return { success: false, error: 'Invalid translation data format' };
    }
  }

  const allergenCheckboxValues = formData.getAll('allergen_checkbox') as string[];
  let allergens: string[];
  if (allergenCheckboxValues.length > 0) {
    allergens = allergenCheckboxValues;
  } else {
    const allergensJson = formData.get('allergens') as string;
    try {
      allergens = allergensJson ? JSON.parse(allergensJson) : [];
    } catch {
      allergens = [];
    }
  }

  if (!title || !description || isNaN(price) || !section) {
    return { success: false, error: 'Please fill in all required fields' };
  }

  try {
    let image_url = '';
    let video_url = '';

    if (imageFile && imageFile.size > 0) {
      const imageResult = await uploadFile(imageFile, 'images');
      if (imageResult.error) {
        return { success: false, error: `Image upload failed: ${imageResult.error}` };
      }
      image_url = imageResult.url!;
    }

    if (videoFile && videoFile.size > 0) {
      try {
        const videoResult = await uploadFile(videoFile, 'videos');
        
        if (videoResult.error) {
          if (image_url) {
            await deleteFile(image_url);
          }
          return { success: false, error: `Video upload failed: ${videoResult.error}` };
        }
        video_url = videoResult.url!;
      } catch (videoError) {
        if (image_url) {
          await deleteFile(image_url);
        }
        return { success: false, error: `Video upload exception: ${videoError}` };
      }
    }

    const dishData = {
      id: crypto.randomUUID(),
      title,
      description,
      title_i18n,
      description_i18n,
      price,
      section,
      disabled,
      image_url,
      video_url,
      allergens,
    };

    const { error: insertError } = await supabase
      .from('dishes')
      .insert(dishData);

    if (insertError) {
      if (image_url) await deleteFile(image_url);
      if (video_url) await deleteFile(video_url);
      return { success: false, error: `Failed to create dish: ${insertError.message}` };
    }

    return { success: true, redirectUrl: '/admin?dish_created=true' };
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred during creation' };
  }
}

export async function processUpdateDish(formData: FormData): Promise<FormProcessingResult> {
  // SERVER-SIDE AUTHORIZATION: Check user permissions
  const user = await getAuthenticatedUser();
  const userRole = getUserRole(user);
  
  if (!userRole) {
    return { success: false, error: 'Unauthorized: Login required' };
  }

  const id = formData.get('id') as string;
  const price = parseFloat(formData.get('price') as string);
  const section = formData.get('section') as string;
  const disabled = formData.get('disabled') != null;
  const imageFile = formData.get('image') as File;
  const videoFile = formData.get('video') as File;

  // Read language-specific fields submitted directly from admin form.
  // Fall back to legacy hidden fields for the client form.
  const titleEn = (formData.get('title_en') as string) || '';
  const titleEs = (formData.get('title_es') as string) || '';
  const titleCa = (formData.get('title_ca') as string) || '';
  const descEn = (formData.get('description_en') as string) || '';
  const descEs = (formData.get('description_es') as string) || '';
  const descCa = (formData.get('description_ca') as string) || '';

  const hasLangFields = !!(titleEn || titleEs || titleCa);

  const title = titleEn || (formData.get('title') as string) || '';
  const description = descEn || (formData.get('description') as string) || '';

  let title_i18n: I18nText | undefined;
  let description_i18n: I18nText | undefined;

  if (hasLangFields) {
    title_i18n = { en: titleEn, es: titleEs, ca: titleCa };
    description_i18n = { en: descEn, es: descEs, ca: descCa };
  } else {
    const titleI18nStr = formData.get('title_i18n') as string;
    const descriptionI18nStr = formData.get('description_i18n') as string;
    try {
      if (titleI18nStr) title_i18n = JSON.parse(titleI18nStr);
      if (descriptionI18nStr) description_i18n = JSON.parse(descriptionI18nStr);
    } catch (e) {
      return { success: false, error: 'Invalid translation data format' };
    }
  }

  // Read allergens from individual checkboxes if present; else fall back to JSON field.
  const allergenCheckboxValues = formData.getAll('allergen_checkbox') as string[];
  let allergens: string[];
  if (allergenCheckboxValues.length > 0) {
    allergens = allergenCheckboxValues;
  } else {
    const allergensJson = formData.get('allergens') as string;
    try {
      allergens = allergensJson ? JSON.parse(allergensJson) : [];
    } catch {
      allergens = [];
    }
  }

  if (!title || !description || isNaN(price) || !section) {
    return { success: false, error: 'Please fill in all required fields' };
  }

  try {
    let image_url = '';
    let video_url = '';
    
    // SECURITY: Non-admin users cannot modify media URLs
    // Fetch existing URLs from database to prevent tampering
    if (!canEditMedia(user)) {
      const { data: existingDish, error: fetchError } = await supabase
        .from('dishes')
        .select('image_url, video_url')
        .eq('id', id)
        .single();
      
      if (fetchError || !existingDish) {
        return { success: false, error: 'Dish not found' };
      }
      
      image_url = existingDish.image_url || '';
      video_url = existingDish.video_url || '';
    } else {
      // Admin users: trust form data (they can modify media)
      image_url = formData.get('existing_image_url') as string || '';
      video_url = formData.get('existing_video_url') as string || '';
    }

    // SERVER-SIDE AUTHORIZATION: Only admins can modify media
    if ((imageFile && imageFile.size > 0) || (videoFile && videoFile.size > 0)) {
      if (!canEditMedia(user)) {
        return { success: false, error: 'Unauthorized: Only admins can modify images and videos' };
      }
    }

    if (imageFile && imageFile.size > 0) {
      if (image_url) await deleteFile(image_url);
      const imageResult = await uploadFile(imageFile, 'images');
      if (imageResult.error) {
        return { success: false, error: `Image upload failed: ${imageResult.error}` };
      }
      image_url = imageResult.url!;
    }

    if (videoFile && videoFile.size > 0) {
      if (video_url) await deleteFile(video_url);
      const videoResult = await uploadFile(videoFile, 'videos');
      if (videoResult.error) {
        return { success: false, error: `Video upload failed: ${videoResult.error}` };
      }
      video_url = videoResult.url!;
    }

    // Use parameterized queries to prevent SQL injection
    // Supabase client uses prepared statements by default
    const dishData = {
      title,
      description,
      title_i18n,
      description_i18n,
      price,
      section,
      disabled,
      image_url,
      video_url,
      allergens,
    };

    const { error: updateError } = await supabase
      .from('dishes')
      .update(dishData)
      .eq('id', id);

    if (updateError) {
      return { success: false, error: `Failed to update dish: ${updateError.message}` };
    }

    return { success: true, redirectUrl: '/admin?dish_updated=true' };
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred during update' };
  }
}

export async function processDeleteDish(formData: FormData): Promise<FormProcessingResult> {
  const id = formData.get('id') as string;
  const image_url = formData.get('image_url') as string;
  const video_url = formData.get('video_url') as string;

  try {
    if (image_url) await deleteFile(image_url);
    if (video_url) await deleteFile(video_url);

    const { error: deleteError } = await supabase
      .from('dishes')
      .delete()
      .eq('id', id);

    if (deleteError) {
      return { success: false, error: `Failed to delete dish: ${deleteError.message}` };
    }

    return { success: true, redirectUrl: '/admin?dish_deleted=true' };
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred during deletion' };
  }
}

export function getSuccessMessage(url: URL): string {
  if (url.searchParams.get('dish_created') === 'true') return 'Dish created successfully!';
  if (url.searchParams.get('dish_updated') === 'true') return 'Dish updated successfully!';
  if (url.searchParams.get('dish_deleted') === 'true') return 'Dish deleted successfully!';
  if (url.searchParams.get('settings_updated') === 'true') return 'Menu settings updated successfully!';
  return '';
}
