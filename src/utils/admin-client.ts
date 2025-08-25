// Client-side utilities for admin dashboard
import { compressVideo, showCompressionProgress } from './video-compressor';
import { secureEdgeFunctionUpload, secureDirectUpload, DEFAULT_VIDEO_OPTIONS, DEFAULT_IMAGE_OPTIONS } from './secure-upload';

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
    // Remove any existing action attribute to prevent default submission
    form.removeAttribute('action');
    form.addEventListener('submit', handleFormSubmitWithCompression);
    console.log('Form event handler attached and action removed');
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

  // Hard limit: 9MB maximum
  if (fileSizeMB > 9) {
    window.showToast(`File too large: ${fileSizeMB.toFixed(1)}MB. Maximum allowed: 9MB`, 'error');
    input.value = ''; // Clear the input
    return;
  }

  // Use Edge Function for secure upload
  showCompressionProgressUI();
  disableSubmitButton('Uploading video...');

  try {
    updateCompressionProgress(10, 'Validating file...');
    updateCompressionProgress(30, 'Authenticating...');
    
    const uploadResult = await secureEdgeFunctionUpload(file, {
      ...DEFAULT_VIDEO_OPTIONS,
      maxSizeMB: 9 // Allow up to 9MB
    });

    if (uploadResult.error) {
      window.showToast(`Upload failed: ${uploadResult.error}`, 'error');
      hideCompressionProgress();
      enableSubmitButton();
      return;
    }

    updateCompressionProgress(80, 'Processing upload...');
    updateCompressionProgress(100, 'Upload complete!');
    
    // Store the uploaded URL to use in form submission
    compressedVideoFile = null; // Clear compressed file
    (document.getElementById('uploaded-video-url') as HTMLInputElement).value = uploadResult.url!;
    
    // CRITICAL: Remove the video file from the input to prevent it being sent to Netlify
    const videoInput = document.getElementById('dish-video') as HTMLInputElement;
    videoInput.removeAttribute('name'); // Remove name so it's not included in form submission
    videoInput.value = ''; // Clear the file input completely
    console.log('Video input cleared and name removed - file will not be sent to Netlify Function');
    
    // Update compression info
    const compressionInfo = document.getElementById('compression-info');
    if (compressionInfo) {
      compressionInfo.textContent = `Uploaded: ${fileSizeMB.toFixed(1)}MB - Secure Edge Function`;
    }

    setTimeout(() => {
      hideCompressionProgress();
      enableSubmitButton();
    }, 1000);

    console.log('Edge Function upload successful:', uploadResult);
    window.showToast(`Video uploaded successfully: ${fileSizeMB.toFixed(1)}MB`, 'success');
    
  } catch (error) {
    console.error('Direct upload error:', error);
    window.showToast(`Upload failed: ${error}`, 'error');
    hideCompressionProgress();
    enableSubmitButton();
  }
}

async function handleFormSubmitWithCompression(event: Event) {
  event.preventDefault();
  console.log('=== FORM SUBMIT WITH EDGE FUNCTION ===');
  
  const form = event.target as HTMLFormElement;
  const formData = new FormData(form);
  
  // Log all FormData entries BEFORE modification
  console.log('FormData BEFORE modification:');
  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      console.log(`  ${key}: File(${value.name}, ${value.size} bytes, ${value.type})`);
    } else {
      console.log(`  ${key}: ${value}`);
    }
  }
  
  // Check if video was uploaded via Edge Function
  const uploadedVideoUrl = (document.getElementById('uploaded-video-url') as HTMLInputElement).value;
  console.log('Uploaded video URL from hidden input:', uploadedVideoUrl);
  
  if (uploadedVideoUrl) {
    console.log('Video already uploaded via Edge Function - removing from FormData');
    
    // CRITICAL: Remove video file from FormData to prevent sending to Netlify
    const videoFile = formData.get('video') as File;
    if (videoFile && videoFile.size > 0) {
      console.log('FOUND VIDEO FILE IN FORMDATA:', videoFile.name, videoFile.size, 'bytes');
      formData.delete('video'); // Remove the video file completely
      console.log('VIDEO FILE DELETED from FormData');
    } else {
      console.log('No video file found in FormData or file is empty');
    }
  } else {
    console.log('No uploaded video URL found - video will be processed normally');
  }
  
  // Log all FormData entries AFTER modification
  console.log('FormData AFTER modification:');
  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      console.log(`  ${key}: File(${value.name}, ${value.size} bytes, ${value.type})`);
    } else {
      console.log(`  ${key}: ${value}`);
    }
  }
  
  // Calculate total payload size
  let totalSize = 0;
  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      totalSize += value.size;
    } else {
      totalSize += new Blob([value.toString()]).size;
    }
  }
  console.log('Total FormData payload size:', totalSize, 'bytes (', (totalSize / 1024 / 1024).toFixed(2), 'MB)');

  const submitButton = document.getElementById('submit-button') as HTMLButtonElement;
  const originalText = submitButton.textContent;
  
  try {
    submitButton.textContent = 'Saving dish...';
    submitButton.disabled = true;
    
    // Submit to the current page (admin index) since we removed the action attribute
    const submitUrl = window.location.pathname;
    console.log('Submitting to:', submitUrl);
    
    // Submit the modified FormData via fetch instead of form.submit()
    const response = await fetch(submitUrl, {
      method: 'POST',
      body: formData
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.ok) {
      // Redirect on success
      const result = await response.text();
      console.log('Response body preview:', result.substring(0, 200));
      if (result.includes('created=true')) {
        window.location.href = '/admin?created=true';
      } else {
        window.location.href = '/admin';
      }
    } else {
      const errorText = await response.text();
      console.error('Server error response:', errorText);
      throw new Error(`Server responded with ${response.status}: ${errorText}`);
    }
    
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
