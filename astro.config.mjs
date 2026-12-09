// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import blogEditor from './integrations/blog-editor.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://mailtemi.com',
  redirects: { '/404': '/404.html' },
  i18n: {
    locales: ['en', 'bg'],
    defaultLocale: 'en',
    // English keeps its existing unprefixed URLs; Bulgarian lives under /bg.
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    blogEditor(),
    mdx(),
    sitemap({
      filter: (page) => !/\/preview\/?$/.test(new URL(page).pathname),
      i18n: { defaultLocale: 'en', locales: { en: 'en', bg: 'bg' } },
    }),
  ],
});
