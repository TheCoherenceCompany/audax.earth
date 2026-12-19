# Pilot notes: modes and whofor

Ported `page-modes.jsx` to `/modes/` and `page-whofor.jsx` to `/whofor/` (2026-12-19).

## What was done
- `src/pages/modes/index.astro`, `src/components/modes/{ModesDiagram,ModeSection}.astro`.
- `src/pages/whofor/index.astro`, `src/components/whofor/*` (thirteen diagrams, `NumQ`, `consts.ts`).
- `src/styles/shims-modes.css` (overview cards as links), `shims-whofor.css` (empty placeholder).
- Section ids kept (`h2h`, `h2a`, `a2a`, `modes-intro`, `whofor-intro`). Old inline links
  `#agents-kinds` and `#agents-hold/s13` became `href('agents-kinds')` and `href('agents-hold','s13')`.

## Patterns that worked
- SVG diagrams convert almost mechanically: kebab-case the presentation attributes
  (`strokeWidth` -> `stroke-width` and so on), drop `key=`, keep `viewBox`, `preserveAspectRatio`,
  `refX/refY`, `markerWidth/Height` camelCase (they are camelCase in SVG). A small Python
  script did the ten static diagrams; JSX-returning helpers (`ticks`) became data helpers in
  the frontmatter with the markup in the template.
- Style objects were converted to strings with units by script; dynamic ones are template strings.
- The two `useState`+`requestAnimationFrame` diagrams (EcosystemDiagram, RemoteConstellation) render
  their t = 0 frame in HTML and a typed `<script>` runs the same maths on the DOM (data attributes
  carry ring/angle). Added: no animation under `prefers-reduced-motion`, and the loop pauses
  when the diagram is off-screen (IntersectionObserver). The old code ran regardless.
- Clickable diagram rows became SVG `<a href>` (class `diagram-node` styles still apply).
  Overview cards (`article role=button`) became `<a class="sphere-overview-card clickable">`.
- `NumQ` and the Modes section headings were `<h1>`; now `<h2 class="q-h1">`, one `<h1>` per page (the hero).

## Open issues
- None known. The Ecosystem/Remote diagrams differ from the live screenshots only because the old
  ones are captured mid-animation at a random time.

## Verification (vs live baseline; JS on / JS off)
| key | viewport | height old/new | diff % (JS) | diff % (no JS) | sameText JS / no JS |
|---|---|---|---|---|---|
| modes | desktop | 21181 / 21181 | 0.012 | 0.012 | true / true |
| modes | mobile | 28777 / 28777 | 0.004 | 0.012 | true / true |
| whofor | desktop | 25221 / 25221 | 0.073 | 0.073 | true / true |
| whofor | mobile | 24960 / 24960 | 0.069 | 0.069 | true / true |

Where the diff is: modes, the nav brand row (known font change) and a few text lines of 20-30 px;
whofor, the hero Ecosystem diagram (rows 789-1244) and the Remote constellation (rows 6062-6539),
both animated in the old capture; everything else under 20 px per band. No console errors or
warnings on either page. `astro check`: only the pre-existing `LivingHero.astro` error.
