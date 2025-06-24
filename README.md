# Digital Menu

This project is a proof of concept for a swipeable, story-style menu built with [Astro](https://astro.build/). The interface focuses on a mobile-first experience where each dish is showcased with a photo or video. Users swipe up or down to view other dishes in the current section and swipe left or right to switch between menu sections (e.g., Main Dishes, Desserts).

## Features

- Vertical swipe through dishes using **Embla Carousel**
- Horizontal swipe to change sections
- Tailwind CSS for styling with a dark blue palette
- Data driven from `src/data/menu.json`

## Development

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The static site will be generated in `dist/`.
