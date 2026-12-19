# Pilot notes: agents group

Pages `/agents/`, `/agents-kinds/`, `/agents-hold/`, `/agents-next/`, `/agents-ja/` ported from `page-agents.jsx`.

## What was done
- `src/data/agents-report-en.ts` / `agents-report-ja.ts`: mechanical conversion of the two generated files (dropped the `window.X = X;` line, `const` -> `export const`). Same JSON, nothing retyped.
- Components in `src/components/agents/`: `AgBlock` (recursive via `Astro.self`), `AgFlow`, `AgHero`, `AgDownloads`, `AgPartNav`, `AgPager`, `AgPart` (the three reading parts), plus `report.ts` (the split into parts, the AG_BREATH washes, the flow grouping, `abs()` for image paths).
- Pages are thin: `agents` (hub plus the "Read on" site copy), three `AgPart` wrappers, and `agents-ja`.
- No shim CSS was needed; no client JS at all.
- Links: `onNav` -> `href()`; `#modes/h2a` -> `href('modes','h2a')`; "Help test it" button -> `<Button href>`; the JA contents list -> `href('agents-ja','sNN')`; language switch links likewise.
- Images (`assets/diagrams/*.svg`) are made root-absolute by `abs()`.

## The useEffect
PageAgentsJa set `document.documentElement.lang = 'ja'` and restored it on unmount. In the SPA that mattered because one document served all routes. Now `Base.astro` writes `lang="ja"` from `routes.ts`, so the effect is dropped (verified: `html lang` is `ja` on /agents-ja/, `en` elsewhere).

## tools/report_to_page.py (done in the cleanup, step 9)
Change the emitter so it writes a TS module instead of a `window` script: header comment, then `export const AGENTS_REPORT_EN = {...};` (drop the `window.AGENTS_REPORT_EN = ...` line), output to `src/data/agents-report-<lang>.ts`, and write image paths with a leading `/` (`/assets/diagrams/...`) so `abs()` becomes unnecessary. Optionally emit `as const` or an exported `Block` type to get typed data.

## Open issues
- None visual. `astro check` reports one error, pre-existing in `LivingHero.astro` (not this group).
- The `<h1>` count: part pages keep the hidden `h1.ag-sr`; other pages have the hero `h1`; unchanged from the old site.
- Share-card stubs (old `agents/index.html`, `agents-ja/index.html`): see final report for OG tags.

## Verification (desktop 1440 / mobile 390; heights old=new; JS on, then JS off)
| key | viewport | height old/new | diff % (JS) | diff % (no JS) | sameText JS / no JS |
|---|---|---|---|---|---|
| agents | desktop | 9407/9407 | 0.014 | 0.014 | true/true |
| agents | mobile | 12346/12346 | 0.004 | 0.004 | true/true |
| agents-kinds | desktop | 15766/15766 | 0.008 | 0.008 | true/true |
| agents-kinds | mobile | 19465/19465 | 0.004 | 0.032 | true/true |
| agents-hold | desktop | 11976/11976 | 0.010 | 0.010 | true/true |
| agents-hold | mobile | 14639/14639 | 0.006 | 0.006 | true/true |
| agents-next | desktop | 9185/9185 | 0.013 | 0.013 | true/true |
| agents-next | mobile | 12591/12591 | 0.007 | 0.007 | true/true |
| agents-ja | desktop | 47419/47419 | 0.009 | 0.009 | true/true |
| agents-ja | mobile | 61693/61693 | 0.007 | 0.020 | true/true |

Console: no errors or warnings on any of the five pages.
