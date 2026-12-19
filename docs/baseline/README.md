# audax.earth baseline (before the Astro migration)

Captured 2026-12-19 from the live site, https://audax.earth, commit 511552a (v328), with
`node tools/astro/baseline.mjs --base https://audax.earth --mode hash --out docs/baseline`.

| Folder | What | In git |
|---|---|---|
| `raw/` | HTML exactly as served for each route. All 16 are the same empty `<div id="root">` shell, since the routes are hashes | yes |
| `dom/` | The rendered DOM after React ran (desktop) | yes |
| `text/` | `document.body.innerText` per route: the parity check compares these | yes |
| `screenshots/` | Full-page PNGs, `<key>--desktop.png` (1440×900) and `<key>--mobile.png` (390×844), reduced motion on so runs repeat | **no** (148 MB). On Victor's machine in this worktree: `.claude/worktrees/astro-pilot-8ceafb/docs/baseline/screenshots/`. Re-create with the command above |
| `lighthouse/` | Lighthouse 13.9 JSON for `/`, mobile and desktop presets (HTML reports are git-ignored) | JSON only |
| `summary.json` | Per route: status, raw bytes, page heights, title, text length, number of `<h1>` | yes |

## Routes (from `ROUTES` in app.jsx)

why (home), agents, agents-kinds, agents-hold, agents-next, agents-ja, map, spheres, layers,
modes, whofor, camp, living-intelligence, sorrel, build, join. No page threw a JavaScript error.

## Lighthouse, live home page (one run each; network from Victor's machine)

| Preset | Perf | A11y | Best pr. | SEO | LCP | FCP | TBT | CLS | Bytes |
|---|---|---|---|---|---|---|---|---|---|
| Mobile | 89 | 91 | 100 | 100 | 3.0 s | 3.0 s | 50 ms | 0 | 1,207 KiB |
| Desktop | 99 | 91 | 100 | 100 | 0.7 s | 0.7 s | 0 ms | 0 | 1,207 KiB |

Lighthouse's SEO 100 only checks the rendered page; it does not see that the raw HTML is empty
or that every route shares one URL (see `research/site-agent-and-seo-readiness--2026-12-19.md`).
