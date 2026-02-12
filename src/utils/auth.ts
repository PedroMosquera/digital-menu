import { supabase } from '../../lib/supabase';
import type { User } from '@supabase/supabase-js';

export type UserRole = 'admin' | 'client';

export type UserRole = 'admin' | 'client';

export interface AdminUser extends User {
  user_metadata: {
    is_admin?: boolean;
    is_client?: boolean;
  };
}

export function getUserRole(user: User | null): UserRole | null {
  if (!user) return null;
  if (user.user_metadata?.is_admin === true) return 'admin';
  if (user.user_metadata?.is_client === true) return 'client';
  return null;
}

export function canCreateDishes(user: User | null): boolean {
  return getUserRole(user) === 'admin';
}

export function canEditDishes(user: User | null): boolean {
  const role = getUserRole(user);
  return role === 'admin' || role === 'client';
}

export function canEditMedia(user: User | null): boolean {
  return getUserRole(user) === 'admin';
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
  if (user.user_metadata?.is_admin === true || user.user_metadata?.is_client === true) {
    return user as AdminUser;
  }

  return null;
}

/**
 * Check if the current user is authenticated and has admin or client privileges
 */
export async function getAuthenticatedUser(): Promise<AdminUser | null> {
  const { data: { user }, error } = await supabase.auth.getUser();

  console.log('HERE', user);
  
  if (error || !user) {
    return null;
  }

  // Check if user has admin or client privileges
  const role = getUserRole(user);
  if (role === 'admin' || role === 'client') {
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

  if (error) {
    console.error('Login error:', error);
    return { user: null, error: error.message };
  }

  // Check if user has admin or client privileges
  const role = getUserRole(data.user);
  if (!role) {
    await supabase.auth.signOut();
    return { user: null, error: 'Access denied. Admin or client privileges required.' };
  }

  console.log('Login successful');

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
  console.log(`=== UPLOAD FILE START (${folder}) ===`);
  console.log('File details:', { name: file.name, size: file.size, type: file.type });
  
  if (!file) {
    console.log('No file provided');
    return { url: null, error: 'No file provided' };
  }

  // Generate unique filename
  const fileExt = file.name.split('.').pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `${folder}/${fileName}`;
  
  console.log('Generated file path:', filePath);
  console.log('Starting Supabase storage upload...');

  try {
    // Upload file
    const { error: uploadError } = await supabase.storage
      .from('assets')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return { url: null, error: uploadError.message };
    }

    console.log('Upload successful, getting public URL...');

    // Get public URL
    const { data } = supabase.storage
      .from('assets')
      .getPublicUrl(filePath);

    console.log('Public URL generated:', data.publicUrl);
    console.log(`=== UPLOAD FILE SUCCESS (${folder}) ===`);
    
    return { url: data.publicUrl, error: null };
  } catch (error) {
    console.error(`=== UPLOAD FILE EXCEPTION (${folder}) ===`);
    console.error('Upload threw exception:', error);
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack trace');
    return { url: null, error: `Upload exception: ${error}` };
  }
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
