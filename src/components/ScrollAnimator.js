import EmblaCarousel from 'embla-carousel';

export function initCarousels() {
  // Initialize horizontal carousel for sections
  const emblaNode = document.querySelector('.embla');
  if (!emblaNode) return;

  const embla = EmblaCarousel(emblaNode, { 
    loop: false, 
    axis: 'x',
    dragFree: false,
    containScroll: 'trimSnaps'
  });

  // Update section header when section changes
  const updateSectionHeader = () => {
    const currentIndex = embla.selectedScrollSnap();
    const sections = document.querySelectorAll('.embla__slide[data-section-name]');
    const currentSection = sections[currentIndex];
    const sectionHeaderElement = document.getElementById('current-section');
    
    if (currentSection && sectionHeaderElement) {
      const sectionName = currentSection.getAttribute('data-section-name');
      sectionHeaderElement.textContent = sectionName;
    }
  };

  // Update header on slide change
  embla.on('select', updateSectionHeader);
  
  // Initialize with first section
  updateSectionHeader();

  // Add touch/swipe support for better mobile experience
  let startY = 0;
  let startX = 0;
  let isVerticalScroll = false;

  emblaNode.addEventListener('touchstart', (e) => {
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
    isVerticalScroll = false;
  });

  emblaNode.addEventListener('touchmove', (e) => {
    const currentY = e.touches[0].clientY;
    const currentX = e.touches[0].clientX;
    const diffY = Math.abs(currentY - startY);
    const diffX = Math.abs(currentX - startX);

    // Determine if this is a vertical scroll within a section
    if (diffY > diffX && diffY > 10) {
      isVerticalScroll = true;
    }
  });

  // Prevent horizontal carousel from interfering with vertical scrolling
  emblaNode.addEventListener('touchend', (e) => {
    if (isVerticalScroll) {
      e.preventDefault();
    }
  });
}

document.addEventListener('DOMContentLoaded', initCarousels);
