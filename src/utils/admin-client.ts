// Client-side utilities for admin dashboard

declare global {
  interface Window {
    editDish: (id: string, title: string, description: string, price: number, section: string, imageUrl: string, videoUrl: string, disabled: boolean, isAdmin: boolean, titleI18n?: any, descriptionI18n?: any, allergens?: string[]) => void;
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

  // Edit dish functionality
  window.editDish = function(
    id: string, 
    title: string, 
    description: string, 
    price: number, 
    section: string, 
    imageUrl: string, 
    videoUrl: string, 
    disabled: boolean,
    isAdmin: boolean,
    titleI18n?: any,
    descriptionI18n?: any,
    allergens?: string[]
  ) {
    (document.getElementById('form-title') as HTMLElement).textContent = 'Edit Dish';
    (document.getElementById('form-action') as HTMLInputElement).value = 'update';
    (document.getElementById('submit-button') as HTMLElement).textContent = 'Update Dish';
    (document.getElementById('cancel-button') as HTMLElement).style.display = 'block';
    
    (document.getElementById('dish-id') as HTMLInputElement).value = id;
    
    const titleInput = document.getElementById('dish-title') as HTMLInputElement;
    const descInput = document.getElementById('dish-description') as HTMLTextAreaElement;
    const priceInput = document.getElementById('dish-price') as HTMLInputElement;
    const sectionInput = document.getElementById('dish-section') as HTMLSelectElement;
    const disabledInput = document.getElementById('dish-disabled') as HTMLInputElement;

    if (titleInput) titleInput.value = title;
    if (descInput) descInput.value = description;
    if (priceInput) priceInput.value = price.toString();
    if (sectionInput) sectionInput.value = section;
    if (disabledInput) disabledInput.checked = disabled;
    
    const titleEnInput = document.getElementById('dish-title-en') as HTMLInputElement;
    const titleEsInput = document.getElementById('dish-title-es') as HTMLInputElement;
    const titleCaInput = document.getElementById('dish-title-ca') as HTMLInputElement;

    if (titleEnInput) titleEnInput.value = (titleI18n && titleI18n.en) ? titleI18n.en : title;
    if (titleEsInput) titleEsInput.value = (titleI18n && titleI18n.es) ? titleI18n.es : '';
    if (titleCaInput) titleCaInput.value = (titleI18n && titleI18n.ca) ? titleI18n.ca : '';

    const descEnInput = document.getElementById('dish-description-en') as HTMLTextAreaElement;
    const descEsInput = document.getElementById('dish-description-es') as HTMLTextAreaElement;
    const descCaInput = document.getElementById('dish-description-ca') as HTMLTextAreaElement;

    if (descEnInput) descEnInput.value = (descriptionI18n && descriptionI18n.en) ? descriptionI18n.en : description;
    if (descEsInput) descEsInput.value = (descriptionI18n && descriptionI18n.es) ? descriptionI18n.es : '';
    if (descCaInput) descCaInput.value = (descriptionI18n && descriptionI18n.ca) ? descriptionI18n.ca : '';
    
    (document.getElementById('existing-image-url') as HTMLInputElement).value = imageUrl;
    (document.getElementById('existing-video-url') as HTMLInputElement).value = videoUrl;

    const disabledEl = document.getElementById('dish-disabled') as HTMLInputElement | null;
    if (disabledEl) {
      disabledEl.checked = !!disabled;
    }
    
    // Populate allergen checkboxes
    const allergenCheckboxes = document.querySelectorAll('input[name="allergen_checkbox"]') as NodeListOf<HTMLInputElement>;
    allergenCheckboxes.forEach(checkbox => {
      checkbox.checked = allergens ? allergens.includes(checkbox.value) : false;
    });
    
    // Enable form fields when a dish is selected for editing
    (document.getElementById('dish-title') as HTMLInputElement).disabled = false;
    (document.getElementById('dish-description') as HTMLTextAreaElement).disabled = false;
    (document.getElementById('dish-price') as HTMLInputElement).disabled = false;
    (document.getElementById('dish-section') as HTMLSelectElement).disabled = false;
    (document.getElementById('submit-button') as HTMLButtonElement).disabled = false;
    (document.getElementById('cancel-button') as HTMLButtonElement).disabled = false;
    if (disabledEl) {
      disabledEl.disabled = false;
    }
    
    // Re-enable media fields for admin users (client users don't have these fields)
    if (isAdmin) {
      const imageInput = document.getElementById('dish-image') as HTMLInputElement;
      const videoInput = document.getElementById('dish-video') as HTMLInputElement;
      
      if (imageInput) {
        imageInput.disabled = false;
        imageInput.title = '';
        imageInput.style.opacity = '1';
        imageInput.style.cursor = 'pointer';
      }
      if (videoInput) {
        videoInput.disabled = false;
        videoInput.title = '';
        videoInput.style.opacity = '1';
        videoInput.style.cursor = 'pointer';
      }
    }
    
    (document.getElementById('dish-form') as HTMLElement).scrollIntoView({ behavior: 'smooth' });
    (document.getElementById('dish-title') as HTMLInputElement).focus();
  }

  // Reset form to create mode (admin) or clear mode (client)
  window.resetForm = function() {
    const submitButton = document.getElementById('submit-button') as HTMLElement;
    const isClient = submitButton.textContent === 'Update Dish'; // Client forms always show "Update Dish"
    
    if (!isClient) {
      // Admin: return to create mode
      (document.getElementById('form-title') as HTMLElement).textContent = 'Add New Dish';
      (document.getElementById('form-action') as HTMLInputElement).value = 'create';
      submitButton.textContent = 'Create Dish';
      (document.getElementById('cancel-button') as HTMLElement).style.display = 'none';
    } else {
      // Client: disable form fields again until next dish is selected
      (document.getElementById('dish-title') as HTMLInputElement).disabled = true;
      (document.getElementById('dish-description') as HTMLTextAreaElement).disabled = true;
      (document.getElementById('dish-price') as HTMLInputElement).disabled = true;
      (document.getElementById('dish-section') as HTMLSelectElement).disabled = true;
      (submitButton as HTMLButtonElement).disabled = true;
      (document.getElementById('cancel-button') as HTMLButtonElement).disabled = true;
      const disabledToggle = document.getElementById('dish-disabled') as HTMLInputElement | null;
      if (disabledToggle) {
        disabledToggle.disabled = true;
      }
    }
    
    (document.getElementById('dish-form') as HTMLFormElement).reset();
    (document.getElementById('dish-id') as HTMLInputElement).value = '';
    (document.getElementById('existing-image-url') as HTMLInputElement).value = '';
    (document.getElementById('existing-video-url') as HTMLInputElement).value = '';

    const disabledEl = document.getElementById('dish-disabled') as HTMLInputElement | null;
    if (disabledEl) {
      disabledEl.checked = false;
    }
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

  // Check for success messages and show toast with current language
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('dish_created') || urlParams.has('dish_updated') || urlParams.has('dish_deleted') || urlParams.has('settings_updated')) {
    import('./i18n').then(({ getCurrentLanguage }) => {
      import('./admin-i18n').then(({ ADMIN_TRANSLATIONS }) => {
        const lang = getCurrentLanguage();
        const t = ADMIN_TRANSLATIONS[lang];
        let msg = '';
        if (urlParams.get('dish_created') === 'true') msg = t.dishCreated;
        else if (urlParams.get('dish_updated') === 'true') msg = t.dishUpdated;
        else if (urlParams.get('dish_deleted') === 'true') msg = t.dishDeleted;
        else if (urlParams.get('settings_updated') === 'true') msg = t.settingsUpdated;
        if (msg) window.showToast(msg);
        window.history.replaceState({}, document.title, window.location.pathname);
      });
    });
  }
}
