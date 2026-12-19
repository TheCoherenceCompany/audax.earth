# Astro pilot notes (audax.earth, phase 1)

Patterns settled while migrating audax.earth from the hash-routed React SPA to Astro static
output. Phase 2 lifts these into `Vorski-Imagineering/calliope-vox` (starter, workflows,
`website-migrate` and `website-seo` skills). Each entry says what was decided and why, and
what fought back.

Status: steps 1–2 of the phase (baseline, one page) done on 2026-12-19. Later steps add to this file.

## Layout of the repo during the migration

- Astro lives at the repo root beside the old site: `astro.config.mjs`, `tsconfig.json`,
  `package.json`, `src/`, `public/`. The old files (`index.html`, `dev.html`, `*.jsx`,
  `built/`, `assets/`, `site.css`, `colors_and_type.css`) stay untouched, so merging the
  branch changes nothing a visitor sees while Pages still publishes the branch root.
- **Assets are shared, not moved.** `tools/astro/sync-assets.mjs` copies `assets/` into
  `public/assets/` (git-ignored) before `dev` and `build`; it skips the Midjourney source
  PNGs beside the WebP re-encodes. After the switch-over, move `assets/` into `public/` and
  delete the script. Starter lesson: a migration needs a "shared assets" phase; a new site
  just uses `public/`.
- `public/CNAME` carries the custom domain into `dist/`.

## Config

- `output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`, `site` set
  to the production origin. Pages serve `camp/index.html` at `/camp/`.
- TypeScript: `astro/tsconfigs/strict`, `include` limited to `src/` so the old `.jsx`
  files at the root are not type-checked.
- Astro 7.5, Node 24.

## Global CSS

- `site.css` (which `@import`s `colors_and_type.css`) is imported once in the layout's
  frontmatter, so Vite bundles, minifies and fingerprints it. **The `?v=N` cache-busting
  chore disappears**: the bundle's file name changes when its content does.
- What fought: the `@import url('colors_and_type.css?v=326')` query made Vite leave the
  import as a runtime `@import` to a file that is not in `dist/`, so every token would
  have been undefined. Fixed with a 10-line Vite plugin in `astro.config.mjs` that drops the
  query before bundling. A new site should not put queries in CSS imports at all.
- The port's own CSS lives in `src/styles/astro-shims.css`, loaded after `site.css`, so
  `site.css` stays byte-identical with the live site until the switch.

## Buttons become links (the biggest source of visual drift)

The SPA drew nav entries, the phone sheet and every call to action as `<button onClick>`.
They are now `<a href>`: crawlable, middle-clickable, working with JavaScript off. Three
differences surfaced, all fixed in `astro-shims.css`:

1. The base `a` rule (underline border, forest hover colour) now applies; undone per class.
2. A button has `line-height: normal`; a link inherits the body's 1.6. The nav grew 4 px
   and shifted the whole page.
3. A button keeps the browser's default `1px 6px` padding where the class sets only one
   side; that padding was the nav's spacing.

One difference kept on purpose: the brand's "AUDAX OS" was in the browser's button font
(Arial), because `<button>` does not inherit `font-family`. As a link it is now Hanken
Grotesk, as the design intended. **Victor to confirm at visual sign-off.**

Skill lesson for `website-migrate`: grep for `<button` with navigation handlers first, and
check line-height, padding and font inheritance on each converted class.

## Pages: `.astro` for static markup

- Each page is `src/pages/<key>/index.astro` (`index.astro` for the home), wrapping
  `<Base page="key">`. The JSX converts almost mechanically: `className` → `class`,
  `dangerouslySetInnerHTML` → `set:html`, `.map()` unchanged, `key` props dropped.
- **Inline style numbers need units.** React turns `maxWidth: 880` into `880px`; Astro does
  not. Write style strings (`style="max-width:880px"`) to make it explicit.
- Per-page helper components (page-why.jsx's `Section`) become files under
  `src/components/<page>/`, since an `.astro` file has one component.
- The Why page's five question headings were `<h1>`; they are now `<h2 class="q-h1">`, so
  the page has one `<h1>`. `.q-h1` sets every property where `h1` and `h2` differ, so it
  renders the same.

## Islands

- **Effect-only code is a plain `<script>`, not a React island.** The hero canvas has no
  React state; it only draws. Its `useEffect` body moved verbatim into
  `src/scripts/living-hero.ts` (with `// @ts-nocheck` for now) and the component imports it
  in a `<script>`. Astro bundles it as a 5.2 KB module. No React runtime on the home page.
- Same for the nav's scrolled border and the phone sheet's drag (`Nav.astro`).
- Rule for the rest: a React island (`client:visible`) only where a component keeps state
  that changes markup (candidates: Living Intelligence canvas, camp team fetch, interactive
  diagrams). To be confirmed per page in step 3.

## Icons

Lucide was a 0.5 MB UMD script that swapped `<i data-lucide>` for SVGs after load.
`src/components/Icon.astro` inlines the same SVG at build time from `lucide-static`, with
the same `class="lucide lucide-<name>"`, so `site.css` applies unchanged.

## Routing

- `src/lib/routes.ts` replaces `ROUTES` in `app.jsx`: same fields minus `view`, typed with
  `satisfies Record<string, Route>`, so `href('camp')` is checked at build time. Nav, sheet
  and footer derive from it as before.
- `href(key, section?)` gives `/<key>/` (home at `/`) plus `#section`.

## Head

`src/layouts/Base.astro`: title, description, canonical, Open Graph and Twitter tags from
the route entry; fonts preloaded from `/assets/fonts/`; `lang` per route (`agents-ja` is
`ja`). JSON-LD, share image, sitemap and robots come in step 3.

## Checking parity

- `tools/astro/baseline.mjs`: captures every route (screenshots at 1440 and 390 wide, DOM,
  visible text, raw HTML) from either the hash SPA (`--mode hash`) or the Astro build
  (`--mode path`), with reduced motion so runs repeat; `--nojs` browses with JavaScript off.
- `tools/astro/compare.mjs`: pixel diff per screenshot pair (pixelmatch), page heights, and
  whether the visible text is identical.
- Result for the Why page: visible text identical with JavaScript on and off; page heights
  identical; 0.014 % of pixels differ on desktop and 0.004 % on mobile, all in the nav row
  (sub-pixel text positions and the brand font above).

## Numbers so far (home page, local preview vs live)

| | Live SPA | Astro prototype |
|---|---|---|
| Raw HTML | empty shell, 4 KB | full page, 18.5 KB (5.9 KB gzip) |
| JavaScript | React + 20 scripts + Lucide | 5.2 KB (hero animation) |
| Lighthouse mobile perf / LCP / TBT | 89 / 3.0 s / 50 ms | 94 / 1.1 s / 280 ms |
| Lighthouse desktop perf / LCP | 99 / 0.7 s | 100 / 0.3 s |
| Total bytes | 1,207 KiB | 785 KiB |

The prototype was measured on `astro preview` on localhost and the live site over the
network, so LCP is not a like-for-like comparison. The mobile TBT rise is the hero
animation starting immediately under Lighthouse's CPU throttling (the SPA started it only
after React loaded): the documented hero-canvas exception, or start it on idle.
