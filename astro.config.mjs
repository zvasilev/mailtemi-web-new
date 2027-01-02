// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import blogEditor from './integrations/blog-editor.mjs';

// Preserve bookmarks to the earlier blog tags in both languages.
const oldCategories = {
  android: 'news',
  gnome: 'news',
  ios: 'sync-offline',
  calendars: 'calendar-contacts',
  calendaring: 'calendar-contacts',
  contacts: 'calendar-contacts',
  caldav: 'calendar-contacts',
  jmap: 'protocols',
  tech: 'protocols',
  config: 'protocols',
  ux: 'email',
  security: 'privacy-security',
  push: 'sync-offline',
};
const categoryRedirects = Object.fromEntries(
  ['', '/bg'].flatMap(prefix => Object.entries(oldCategories).map(([from, to]) => [
    `${prefix}/categories/${from}`, `${prefix}/categories/${to}/`,
  ])),
);

// The home page says all that the features page did; its old address leads there.
const pageRedirects = { '/features': '/#mail', '/bg/features': '/bg/#mail' };

// https://astro.build/config
export default defineConfig({
  site: 'https://mailtemi.com',
  redirects: { ...categoryRedirects, ...pageRedirects },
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
