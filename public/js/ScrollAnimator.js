import EmblaCarousel from 'embla-carousel';

export function initCarousels() {
  // Initialize horizontal carousel for sections
  const horizontalEmblaNode = document.querySelector('.embla-horizontal');
  if (!horizontalEmblaNode) return;

  const horizontalEmbla = EmblaCarousel(horizontalEmblaNode, { 
    loop: false, 
    axis: 'x',
    dragFree: false,
    containScroll: 'trimSnaps'
  });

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

document.addEventListener('DOMContentLoaded', initCarousels);
