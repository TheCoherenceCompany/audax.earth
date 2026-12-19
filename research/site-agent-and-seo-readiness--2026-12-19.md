# audax.earth: agent readability and SEO basics

**Date:** 2026-12-19
**Method:** read the repo (`index.html`, `dev.html`, `app.jsx`, `living-intelligence/index.html`) and fetched the live site with curl. No JavaScript rendering test and no Search Console data, so indexing in Google is not measured.
**Trust:** every claim below was read on the source or the live response (confirmed). Statements about how Google/agents behave are general knowledge (reported), marked as such.

## Confirmed findings
| Check | Result |
|---|---|
| Content in served HTML | None. `<body>` is an empty `<div id="root">` plus scripts. No `<h1>`, `<noscript>`, text or links |
| URLs | Hash routes (`/#camp`). Every page is the same document at the same URL |
| `robots.txt`, `sitemap.xml`, `llms.txt` | All 404 (GitHub Pages default page) |
| Canonical tag | None |
| Structured data (JSON-LD) | None |
| Title, meta description | Set once in the static HTML (home only), then rewritten by JS per route |
| `og:url`, `og:title` per page | Set only by JS after load; crawlers that read static HTML see the home values for every route |
| Share image | Home: 512px square logo with `twitter:card=summary`. `/living-intelligence/` has a proper 1200x630 card |
| `/living-intelligence/` | Static share-card stub with meta tags, then JS redirect to `/#living-intelligence`. A share shim, not an indexable page |
| 404 page | GitHub's generic one, with a restrictive CSP; not branded |
| HTTPS, caching | HTTPS and HSTS on. Speed NOT measured: ~0.8 MB is CLAUDE.md's figure; 18 render-blocking scripts; no Core Web Vitals data |
| Fonts, viewport, `lang="en"`, favicon | Present |
| Image `alt` | Correction: earlier claim of 2 missing was a grep artifact; both tags have `alt` (one deliberately empty) |
| Repo served as site | Jekyll serves every repo file (`/dev.html`, `/CLAUDE.html`, `/nohup.out` return 200). Repo is public and this is by design; only SEO noise (dev.html duplicates home). Fold into the clean `dist/` deploy |
| `/` vs `/why/` | `/` renders the `why` route (`HOME='why'`); pick one canonical |

## Verdict
- **Agents that don't run JavaScript** (most LLM fetch tools, many crawlers, link unfurlers): see an empty page with the home title. Effectively unreadable.
- **Agents with a browser** and **Googlebot** (reported: Google renders JS, with delay): can read it, but all pages share one URL, so they cannot be indexed or linked separately.
- **Basics of SEO:** title, description, HTTPS, mobile viewport and speed are fine. Crawl and index plumbing (robots, sitemap, canonical, per-page URLs, headings in HTML, schema) is missing.

## Fixes, in order of payoff
1. **Prerender each route** to real static HTML at real paths (`/why/`, `/camp/`, ...) in `tools/build.py`: full text, one `<h1>`, own title/description/canonical/OG. Biggest single win for both agents and search. Keep the hash redirect for old links.
2. Add `robots.txt` and `sitemap.xml` (listing the real paths; leave out unlisted variant pages).
3. Add `llms.txt` plus a markdown copy of each page (`/why.md`), cheap and agent-friendly (reported as emerging convention, not a ranking factor).
4. Add JSON-LD (`Organization`, `WebSite`, `Article` per page) and `<link rel="canonical">`.
5. Add `<noscript>` fallback and a 1200x630 share image for the home page (`summary_large_image`).
6. Add a branded `404.html`.

## Revised after review and research (2026-12-19)
See the three companion reports in this folder. Order: (0) deploy only `dist/` via Actions; (1) prototype Playwright snapshot of one route, path routing, hash-to-path shim; (2) robots.txt, sitemap, canonical, per-route OG, JSON-LD (Organization, WebSite, Event for camp); (3) llms.txt and markdown twins are optional (Google says Search ignores them; Ahrefs found 97% of llms.txt files got zero requests, reported); `<noscript>` dropped as redundant. Stale camp title date to fix.
