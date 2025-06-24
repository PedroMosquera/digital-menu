import EmblaCarousel from 'embla-carousel';

export function initCarousels() {
  const sectionNodes = document.querySelectorAll('.embla-section');
  sectionNodes.forEach((section) => {
    EmblaCarousel(section, { loop: false, axis: 'y', dragFree: true });
  });

  const menu = document.querySelector('.embla-menu');
  if (menu) {
    EmblaCarousel(menu, { loop: false, axis: 'x' });
  }
}

document.addEventListener('DOMContentLoaded', initCarousels);
