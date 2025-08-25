import { supabase } from '../../lib/supabase';

export interface SecureUploadOptions {
  maxSizeMB: number;
  allowedTypes: string[];
  folder: 'images' | 'videos';
}

export interface SecureUploadResult {
  url: string | null;
  error: string | null;
  fileSize: number;
  fileName: string;
  path?: string;
}

const DEFAULT_VIDEO_OPTIONS: SecureUploadOptions = {
  maxSizeMB: 9,
  allowedTypes: ['video/mp4', 'video/webm', 'video/mov', 'video/avi'],
  folder: 'videos'
};

const DEFAULT_IMAGE_OPTIONS: SecureUploadOptions = {
  maxSizeMB: 5,
  allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  folder: 'images'
};

export async function secureEdgeFunctionUpload(
  file: File,
  options: SecureUploadOptions = DEFAULT_VIDEO_OPTIONS
): Promise<SecureUploadResult> {
  console.log('=== SECURE EDGE FUNCTION UPLOAD START ===');
  console.log('File details:', { name: file.name, size: file.size, type: file.type });
  console.log('Upload options:', options);

  // 1. Frontend validation
  if (!file) {
    return { url: null, error: 'No file provided', fileSize: 0, fileName: '' };
  }

  const maxSizeBytes = options.maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return {
      url: null,
      error: `File too large. Maximum size: ${options.maxSizeMB}MB`,
      fileSize: file.size,
      fileName: file.name
    };
  }

  if (!options.allowedTypes.includes(file.type)) {
    return {
      url: null,
      error: `Invalid file type. Allowed: ${options.allowedTypes.join(', ')}`,
      fileSize: file.size,
      fileName: file.name
    };
  }

  try {
    // 2. Get current user ID
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return {
        url: null,
        error: 'Authentication required for upload',
        fileSize: file.size,
        fileName: file.name
      };
    }

    console.log('Authenticated user:', user.id);

    // 3. Prepare form data for Edge Function
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', user.id);

    console.log('Calling Edge Function...');

    // 4. Call Supabase Edge Function
    const { data, error } = await supabase.functions.invoke('secure-video-upload', {
      body: formData
    });

    if (error) {
      console.error('Edge Function error:', error);
      return {
        url: null,
        error: `Upload failed: ${error.message}`,
        fileSize: file.size,
        fileName: file.name
      };
    }

    if (data.error) {
      console.error('Edge Function returned error:', data.error);
      return {
        url: null,
        error: data.error,
        fileSize: file.size,
        fileName: file.name
      };
    }

    console.log('Edge Function response:', data);

    // 5. Get public URL from the uploaded path
    const { data: urlData } = supabase.storage
      .from('videos')
      .getPublicUrl(data.path);

    console.log('=== SECURE EDGE FUNCTION UPLOAD SUCCESS ===');
    console.log('Public URL:', urlData.publicUrl);

    return {
      url: urlData.publicUrl,
      error: null,
      fileSize: file.size,
      fileName: file.name,
      path: data.path
    };

  } catch (error) {
    console.error('=== SECURE EDGE FUNCTION UPLOAD EXCEPTION ===');
    console.error('Upload exception:', error);
    return {
      url: null,
      error: `Upload exception: ${error}`,
      fileSize: file.size,
      fileName: file.name
    };
  }
}

// Legacy direct upload function (kept for images or fallback)
export async function secureDirectUpload(
  file: File,
  options: SecureUploadOptions = DEFAULT_IMAGE_OPTIONS
): Promise<SecureUploadResult> {
  console.log('=== SECURE DIRECT UPLOAD START ===');
  console.log('File details:', { name: file.name, size: file.size, type: file.type });
  console.log('Security options:', options);

  if (!file) {
    return { url: null, error: 'No file provided', fileSize: 0, fileName: '' };
  }

  const maxSizeBytes = options.maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return {
      url: null,
      error: `File too large. Maximum size: ${options.maxSizeMB}MB`,
      fileSize: file.size,
      fileName: file.name
    };
  }

  if (!options.allowedTypes.includes(file.type)) {
    return {
      url: null,
      error: `Invalid file type. Allowed: ${options.allowedTypes.join(', ')}`,
      fileSize: file.size,
      fileName: file.name
    };
  }

  const fileExt = getSecureFileExtension(file.name, file.type);
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `${options.folder}/${fileName}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from('assets')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      return {
        url: null,
        error: `Upload failed: ${uploadError.message}`,
        fileSize: file.size,
        fileName: file.name
      };
    }

    const { data } = supabase.storage
      .from('assets')
      .getPublicUrl(filePath);

    return {
      url: data.publicUrl,
      error: null,
      fileSize: file.size,
      fileName: fileName
    };

  } catch (error) {
    return {
      url: null,
      error: `Upload exception: ${error}`,
      fileSize: file.size,
      fileName: file.name
    };
  }
}

async function performSecurityChecks(file: File): Promise<{ error: string | null }> {
  // 1. Check file name for suspicious patterns
  const suspiciousPatterns = ['.exe', '.bat', '.cmd', '.scr', '.js', '.php', '.asp'];
  const fileName = file.name.toLowerCase();
  
  for (const pattern of suspiciousPatterns) {
    if (fileName.includes(pattern)) {
      return { error: 'Suspicious file name detected' };
    }
  }

  // 2. Check for double extensions (e.g., video.mp4.exe)
  const parts = fileName.split('.');
  if (parts.length > 2) {
    return { error: 'Multiple file extensions not allowed' };
  }

  // 3. Basic file header validation (magic bytes)
  const headerCheck = await validateFileHeader(file);
  if (!headerCheck.valid) {
    return { error: 'File header validation failed - file may be corrupted or malicious' };
  }

  return { error: null };
}

async function validateFileHeader(file: File): Promise<{ valid: boolean }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const arrayBuffer = event.target?.result as ArrayBuffer;
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // Check for common video file signatures
      const signatures = {
        mp4: [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70], // ftyp
        webm: [0x1A, 0x45, 0xDF, 0xA3], // EBML
        mov: [0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70] // QuickTime
      };

      // Simple validation - check if file starts with known video signatures
      const hasValidSignature = Object.values(signatures).some(signature => {
        return signature.every((byte, index) => uint8Array[index] === byte);
      });

      resolve({ valid: hasValidSignature || file.type.startsWith('video/') });
    };

    reader.onerror = () => resolve({ valid: false });
    
    // Read first 16 bytes for signature check
    reader.readAsArrayBuffer(file.slice(0, 16));
  });
}

function getSecureFileExtension(fileName: string, mimeType: string): string {
  // Map MIME types to safe extensions
  const mimeToExt: Record<string, string> = {
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/mov': 'mov',
    'video/quicktime': 'mov',
    'video/avi': 'avi',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
  };

  // Use MIME type mapping first (more secure)
  if (mimeToExt[mimeType]) {
    return mimeToExt[mimeType];
  }

  // Fallback to file extension (sanitized)
  const ext = fileName.split('.').pop()?.toLowerCase();
  const allowedExts = ['mp4', 'webm', 'mov', 'avi', 'jpg', 'jpeg', 'png', 'webp'];
  
  return allowedExts.includes(ext || '') ? ext! : 'mp4';
}

export { DEFAULT_VIDEO_OPTIONS, DEFAULT_IMAGE_OPTIONS };
