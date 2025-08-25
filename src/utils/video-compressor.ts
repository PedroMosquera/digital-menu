export interface CompressionOptions {
  maxSizeMB: number;
  maxWidthOrHeight: number;
  quality: number;
  fileType: string;
}

export interface CompressionResult {
  file: File | null;
  error: string | null;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
}

export async function compressVideo(
  file: File, 
  options: CompressionOptions = {
    maxSizeMB: 5,
    maxWidthOrHeight: 1920,
    quality: 0.85,
    fileType: 'video/mp4'
  }
): Promise<CompressionResult> {
  console.log('=== VIDEO COMPRESSION START ===');
  console.log('Original file:', { name: file.name, size: file.size, type: file.type });
  console.log('Compression options:', options);

  const originalSize = file.size;
  const maxSizeBytes = options.maxSizeMB * 1024 * 1024;

  // If file is already small enough, return as-is
  if (originalSize <= maxSizeBytes) {
    console.log('File already within size limit, no compression needed');
    return {
      file,
      error: null,
      originalSize,
      compressedSize: originalSize,
      compressionRatio: 1
    };
  }

  try {
    const compressedFile = await performVideoCompression(file, options);
    const compressedSize = compressedFile.size;
    const compressionRatio = compressedSize / originalSize;

    console.log('Compression completed:', {
      originalSize,
      compressedSize,
      compressionRatio: `${(compressionRatio * 100).toFixed(1)}%`,
      savedBytes: originalSize - compressedSize
    });

    return {
      file: compressedFile,
      error: null,
      originalSize,
      compressedSize,
      compressionRatio
    };
  } catch (error) {
    console.error('Video compression failed:', error);
    return {
      file: null,
      error: `Compression failed: ${error}`,
      originalSize,
      compressedSize: 0,
      compressionRatio: 0
    };
  }
}

async function performVideoCompression(file: File, options: CompressionOptions): Promise<File> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }

    video.onloadedmetadata = () => {
      console.log('Video metadata loaded:', {
        duration: video.duration,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight
      });

      // Calculate new dimensions maintaining aspect ratio
      const { width, height } = calculateDimensions(
        video.videoWidth,
        video.videoHeight,
        options.maxWidthOrHeight
      );

      canvas.width = width;
      canvas.height = height;

      console.log('Canvas dimensions set:', { width, height });

      // Create MediaRecorder for compression
      const stream = canvas.captureStream(30); // 30 FPS
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: calculateBitrate(width, height, options.quality)
      });

      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const compressedBlob = new Blob(chunks, { type: 'video/webm' });
        const compressedFile = new File([compressedBlob], 
          file.name.replace(/\.[^/.]+$/, '.webm'), 
          { type: 'video/webm' }
        );
        resolve(compressedFile);
      };

      mediaRecorder.onerror = (event) => {
        reject(new Error(`MediaRecorder error: ${event}`));
      };

      // Start recording
      mediaRecorder.start();

      // Play video and draw frames to canvas
      let frameCount = 0;
      const maxFrames = Math.floor(video.duration * 30); // 30 FPS

      const drawFrame = () => {
        if (frameCount >= maxFrames) {
          mediaRecorder.stop();
          return;
        }

        ctx.drawImage(video, 0, 0, width, height);
        frameCount++;
        
        // Continue to next frame
        video.currentTime = frameCount / 30;
      };

      video.onseeked = drawFrame;
      video.currentTime = 0;
    };

    video.onerror = () => {
      reject(new Error('Failed to load video'));
    };

    // Load the video
    video.src = URL.createObjectURL(file);
    video.load();
  });
}

function calculateDimensions(originalWidth: number, originalHeight: number, maxDimension: number) {
  if (originalWidth <= maxDimension && originalHeight <= maxDimension) {
    return { width: originalWidth, height: originalHeight };
  }

  const aspectRatio = originalWidth / originalHeight;
  
  if (originalWidth > originalHeight) {
    return {
      width: maxDimension,
      height: Math.round(maxDimension / aspectRatio)
    };
  } else {
    return {
      width: Math.round(maxDimension * aspectRatio),
      height: maxDimension
    };
  }
}

function calculateBitrate(width: number, height: number, quality: number): number {
  // Base bitrate calculation: pixels * quality factor
  const pixels = width * height;
  const baseBitrate = pixels * 0.1; // Base: 0.1 bits per pixel
  return Math.round(baseBitrate * quality);
}

export function showCompressionProgress(onProgress: (percent: number, stage: string) => void) {
  let progress = 0;
  let stage = 'Analyzing video...';
  
  const stages = [
    'Analyzing video...',
    'Resizing dimensions...',
    'Compressing frames...',
    'Finalizing...'
  ];
  
  let currentStage = 0;
  
  const interval = setInterval(() => {
    progress += Math.random() * 10;
    
    if (progress >= 25 && currentStage === 0) {
      currentStage = 1;
      stage = stages[1];
    } else if (progress >= 50 && currentStage === 1) {
      currentStage = 2;
      stage = stages[2];
    } else if (progress >= 85 && currentStage === 2) {
      currentStage = 3;
      stage = stages[3];
    }
    
    if (progress >= 95) {
      clearInterval(interval);
      progress = 95;
    }
    
    onProgress(Math.min(progress, 95), stage);
  }, 300);
  
  return () => clearInterval(interval);
}
