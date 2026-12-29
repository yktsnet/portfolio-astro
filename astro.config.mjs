import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://ykts.net',
  output: 'static',
  adapter: cloudflare({
    imageService: 'compile',
    // PR CI has no Cloudflare credentials. A static-output build does not read remote bindings, so CI turns them off there to let the build pass
    remoteBindings: process.env.CF_REMOTE_BINDINGS !== 'false',
  }),
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['hono', 'simple-icons'],
    },
    ssr: {
      external: ["node:fs", "node:path"],
    },
  },
  // Inline page CSS into the HTML to remove the render-blocking CSS round trip
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [sitemap()],
  redirects: {
    '/about': '/#about',
    // Redirect to the current equivalents so that backlinks to removed pages (Zenn articles etc.) do not break
    '/impact': '/#works',
    '/works': '/#works',
    '/principles': '/#about',
    '/services/education': '/#workflow',
    '/services/operations': '/#works',
    '/services/ai-development': '/#workflow',
    '/services/ai-development/workflow': '/#workflow',
  },
});
