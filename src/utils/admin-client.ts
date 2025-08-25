// Client-side utilities for admin dashboard
import { compressVideo, showCompressionProgress } from './video-compressor';

declare global {
  interface Window {
    editDish: (id: string, title: string, description: string, price: number, section: string, imageUrl: string, videoUrl: string) => void;
    resetForm: () => void;
    showToast: (message: string, type?: 'success' | 'error') => void;
  }
}

export function initializeAdminDashboard() {
  // Auto-hide success messages after 5 seconds
  const successMessage = document.querySelector('.bg-green-900\\/30');
  if (successMessage) {
    setTimeout(() => {
      (successMessage as HTMLElement).style.display = 'none';
    }, 5000);
  }

  // Initialize video compression on file selection
  const videoInput = document.getElementById('dish-video') as HTMLInputElement;
  if (videoInput) {
    videoInput.addEventListener('change', handleVideoSelection);
  }

  // Intercept form submission to compress video first
  const form = document.getElementById('dish-form') as HTMLFormElement;
  if (form) {
    form.addEventListener('submit', handleFormSubmitWithCompression);
  }

  // Edit dish functionality
  window.editDish = function(id: string, title: string, description: string, price: number, section: string, imageUrl: string, videoUrl: string) {
    (document.getElementById('form-title') as HTMLElement).textContent = 'Edit Dish';
    (document.getElementById('form-action') as HTMLInputElement).value = 'update';
    (document.getElementById('submit-button') as HTMLElement).textContent = 'Update Dish';
    (document.getElementById('cancel-button') as HTMLElement).style.display = 'block';
    
    (document.getElementById('dish-id') as HTMLInputElement).value = id;
    (document.getElementById('dish-title') as HTMLInputElement).value = title;
    (document.getElementById('dish-description') as HTMLTextAreaElement).value = description;
    (document.getElementById('dish-price') as HTMLInputElement).value = price.toString();
    (document.getElementById('dish-section') as HTMLSelectElement).value = section;
    (document.getElementById('existing-image-url') as HTMLInputElement).value = imageUrl;
    (document.getElementById('existing-video-url') as HTMLInputElement).value = videoUrl;
    
    (document.getElementById('dish-form') as HTMLElement).scrollIntoView({ behavior: 'smooth' });
    (document.getElementById('dish-title') as HTMLInputElement).focus();
  }

  // Reset form to create mode
  window.resetForm = function() {
    (document.getElementById('form-title') as HTMLElement).textContent = 'Add New Dish';
    (document.getElementById('form-action') as HTMLInputElement).value = 'create';
    (document.getElementById('submit-button') as HTMLElement).textContent = 'Create Dish';
    (document.getElementById('cancel-button') as HTMLElement).style.display = 'none';
    
    (document.getElementById('dish-form') as HTMLFormElement).reset();
    (document.getElementById('dish-id') as HTMLInputElement).value = '';
    (document.getElementById('existing-image-url') as HTMLInputElement).value = '';
    (document.getElementById('existing-video-url') as HTMLInputElement).value = '';
    
    (document.getElementById('dish-title') as HTMLInputElement).focus();
  }

  // Show toast notification
  window.showToast = function(message: string, type: 'success' | 'error' = 'success') {
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast-notification fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transition-all duration-300 ${
      type === 'success' 
        ? 'bg-green-600 text-white' 
        : 'bg-red-600 text-white'
    }`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 3000);
  }

  // Check for success messages and show toast
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('created') === 'true') {
    window.showToast('Dish created successfully!');
    window.history.replaceState({}, document.title, window.location.pathname);
  } else if (urlParams.get('updated') === 'true') {
    window.showToast('Dish updated successfully!');
    window.history.replaceState({}, document.title, window.location.pathname);
  } else if (urlParams.get('deleted') === 'true') {
    window.showToast('Dish deleted successfully!');
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

let compressedVideoFile: File | null = null;

async function handleVideoSelection(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  
  if (!file) {
    compressedVideoFile = null;
    hideCompressionProgress();
    return;
  }

  const fileSizeMB = file.size / (1024 * 1024);
  console.log('Video selected:', { name: file.name, size: file.size, sizeMB: fileSizeMB.toFixed(1) });

  // Only compress if file is over 5MB
  if (fileSizeMB <= 5) {
    console.log('File is under 5MB, no compression needed');
    compressedVideoFile = file; // Use original file
    window.showToast(`Video ready: ${fileSizeMB.toFixed(1)}MB (no compression needed)`, 'success');
    return;
  }

  // Show compression progress UI for large files
  showCompressionProgressUI();
  disableSubmitButton('Compressing video...');

  try {
    const result = await compressVideo(file, {
      maxSizeMB: 5, // Only compress if over 5MB
      maxWidthOrHeight: 1920, // Higher resolution
      quality: 0.85, // Better quality
      fileType: 'video/mp4'
    });

    if (result.error) {
      window.showToast(`Video compression failed: ${result.error}`, 'error');
      hideCompressionProgress();
      enableSubmitButton();
      return;
    }

    compressedVideoFile = result.file;
    
    // Update compression info
    const compressionInfo = document.getElementById('compression-info');
    if (compressionInfo && result.file) {
      if (result.compressionRatio === 1) {
        compressionInfo.textContent = `File size OK: ${(result.originalSize / (1024 * 1024)).toFixed(1)}MB (no compression needed)`;
      } else {
        const savedMB = (result.originalSize - result.compressedSize) / (1024 * 1024);
        compressionInfo.textContent = `Compressed: ${(result.compressedSize / (1024 * 1024)).toFixed(1)}MB (saved ${savedMB.toFixed(1)}MB)`;
      }
    }

    // Complete progress bar
    updateCompressionProgress(100, result.compressionRatio === 1 ? 'File ready!' : 'Compression complete!');
    
    setTimeout(() => {
      hideCompressionProgress();
      enableSubmitButton();
    }, 2000);

    console.log('Video processing successful:', result);
    
  } catch (error) {
    console.error('Video processing error:', error);
    window.showToast(`Video processing failed: ${error}`, 'error');
    hideCompressionProgress();
    enableSubmitButton();
  }
}

async function handleFormSubmitWithCompression(event: Event) {
  event.preventDefault();
  console.log('=== FORM SUBMIT WITH COMPRESSION ===');
  
  const form = event.target as HTMLFormElement;
  const formData = new FormData(form);
  
  // Replace video file with compressed version if available
  if (compressedVideoFile) {
    console.log('Using compressed video file:', compressedVideoFile.name);
    formData.set('video', compressedVideoFile);
  }

  const submitButton = document.getElementById('submit-button') as HTMLButtonElement;
  const originalText = submitButton.textContent;
  
  try {
    submitButton.textContent = 'Saving dish...';
    submitButton.disabled = true;
    
    // Submit form normally (let Astro handle it)
    form.removeEventListener('submit', handleFormSubmitWithCompression);
    form.submit();
    
  } catch (error) {
    console.error('Form submission error:', error);
    window.showToast(`Failed to save dish: ${error}`, 'error');
    submitButton.textContent = originalText;
    submitButton.disabled = false;
  }
}

function showCompressionProgressUI() {
  const progressDiv = document.getElementById('video-compression-progress');
  if (progressDiv) {
    progressDiv.classList.remove('hidden');
  }

  // Start progress animation
  const stopProgress = showCompressionProgress((percent, stage) => {
    updateCompressionProgress(percent, stage);
  });

  // Store stop function for cleanup
  (window as any).stopCompressionProgress = stopProgress;
}

function updateCompressionProgress(percent: number, stage: string) {
  const stageElement = document.getElementById('compression-stage');
  const percentElement = document.getElementById('compression-percent');
  const barElement = document.getElementById('compression-bar');

  if (stageElement) stageElement.textContent = stage;
  if (percentElement) percentElement.textContent = `${Math.round(percent)}%`;
  if (barElement) barElement.style.width = `${percent}%`;
}

function hideCompressionProgress() {
  const progressDiv = document.getElementById('video-compression-progress');
  if (progressDiv) {
    progressDiv.classList.add('hidden');
  }

  // Stop progress animation
  if ((window as any).stopCompressionProgress) {
    (window as any).stopCompressionProgress();
    delete (window as any).stopCompressionProgress;
  }
}

function disableSubmitButton(text: string = 'Processing...') {
  const submitButton = document.getElementById('submit-button') as HTMLButtonElement;
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.setAttribute('data-original-text', submitButton.textContent || '');
    submitButton.textContent = text;
    submitButton.classList.add('opacity-50', 'cursor-not-allowed');
  }
}

function enableSubmitButton() {
  const submitButton = document.getElementById('submit-button') as HTMLButtonElement;
  if (submitButton) {
    submitButton.disabled = false;
    const originalText = submitButton.getAttribute('data-original-text');
    if (originalText) {
      submitButton.textContent = originalText;
      submitButton.removeAttribute('data-original-text');
    }
    submitButton.classList.remove('opacity-50', 'cursor-not-allowed');
  }
}
