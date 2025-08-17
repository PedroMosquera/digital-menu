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
      minify: 'esbuild',
      rollupOptions: {
        external: ['stream', 'http', 'https', 'url', 'zlib', 'fs', 'path', 'crypto', 'util', 'buffer', 'events'],
        output: {
          manualChunks: undefined
        }
      }
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify('production')
    },
    ssr: {
      noExternal: ['@supabase/supabase-js']
    }
  },
  security: {
    checkOrigin: true
  }
});
