// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://omurbektass.github.io',
  base: '/sniperespor-v2/',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
