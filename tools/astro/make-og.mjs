#!/usr/bin/env node
/* Render the 1200×630 share cards that had none: the home page (Audax OS) and the camp.
   Draws an HTML card in headless Chrome with the site's own fonts and art, and saves a
   JPEG into public/assets/og/. Run again after changing a card:

     node tools/astro/make-og.mjs

   The agents and living-intelligence cards already exist (public/assets/og/). */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '../..');
const file = (p) => 'file://' + path.join(ROOT, p).split(path.sep).map(encodeURIComponent).join('/');
const font = (name) => file(`public/assets/fonts/${name}`);

const css = `
@font-face { font-family: 'Instrument Serif'; src: url(${font('instrument-serif-latin-400-normal.woff2')}); }
@font-face { font-family: 'Instrument Serif'; font-style: italic; src: url(${font('instrument-serif-latin-400-italic.woff2')}); }
@font-face { font-family: 'Hanken Grotesk'; font-weight: 400; src: url(${font('hanken-grotesk-latin-400-normal.woff2')}); }
@font-face { font-family: 'Hanken Grotesk'; font-weight: 500; src: url(${font('hanken-grotesk-latin-500-normal.woff2')}); }
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
.card { position: relative; width: 1200px; height: 630px; box-sizing: border-box; padding: 72px 80px;
  display: flex; flex-direction: column; justify-content: space-between; color: #fff;
  font-family: 'Hanken Grotesk', sans-serif; }
.bg { position: absolute; inset: 0; background-size: cover; background-position: center; z-index: -2; }
.veil { position: absolute; inset: 0; z-index: -1; }
.brand { display: flex; align-items: center; gap: 16px; font-size: 18px; font-weight: 500; letter-spacing: 0.22em; text-transform: uppercase; }
.brand img { width: 44px; height: 44px; }
h1 { font-family: 'Instrument Serif', serif; font-weight: 400; font-size: 76px; line-height: 1.02; letter-spacing: -0.02em; margin: 0; max-width: 980px; }
h1 em { color: #D6DD96; }
.meta { font-size: 22px; color: rgba(255,255,255,0.86); }
`;

const CARDS = [
  {
    out: 'public/assets/og/audax-os.jpg',
    bg: `linear-gradient(180deg, #0E2419 0%, #1F4D2E 55%, #3f8657 100%)`,
    veil: 'transparent',
    title: 'How do we build <em>thriving organizations</em> in the age of humans and agents?',
    meta: 'Audax OS · an open organizational OS for the agentic age · audax.earth',
  },
  {
    out: 'public/assets/og/camp-audax.jpg',
    bg: `url(${file('public/assets/photos/forest-circle.webp')})`,
    veil: 'linear-gradient(180deg, rgba(14,36,25,0.55) 0%, rgba(14,36,25,0.35) 45%, rgba(14,36,25,0.8) 100%)',
    title: 'Camp Audax: AI as the coordination layer of a <em>wiser, regenerative</em> society',
    meta: '15–18 October 2026 · Camp Navarro, California · audax.earth/camp',
  },
];

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const c of CARDS) {
  // A file:// page, so the card can load the local fonts and images (about:blank cannot).
  const tmp = path.join(os.tmpdir(), `og-card-${process.pid}.html`);
  fs.writeFileSync(tmp, `<!doctype html><html><head><style>${css}</style></head><body>
    <div class="card">
      <div class="bg" style="background:${c.bg};background-size:cover;background-position:center"></div>
      <div class="veil" style="background:${c.veil}"></div>
      <div class="brand"><img src="${file('public/assets/audax-os-logo-white-512.png')}" alt=""><span>Audax OS</span></div>
      <h1>${c.title}</h1>
      <div class="meta">${c.meta}</div>
    </div></body></html>`);
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(ROOT, c.out), type: 'jpeg', quality: 86 });
  fs.rmSync(tmp);
  console.log(`${c.out}: ${(fs.statSync(path.join(ROOT, c.out)).size / 1024).toFixed(0)} KB`);
}
await browser.close();
