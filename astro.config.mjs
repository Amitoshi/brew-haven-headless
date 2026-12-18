// @ts-check
import { defineConfig } from 'astro/config';

// Static build. Product pages are generated at build time from the
// Shopify Storefront API; the cart runs in the browser against the same API.
// Hosted as a sub-folder of the portfolio: https://amitjyotishaw.com/demos/brew-haven/
export default defineConfig({
  site: 'https://amitjyotishaw.com',
  base: '/demos/brew-haven',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
