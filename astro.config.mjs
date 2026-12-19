// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// Static output, one folder per page (/camp/ -> camp/index.html), and every internal URL
// ends in a slash. GitHub Pages serves camp/index.html at /camp/ and redirects /camp to it,
// so links, canonicals and the sitemap all use the slashed form.
/* site.css imports colors_and_type.css with a cache-busting query (?v=N), which Vite
   leaves as an unresolved runtime @import. Astro fingerprints the bundled CSS itself, so
   the query is not needed here: drop it and let Vite inline the file. site.css stays
   untouched for the live site. */
const inlineTokenImport = {
  name: 'audax:inline-token-import',
  enforce: /** @type {const} */ ('pre'),
  /** @param {string} code @param {string} id */
  transform(code, id) {
    if (!id.split('?')[0].endsWith('/site.css')) return null;
    return code.replace(/@import url\('colors_and_type\.css\?v=\d+'\);/, "@import './colors_and_type.css';");
  },
};

export default defineConfig({
  site: 'https://audax.earth',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // public/assets is a generated copy of the old site's assets/ (tools/astro/sync-assets.mjs),
  // so the live SPA and the Astro build share one set of files until the switch-over.
  publicDir: 'public',
  integrations: [
    // React only renders the stateful pages (camp, living-intelligence) as islands.
    react(),
    // Every built page except the /why/ forwarder (its canonical is /) and the 404.
    sitemap({ filter: (page) => !/\/(why|404)\/?$/.test(new URL(page).pathname) }),
  ],
  vite: { plugins: [inlineTokenImport] },
});
