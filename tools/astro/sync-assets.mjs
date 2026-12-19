#!/usr/bin/env node
/* Copy the old site's assets/ into public/assets/ for the Astro build.

   Until the switch-over the live React site is served from the repo root and reads
   assets/ there, so the files cannot move yet. This copy (git-ignored) lets Astro serve
   the same files without duplicating them in git. After the switch-over, move assets/
   into public/ for real and delete this script.

   Skipped: the Midjourney source PNGs beside the WebP re-encodes (1.6-2.2 MB each; the
   site references only the .webp files), and the PDF reports' source folders. */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SRC = path.join(ROOT, 'assets');
const DST = path.join(ROOT, 'public', 'assets');
const SOURCE_ART = new Set(['backgrounds', 'accent-images']);

fs.rmSync(DST, { recursive: true, force: true });
fs.cpSync(SRC, DST, {
  recursive: true,
  filter: (src) => {
    const rel = path.relative(SRC, src).split(path.sep);
    return !(SOURCE_ART.has(rel[0]) && src.endsWith('.png'));
  },
});
let n = 0, bytes = 0;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) walk(p); else { n++; bytes += fs.statSync(p).size; }
});
walk(DST);
console.log(`sync-assets: ${n} files, ${(bytes / 1e6).toFixed(1)} MB -> public/assets/`);
