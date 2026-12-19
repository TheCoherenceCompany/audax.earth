# Prerendering a client-side React SPA on a static host (GitHub Pages)

Date: 2026-12-19
Prepared for: audax.earth (client-side React 18 SPA, GitHub Pages, custom domain, hash routes, ~18 `.jsx` files in one global scope, no bundler or Node toolchain, `tools/build.py`)

## Method

Primary sources were read with WebFetch on 2026-12-19. Secondary sources came from WebSearch (extended mode). The WebFetch tool summarises pages with a small model, so wording below is paraphrase unless quoted. Claims marked "confirmed" were read on the named primary source. Claims marked "reported" come from secondary sources or from API metadata I could not corroborate on a documentation page.

Queries run:
1. "GitHub Pages 404.html returns HTTP 404 status; directory without trailing slash redirects 301; custom headers not supported"
2. "do AI crawlers GPTBot ClaudeBot PerplexityBot execute JavaScript client-side rendered pages"

Pages read:
- docs.github.com: Pages limits; custom 404 page; configuring a publishing source; securing with HTTPS; about custom domains
- developers.google.com/search: JavaScript SEO basics; dynamic rendering; consolidate duplicate URLs; structured data search gallery; Event structured data
- web.dev/articles/vitals
- react.dev: hydrateRoot; renderToString
- vite.dev/guide/ssr
- docs.astro.build/en/guides/deploy/github/
- playwright.dev/docs/intro
- vercel.com/blog/the-rise-of-the-ai-crawler
- github.com/stereobooster/react-snap, plus api.github.com and registry.npmjs.org metadata for react-snap and @prerenderer/prerenderer
- github/pages-gem README (nothing useful found)

Known gaps in the method: the WebFetch summariser sometimes could not answer (flagged below). Several GitHub Pages behaviours (404 status, trailing-slash redirects, headers) are not stated on the pages I could read. The sibling report `site-agent-and-seo-readiness--2026-12-19.md` in this folder was not read.

## 1. GitHub Pages capabilities and limits

**Limits (confirmed, https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)**
- Published sites may be no larger than 1 GB. The source repo has a recommended limit of 1 GB.
- Soft bandwidth limit of 100 GB per month.
- Deployments time out after 10 minutes.
- Soft limit of 10 builds per hour. It does not apply to sites built and published with a custom GitHub Actions workflow.
- No per-file size limit is stated on the page.
- Rate-limited requests receive HTTP 429.
- One user or organisation site per account.
- Prohibited uses include free hosting for a business's online store, e-commerce or SaaS.

**Custom 404 (confirmed for existence, https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site)**
- A `404.html` (or `404.md` with `permalink: /404.html`) in the publishing source is shown for nonexistent pages.
- The page does not state the HTTP status or subdirectory behaviour.
- Reported (not verified against GitHub docs): several third-party tutorials say the response carries status 404 (https://draft.dev/learn/github-pages-404, surfaced by search). This matters because a SPA fallback via `404.html` would return 404 to crawlers. Google guidance on non-200 pages is below.

**Publishing source (confirmed, https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)**
- Branch publishing: choose a branch and the root or `/docs`. Pushing publishes that folder.
- GitHub Actions is the alternative for builds that need custom steps. The workflow checks out, builds, packages with `actions/upload-pages-artifact`, and publishes with `actions/deploy-pages`. Pull request runs skip the deploy step.
- So deploying only a `dist/` folder from an Actions artifact is supported. Only the artifact content is public.
- `.nojekyll`: the page mentions it only for external CI that commits output to `gh-pages`. With it, Actions detects no build is needed and only deploys. The page does not describe Jekyll's default processing of ordinary files (for example, ignoring `_`-prefixed folders). That is background knowledge, not confirmed here.
- Confirmed (https://docs.astro.build/en/guides/deploy/github/): Astro's documented flow is `withastro/action` plus `actions/deploy-pages`, with Settings > Pages set to "GitHub Actions". For a custom domain, put a `CNAME` file in `public/`, set `site` to the domain and drop `base`.

**Custom domain and HTTPS**
- Confirmed (https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https): all Pages sites support HTTPS. GitHub requests a Let's Encrypt certificate after the DNS check passes, and Enforce HTTPS is a repo setting. Extra conflicting DNS records on the apex or `www` can block certificate generation.
- Confirmed (https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages): with correct DNS for both apex and `www`, GitHub creates redirects between them automatically. GitHub recommends `www`.

**Redirects, custom headers, trailing slashes**
- Not found on any GitHub docs page I read. No server-side redirect rules or custom response headers are documented. Treat them as unavailable, and use meta-refresh or JS redirects, plus real files.
- Trailing slash behaviour (a directory `camp/index.html` requested as `/camp`) is not covered by the pages read. Reported general knowledge: GitHub Pages redirects `/camp` to `/camp/` for directories. This is unverified here and should be tested on the live domain.

## 2. Prerendering patterns

**Context: what bots need (confirmed)**
- Google queues all 200-status pages for rendering. Rendering can lag. Non-200 pages may skip rendering. Server-side or prerendering still helps because not all bots run JavaScript (https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).
- Dynamic rendering (serving bots a different version) is "a workaround and not a long-term solution". Google recommends server-side rendering, static rendering or hydration instead (https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering).
- Reported: GPTBot, ClaudeBot and PerplexityBot do not execute JavaScript. The primary basis is Vercel's December 17, 2024 analysis, which says none of the major AI crawlers render JavaScript. It reports that GPTBot and ClaudeBot fetch JS files (11.50% and 23.84% of requests) without executing them (https://vercel.com/blog/the-rise-of-the-ai-crawler, read; confirmed for that date only). 2026 articles repeat this without new first-party evidence (https://searchoptimo.com/blog/do-ai-crawlers-render-javascript and others from the search, reported). No current statement from OpenAI, Anthropic or Perplexity was found. The Vercel figures are about 2 years old, so the claim is "reported, still likely true".
- Implication: the current site, with an empty root div, is likely invisible to most AI crawlers and slow to be seen by Google.

**(a) `react-dom/server` at build time in Node**
- Confirmed (https://react.dev/reference/react-dom/server/renderToString): `renderToString` is a legacy API without streaming or data waiting. A suspended component yields its fallback only. React recommends `renderToPipeableStream` for streaming SSR and `prerenderToNodeStream` (Node) or `prerender` (web streams) for static prerendering that waits for data. `renderToString` is fine where streams are unsupported.
- Trade-offs (analysis, not sourced): the cleanest output, with no browser and deterministic runs. It needs Node and a bundler or transpile step so the 18 files can be imported as modules. Today they rely on one global scope and on `window`, canvas and runtime `fetch` during render. Each of those needs a guard or must move into effects. This is the effort driver.
- Effort for this codebase (estimate): high. It means adding a module system (imports/exports) across all files, or concatenating them into one script and evaluating it under jsdom or with stubs. Adding Node and esbuild or Vite is a toolchain change the project has avoided.

**(b) Headless-browser snapshot**
- Playwright confirmed (https://playwright.dev/docs/intro): it requires the latest 22.x, 24.x or 26.x Node and downloads browser binaries on install. `tools/build.py` already drives a browser tab to compile, so a snapshot step fits the existing approach in spirit.
- react-snap: the repo is not archived. Last push 2026-02-02, 191 open issues (reported, from https://api.github.com/repos/stereobooster/react-snap, API metadata). npm latest is 1.23.0 (confirmed, https://registry.npmjs.org/react-snap). The README documents React "16+" hydrate/render guidance only and lists caveats (async components flash during hydration, `inlineCss` experimental). Its Puppeteer version could not be read. Treat it as low-maintenance. I did not verify React 18 behaviour.
- `@prerenderer/prerenderer` (framework-agnostic): latest 1.2.5, last modified 2024-05-01 (confirmed, https://registry.npmjs.org/@prerenderer/prerenderer). I could not see its renderer dependency (the puppeteer check returned none for the core package). Maintenance looks slow.
- Trade-offs (analysis): the least code change, because it snapshots what the browser already renders, so canvas and `window` code run as-is. Risks: snapshot HTML contains whatever the first paint shows (loaders, animation start states), and timing is nondeterministic. Google tolerates this form (static rendering plus hydration is a listed recommendation). A custom Playwright script of about 50 lines can replace react-snap with no third-party dependency risk. It needs a local static server, one visit per route, and `page.content()` written to `/<route>/index.html`.
- Effort: low to medium (estimate).

**(c) Migrating to a framework (Astro, Vite SSG, Next export)**
- Astro, confirmed: official GitHub Pages deployment guide exists and uses first-party actions (https://docs.astro.build/en/guides/deploy/github/). The page does not cover trailing slashes. It would give real per-page HTML by default, with React islands for interactive parts.
- Vite, confirmed (https://vite.dev/guide/ssr): Vite has no dedicated SSG feature. It documents prerendering known routes using the SSR entry pattern (`entry-client`, `entry-server`, an `<!--ssr-outlet-->` placeholder). It gives little hydration guidance. I did not read vite-ssg (the repo API call returned 404, so the repo path may differ).
- Next.js static export: not researched, no source read.
- Trade-offs (analysis): the best long-term SEO and performance, with proper head management, per-page metadata and a sitemap. It is also a rewrite: module conversion, a Node toolchain and a build pipeline, plus changes to the project rules in `CLAUDE.md` (build.py, cache busting, dev.html workflow).
- Effort: high.

## 3. hydrateRoot with a prerendered snapshot

- Confirmed (https://react.dev/reference/react-dom/client/hydrateRoot): `hydrateRoot` expects rendered content identical to the server HTML, and mismatches should be treated as bugs. Listed causes include extra whitespace around the root HTML, `typeof window` checks in render logic, browser-only APIs such as `matchMedia` in render, and different data on server and client.
- On mismatch, dev mode warns. React recovers from some errors, but "in the worst case, event handlers can get attached to the wrong elements". Attribute differences are not guaranteed to be patched. `suppressHydrationWarning` works one level deep and React will not patch mismatched text.
- For intentionally different content, the page recommends rendering the server-matching output first and switching in an effect (two-pass), which slows hydration.
- Confirmed: `createRoot` is the supported path when there is no server HTML. Calling `root.render` before hydration finishes makes React "clear the existing server-rendered HTML content and switch the entire root to client rendering".
- Alternative for a snapshot-based flow (analysis): serve the snapshot, then `createRoot(...).render(<App/>)` into the same node, replacing content. This avoids mismatch bugs but gives a flash or re-layout, and animations and canvas restart. If the first client render produces the same text, headings and links, the replacement is invisible to SEO. Google renders pages, so it sees the final DOM. Crawlers that do not run JS see only the snapshot. The cost is a possible layout shift (CLS) and a blank frame. Keep the snapshot content and the client output semantically the same.
- No source was found that states what Google does when client JS replaces prerendered content. The inference above follows from Google rendering the page and indexing the rendered DOM, and the doc that Google can pick up JS-injected canonicals during rendering.

## 4. Hash routes to path routes

- Confirmed (https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics): Google follows only `<a>` elements with an `href`. It advises "don't use fragments to load different page content". Use the History API and real paths in `href`.
- Confirmed (https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls): do not name a fragment URL as canonical. Use `rel="canonical"` with absolute URLs, plus a self-referential canonical on the canonical page. Choose one method (HTML or HTTP header) and do not mix. List canonical URLs in a sitemap (a weak signal). Permanent redirects are the strongest signal, but GitHub Pages has no server redirects (section 1).
- Trailing slash: the Google page does not address it. Pick one form (analysis: `/camp/` matches how GitHub Pages serves `camp/index.html`), use it in links, canonicals and the sitemap, and test what the host does for the other form.
- Old `/#key` URLs (analysis): fragments never reach the server, so a client shim is the only option. A small inline script in the root `index.html` `<head>` reads `location.hash` and, if it matches a known route, calls `location.replace('/key/')`. Googlebot is unlikely to see old hash URLs as separate pages, so SEO risk is low. External links with hashes keep working.
- Avoid duplicate content between `/` and `/why/` (analysis): the root page should hold the home content only (unique title, description, canonical `/`). Each route page has a self-canonical. Do not render the full app shell with every page's content into every file. Each snapshot should contain one route's content.
- SPA fallback to 404: Google says client routing makes proper statuses hard for SPAs. Two fixes are a redirect to a server URL returning a real 404, or a `noindex` meta added by JS. Also, a `noindex` in the original HTML may stop JS from running at all, so never ship `noindex` in the base HTML of an indexable page (confirmed, same Google page).

## 5. Google guidance, structured data, Core Web Vitals

- Canonicals injected by JS are picked up during rendering, but HTML is preferred and it must match the original HTML, with a single canonical tag (confirmed, JavaScript SEO basics page).
- Structured data types (confirmed, https://developers.google.com/search/docs/appearance/structured-data/search-gallery): the gallery lists Organization (logo, legal name, address, contact; may inform knowledge panels), Event, Article and Breadcrumb. No deprecations were noted on that page. A WebSite / sitelinks searchbox type did not appear on the page. I could not confirm its current status, so do not rely on it.
- Event (confirmed, https://developers.google.com/search/docs/appearance/structured-data/event): required `name`, `startDate`, and `location` (a `Place` with `address`). Recommended: `description`, `endDate`, `eventStatus`, `image` (16x9, 4x3, 1x1), `location.name`, `offers`, `organizer`, `performer`, `previousStartDate` (only with `EventRescheduled`). Do not remove `startDate` when the status changes. This fits the camp page if it has a date and a physical venue. For an online-only event the page's requirements for physical location apply differently, which I did not check.
- Not read: Article/WebPage property requirements. The gallery lists Article for news, sports and blog articles, so use it only if the site has dated articles.
- Core Web Vitals (confirmed for "good" targets only, https://web.dev/articles/vitals): LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less, at the 75th percentile, separately for mobile and desktop. "Poor" thresholds are not on that page.
- The current site loads about 0.8 MB of production React plus precompiled scripts (per `CLAUDE.md`). A prerendered shell would improve LCP because text is present before JS runs (analysis).

## 6. Options and verdict

**Option A: custom Playwright snapshot, then Actions deploy of `dist/` (recommended)**
- Add path routing via the History API. Add a Node-free or minimal-Node script that serves the built site, visits each route, and writes `/<route>/index.html` with unique title, description, canonical and JSON-LD injected. Deploy with `upload-pages-artifact`. Client uses `createRoot` replacement (or `hydrateRoot` if snapshots prove identical).
- Effort: about 3 to 5 working days (estimate): path router and links, hash shim, per-route head data, snapshot script, sitemap and robots, workflow, testing on the live domain.
- Pros: keeps the codebase and the `.jsx`-in-one-scope model. Search engines and non-JS crawlers get full HTML.
- Cons: needs Node or Python plus Playwright in CI. The snapshot may capture transient states. Two sources of truth for head tags.

**Option B: Node build-time render with `react-dom/server` (via esbuild or Vite, minimal conversion)**
- Effort: about 2 to 3 weeks (estimate) because of the module conversion and the `window`/canvas/`fetch` guards.
- Pros: deterministic output, a strong base for the future, works with React's static prerender APIs (`prerender`, `prerenderToNodeStream`).
- Cons: biggest change to the working model. Hydration mismatch risk.

**Option C: migrate to Astro with React islands**
- Effort: about 3 to 6 weeks (estimate).
- Pros: best SEO and performance defaults, first-party GitHub Pages deployment guide.
- Cons: full rewrite of structure and workflow, loses the no-toolchain simplicity.

**Ranked verdict:** A first (best value for effort), then C if the site keeps growing, then B (the cost of C without the benefits). Do not use Google's "dynamic rendering" pattern (user-agent switching). Google discourages it.

**Prototype first (about half a day):**
1. One Playwright script that serves the current site, loads `/#camp`, and saves `camp/index.html`. Open it with JS disabled to see what a non-JS bot sees.
2. Check the live domain for three behaviours: `/camp` vs `/camp/`, the HTTP status of a missing URL, and whether `404.html` is served.
3. Run the saved page through Google's Rich Results Test and URL Inspection (not done here).

## Not found / unresolved

- GitHub Pages HTTP status for `404.html`: only third-party reports found. Not on GitHub docs read.
- Trailing-slash redirect behaviour of GitHub Pages and any redirect or header configuration: nothing in GitHub docs read. Test live.
- Jekyll default processing and the `.nojekyll` effect on ordinary sites: only the CI mention was confirmed.
- react-snap with React 18 and its Puppeteer version: not verified. Last release date unconfirmed (npm `time` field was truncated). Git push date from API metadata only.
- vite-ssg status (API path returned 404), Next.js export, and Astro trailing-slash configuration: not read.
- Current (2026) first-party statements on AI crawler JavaScript support: none found. The evidence is the 2024 Vercel study and secondary 2026 articles.
- Whether Google treats client replacement of snapshot content differently from hydration: no primary source found.
- Poor thresholds for Core Web Vitals, and Article/WebSite structured data details: not read.
- "Agent protocol" and llms.txt standing were outside this brief's questions, and were not researched.

## Implications for audax.earth

- Hash routes cannot be indexed as separate pages. Real paths plus real HTML files are required for both Google and AI crawlers.
- The lowest-friction route is a headless snapshot of each route, deployed as a `dist/` artifact through GitHub Actions. This removes the need for a bundler migration.
- Plan around no server features: no redirects, no headers. Use a client hash shim, self-canonicals, a sitemap with one slash convention, and a small `404.html` that does not become the SPA fallback for indexable routes.
- Keep `noindex` out of base HTML. Keep snapshot and client output semantically identical.
- The repo already has a `CNAME` file, so the custom domain is in place. Actions deployment would need `CNAME` copied into `dist/`.
- `CLAUDE.md` rules (edit `.jsx`, run `tools/build.py`, bump `?v=N`) would need an added snapshot step and a rule for `dist/`.
- Add a row for this report to `research/README.md` (not done, as instructed to edit no other file). Trust level: GitHub, Google, React and Playwright facts are high. AI-crawler behaviour and tool maintenance status are medium.
