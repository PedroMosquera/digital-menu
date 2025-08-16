import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import netlify from '@astrojs/netlify';

export default defineConfig({
  integrations: [tailwind()],
  output: 'server',
  adapter: netlify({
    edgeMiddleware: true
  }),
  build: {
    inlineStylesheets: 'auto'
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
            utils: ['./src/utils/auth', './src/utils/dishes', './src/utils/admin-handlers']
          }
        }
      }
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify('production')
    }
  },
  security: {
    checkOrigin: true
  }
});
