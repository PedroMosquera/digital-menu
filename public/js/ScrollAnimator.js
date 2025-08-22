// Public ScrollAnimator: dynamically load Embla when not provided globally.
// Requires CSP to allow https://cdn.jsdelivr.net for scripts in production.
async function startScrollAnimator() {
  try {
    const EmblaCarousel =
      // Prefer global if already included elsewhere
      (typeof window !== 'undefined' && window.EmblaCarousel)
        ? window.EmblaCarousel
        // Otherwise load ESM from jsDelivr
        : (await import('https://cdn.jsdelivr.net/npm/embla-carousel@7.1.0/embla-carousel.esm.js')).default;
    initCarousels(EmblaCarousel);
  } catch (err) {
    console.error('[ScrollAnimator] Failed to load EmblaCarousel:', err);
  }
}

function initCarousels(EmblaCarousel) {
  // Initialize horizontal carousel for sections
  const horizontalEmblaNode = document.querySelector('.embla-horizontal');
  if (!horizontalEmblaNode) return;

  const horizontalEmbla = EmblaCarousel(horizontalEmblaNode, { 
    loop: false, 
    axis: 'x',
    dragFree: false,
    containScroll: 'trimSnaps'
  });

  // Create horizontal swipe indicators (left/right) for sections
  const createHorizontalIndicators = () => {
    const container = horizontalEmblaNode;
    if (!container) return;
    // Ensure positioned container for absolute children
    container.classList.add('relative');

    // Reuse if already created to avoid duplicates
    let left = container.querySelector('.embla-indicator-left');
    let right = container.querySelector('.embla-indicator-right');

    if (!left) {
      left = document.createElement('div');
      left.className = 'embla-indicator-left pointer-events-none select-none absolute top-1/2 left-3 transform -translate-y-1/2 text-white/90 text-3xl drop-shadow z-20 animate-pulse lg:hidden';
      left.innerHTML = '&larr;';
      container.appendChild(left);
    }

    if (!right) {
      right = document.createElement('div');
      right.className = 'embla-indicator-right pointer-events-none select-none absolute top-1/2 right-3 transform -translate-y-1/2 text-white/90 text-3xl drop-shadow z-20 animate-pulse lg:hidden';
      right.innerHTML = '&rarr;';
      container.appendChild(right);
    }

    const update = () => {
      const canPrev = horizontalEmbla.canScrollPrev();
      const canNext = horizontalEmbla.canScrollNext();
      left.style.display = canPrev ? 'block' : 'none';
      right.style.display = canNext ? 'block' : 'none';
    };

    // Initial state and listeners
    update();
    horizontalEmbla.on('select', update);
    horizontalEmbla.on('reInit', update);
  };

  // Create bottom dots (pagination) for sections
  const createSectionDots = () => {
    const container = horizontalEmblaNode;
    if (!container) return;
    container.classList.add('relative');

    let dotsWrap = container.querySelector('.embla-dots');
    if (!dotsWrap) {
      dotsWrap = document.createElement('div');
      dotsWrap.className = 'embla-dots absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-20 lg:hidden';
      container.appendChild(dotsWrap);
    } else {
      dotsWrap.innerHTML = '';
    }

    const count = horizontalEmbla.scrollSnapList().length;
    const dots = [];
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'w-2.5 h-2.5 rounded-full bg-white/30 transition-colors';
      dot.addEventListener('click', () => horizontalEmbla.scrollTo(i));
      dotsWrap.appendChild(dot);
      dots.push(dot);
    }

    const update = () => {
      const selected = horizontalEmbla.selectedScrollSnap();
      dots.forEach((dot, idx) => {
        dot.className = 'w-2.5 h-2.5 rounded-full transition-colors ' + (idx === selected ? 'bg-white' : 'bg-white/30');
      });
    };

    update();
    horizontalEmbla.on('select', update);
    horizontalEmbla.on('reInit', () => {
      // Rebuild on reInit in case slide count changes
      createSectionDots();
    });
  };

  // Store vertical embla instances
  const verticalEmblas = new Map();

  // Initialize vertical carousels for each section
  const initVerticalCarousels = () => {
    const verticalEmblaNodes = document.querySelectorAll('.embla-vertical');
    verticalEmblaNodes.forEach((node, index) => {
      const verticalEmbla = EmblaCarousel(node, {
        loop: false,
        axis: 'y',
        dragFree: false,
        containScroll: 'trimSnaps'
      });
      
      verticalEmblas.set(index, verticalEmbla);
      
      // Update item counter when vertical carousel changes
      verticalEmbla.on('select', () => {
        updateItemCounter(index);
      });
    });
  };

  // Update section header and item counter
  const updateSectionHeader = () => {
    const currentSectionIndex = horizontalEmbla.selectedScrollSnap();
    const sections = document.querySelectorAll('.embla__slide[data-section-name]');
    const currentSection = sections[currentSectionIndex];
    const sectionHeaderElement = document.getElementById('current-section');
    
    if (currentSection && sectionHeaderElement) {
      const sectionName = currentSection.getAttribute('data-section-name');
      sectionHeaderElement.textContent = sectionName;
    }
    
    // Update item counter for current section
    updateItemCounter(currentSectionIndex);
  };

  // Update item counter (current item / total items in section)
  const updateItemCounter = (sectionIndex) => {
    const verticalEmbla = verticalEmblas.get(sectionIndex);
    const currentItemElement = document.getElementById('current-item');
    const totalItemsElement = document.getElementById('total-items');
    
    if (verticalEmbla && currentItemElement && totalItemsElement) {
      const currentItemIndex = verticalEmbla.selectedScrollSnap();
      const totalItems = verticalEmbla.scrollSnapList().length;
      
      currentItemElement.textContent = currentItemIndex + 1;
      totalItemsElement.textContent = totalItems;
    }
  };

  // Initialize vertical carousels
  initVerticalCarousels();
  // Add horizontal indicators for inter-section navigation
  createHorizontalIndicators();
  // Add bottom dots to show number of sections
  createSectionDots();

  // Update header on horizontal slide change
  horizontalEmbla.on('select', updateSectionHeader);
  
  // Initialize with first section
  updateSectionHeader();

  // Handle keyboard navigation
  document.addEventListener('keydown', (e) => {
    const currentSectionIndex = horizontalEmbla.selectedScrollSnap();
    const currentVerticalEmbla = verticalEmblas.get(currentSectionIndex);
    
    switch(e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        horizontalEmbla.scrollPrev();
        break;
      case 'ArrowRight':
        e.preventDefault();
        horizontalEmbla.scrollNext();
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (currentVerticalEmbla) {
          currentVerticalEmbla.scrollPrev();
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (currentVerticalEmbla) {
          currentVerticalEmbla.scrollNext();
        }
        break;
    }
  });

  // Add swipe indicators (optional visual feedback)
  const addSwipeIndicators = () => {
    const sections = document.querySelectorAll('.embla-section');
    sections.forEach((section, sectionIndex) => {
      const items = section.querySelectorAll('.dish-slide');
      if (items.length > 1) {
        // Add subtle swipe indicator for vertical navigation
        items.forEach((item, itemIndex) => {
          if (itemIndex < items.length - 1) {
            const indicator = document.createElement('div');
            indicator.className = 'absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white/50 text-xs animate-pulse';
            indicator.innerHTML = '↓ Swipe up/down for more items';
            item.appendChild(indicator);
          }
        });
      }
    });
  };

  // Add indicators after a short delay
  setTimeout(addSwipeIndicators, 1000);
}

document.addEventListener('DOMContentLoaded', startScrollAnimator);
