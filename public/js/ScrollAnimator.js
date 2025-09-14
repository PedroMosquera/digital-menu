// ScrollAnimator: Native scroll-based navigation with section highlighting
// Replaces Embla carousel with Intersection Observer and smooth scrolling

class ScrollNavigator {
  constructor() {
    this.sections = [];
    this.navButtons = [];
    this.activeIndex = 0;
    this.observer = null;
    this.isScrolling = false;
    
    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }

  setup() {
    this.sections = Array.from(document.querySelectorAll('.menu-section'));
    this.navButtons = Array.from(document.querySelectorAll('.section-nav-btn'));
    
    if (this.sections.length === 0 || this.navButtons.length === 0) {
      console.warn('[ScrollNavigator] No sections or navigation buttons found');
      return;
    }

    this.setupIntersectionObserver();
    this.setupNavigationClickHandlers();
    this.setupKeyboardNavigation();
    this.setActiveButton(0); // Initialize first button as active
  }

  setupIntersectionObserver() {
    const options = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: [0.1, 0.3, 0.5]
    };

    this.observer = new IntersectionObserver((entries) => {
      if (this.isScrolling) return; // Prevent conflicts during programmatic scrolling

      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.1) {
          const sectionIndex = parseInt(entry.target.getAttribute('data-section-index'));
          if (!isNaN(sectionIndex) && sectionIndex !== this.activeIndex) {
            this.setActiveButton(sectionIndex);
          }
        }
      });
    }, options);

    // Observe all sections
    this.sections.forEach(section => {
      this.observer.observe(section);
    });
  }

  setupNavigationClickHandlers() {
    this.navButtons.forEach((button, index) => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.scrollToSection(index);
      });
    });
  }

  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      // Only handle navigation if not in an input field
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      switch(e.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          this.navigateToPrevious();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          this.navigateToNext();
          break;
        case 'Home':
          e.preventDefault();
          this.scrollToSection(0);
          break;
        case 'End':
          e.preventDefault();
          this.scrollToSection(this.sections.length - 1);
          break;
      }
    });
  }

  setActiveButton(index) {
    if (index < 0 || index >= this.navButtons.length) return;
    
    this.activeIndex = index;
    
    this.navButtons.forEach((btn, i) => {
      if (i === index) {
        btn.classList.add('active');
        btn.classList.remove('text-gray-300');
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.classList.remove('active');
        btn.classList.add('text-gray-300');
        btn.removeAttribute('aria-current');
      }
    });
  }

  scrollToSection(index) {
    if (index < 0 || index >= this.sections.length) return;
    
    const targetSection = this.sections[index];
    if (!targetSection) return;

    this.isScrolling = true;
    this.setActiveButton(index);

    // Calculate scroll position accounting for sticky header
    const headerHeight = document.querySelector('.sticky-navigation')?.offsetHeight || 80;
    const targetPosition = targetSection.offsetTop - headerHeight - 10;

    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });

    // Reset scrolling flag after animation completes
    setTimeout(() => {
      this.isScrolling = false;
    }, 1000);
  }

  navigateToPrevious() {
    const prevIndex = Math.max(0, this.activeIndex - 1);
    this.scrollToSection(prevIndex);
  }

  navigateToNext() {
    const nextIndex = Math.min(this.sections.length - 1, this.activeIndex + 1);
    this.scrollToSection(nextIndex);
  }

  // Public method to update sections if content changes dynamically
  refresh() {
    if (this.observer) {
      this.observer.disconnect();
    }
    this.setup();
  }

  // Cleanup method
  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
    
    this.navButtons.forEach(button => {
      button.removeEventListener('click', this.scrollToSection);
    });
    
    document.removeEventListener('keydown', this.setupKeyboardNavigation);
  }
}

// Initialize the scroll navigator
let scrollNavigator = null;

function startScrollNavigator() {
  try {
    scrollNavigator = new ScrollNavigator();
  } catch (err) {
    console.error('[ScrollNavigator] Failed to initialize:', err);
  }
}

// Auto-start when DOM is ready
document.addEventListener('DOMContentLoaded', startScrollNavigator);

// Export for potential external use
if (typeof window !== 'undefined') {
  window.ScrollNavigator = ScrollNavigator;
  window.scrollNavigator = scrollNavigator;
}
