# Audax OS site

Static site built with [Astro](https://astro.build): every page is complete HTML at `/<key>/`
(the home page, `why`, at `/`), built into `dist/` and published to GitHub Pages by
`.github/workflows/deploy.yml` on every push to `main`. Pull requests run
`.github/workflows/quality.yml` (type check, build, built-site check). Patterns and decisions
from the migration off the old React SPA: `docs/plans/astro-pilot-notes.md`.

```
npm install
npm run dev                          # localhost:4321, live reload
npm run build                        # writes dist/
npx astro check                      # types
node tools/astro/check-dist.mjs      # the built site as a crawler reads it: head, links, sitemap, no source PNGs
```

Run the last three before you open a pull request; Quality runs the same.

## Where things live

- **Pages:** `src/pages/<key>/index.astro` (the home page is `src/pages/index.astro`).
- **The page registry:** `src/lib/routes.ts`. Every page has one `ROUTES` entry; the top nav,
  the mobile sheet, the footer, `<title>`, description, canonical and share card all derive
  from it. Don't add nav or footer links by hand.
- **The shared head and chrome:** `src/layouts/Base.astro` (pass `page="<key>"`).
- **Components:** `src/components/` (`.astro`). Site constants and the `ART` map:
  `src/lib/site.ts`.
- **CSS:** `src/styles/site.css` (imports `colors_and_type.css`, the design tokens), loaded
  once by `Base.astro`, then `astro-shims.css` and per-page `shims-*.css`. Astro bundles and
  fingerprints it, so there is no cache-busting to do.
- **Static files:** `public/` is copied into `dist/` as is: `public/assets/` (fonts, WebP art,
  photos, diagrams, share cards), `CNAME`, `robots.txt`. Link them root-absolute
  (`/assets/...`).
- **React islands:** only the two stateful pages, camp (and sorrel) and living-intelligence,
  in `src/react/`. Everything else is plain Astro with no client JavaScript beyond small
  scripts in `src/scripts/`.
- **Generated data:** `src/data/agents-report-<lang>.ts` comes from
  `python tools/report_to_page.py <report.md> <lang>`; don't edit it by hand.
- **Brand kit:** `brand/` (tokens as data: `python tools/brand_tokens.py`; branded PDFs:
  `python tools/make_pdf.py report.md`). Both read `src/styles/colors_and_type.css` and the
  `ART` map in `src/lib/site.ts`.

## Adding a page, or a second version of a page

Use the `adding-and-comparing-pages` skill (`.claude/skills/adding-and-comparing-pages/SKILL.md`).
In short: a file in `src/pages/<key>/index.astro` plus one `ROUTES` entry. An entry with no
`nav` and no `footer` is unlisted: built at `/<key>/` but absent from every menu, which is how a
page variant under review is kept private.

## Checking visual parity

For a change that should not move anything (a refactor, a dependency bump), capture before and
after and compare:

```
node tools/astro/baseline.mjs --base http://localhost:4321 --mode path --out docs/compare/before
# ... make the change, rebuild, serve again ...
node tools/astro/baseline.mjs --base http://localhost:4321 --mode path --out docs/compare/after
node tools/astro/compare.mjs docs/compare/before docs/compare/after
```

`docs/compare/` and the screenshots under `docs/baseline/` are git-ignored.

## Breaking up text with imagery

No page should read as an unbroken wall of text. The rule of thumb: **no run of text-only
sections longer than about 3000px** (~3 screens). The devices, in `src/components/`, all
drawing on the `ART` map in `src/lib/site.ts`:

- `<WashRule image={ART.wave} from="paper" to="parchment" />` (`WashRule.astro`): slim wordless
  full-bleed wash between two sections. The default relief. Pass `from`/`to` when the sections
  above and below have different grounds (`parchment` / `paper` / `white`), or a hard tone step
  shows at its edge. `tall` and `flip` also available.
- `<ArtAside image={ART.orbHalf}>…</ArtAside>` (`ArtAside.astro`): prose beside an orb; turns a
  paragraph stack into a spread. `flip` mirrors it (figure left, and the column widths swap
  with it). Alternate sides down a page or the figures stack into a column and stop
  registering.
- `<ChapterBand image={…} numeral="I" label="…" />` (`ChapterBand.astro`): the loud one, for
  real chapter breaks only.

Never put a wash behind type. A device that bloomed a wash under a pull quote was built and
removed: at any opacity where the art read at all, it cost the quote its readability, which is
why `PullQuote.astro` deliberately takes no art prop. Imagery goes beside prose or between
sections.

Two devices are the camp page's own, in `src/react/camp/camp.jsx` (the camp and
living-intelligence pages are React islands, so these are React components), because that
page's material is photographic rather than sumi-e:

- `<CampAside shot="path" alt="…" caption="…" flip ratio="4 / 3">…</CampAside>`: the
  photographic `ArtAside`. Reuses the same `.art-aside` grid with a square photo where the orb
  goes, so the camp page gets the OS pages' spreads in its own material. `ratio` for a
  shallower figure when the prose beside it is only a paragraph. `CampPhoto` interrupts a run;
  this turns it into a spread. Prefer it where the prose can carry a figure beside it.
- `<CampTear image={…} edge="bottom" ground="…" />`: dissolves the straight cut where a
  photographic slab meets the page ground, by masking a ground-filled overlay with a wash read
  as **luminance**. `mask-mode: luminance` is required: a raster `mask-image` defaults to the
  alpha channel, and these WebPs are fully opaque, so without it the mask silently does
  nothing. `ground` must match the section on that side of the slab.

A wash rule is the right relief at a bare section-to-section join on the camp page too (the
washes are already on that page as tear masks). Use `ART.wave` / `ART.spray` / `ART.crest` /
`ART.ribbons` / `ART.burst`. Avoid `ART.tide` and `ART.thicket` as visible ink: tide is a scan
with the paper's own cut edge in frame, which lands as a hard vertical line across the band,
and both are a teal that fights the forest palette. They are fine as masks.

To check a page, measure it rather than eyeballing. Collect every `img` / `url(` background
over ~60px in `body`, sort by document position, merge overlapping ones, and look at the
longest gap between them. Imagery lives inside sections as often as between them, so walking
only the section children misses it. One caveat: the camp page's sticky diptych pins one image
beside its whole seven-movement column, so treat `.cph-dip-grid`'s full height as covered or it
reads as a 5000px wall of text.

### Art assets: always WebP, never the PNGs

`public/assets/backgrounds/` (horizontal washes) and `public/assets/accent-images/` (square
orbs) hold the `.webp` re-encodes (~100 KB each) the site uses. The original Midjourney `.png`
files (1.6–2.2 MB each) are kept as source art in `art-source/backgrounds/` and
`art-source/accent-images/`, outside `public/`, so they are never shipped; `check-dist.mjs`
fails the build if one turns up in `dist/`. **The site must only ever reference the `.webp`
files.** A single page pulls up to a dozen of these, which at PNG weight is ~20 MB. `ART` in
`src/lib/site.ts` points at the right files: prefer it over pasting a filename. Regenerate
with:

```
cwebp -q 82 -resize 1456 0 art-source/backgrounds/in.png -o public/assets/backgrounds/out.webp
cwebp -q 84 -resize 800 0  art-source/accent-images/in.png -o public/assets/accent-images/out.webp
```

Both sets of images are ink on a near-white ground, so the CSS composites them with
`mix-blend-mode: multiply` and dissolves their edges with a mask rather than cropping them into
a frame. The orbs sit on `#ECEEED`, not white, so they also need the `brightness(1.06)` lift:
see the `INK RELIEF` block at the end of `src/styles/site.css`.
