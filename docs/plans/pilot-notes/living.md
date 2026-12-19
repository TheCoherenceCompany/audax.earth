# Pilot notes: Living Intelligence (`/living-intelligence/`)

Group "living", 2026-12-19. Port of `page-living.jsx` with its kit `li-kit.jsx`, `li-extras.jsx`
and `li-canvas.jsx`.

## What was done

- **One React island, server-rendered whole.** `src/pages/living-intelligence/index.astro` renders
  `<PageLiving client:load />` inside `<Base page="living-intelligence">` (route has `chrome: false`;
  the page draws its own nav and footer). Almost every section is stateful or effect-driven (two
  living canvases, the typed rotating clause, the persona slider, the sticky diptych, the zoomable
  triad, signposts that follow the scroll, the copy prompt), so splitting out `.astro` stretches
  would have cost more than it saved. The whole page is still complete HTML: 67 KB raw, 17 KB gzip.
- **Mechanical conversion** into ES modules under `src/react/living/` (a small Python script):
  `window.X =` / `Object.assign(window, …)` removed, every top-level `const` exported, imports
  added, `<i data-lucide>` turned into `<Icon>` from `src/react/components.jsx`, `assets/` made
  root-absolute.
  - `PageLiving.jsx` (was page-living.jsx), `li-kit.jsx`, `li-extras.jsx`, `li-canvas.jsx`.
  - `camp-kit.jsx`: the page-camp.jsx helpers the page uses (`CPH`, `cphReduced`, `cphSplit`,
    `cphType`, `cphRotate`, `useCampReveal`, `cphWrapWords`, `CampQuote`, `CampCascade`,
    `cphAddTick`, `useCampScrub`, `CampAside`, `CampGrain`, `CampTear`, `CampKicker`, …), copied
    verbatim so this island does not depend on the camp port running in parallel. **Once the camp
    page is ported, the two should share one module.**
  - `smoke.js` + `smoke-worker.js`: see "What fought" below.
- **Links.** In-page jumps that were `#living-intelligence/<id>` are now `#<id>` (`#host`, `#try`);
  `jump()` writes `#<id>` into the address bar. The join band's button was a `<button>` calling
  `onClick`; it is now the shared React `Button` as `<a href="#try">` (still smooth-scrolls with JS,
  works without it). `LI_JOIN_URL` (unused by the page now, the default of the join band) is
  `href('camp')`. External links unchanged. The signposts and the nav brand ("back to top") stay
  `<button>`s: they are scroll controls, not navigation.
- **One `<h1>`.** The section titles (`LICampInk`) are `<h2 class="q-h1">` (were `<h1>`). `.q-h1`
  sets every property `h1`/`h2` differ in; the screenshot diff confirms no change.
- **Share image.** `Base` is given `image={{ src: '/assets/og/living-intelligence.jpg', width: 1200, height: 630 }}`
  (an existing prop), so `og:image` and `twitter:card=summary_large_image` match the old stub.
- **No-JS fallback** (a `<noscript><style>` in the head slot): reveal-armed elements shown in their
  end state, the settled clause (`.cph-sr`, "learning to coevolve.") shown where the typed one
  goes, and the band/diptych photographs (which a script loads on approach) set by a
  `data-shot` attribute added to those three elements. With JS off the page reads complete; only
  the canvases (hero smoke, footer smoke, the three vine bands) are blank.

## Hydration

- Checked every `useState` initialiser and render body: none touches `window`, `document`,
  `matchMedia` or a canvas, and none uses `Math.random` (the vines' random paper grain and the film
  grain are in effects; the vine geometry is a seeded RNG in `useMemo`, identical on server and
  client). Nothing needed moving.
- The DOM mutations (word/char splitting, the typed clause) run in effects after hydration, as they
  ran after the first client render in the SPA.
- Console: no errors and no hydration warnings, checked with Playwright (`channel: 'chrome'`)
  against `astro preview` (production React) and `astro dev` (development React, which prints
  mismatch warnings), with reduced motion on and off.

## What fought

- **The CPU smoke worker broke under minification.** `li-canvas.jsx` built its Web Worker from the
  source text of `smkFbm`, `smkNoise` etc. (`'const smkFbm=' + smkFbm`). Vite's minifier renames
  those functions, so the stringified bodies call names that no longer exist. Fixed by moving the
  smoke maths to `smoke.js` and the worker to `smoke-worker.js`, loaded with
  `new Worker(new URL('./smoke-worker.js', import.meta.url), { type: 'module' })`, which Vite
  bundles as its own 1.4 KB file. Verified with Chrome started with `--disable-3d-apis`: the hero
  reports `data-wash="cpu:no-webgl"` and the CPU canvas paints. **Lesson for website-migrate:**
  grep for `Function.prototype.toString` tricks (`'' + fn`, `fn.toString()`) before bundling.
- **Capture races.** On the first capture the sticky diptych showed a different question's
  photograph and the night vine band was blank; three later runs were clean (0.002 %). Both are
  driven by IntersectionObservers during the capture's scroll pass, so their state depends on timing
  (likely hydration finishing on a cold cache). The diptych photo in particular is whichever step
  last crossed the read line, live site included.
- `<style is:inline>` content is raw text: `{expressions}` are not evaluated in it. Build the CSS
  string in the frontmatter and use `set:html`.
- A `<noscript><style>` in the head slot comes before the bundled stylesheet, so equal-specificity
  overrides lose; `!important` where needed.

## Canvas and reduced motion

With reduced motion the hero and footer draw one still frame of the WebGL smoke at t = 18 s and no
node network; the vine bands paint their finished state at once. So the reduced-motion capture is
deterministic and matches the live baseline to 0.002 %. With motion on, the node network and the
smoke differ run to run by design.

## Open issues

- The shared `src/components/LivingHero.astro` fails `astro check` (`ts(2339)`: `setTimeout` on
  `never`, line 24, the `requestIdleCallback` fallback). Not this group's file; my files have no
  errors (one hint in the unused `MyceliumInk`).
- Unused code carried over verbatim (`MyceliumInk`, `LIMore`, `LIPlate`, `LILumaCarousel`,
  `LI_TELEGRAM_URL`, `LI_LUMA_EVENTS`); production tree-shaking drops what nothing imports. Delete at
  the switch-over if Victor agrees.
- Old share links `/#living-intelligence/<id>` need the lead's redirect script to land on
  `/living-intelligence/#<id>`.
- The old stub's head differs from `Base` (see the report): an em dash in the title, `og:site_name`
  "Living Intelligence", `og:image:alt`/`twitter:image:alt`, and its own SVG favicon (the LI mark).

## Verification (local preview vs live baseline, reduced motion)

| key | viewport | height old | height new | diff % | sameText JS on | sameText JS off |
|---|---|---|---|---|---|---|
| living-intelligence | desktop 1440 | 21572 | 21572 | 0.002 | true | false (*) |
| living-intelligence | mobile 390 | 26438 | 26438 | 0.005 | true | false (*) |

JS off: heights identical; diff 8.1 % desktop / 5.6 % mobile, all in the canvases (hero, three
vine bands, footer), which need JavaScript. (*) The only text difference is that the live page's
`innerText` has "learning to coevolve." twice (typed clause plus the visually hidden settled one);
with JS off it appears once, since there is no typed clause. Above 16,384 px the JS-off desktop
screenshot repeats the top of the page: a Chrome full-page capture tiling artefact, not page content.

Bundle: island 96.6 KB (34 KB gzip) + React DOM client 134 KB (43 KB gzip) + 7 KB; smoke worker
1.4 KB, loaded only without WebGL.
