# AI crawlers, JS rendering, llms.txt and structured data: what to do for a hash-routed SPA

Date: 2026-12-19

## Method

Research for audax.earth (client-side React SPA on GitHub Pages, hash routes, empty HTML body). Done by one agent with WebSearch (extended mode, plus two standard) and WebFetch. The fetch tool summarises pages through a small model, so "confirmed" means the vendor page was fetched and the claim was in the returned summary; exact quotes should be re-checked before publishing.

Queries run:
- llms.txt Google Mueller Illyes statement
- Google "optimizing for generative AI" guide
- Vercel study of AI crawlers and JavaScript
- Cloudflare "Markdown for Agents"
- llms.txt server-log studies
- Bing structured data and AI search
- Bing JavaScript rendering
- agent browsers (Atlas, Comet, Claude in Chrome)
- Anthropic/OpenAI statements on llms.txt
- Ahrefs 137K-domain study
- Mueller on markdown pages

Primary pages read:
- https://developers.openai.com/api/docs/bots
- https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering
- https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers
- https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers
- https://developers.google.com/search/docs/appearance/ai-features
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt
- https://docs.perplexity.ai/guides/bots
- https://support.apple.com/en-us/119829
- https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/
- https://commoncrawl.org/ccbot
- https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents
- https://vercel.com/blog/the-rise-of-the-ai-crawler
- https://ahrefs.com/blog/llmstxt-study/
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site

Not readable or not found: Bing's own guidelines page (the fetch returned only a title); no primary Bing page on JS rendering was reached.

## Findings

### 1. Crawlers and agent fetchers

| Operator | Token | Role | robots.txt | JS | Status |
|---|---|---|---|---|---|
| OpenAI | GPTBot | Training | Honoured (block = no training) | No (Vercel 2024 study) | confirmed |
| OpenAI | OAI-SearchBot | ChatGPT search index | Honoured; ~24h to take effect | No (Vercel 2024 study, "OpenAI's crawlers") | confirmed |
| OpenAI | ChatGPT-User | User-triggered fetch | "robots.txt rules may not apply" | Not stated | confirmed |
| OpenAI | OAI-AdsBot | Ad landing-page checks | n/a | Not stated | confirmed |
| Anthropic | ClaudeBot | Training | Honoured, plus non-standard Crawl-delay | No (Vercel 2024 study) | confirmed |
| Anthropic | Claude-SearchBot | Search indexing | Honoured | Not stated | confirmed |
| Anthropic | Claude-User | User-triggered fetch | Page says all three honour robots.txt | Not stated | confirmed |
| Google | Googlebot | Search | Always obeyed | Yes (headless Chromium, render queue) | confirmed |
| Google | Google-Extended | robots.txt control token only, no separate UA | Controls AI use of crawled content | n/a | confirmed |
| Google | Google-Agent | Agents on Google infrastructure acting for a user | "Generally ignore robots.txt" | Not stated | confirmed |
| Google | Gemini Notebook, Read Aloud | User-triggered fetchers | "Generally ignore robots.txt" | Not stated | confirmed |
| Perplexity | PerplexityBot | Search index, not training | Honoured | Not stated | confirmed |
| Perplexity | Perplexity-User | User-triggered fetch | "Generally ignores robots.txt" | Not stated | confirmed |
| Apple | Applebot | Spotlight/Siri/Safari search; may feed model training | Follows own rules, else Googlebot's; ignores Crawl-delay | Yes, may render in a browser | confirmed |
| Apple | Applebot-Extended | Opt-out token for generative training | Does not crawl | n/a | confirmed |
| Meta | meta-externalagent | Training and indexing | Honoured | Not stated | confirmed |
| Meta | meta-webindexer | AI search quality and citations | Honoured | Not stated | confirmed |
| Meta | meta-externalfetcher | User-requested fetch | "May bypass robots.txt" | Not stated | confirmed |
| Meta | facebookexternalhit | Link previews | May bypass for security checks | Not stated | confirmed |
| Common Crawl | CCBot | Open dataset | Honoured | Page silent; Vercel says no | confirmed |

- Sources for the confirmed rows: OpenAI https://developers.openai.com/api/docs/bots; Anthropic https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler; Google https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers and https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers; Perplexity https://docs.perplexity.ai/guides/bots; Apple https://support.apple.com/en-us/119829; Meta https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/; Common Crawl https://commoncrawl.org/ccbot.
- Anthropic says it recognises a machine-readable "no AI training" preference signal (IETF draft) from 2026-10-30, with rollout ongoing. A robots.txt rule naming ClaudeBot takes priority. Confirmed, same Anthropic URL.
- Google says it intends to support a shared AI-training signal (`user-agent: __usage_ai-training`) in early 2027. Confirmed, Google common-crawlers URL.
- OpenAI's page does not mention ChatGPT agent or Atlas. Confirmed (absence on the page read).
- JS rendering by AI crawlers: confirmed, but old. The Vercel and MERJ study (published 2024-12-17, measured on Vercel's network, mainly nextjs.org) found no rendering by OpenAI, ClaudeBot, Meta, ByteDance or PerplexityBot. ChatGPT and Claude fetched JS files (11.50% and 23.84% of requests) without executing them. Gemini uses Googlebot's infrastructure and renders. Applebot renders. CCBot does not. Source: https://vercel.com/blog/the-rise-of-the-ai-crawler. It is two years old and says nothing about Claude-SearchBot, Claude-User or the newer OpenAI bots. Secondary sites claim 2026 re-tests agreeing; I did not verify them (reported).
- Browser agents (ChatGPT Atlas, Claude in Chrome, Perplexity Comet) are reported to present as ordinary Chrome with no distinguishing UA, so robots.txt and UA rules cannot target them. Sources disagree on Comet. Reported only, not checked against vendor docs: https://www.seopraxis.com/the-ai-agents-that-visit-websites/ and https://discoveredlabs.com/blog/agentic-browsing-tools-chatgpt-atlas-operator-comet-gemini. Because they run in a real browser, they would presumably execute the SPA's JavaScript (inference, not stated by any source).

### 2. Googlebot, Bing, fragments, SPAs, dynamic rendering

- Googlebot crawls, queues for rendering in headless Chromium, then indexes the rendered HTML. All 200-status pages go to the render queue. Confirmed: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- Fragments: Google says "don't use fragments to load different page content" and recommends the History API with real paths. Links must be `<a>` elements with an `href`. Confirmed, same URL. Consequence: every `#camp` style route is the same URL to Google.
- SPA soft 404s: Google suggests a JS redirect to a URL that returns a real 404, or a JS-added `noindex` on error views. Confirmed, same URL.
- Dynamic rendering: Google calls it "a workaround and not a long-term solution" and recommends server-side rendering, static rendering or hydration. Confirmed: https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering
- Google's AI guide: "Google is able to process content within JavaScript as long as it isn't blocked", with JS-heavy sites noted as more complex for SEO. Confirmed: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- robots.txt must be at the root of the host it governs and covers only that protocol, host and port. A `Sitemap:` line is optional and must be fully qualified. Confirmed: https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt
- Bing:
  - Reported: bingbot has used an evergreen Edge engine since 2019, but renders less reliably than Googlebot. Bing's 2018 guidance preferred prerendered HTML. A 2026 link test found few JS-only links discovered. Copilot grounds on Bing's index.
  - Source: secondary summaries only, e.g. https://www.maximuslabs.ai/ai-search-101/technical/ai-crawlers/bingbot-ai-search-crawl-optimization and https://sitebulb.com/resources/guides/advanced-seo-guide-to-rendering-how-to-debug-test-control-what-google-sees/
  - Not confirmed on a Bing primary source.
- GitHub Pages custom 404: the docs page read describes `404.html` but says nothing about the status code or SPA fallback. Confirmed (absence): https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site

### 3. llms.txt, markdown copies, Accept: text/markdown

- Google, confirmed on its own page: "You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in Google Search." Google Search ignores llms.txt, and it neither helps nor harms. Creating one for other services is fine. Sources: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide and https://developers.google.com/search/docs/appearance/ai-features. The page showed no date. Secondary sources date the guide to May 2026 with a June update (reported).
- Mueller (reported, secondary):
  - Compared llms.txt to the keywords meta tag (April 2025).
  - Called serving markdown to bots "a stupid idea" (2026-02-04) and tied it to cloaking.
  - Later reported that only SEO tools requested the markdown files on his test sites.
  - Bing's Canel reportedly said Bing would crawl to check similarity.
  - Sources: https://www.seroundtable.com/google-serving-markdown-pages-llms-40866.html and https://searchengineland.com/google-bing-dont-recommend-seperate-markdown-pages-for-llms-468365
- Ahrefs log study, confirmed read on the source, https://ahrefs.com/blog/llmstxt-study/ (2026-06-15, May 2026 data, 137,210 domains):
  - 28% of domains publish an llms.txt (an upper bound).
  - 97% of those files got zero requests in May.
  - 96% of requests came from bots.
  - Named AI bots made up 19.5% of requests. GPTBot 4.51%, ClaudeBot 0.8%, OAI-SearchBot 0.74%. AI retrieval bots as a category were 1.1%.
  - SEO audit tools were the largest single category (21.7%).
  - Caveat: "fetched" is not "read".
- Small log studies (reported, vendor or marketing blogs):
  - An EZY 12-week test on 83 sites: GPTBot 7 llms.txt requests against 3,990 robots.txt fetches, ClaudeBot 9 against 3,120.
  - Several single-site logs show zero AI-crawler requests.
  - One brand-new site saw a ClaudeBot request.
  - Source: https://dev.to/censusadmin/do-ai-crawlers-read-llmstxt-what-three-days-of-server-logs-show-gpn and https://nilkick.com/resources/do-ai-crawlers-read-llms-txt
- OpenAI and Anthropic: no statement found that their products read third-party llms.txt (reported by a secondary source; I did not find one). Anthropic publishes llms.txt for its own docs (reported).
- Cloudflare Markdown for Agents, confirmed: converts HTML to markdown at the edge when the request has `Accept: text/markdown`. It adds `Vary: Accept` and appends JSON-LD as a fenced block. It needs a Cloudflare zone on Pro, Business, Enterprise or SSL for SaaS. Its page names no clients and gives no adoption figures. https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents. The claim that coding agents such as Claude Code send this header is reported only: https://www.searchenginejournal.com/cloudflares-new-markdown-for-ai-bots-what-you-need-to-know/567339/

### 4. Structured data (JSON-LD)

- Google, confirmed: structured data is optional for generative AI features, "there's no special schema.org markup you need to add", but keep it for rich results. Eligibility rests on being indexed and snippet-eligible, with crawlable content. https://developers.google.com/search/docs/fundamentals/ai-optimization-guide and https://developers.google.com/search/docs/appearance/ai-features
- Bing, reported: a November 2025 Bing Webmaster Blog post says structured content helps AI systems interpret pages. Bing guidelines reportedly say structured data may support grounding but guarantees nothing. https://1001seomedia.com/blog/bing-webmaster-ai-search-optimization-copilot-citations-structured-data-official/ . Not read on Bing primary.
- A secondary source says FAQ rich results were deprecated in May 2026 (reported). Do not rely on FAQPage markup.
- No official OpenAI, Anthropic or Perplexity statement on JSON-LD was found.

### 5. robots.txt policy pattern

- The vendors' own docs treat bots independently, so one can allow search and user-fetch bots and decide on training separately. Confirmed for OpenAI ("each setting is independent"), Perplexity, Meta, Apple (Applebot vs Applebot-Extended) and Anthropic.
- Pattern, derived from the confirmed docs above:
  - Allow search or indexing bots: Googlebot, bingbot, OAI-SearchBot, Claude-SearchBot, PerplexityBot, meta-webindexer, Applebot.
  - Allow user-triggered fetchers: ChatGPT-User, Claude-User, Perplexity-User, meta-externalfetcher. OpenAI, Perplexity, Google and Meta say these may ignore robots.txt anyway.
  - Training is a policy choice. The opt-out tokens are GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, meta-externalagent and CCBot.
  - Google-Extended's documented effect on AI Overviews is unclear: the page read says it affects crawled content and does not say whether it touches AI Overviews or Search.
- Don't block by IP: Anthropic advises against it.
- Verify bots by published IP lists (Google common-crawlers.json, Perplexity JSON, claude.com/crawling/bots.json), since UA strings can be spoofed. Confirmed.

## Not found / unresolved

- Whether Claude-SearchBot, Claude-User, OAI-SearchBot, ChatGPT-User or PerplexityBot execute JavaScript today. Only the Dec 2024 Vercel data exists, and it predates several of these bots. No vendor documents it.
- Any primary-source statement from OpenAI or Anthropic on reading third-party llms.txt or `Accept: text/markdown`.
- Which clients actually send `Accept: text/markdown` (only reported).
- Whether Google-Extended affects AI Overviews or AI Mode.
- Bing's current official position on JS rendering. Its guidelines page returned no content.
- The publication and update dates of Google's AI optimization guide (not shown on the page read).
- User agents, IPs and robots.txt behaviour of Atlas, Claude in Chrome and Comet (secondary only).
- Whether GitHub Pages serves 404.html with HTTP 404 for unknown paths. The docs page read is silent; this is commonly the case but untested here.
- Whether GitHub Pages lets you set response headers (no content negotiation, so `Accept: text/markdown` cannot be honoured without a CDN in front). Not checked on a primary source.

## Implications for audax.earth

1. The main risk is the empty body plus hash routes, not the lack of llms.txt. Googlebot sees one URL for every page (fragments are ignored for content). Per the Vercel data, most AI crawlers see an empty page. Browser agents (Atlas, Claude in Chrome) probably see the rendered page, but robots.txt cannot reach them.
2. The fix Google and the evidence point to is static HTML per page at real paths (build-time prerender, which fits the existing `tools/build.py`). Each page needs its own title, description, canonical, headings, body text, plus `<a href>` links between pages. Dynamic rendering is described by Google as a workaround.
3. Add `robots.txt` and `sitemap.xml` at the host root. The site must be served from its own host (custom domain), because robots.txt in a project subpath is invalid.
4. Give a real 404 (`404.html`) for unknown paths; check the status GitHub Pages returns.
5. JSON-LD is optional for AI answers (Google says so). Add basic Organization/WebSite markup at low cost; do not expect AI visibility from it, and skip FAQPage.
6. llms.txt and markdown copies: low value and low cost. Google ignores them, the Ahrefs data shows almost no AI-bot fetching, and separate markdown pages raise a cloaking question for Google and Bing. Optional: a single llms.txt only if wanted for developer tools. If markdown copies are ever served, do it by content negotiation from a CDN, not separate bot-only pages.
7. robots.txt policy: allow search and user-fetch bots; training bots are a decision for Victor. The pattern in section 5 is ready to paste. Review it again after Anthropic's and Google's 2026-27 preference signals settle.
