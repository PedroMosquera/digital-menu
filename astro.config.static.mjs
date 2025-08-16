import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [tailwind()],
  output: 'static',
  build: {
    inlineStylesheets: 'auto',
    assets: '_astro'
  },
  vite: {
    build: {
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true
        },
        mangle: {
          toplevel: true
        }
      },
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['@supabase/supabase-js'],
            utils: ['./src/utils/dishes']
          }
        }
      }
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify('production')
    }
  },
  // Note: Static build removes server-side admin features
  // Use this only for public menu deployment
  site: 'https://your-username.github.io',
  base: '/digital-menu'
});
