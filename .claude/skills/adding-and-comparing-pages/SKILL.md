---
name: adding-and-comparing-pages
description: Use when adding a page to the audax.earth site, or when creating a second version of an existing page (A/B variant, redesign, "show me two options") so both can be opened and compared in the browser.
---

# Adding & Comparing Pages

## Overview

The site is built with Astro. Each page is a file, `src/pages/<key>/index.astro`, that Astro
builds into complete HTML at `/<key>/` (the home page, `why`, is `src/pages/index.astro` at `/`).
Every page is also registered in the `ROUTES` object in `src/lib/routes.ts`, which drives
`<title>`, the description, the canonical URL, the share card, the top nav, the mobile sheet and
the footer.

So a page needs **two things**: the page file and one `ROUTES` entry. Nothing else: the menus
read `navPages()` / `footerPages()`, which derive from `ROUTES`.

Each `.astro` file has its own module scope, so copying a page file does not collide with the
original. (The old React site's "duplicate top-level `const`" trap is gone.)

## Registration points

| # | File | What to add |
|---|---|---|
| 1 | `src/pages/<key>/index.astro` | The page, wrapped in `<Base page="<key>">…</Base>` |
| 2 | `src/lib/routes.ts` | One `ROUTES` entry under the same key |

A page file:

```astro
---
import Base from '../../layouts/Base.astro';
import WashRule from '../../components/WashRule.astro';
import { ART } from '../../lib/site';
import { href } from '../../lib/routes';
---
<Base page="example">
  <section class="section">…</section>
  <WashRule image={ART.wave} />
</Base>
```

A `ROUTES` entry:

```ts
camp: {
  title: 'Camp Audax - 15–18 October 2026, Camp Navarro, California',  // required: <title> + og:title
  description: 'AI as the coordination layer…',                        // required: meta description
  nav: 'Camp',                  // optional: label in top nav + mobile sheet
  footer: 'Camp Audax',         // optional: footer label, defaults to `nav`
  navAs: 'agents',              // optional: marks another menu entry active on this page
  chrome: false,                // optional: stand-alone page, see below
  image: '/assets/og/camp-audax.jpg',  // optional: 1200×630 share card
  lang: 'ja',                   // optional: <html lang>, defaults to en
},
```

**Omit both `nav` and `footer` and the page is unlisted**: built at `/<key>/`, absent from
every menu. That one switch is what keeps a variant under review private: no separate file to
edit, nothing to remember to undo. (An unlisted page is still in the sitemap and reachable by
anyone with the URL; it is unadvertised, not secret.)

**Set `chrome: false` for a stand-alone page** that ships its own nav and footer (a campaign or
landing page that should not read as part of the Audax OS site). `Base.astro` then renders the
page with no site `Nav` and no site `Footer`, so the page must render both itself and is
responsible for its own way back to the rest of the site. The camp page
(`src/pages/camp/index.astro`, rendering `src/react/camp/camp.jsx`) is the worked example: it
reuses the site's `.nav` / `.nav-brand` / `.nav-cta` classes for its own scroll-spy top bar.

Link between pages with `href('<key>')` or `href('<key>', '<section-id>')` from
`src/lib/routes.ts`, never a hand-written path: it gives `/<key>/#section` (and `/` for the
home page) and fails the type check on an unknown key.

## Creating a variant to compare

```bash
mkdir -p src/pages/camp-b && cp src/pages/camp/index.astro src/pages/camp-b/index.astro
```

1. In the copy, change `page="camp"` to `page="camp-b"`.
2. Add a `'camp-b'` entry to `ROUTES` **with no `nav` and no `footer`**, so it stays unlisted.
3. If the variant changes a shared component, copy that component too (`Foo.astro` →
   `FooB.astro`) rather than editing it, or the canonical page changes with it.
4. `npm run dev` and open both: `localhost:4321/camp/` and `localhost:4321/camp-b/`, one per
   browser window.
5. Before a pull request: `npx astro check`, `npm run build`, `node tools/astro/check-dist.mjs`.

Nav links in the variant still point at the canonical keys: fine for review, and clicking the
nav exits the variant.

## Promoting or dropping a variant

**Promote:** move the variant's contents into the canonical page file (`page="camp"` again),
check it, then delete `src/pages/camp-b/` and the `'camp-b'` entry in `ROUTES`.

**Drop:** delete the folder and the `ROUTES` entry.

## Gotchas

- **`ROUTES` order is menu order.** The nav, mobile sheet and footer all render entries in
  declaration order, so put a new page where it belongs rather than appending out of habit.
- **`build` is in the footer but not the top nav**: it has `footer` but no `nav`, because the
  nav renders it as the standalone CTA button instead.
- **A page file without a `ROUTES` entry fails the type check** (`page` must be a `RouteKey`).
  A `ROUTES` entry without a page file builds no page, and `check-dist.mjs` reports the missing
  route.
- **Deep links are `/<key>/#section`**, where `section` is an element id the page renders
  (e.g. `/spheres/#value`).
- **Images and fonts are root-absolute** (`/assets/...`), since every page lives in its own
  folder. Use `ART` from `src/lib/site.ts` for the sumi-e art (WebP only; see `CLAUDE.md`).
- **Client JavaScript is opt-in.** A plain `.astro` page ships none. For a small behaviour, add
  a `<script>` (see `src/scripts/`); a React island (`client:*`) is only for a page that is
  stateful almost everywhere, as camp and living-intelligence are.

## Common mistakes

| Mistake | Symptom |
|---|---|
| Forgot the `ROUTES` entry | `astro check` fails: `page` is not a `RouteKey` |
| Left `page="camp"` in the copy | The variant gets the original's title, canonical and active menu entry |
| Gave a draft variant a `nav` label | Draft appears in the public nav and footer |
| Edited a shared component for the variant | The canonical page changes too |
| Linked `/assets/...` to a `.png` in `backgrounds/` or `accent-images/` | Missing image: the PNGs are in `art-source/`, not shipped |
| Added a nav link in `Nav.astro` | Redundant: menus derive from `ROUTES` |
