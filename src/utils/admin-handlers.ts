import { supabase } from '../../lib/supabase';
import { uploadFile, deleteFile } from './auth';

export interface AdminDish {
  id: string;
  title: string;
  description: string;
  price: number;
  section: string;
  image: string;
  video?: string;
  image_url: string;
  video_url: string;
}

export interface FormProcessingResult {
  success: boolean;
  redirectUrl?: string;
  error?: string;
}

export async function processCreateDish(formData: FormData): Promise<FormProcessingResult> {
  console.log('=== DISH CREATE START ===');
  console.log('FormData entries:', Array.from(formData.entries()).map(([key, value]) => [key, value instanceof File ? `File(${value.name}, ${value.size}bytes)` : value]));
  
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const price = parseFloat(formData.get('price') as string);
  const section = formData.get('section') as string;
  const imageFile = formData.get('image') as File;
  const videoFile = formData.get('video') as File;

  console.log('Parsed fields:', { title, description, price, section });
  console.log('Image file:', imageFile ? `${imageFile.name} (${imageFile.size} bytes, ${imageFile.type})` : 'none');
  console.log('Video file:', videoFile ? `${videoFile.name} (${videoFile.size} bytes, ${videoFile.type})` : 'none');

  if (!title || !description || isNaN(price) || !section) {
    console.log('Validation failed - missing required fields');
    return { success: false, error: 'Please fill in all required fields' };
  }
  
  console.log('Validation passed, proceeding with file uploads...');

  try {
    let image_url = '';
    let video_url = '';

    // Check if video was uploaded directly to Supabase
    const uploadedVideoUrl = formData.get('uploaded_video_url') as string;
    if (uploadedVideoUrl) {
      console.log('Using direct-uploaded video URL:', uploadedVideoUrl);
      video_url = uploadedVideoUrl;
    }

    if (imageFile && imageFile.size > 0) {
      console.log('Starting image upload...');
      const imageResult = await uploadFile(imageFile, 'images');
      console.log('Image upload completed:', imageResult);
      if (imageResult.error) {
        console.error('Image upload failed:', imageResult.error);
        return { success: false, error: `Image upload failed: ${imageResult.error}` };
      }
      image_url = imageResult.url!;
      console.log('Image URL set:', image_url);
    }

    // Only process video file if not already uploaded directly
    if (!video_url && videoFile && videoFile.size > 0) {
      console.log('Starting server-side video upload...');
      console.log('Video file details:', { name: videoFile.name, size: videoFile.size, type: videoFile.type });
      
      try {
        const videoResult = await uploadFile(videoFile, 'videos');
        console.log('Video upload completed:', videoResult);
        
        if (videoResult.error) {
          console.error('Video upload failed with error:', videoResult.error);
          if (image_url) {
            console.log('Cleaning up image due to video failure...');
            await deleteFile(image_url);
          }
          return { success: false, error: `Video upload failed: ${videoResult.error}` };
        }
        video_url = videoResult.url!;
        console.log('Video URL set:', video_url);
      } catch (videoError) {
        console.error('Video upload threw exception:', videoError);
        if (image_url) {
          console.log('Cleaning up image due to video exception...');
          await deleteFile(image_url);
        }
        return { success: false, error: `Video upload exception: ${videoError}` };
      }
    }

    console.log('Creating dish data object...');
    const dishData = {
      id: crypto.randomUUID(),
      title,
      description,
      price,
      section,
      image_url,
      video_url,
    };

    console.log('Dish data created:', dishData);
    console.log('Attempting database insert...');

    const { error: insertError } = await supabase
      .from('dishes')
      .insert(dishData);

    if (insertError) {
      console.error('Database insert failed:', insertError);
      console.log('Cleaning up uploaded files...');
      if (image_url) await deleteFile(image_url);
      if (video_url) await deleteFile(video_url);
      return { success: false, error: `Failed to create dish: ${insertError.message}` };
    }

    console.log('Database insert successful!');
    console.log('=== DISH CREATE SUCCESS ===');
    return { success: true, redirectUrl: '/admin?created=true' };
  } catch (error) {
    console.error('=== DISH CREATE EXCEPTION ===');
    console.error('Unexpected error in processCreateDish:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return { success: false, error: 'An unexpected error occurred during creation' };
  }
}

export async function processUpdateDish(formData: FormData): Promise<FormProcessingResult> {
  const id = formData.get('id') as string;
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const price = parseFloat(formData.get('price') as string);
  const section = formData.get('section') as string;
  const imageFile = formData.get('image') as File;
  const videoFile = formData.get('video') as File;

  if (!title || !description || isNaN(price) || !section) {
    return { success: false, error: 'Please fill in all required fields' };
  }

  try {
    let image_url = formData.get('existing_image_url') as string || '';
    let video_url = formData.get('existing_video_url') as string || '';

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

    const dishData = {
      title,
      description,
      price,
      section,
      image_url,
      video_url,
    };

    const { error: updateError } = await supabase
      .from('dishes')
      .update(dishData)
      .eq('id', id);

    if (updateError) {
      return { success: false, error: `Failed to update dish: ${updateError.message}` };
    }

    return { success: true, redirectUrl: '/admin?updated=true' };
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

    return { success: true, redirectUrl: '/admin?deleted=true' };
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred during deletion' };
  }
}

export function getSuccessMessage(url: URL): string {
  if (url.searchParams.get('created') === 'true') return 'Dish created successfully!';
  if (url.searchParams.get('updated') === 'true') return 'Dish updated successfully!';
  if (url.searchParams.get('deleted') === 'true') return 'Dish deleted successfully!';
  return '';
}
