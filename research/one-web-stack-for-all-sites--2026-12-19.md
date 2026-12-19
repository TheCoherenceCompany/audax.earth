# One web stack for all our sites: recommendation

**Date:** 2026-12-19
**Method:** read each site's repository listing through the GitHub API and fetched each live site with curl (served HTML, visible text in the HTML, robots/sitemap/llms.txt status, server header). Combined with the three research reports of the same date in this folder. No build of any site was attempted.
**Status of claims:** survey facts below are confirmed (read on the repo or the live response). Statements about tools' futures are my judgement. One claim is marked reported.

## Survey: four sites, four set-ups

| Site | Repo | How it is built | Host | What a non-JS crawler sees | robots / sitemap / llms.txt |
|---|---|---|---|---|---|
| audax.earth | TheCoherenceCompany/audax.earth | React SPA, precompiled by `tools/build.py`, hash routes | GitHub Pages (from repo root) | Empty `#root`, home title for every page | 404 / 404 / 404 |
| coherence.tv | TheCoherenceCompany/coherence.tv | One `.html` per page with meta tags, body is an empty `#root`; **development React plus Babel compiling JSX in the visitor's browser** | GitHub Pages (from repo root) | Per-page title and description, no body text | 404 / 404 / 404 |
| the-gathering.earth (new) | Vorski-Imagineering/the-gathering.earth | Hand-written static HTML, 66 pages, `noindex` while draft | GitHub Pages at github.io | Full text (about 9k characters on home) | not checked on draft |
| the-gathering.earth (live) | none (Canva) | Canva site | Cloudflare | 13 characters of text | 404 / 200 / 404 |
| emet.audax.earth | Vorski-Imagineering/emet.audax.earth | Hand-written static HTML in `docs/`, deployed by an Actions workflow, 40+ blog posts | GitHub Pages (Actions) | Full text | 200 / 200 / 200 |

Source size (html/jsx/js/css/md, excluding docs and archive folders): audax 60 files, 2.1 MB; coherence.tv 46 files, 3.0 MB; emet 54 files, 0.6 MB; the-gathering.earth over 4,000 files, needs scoping before any estimate.

audax.earth and coherence.tv share the same design-system pattern (`colors_and_type.css`, `ui_kits/`, `SKILL.md`, `web_view.sh`, `preview/`), so their React code comes from the same design workflow.

## Recommendation

**Astro, static output, one shared site kit, each site in its own repo, hosted on Cloudflare.**

- **Astro** renders every page to finished HTML at build time and ships no JavaScript unless a component asks for it. Existing React components (the hero canvas, the camp team list, Living Intelligence) keep working as React "islands". Plain pages, blog posts and docs become Markdown or `.astro` templates. This fits all four sites: two are React, two are static HTML.
- **A shared kit** (one package in Vorski-Imagineering, used by every site) holds what must be the same everywhere: the SEO head (title, description, canonical, Open Graph, JSON-LD), sitemap, `robots.txt` with one agreed AI-crawler policy, `llms.txt` and markdown copies generated from the content (cheap once content is structured), branded 404, image optimisation, and checks in CI (links, accessibility, Lighthouse). Brand stays per site through each site's CSS tokens.
- **One template repo** to start new sites (gaia, fractal, slavonice and the others) from.
- **Separate repos, not a monorepo:** the sites belong to two organisations and different teams, each with its own Imagineering project and public-review rules.
- **Cloudflare (Workers static assets) instead of GitHub Pages:** real redirects (needed for the Canva and hash-URL moves), headers, preview deploys per pull request, analytics without a cookie banner, and the markdown-for-agents feature if wanted later. DNS for the-gathering.earth is already there. Output is plain static files, so moving back to GitHub Pages stays possible.
- Reported, not verified: Cloudflare acquired the company behind Astro in early 2026. If true, it lowers the risk of Astro being abandoned and ties the two choices together.

## Order

1. Kit and template, built together with **audax.earth** as the pilot: the hardest site (canvas, live fetch, many pages), so if it works there the rest is easier, and the earlier prerender plan (option A) becomes unnecessary.
2. **coherence.tv:** the commercial site, worst state today (browser-side Babel, development React, no body text).
3. **the-gathering.earth:** before the domain moves off Canva, so it moves once. Scope the 4,000+ files first.
4. **emet.audax.earth:** already crawlable and complete; move last, mainly to stop the copy-pasted head tags drifting.

## Rough cost (tokens, guesses, factor 2–3)

| Work | What drives it | Tokens |
|---|---|---|
| Kit and template | SEO head, sitemap, robots, JSON-LD, llms.txt, 404, deploy, CI checks | 1–3M |
| audax.earth | 2.1 MB source read and rewritten, 14 pages visually checked, islands for canvas and fetch | 4–10M |
| coherence.tv | 3 MB source, about 30 pages | 3–8M |
| emet.audax.earth | 0.6 MB, mostly mechanical move of 40+ posts to Markdown | 1–2M |
| the-gathering.earth | unknown until scoped | 3–10M+ |
| **Total** | | **about 12–35M** |

The audax pilot is what could prove these wrong. Human time: one decision now (stack, host), a review of the pilot, and per-site visual sign-off and public review before each domain switch.

## Alternatives considered

- **Keep plain static HTML plus a small Python generator** (the emet model). Zero toolchain, easy for agents to edit. Loses: interactive React work has to be rewritten by hand, head tags and SEO drift across dozens of copies, nothing shared between sites.
- **Eleventy.** Simpler than Astro for pure content, but no first-class React islands, so the two React sites need rewriting.
- **Next.js static export.** Strong React story, but heavier, ships more JavaScript, and its direction is tied to Vercel's server features.
- **Do option A on audax.earth only.** Cheapest for one site (1–2M), but leaves three other set-ups and becomes throwaway work once a shared stack is chosen.

## How this fails

- The migration stalls after the pilot, leaving five set-ups instead of four.
- New pages keep arriving from the design workflow as browser-Babel JSX and get pasted in raw. The kit needs a documented "design export to Astro" step.
- The kit becomes a bottleneck, or sites pin old versions and drift. Needs automated dependency updates.
- People who today open `dev.html` with no install now need Node. Preview deploys per pull request soften this.
