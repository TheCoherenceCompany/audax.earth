# Pilot notes: the camp group (Camp Audax, Sorrel)

Ported on 2026-12-19: `page-camp.jsx` (key `camp`, now `/camp/`) and `page-sorrel.jsx`
(key `sorrel`, now `/sorrel/`). Both routes have `chrome: false`.

## What was done

| File | What |
|---|---|
| `src/react/camp/camp.jsx` | `page-camp.jsx` as an ES module: every component, the data and `PageCamp` |
| `src/react/camp/motion.js` | the framework-free motion helpers (observer, word wrapping, scrub loop), moved out so a plain script can use them too |
| `src/react/camp/sorrel.jsx` | `page-sorrel.jsx` as an ES module, importing the camp parts |
| `src/pages/camp/index.astro` | `<PageCamp client:load>` inside `<Base page="camp">`; fetches the team roster at build time |
| `src/pages/sorrel/index.astro` | `<PageSorrel />` with **no** client directive (static HTML, no React shipped) plus one small script |
| `src/scripts/camp/sorrel.ts` | what the Sorrel page's camp parts did in effects: the nav's scrolled state and lockup swap, the brand button's scroll-to-top, and the ink / quote / cascade / kicker reveals |
| `src/styles/shims-camp.css` | the no-JS rules and the drawer CTA link metrics |

### Conversion

Mechanical first (a 10-line Node script): `const X =` → `export const X =`, drop
`window.PageCamp = …`, `assets/…` → `/assets/…`, `<i data-lucide>` → `<Icon>`, and
`<Button onClick={() => window.open(URL, '_blank')}>` → `<Button href={URL} external>`. The
regex also hit two raw `<button>`s (`nav-cta`, `cph-sp-drawer-cta`); those became `<a>` by
hand. Then by hand:

- **Hydration.** One render-time `window` read: `CampHero`'s `reduced` ref was initialised
  from `matchMedia`, which would give the server `kb` on the first slide and a
  reduced-motion client none. Now state set in an effect. `campStripHtml` used
  `document.createElement`; it now has a DOM-free path for the build-time fetch. Everything
  else (`cphReduced`, observers, scroll listeners) was already inside effects. No hydration
  warnings in Chrome, with reduced motion on or off.
- **Routing.** `#camp/<id>` → `/camp/#<id>`. The signposts' `replaceState` writes `#<id>`.
  Footer section links are `href('camp', id)` (so they work from Sorrel and with JS off)
  and still glide on the camp page via `onJump`. `onNav('sorrel')`, `onNav('why')`, the
  FAQ's `#sorrel`, Sorrel's back links → `href(...)`. In-page text links (`#the-week`,
  `#the-gathering`) keep their glide.
- **Deep links.** `useLandOnHash` in `PageCamp` is the old router's arrival behaviour: jump
  instantly to the hash target, again at 500 ms and on `load`, and stop the moment the
  reader scrolls, taps or types. Tested: `/camp/#the-week` lands with the section at the
  nav's scroll margin (78 px) under reduced motion, 90 px with motion (the hero clause's
  size settles after the last re-land; same as the old site).
- **One `<h1>`.** The six section titles were `CampInk` with its default `as="h1"`; now
  `as="h2" className="q-h1"`, as the Sorrel page already did and as the Why port did.
  No visual change (diff unchanged).
- **CampNav `heroMark` prop.** The first-render value of `heroMarkVisible`. Sorrel passes
  `false` (it has no hero lockup), so its static HTML already has the state the effect
  would have set.

### Team roster (decision)

Fetched **at build time and by the client.** `fetchCampTeam()` is the old effect's
fetch-and-merge, lifted out unchanged; the `.astro` frontmatter calls it with a 15 s timeout
and passes the result as `initialTeam`, so the server HTML carries the team for crawlers and
no-JS readers. The client still fetches on mount and replaces it (the roster lives on The
Gathering's server and changes without a rebuild), keeping the build-time copy if its own
fetch fails. If the build-time fetch fails, `initialTeamError` makes the HTML say the page's
own "Team roster unavailable right now." rather than "Loading team…" forever; the client
tries again and clears the error on success.

**Today the API returns 404** (`view.the-gathering.earth/public/gatherings/2026-usa-california/camps/camp-audax-usa-2026/`),
on the live site too, so both show "Team roster unavailable right now." The populated path
(cards, bios, brand icons) could not be exercised against real data; the merge code is
the old code, and the DOM-free bio stripper was unit-checked on tags and entities.

### Sorrel without React

Every component Sorrel uses renders fine on the server; only their effects need a browser.
`sorrel.ts` reapplies those effects to the same markup with the same helpers
(`motion.js`), so the page ships 0.9 KB gzip of script (plus the shared nothing) instead
of React. The nav's Join button is a link; the brand is still a `<button>` (it scrolls to
the top, it does not navigate).

## Patterns that worked

- **Island for the stateful page, static render for its sibling.** One module of React
  parts serves both: `client:load` where state drives markup, no directive where only
  effects do, with the effects as a plain script over the same class names.
- **Split pure DOM helpers out of the React file** so a script and a component share
  them. The old file already kept them framework-free, which made this a cut-and-paste.
- **A `cph-js` class on `<html>` from an inline head script** (`<script is:inline
  slot="head">`), and no-JS overrides under `html:not(.cph-js)`. site.css hides the
  cascades, kickers, reveals and hero photographs until a script reveals them; on the old
  SPA nothing rendered without JS, so that never mattered. Now it does.
- **Build-time fetch with client refresh** for live third-party data, with the failure
  state carried into the first render so the HTML never lies.

## What fought

- The `window.open` regex matched raw `<button>`s too, giving `<button href external>`.
  Check every hit by element type.
- My first cut of the helper ranges dropped one closing brace; the build caught it.
- The hero's typed clause has no static equivalent: a script fits its size to the
  viewport. With JS off, the screen-reader twin (`.cph-sr`, "building what's next.") is
  shown in its place, sized to what the script settles on at 1440 px (0.83em) and 390 px
  (0.56em); in between it is approximate.

## Left as buttons (on purpose)

The signposts, the phone drawer's section list, the profile strip cards and "Read the five
in full" are `<button>`s that scroll within the page. Making them links would change their
font (buttons do not inherit `font-family`; the strip's short line is in the button font)
for no reach gain: every section is also a real link in the footer. The drawer's CTA and
the nav's Join are links (they open the sign-up page).

## Open issues

- `npx astro check`: 1 error, in shared `src/components/LivingHero.astro:24`
  (`window.setTimeout` on type `never`), from the pilot commit; none from this group.
- With JS off, the camp page loses the hero's rotating clause (it shows the settled one),
  the persona slider's controls, the drawer, and the scroll-driven effects. The slider
  shows only the first profile's detail without JS (as in its first render, and as the
  reduced-motion baseline shows); the other four are in the profile strip in one line each.
- The baseline's diptych badge reads "Movement VII" (the capture scrolled to the bottom);
  with JS off it reads "Movement I". Inherent.
- `routes.ts` still has the lead's TODO that the camp dates may be stale; the page copy says
  15–18 October 2026 throughout (unchanged).

## Verification (2026-12-19, `astro preview` on :4331 vs live baseline, reduced motion)

| Key | Viewport | Height old | Height new | Diff % | sameText JS on | Height no-JS | Diff % no-JS | sameText JS off |
|---|---|---|---|---|---|---|---|---|
| camp | 1440 | 33065 | 33065 | 0.000 (210 px) | true | 33065 | 0.029 | false (see below) |
| camp | 390 | 40950 | 40950 | 0 | true | 40950 | 0.031 | false (see below) |
| sorrel | 1440 | 5437 | 5437 | 0.001 | true | 5437 | 0.002 | true |
| sorrel | 390 | 6813 | 6813 | 0 | true | 6813 | 0.005 | true |

- JS on: the only differing pixels are the fixed nav's Join button (1 px narrower as a
  link), the same row the Why port differs in.
- JS off, camp: three text differences, all inherent: the typed clause "building what's
  next" (the settled "building what’s next." is shown instead), "Movement VII" vs
  "Movement I" (baseline artefact above). The remaining pixels are those two places.
- Console: no errors or hydration warnings except the team API's 404 (also on live).
- Sizes: camp HTML 112.7 KB (24.9 KB gzip), JS 32.9 KB gzip page module + 43 KB gzip
  React client; Sorrel HTML 23.5 KB (6.4 KB gzip), JS 0.9 KB gzip.
