// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { makeLastmod } from './scripts/lastmod.mjs';

// Each page's <lastmod>: frontmatter, else the last git commit touching its source file.
const lastmod = makeLastmod(import.meta.dirname);

// Static output, one folder per page (/camp/ -> camp/index.html), and every internal URL
// ends in a slash. GitHub Pages serves camp/index.html at /camp/ and redirects /camp to it,
// so links, canonicals and the sitemap all use the slashed form.
export default defineConfig({
  site: 'https://audax.earth',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // public/ is copied into dist/ as is: assets/ (fonts, WebP art, photos, share cards),
  // CNAME and robots.txt. The Midjourney source PNGs live in art-source/, outside it.
  publicDir: 'public',
  integrations: [
    // React only renders the stateful pages (camp, living-intelligence) as islands.
    react(),
    // Every built page except the /why/ forwarder (its canonical is /) and the 404.
    sitemap({
      filter: (page) => !/\/(why|404)\/?$/.test(new URL(page).pathname),
      serialize(item) {
        const date = lastmod(new URL(item.url).pathname);
        return date ? { ...item, lastmod: date } : item;
      },
    }),
  ],
});
