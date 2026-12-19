# Astro pilot notes (audax.earth, phase 1)

Patterns settled while migrating audax.earth from the hash-routed React SPA to Astro static
output. Phase 2 lifts these into `Vorski-Imagineering/calliope-vox` (starter, workflows,
`website-migrate` and `website-seo` skills). Each entry says what was decided and why, and
what fought back.

Status (2026-12-19): **live on Astro** (steps 1–8 done; switch-over below). All 16 routes ported, head/SEO/CI in place, verified against
the baseline. Per-group detail (what each port did and what fought it) is in `pilot-notes/`.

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

## How the 15 other pages were ported (step 3)

Six agents worked in parallel, each in its own git worktree and branch, on disjoint files,
from one common brief (`astro-port-brief-common.md` in the session notes; the rules below).
The lead merged each branch; there were no conflicts. Shared files (layout, routes, shims,
config) were the lead's alone. **This is the pattern for phase 3 and 4: brief once, port in
parallel by page group, verify per group against the baseline, merge.**

| Group | Pages | How | Client JS | Notes |
|---|---|---|---|---|
| why | `/` | `.astro` | hero module, 5 KB | pilot page |
| agents | 5 report pages | `.astro`, report data converted to `src/data/*.ts` by script | none | `pilot-notes/agents.md` |
| framework | spheres, layers, map | `.astro`, SVG diagrams in `src/components/diagrams/`, chapter data in `src/data/` | none | diagram clicks became SVG `<a href="#id">` |
| modes-whofor | modes, whofor | `.astro`; two animated diagrams render t=0 in HTML and a script animates | small scripts | animation now respects reduced motion and pauses off-screen |
| build-join | build, join | `.astro`; join form behaviour as a script | small script | the form sends nothing (as before) |
| camp | camp, sorrel | camp: React SSR + `client:load` island; sorrel: same React components rendered at build time with **no** client directive | camp: React; sorrel 0.9 KB | team roster fetched at build time and again in the browser |
| living | living-intelligence | React SSR + `client:load` island | React + 97 KB island | CPU smoke worker rebuilt as a real module |

Rules that held across all groups (put them in the `website-migrate` skill):
- Same markup and class names; global CSS untouched; per-group shim CSS for what changed.
- `onNav`/hash links → `href()`; `window.open` → `target="_blank"` links; navigation buttons → `<a>`.
- Every heading that was an extra `<h1 class="q-h1">` became `<h2 class="q-h1">`: one `<h1>` per page, no visual change.
- React islands only for the two pages whose state is everywhere (camp, Living Intelligence). A
  stateful page can still be **rendered by React at build time without hydration** when it has
  no state of its own (sorrel): zero React in the browser, reuse of the island's components.
- **No-JS end states.** site.css hides reveal-animated elements until a script arms them; with
  JS off they would stay invisible. Camp adds `cph-js` to `<html>` from an inline script and
  shows everything under `html:not(.cph-js)`; Living uses `<noscript><style>`. Pick one for the
  starter (the class switch is cleaner: one rule set, no duplication).
- Hydration safety: no `window`/`document`/`matchMedia`/`Math.random` in render or `useState`
  initialisers; seeded randomness in `useMemo`; browser-only work in effects.
- Grep for code that stringifies functions (`'' + fn`) before bundling: minifiers rename.
- Data-heavy pages: convert the data mechanically (script), never retype.

## Head, discovery and forwarding (step 3)

- `Base.astro` writes title, description, self canonical, Open Graph/Twitter with a 1200×630
  card and alt text per route (`image`, `imageAlt` in `routes.ts`, default `/assets/og/audax-os.jpg`),
  and JSON-LD: `Organization` + `WebSite` on `/`, `Event` on `/camp/` (facts from the page:
  dates, venue address, organiser The Coherence Company inside The Gathering US).
- New cards for the home page and the camp: `tools/astro/make-og.mjs` (HTML rendered in headless
  Chrome with the site's fonts; must load from a `file://` page, `about:blank` cannot load local fonts).
- `/#key` and `/#key/section` → `/key/#section` by an inline script at the top of `/`'s head
  (keys from `routes.ts`). `/#why` cleans to `/`. The 404 page sends `/<missing>/#key` home to
  be forwarded. In-page anchors on `/` are untouched.
- `/why/` is a meta-refresh + script forwarder to `/` with `noindex` and canonical `/`.
- `@astrojs/sitemap` (all routes except `/why/` and the 404), `public/robots.txt` allowing every
  crawler including AI training, `/llms.txt` generated from `routes.ts` (fails the build if a
  route is missing from its groups), branded `404.astro`.
- Camp: the description said "six days"; the page says four days and three nights, so it now does.

## CI (step 4)

- `.github/workflows/quality.yml` on pull requests: `npm ci`, `astro check`, build,
  `tools/astro/check-dist.mjs` (per route: page exists, one title/description, self canonical,
  1200-wide og:image present, one `<h1>`, ≥500 characters of text without JS, no old hash-route
  links, internal links and `/assets/` references resolve, valid JSON-LD; site: robots, sitemap
  exactly equal to the routes, llms.txt, 404, CNAME, no source PNGs shipped). This checker is the
  seed of the `website-seo` skill.
- `.github/workflows/deploy.yml`: build, check, `upload-pages-artifact` of `dist/` only,
  `deploy-pages`. Runs on push to `main` and by hand, **only when the repository variable
  `PAGES_FROM_ACTIONS` is `true`**, so merging cannot switch the live site by accident; the
  switch is: Pages source → GitHub Actions, set the variable, run the workflow.

## Switch-over (step 8, 2026-12-19, on Victor's go)

1. PR #19 merged; the Deploy workflow skipped on push, as designed (variable unset).
2. **What fought:** the legacy branch build (Jekyll) then failed on the `.astro` files' `---`
   front matter. The live site stayed up (Pages keeps the last good deployment), but the
   rollback route was broken. Fixed by `.nojekyll` (PR #20). **Starter lesson:** a migration
   adds `.nojekyll` in the same PR as the framework sources.
3. Pages source → GitHub Actions (`gh api -X PUT repos/<o>/<r>/pages -f build_type=workflow`),
   variable `PAGES_FROM_ACTIONS=true`, Deploy run by hand: build, check-dist, deploy all green.
4. Live check: 16/16 routes 200 with full HTML, one `<h1>`, self canonical, right share card;
   robots, sitemap (16 URLs), llms.txt 200; `/camp` → 301 `/camp/`; unknown paths get the branded
   404 with status 404; old repo noise (`/dev.html`, `/CLAUDE.html`) now 404. Forwarding in Chrome:
   `/#camp`, `/#spheres/value`, `/#modes/h2a`, `/#living-intelligence`, `/#why`, `/#why/foo`,
   `/why/`, `/no-such/#camp` all land right. Full visual comparison of the live site against the
   baseline: 32/32 screenshots same text and height, max 0.073 % pixels. Lighthouse mobile live:
   home 100 (LCP 1.1 s, was 89 / 3.0 s), camp 96 (LCP 1.3 s, CLS 0.062; was 70 / 7.1 s).
5. Rollback, until step 9: Pages source back to "Deploy from a branch", `main` / root (the old
   SPA files were still there and built, thanks to `.nojekyll`). **Step 9 removed that route.**

## Cleanup (step 9, 2026-12-19)

The retired SPA is gone from the repository, so there is **no branch-publishing rollback any
more**; a bad deploy is fixed by reverting the commit on `main` (Deploy runs on every push).

- Deleted: root `index.html`, `dev.html`, every root `*.jsx`, `built/`, `tools/build.py`,
  `tools/build.html`, `web_view.sh`, `nohup.out`, the share-card stub folders (`agents/`,
  `agents-ja/`, `living-intelligence/`), and the branch-publishing leftovers `.nojekyll` and the
  root `CNAME` (`public/CNAME` carries the domain into `dist/`).
- `assets/` → `public/assets/` (`git mv`); `sync-assets.mjs` and the `sync-assets` script are
  gone. The 18 Midjourney source PNGs moved to `art-source/` (outside `public/`, still in git),
  so `check-dist.mjs`'s "no source PNGs shipped" rule holds by construction.
- `site.css` and `colors_and_type.css` → `src/styles/`; the `@import` lost its `?v=N` query, so
  the Vite plugin that stripped it is gone from `astro.config.mjs`.
- Tools that read the old files now read the new sources: `tools/site_art.py` parses the `ART`
  map in `src/lib/site.ts` for `make_pdf.py` and `brand_tokens.py` (tokens.json regenerates
  identically); `report_to_page.py <report.md> <lang>` writes `src/data/agents-report-<lang>.ts`
  with root-absolute image paths; `make-og.mjs`, `preview/` and `ui_kits/` point at
  `public/assets/` and `src/styles/`.
- Verified: `dist/` is byte-identical to the pre-cleanup build; 32/32 screenshots same height and
  text, 0 pixels except 15 / 5 on living-intelligence (its animated canvas).

**Starter lesson:** the "shared assets" phase ends with a plain `git mv assets public/assets`;
keep source art out of `public/` from the start.
