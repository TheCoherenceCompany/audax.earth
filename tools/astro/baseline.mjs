#!/usr/bin/env node
/* Capture a site's pages for migration comparison: full-page screenshots at mobile and
   desktop, the rendered DOM, the visible text, and the raw HTML exactly as served.

     node tools/astro/baseline.mjs --base https://audax.earth --mode hash --out docs/baseline
     node tools/astro/baseline.mjs --base http://localhost:4321 --mode path --out docs/compare --only why

   --mode hash   visits <base>/#<key>   (the old React SPA)
   --mode path   visits <base>/<key>/   (the Astro build; `why` is served at /)
   --only a,b    capture only these keys
   --motion      leave animations on (default: prefers-reduced-motion, so runs are repeatable)
   --nojs        browse with JavaScript disabled (what a non-rendering crawler or agent gets)

   Uses the installed Google Chrome (Playwright's `channel: 'chrome'`), so no browser download.
   Written for the audax.earth pilot; phase 2 lifts it into the website-migrate skill. */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]);
  return acc;
}, []));
const BASE = String(args.base || 'https://audax.earth').replace(/\/$/, '');
const MODE = args.mode || 'hash';
const OUT = path.resolve(args.out || 'docs/baseline');
const MOTION = Boolean(args.motion);
const NOJS = Boolean(args.nojs);

// Every key in ROUTES (app.jsx), in registry order. Kept here rather than parsed so the
// script also works against a build that no longer has app.jsx.
const ROUTE_KEYS = ['why', 'agents', 'agents-kinds', 'agents-hold', 'agents-next', 'agents-ja', 'map',
  'spheres', 'layers', 'modes', 'whofor', 'camp', 'living-intelligence', 'sorrel', 'build', 'join'];
const keys = args.only ? String(args.only).split(',') : ROUTE_KEYS;

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
};

const urlFor = (key) => MODE === 'hash'
  ? `${BASE}/#${key}`
  : `${BASE}${key === 'why' ? '/' : `/${key}/`}`;

for (const d of ['screenshots', 'dom', 'text', 'raw']) fs.mkdirSync(path.join(OUT, d), { recursive: true });

// Scroll the whole page in steps so lazy images load and scroll-triggered reveals fire,
// then return to the top before the full-page shot.
async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  if (NOJS) { await page.waitForTimeout(800); return; }
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(800);
}

const browser = await chromium.launch({ channel: 'chrome' });
const summary = [];

for (const key of keys) {
  const url = urlFor(key);
  // Raw HTML as served: what a crawler or agent that does not run JavaScript receives.
  const res = await fetch(url.split('#')[0]);
  const raw = await res.text();
  fs.writeFileSync(path.join(OUT, 'raw', `${key}.html`), raw);

  const row = { key, url, status: res.status, rawBytes: Buffer.byteLength(raw) };
  for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
    const ctx = await browser.newContext({ ...vp, reducedMotion: MOTION ? 'no-preference' : 'reduce', javaScriptEnabled: !NOJS });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await settle(page);
    const file = path.join(OUT, 'screenshots', `${key}--${vpName}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    row[`${vpName}Height`] = height;
    if (vpName === 'desktop') {
      fs.writeFileSync(path.join(OUT, 'dom', `${key}.html`), await page.content());
      const text = await page.evaluate(() => document.body.innerText);
      fs.writeFileSync(path.join(OUT, 'text', `${key}.txt`), text);
      row.title = await page.title();
      row.textChars = text.length;
      row.h1 = await page.evaluate(() => document.querySelectorAll('h1').length);
    }
    if (errors.length) row[`${vpName}Errors`] = errors;
    await ctx.close();
  }
  summary.push(row);
  console.log(`${key}: ${row.status}, desktop ${row.desktopHeight}px, mobile ${row.mobileHeight}px, ${row.textChars} chars`);
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify({ base: BASE, mode: MODE, reducedMotion: !MOTION, javaScript: !NOJS,
  capturedAt: new Date().toISOString(), routes: summary }, null, 2));
