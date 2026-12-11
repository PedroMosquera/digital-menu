# digital-menu

A restaurant menu you swipe through like stories: one dish per screen, each with a photo or short video. Swipe up and down for dishes, left and right for sections (starters, mains, drinks). Staff edit dishes, prices, allergens and translations from a small admin page.

It was an idea I prototyped for a rooftop bar and didn't take further. The code is here to read, not to run: there are no setup instructions and I'm not maintaining it.

![Phone and admin screens](public/og-image.png)

## What's in it

- Astro with server rendering, Tailwind, and Embla Carousel for the swipe.
- Supabase for Postgres, auth and media storage. Row-level security keeps the public menu read-only and the admin routes behind a login (`src/middleware.ts`).
- Dish titles and descriptions in English, Spanish and Catalan, plus allergen tags per dish.
- Vitest tests for the admin handlers, auth, i18n and menu settings under `src/utils/__tests__`.

The data in `supabase/seed.sql` is a demo menu for a made-up restaurant.

## License

MIT, see [LICENSE](LICENSE).
