#!/usr/bin/env node
/* Check the built site in dist/ the way a crawler or agent without JavaScript reads it.
   Fails (exit 1) on any error; prints warnings. Run after `npm run build`:

     node tools/astro/check-dist.mjs

   Per route in src/lib/routes.ts: the page exists at /<key>/ (home at /); exactly one
   <title>, description, canonical (self, absolute, trailing slash), og:image (1200×630
   file present in dist), one <h1>, real text in the raw HTML; no old hash-route links
   (href="#key"); every internal link resolves to a built page. Site-wide: robots.txt,
   sitemap lists every route and nothing else, llms.txt, 404.html, CNAME, no Midjourney
   source PNGs shipped. Phase 2 lifts this into the website-seo skill. */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://audax.earth';
const src = fs.readFileSync(path.join(ROOT, 'src/lib/routes.ts'), 'utf8');
const block = src.slice(src.indexOf('export const ROUTES'), src.indexOf('} satisfies'));
const keys = [...block.matchAll(/^  '?([a-z-]+)'?: \{/gm)].map((m) => m[1]);
const HOME = 'why';
const urlPath = (k) => (k === HOME ? '/' : `/${k}/`);
const fileFor = (p) => path.join(DIST, p.replace(/^\//, ''), p.endsWith('/') ? 'index.html' : '');

const errors = [], warnings = [];
const err = (k, m) => errors.push(`${k}: ${m}`);
const warn = (k, m) => warnings.push(`${k}: ${m}`);
const all = (html, re) => [...html.matchAll(re)];
const textOf = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

if (keys.length < 10) err('routes', `parsed only ${keys.length} keys from routes.ts`);
const rows = [];
for (const k of keys) {
  const p = urlPath(k);
  const f = fileFor(p);
  if (!fs.existsSync(f)) { err(k, `missing ${path.relative(ROOT, f)}`); continue; }
  const html = fs.readFileSync(f, 'utf8');
  const titles = all(html, /<title>([^<]*)<\/title>/g);
  if (titles.length !== 1 || !titles[0][1].trim()) err(k, `expected one non-empty <title>, found ${titles.length}`);
  if (all(html, /<meta name="description" content="[^"]+"/g).length !== 1) err(k, 'expected one meta description');
  const canon = all(html, /<link rel="canonical" href="([^"]+)"/g);
  if (canon.length !== 1 || canon[0][1] !== SITE + p) err(k, `canonical should be ${SITE + p}, found ${canon.map((c) => c[1]).join(', ') || 'none'}`);
  const og = html.match(/<meta property="og:image" content="([^"]+)"/);
  if (!og) err(k, 'no og:image');
  else if (!fs.existsSync(path.join(DIST, new URL(og[1]).pathname))) err(k, `og:image ${og[1]} not in dist`);
  if (!/og:image:width" content="1200"/.test(html)) err(k, 'og:image is not declared 1200 wide');
  const h1 = all(html, /<h1[\s>]/g).length;
  if (h1 === 0) err(k, 'no <h1>');
  else if (h1 > 1) warn(k, `${h1} <h1> elements`);
  if (/noindex/.test(html)) err(k, 'indexable page carries noindex');
  const text = textOf(html);
  if (text.length < 500) err(k, `only ${text.length} characters of text without JavaScript`);
  for (const m of all(html, /href="#([a-z-]+)(?:\/[^"]*)?"/g)) {
    // An in-page anchor whose id happens to equal a route key (#why on /living-intelligence/) is fine.
    if (keys.includes(m[1]) && !html.includes(`id="${m[1]}"`)) err(k, `old hash-route link href="#${m[1]}"`);
  }
  for (const m of all(html, /href="(\/[^"#?]*)(?:[#?][^"]*)?"/g)) {
    const target = m[1];
    if (target.startsWith('//')) continue;
    const t = target.endsWith('/') ? path.join(DIST, target, 'index.html') : path.join(DIST, target);
    if (!fs.existsSync(t)) err(k, `broken internal link ${target}`);
  }
  for (const m of all(html, /(?:src|href)="(\/assets\/[^"?#]+)/g)) {
    if (!fs.existsSync(path.join(DIST, decodeURI(m[1])))) err(k, `missing asset ${m[1]}`);
  }
  const ld = all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
  for (const s of ld) { try { JSON.parse(s[1]); } catch { err(k, 'invalid JSON-LD'); } }
  rows.push({ key: k, path: p, kb: +(Buffer.byteLength(html) / 1024).toFixed(1), textChars: text.length, h1, jsonLd: ld.length });
}

const need = ['robots.txt', 'sitemap-index.xml', 'llms.txt', '404.html', 'CNAME'];
for (const n of need) if (!fs.existsSync(path.join(DIST, n))) err('site', `missing ${n}`);
if (fs.existsSync(path.join(DIST, 'robots.txt'))) {
  const r = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
  if (/Disallow:\s*\/\s*$/m.test(r)) err('robots', 'robots.txt disallows the whole site');
  if (!/Sitemap: https:\/\/audax\.earth\/sitemap-index\.xml/.test(r)) err('robots', 'robots.txt does not point at the sitemap');
}
const smaps = fs.readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f));
const locs = smaps.flatMap((f) => [...fs.readFileSync(path.join(DIST, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
for (const k of keys) if (!locs.includes(SITE + urlPath(k))) err('sitemap', `missing ${SITE + urlPath(k)}`);
for (const l of locs) if (!keys.some((k) => SITE + urlPath(k) === l)) err('sitemap', `unexpected ${l}`);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(path.join(DIST, 'assets'))) {
  if (/\/(backgrounds|accent-images)\/.*\.png$/.test(f)) err('assets', `source PNG shipped: ${path.relative(DIST, f)}`);
}

console.table(rows);
for (const w of warnings) console.log('warning ' + w);
for (const e of errors) console.log('ERROR   ' + e);
console.log(`${rows.length}/${keys.length} routes checked, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
