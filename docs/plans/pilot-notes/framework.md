# Pilot notes: framework group (Spheres, Layers, The Map)

Pages: `src/pages/spheres/`, `src/pages/layers/`, `src/pages/map/`. Ported from `page-spheres.jsx`, `page-layers.jsx`, `page-map.jsx` and the diagrams they use in `diagrams.jsx`.

## What was done

- **Diagrams** in `src/components/diagrams/`: `SpheresOrbit`, `TwoLoops`, `HealthWheel`, `LayersDiagram`, `SpheresColDiagram`, `LayersColDiagram`, `ModesColDiagram`. Pure build-time Astro, no JavaScript. SVG attributes renamed to kebab-case (`stroke-width`, `text-anchor`, `font-family`, `paint-order`, `stop-color` ...).
- **Section components** in `src/components/framework/`: `DeepSection` (the old `SphereSection` and `LayerSection`, which differed only in a word and one margin, as one component with `kind`), `OverviewCards` (the five-card row), `MapSection`.
- **Content as data**: `src/data/spheres.ts` and `src/data/layers.ts` (the five chapters each: meta, chapter band, body text). Generated once from the `.jsx` by a script that evaluated the object literals (so no retyping), then meant to be edited as data.
- **Shim**: `src/styles/shims-framework.css`, imported by the Spheres and Layers pages.

## Patterns that worked

- `onSelect` callbacks: none of the three pages' diagrams needed JavaScript. `SpheresOrbit` and `LayersDiagram` nodes called `onNav('spheres'|'layers', key)`, which only scrolled to that section. They are now SVG `<a class="diagram-node" href="#key">`, so they work without JavaScript and the existing `.diagram-node:hover` CSS applies. In `SpheresOrbit` the `transform` sits on a wrapping `<g>` (Astro's types reject `transform` on `<a>`).
- The overview cards were `<article role="button" tabindex onClick onKeyDown>`; now `<a class="sphere-overview-card clickable" href="#key">` (keyboard and middle-click for free). The shim only restores the text colour; the card sets its own border on all sides.
- "Explore the five spheres/layers" scroll buttons are links to `#spheres-intro` / `#layers-intro`.
- All `h1.q-h1` became `h2.q-h1`; each page keeps its hero `h1.display`. `.q-h1` carries the sizing, so the screenshots do not move.
- The Map page's `<a href="#agents-hold">` is now `/agents-hold/`.

## What fought

- Nothing structural. Two things to remember: `label="... &amp; ..."` in JSX decodes to `&`, so the data has `&` (Astro escapes it); and a `<g>` with a click handler cannot simply become an `<a transform>` in Astro's types.
- `astro check` reports one error in `src/components/LivingHero.astro` (`window.setTimeout` on type `never`), not from this group (shared file, left alone).

## Open issues

- None for these pages. Differences from live are only sub-pixel text positions (the diff is spread over many bands, 0.004 to 0.012 %).
- The `ModesColDiagram` here is the small column version; `ModesDiagram`, `ModesTriad`, `MatrixDiagram`, `NestedCircles`, `CausalLoop` are not ported (not used by these pages).

## Verification (local preview on :4334 vs live baseline)

| key | viewport | height old / new | diff % | sameText JS on | sameText JS off |
|---|---|---|---|---|---|
| spheres | desktop | 24772 / 24772 | 0.011 | true | true |
| spheres | mobile | 30970 / 30970 | 0.004 (0.006 no JS) | true | true |
| layers | desktop | 26795 / 26795 | 0.010 | true | true |
| layers | mobile | 33906 / 33906 | 0.005 | true | true |
| map | desktop | 10696 / 10696 | 0.012 | true | true |
| map | mobile | 13232 / 13232 | 0.004 | true | true |

Console: no errors or warnings on any of the three pages; one `<h1>` each.
