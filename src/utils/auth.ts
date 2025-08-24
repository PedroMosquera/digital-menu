import { supabase } from '../../lib/supabase';
import type { User } from '@supabase/supabase-js';

export interface AdminUser extends User {
  user_metadata: {
    is_admin?: boolean;
  };
}

/**
 * Check if the current user is authenticated and is an admin
 */
export async function getAuthenticatedAdmin(): Promise<AdminUser | null> {
  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error || !user) {
    return null;
  }

  // Check if user has admin privileges
  if (user.user_metadata?.is_admin === true) {
    return user as AdminUser;
  }

  return null;
}

/**
 * Sign in with email and password
 */
export async function signInWithEmailPassword(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  console.log('Login result:', { data, error });

  if (error) {
    console.error('Login error:', error);
    return { user: null, error: error.message };
  }

  // Check if user is admin
  if (data.user?.user_metadata?.is_admin !== true) {
    await supabase.auth.signOut();
    return { user: null, error: 'Access denied. Admin privileges required.' };
  }

  return { user: data.user as AdminUser, error: null };
}

/**
 * Sign out the current user
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error: error?.message || null };
}

/**
 * Upload file to Supabase storage
 */
export async function uploadFile(file: File, folder: 'images' | 'videos'): Promise<{ url: string | null; error: string | null }> {
  if (!file) {
    return { url: null, error: 'No file provided' };
  }

  // Generate unique filename
  const fileExt = file.name.split('.').pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `${folder}/${fileName}`;

  // Upload file
  const { error: uploadError } = await supabase.storage
    .from('assets')
    .upload(filePath, file);

  if (uploadError) {
    return { url: null, error: uploadError.message };
  }

  // Get public URL
  const { data } = supabase.storage
    .from('assets')
    .getPublicUrl(filePath);

  return { url: data.publicUrl, error: null };
}

/**
 * Delete file from Supabase storage
 */
export async function deleteFile(url: string): Promise<{ error: string | null }> {
  if (!url) {
    return { error: null };
  }

  try {
    // Extract file path from URL
    const urlParts = url.split('/storage/v1/object/public/assets/');
    if (urlParts.length !== 2) {
      return { error: 'Invalid file URL' };
    }

    const filePath = urlParts[1];

    const { error } = await supabase.storage
      .from('assets')
      .remove([filePath]);

    return { error: error?.message || null };
  } catch (err) {
    return { error: 'Failed to delete file' };
  }
}
