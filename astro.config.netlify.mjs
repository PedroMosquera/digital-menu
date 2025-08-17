import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import netlify from '@astrojs/netlify';

export default defineConfig({
  integrations: [tailwind()],
  output: 'server',
  adapter: netlify({
    edgeMiddleware: false
  }),
  build: {
    inlineStylesheets: 'auto'
  },
  vite: {
    build: {
      minify: false,
      target: 'node20',
      rollupOptions: {
        external: (id) => {
          // Mark all Node.js built-in modules as external
          const builtins = ['stream', 'http', 'https', 'url', 'zlib', 'fs', 'path', 'crypto', 'util', 'buffer', 'events', 'punycode', 'os', 'net', 'tls'];
          return builtins.includes(id) || id.startsWith('node:');
        },
        output: {
          format: 'esm'
        }
      }
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify('production')
    },
    ssr: {
      noExternal: ['@supabase/supabase-js'],
      target: 'node'
    }
  },
  security: {
    checkOrigin: true
  }
});
