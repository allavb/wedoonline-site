import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://wedoonline.ru',
  integrations: [preact(), sitemap()],
  build: { assets: 'assets', inlineStylesheets: 'always' },
  vite: { plugins: [tailwindcss()] },
});
