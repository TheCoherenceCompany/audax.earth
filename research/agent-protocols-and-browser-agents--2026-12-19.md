# Agent protocols, browser agents and AI visibility: what is current (Dec 2026)

Date: 2026-12-19
Prepared for: audax.earth (React SPA on GitHub Pages)
Trust level: medium. Primary sources were read for the headline facts. Secondary blogs are flagged `reported`. Many SEO/GEO blogs conflict with each other and with primary sources, so they were used only for leads.

## Method

Tools: web search (extended mode) and page fetch. The fetch tool summarises pages with a small model, so quotes are paraphrase, not verbatim. Anything marked `confirmed` was read on the named primary page, via that summariser.

Queries run (all web search, extended unless noted):
1. WebMCP W3C Web Machine Learning community group navigator.modelContext status
2. Cloudflare Markdown for Agents Accept: text/markdown
3. OpenAI ChatGPT Atlas publishers site owners ARIA agent mode
4. llms.txt adoption Google Mueller
5. OpenAI Atlas retired ChatGPT agent desktop app 2026
6. Chrome auto browse Gemini agent accessibility tree
7. NLWeb Microsoft GitHub status
8. Cloudflare pay per crawl default block / Content Signals 2026
9. Lighthouse agentic browsing audits
10. WebMCP developer.chrome.com origin trial declarative API
11. Claude in Chrome accessibility tree screenshots
12. GEO Princeton paper / independent citation studies
13. Vercel study AI crawlers JavaScript
14. agents.json / ai.txt / .well-known MCP server card (two searches)
15. Perplexity Comet page reading and bot guidance
16. agents.json Wildcard / ai.txt Spawning (standard mode)

Pages read (primary unless noted):
- https://webmachinelearning.github.io/webmcp/ (first 100k of 187k chars only)
- https://developer.chrome.com/docs/ai/webmcp
- https://developer.chrome.com/docs/lighthouse/agentic-browsing
- https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents
- https://developers.cloudflare.com/ai-crawl-control/
- https://blog.cloudflare.com/content-signals-policy/
- https://blog.cloudflare.com/ (index only)
- https://developers.google.com/search/docs/appearance/ai-features
- https://support.google.com/chrome/answer/16821166 (Chrome auto browse)
- https://developers.openai.com/api/docs/bots
- https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
- https://techcrunch.com/2026/07/09/openai-is-shutting-down-atlas-but-its-ai-browser-ambitions-are-still-growing/ (journalism)
- https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool
- https://docs.perplexity.ai/guides/bots
- https://github.com/nlweb-ai/NLWeb
- https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1649
- https://vercel.com/blog/the-rise-of-the-ai-crawler
- https://arxiv.org/abs/2610.15033 and https://arxiv.org/abs/2311.09735
- https://contentsignals.org/ (fetch returned only a title, nothing usable)

Note on injected text: the Cloudflare Markdown-for-Agents page contained an instruction aimed at agents (to use a site search endpoint). It was ignored.

## 1. How browser agents perceive pages

**Claude (API browser-use tool and Claude in Chrome).**
- Confirmed: Anthropic's docs say Claude works with a page through its structure (accessibility tree, elements, forms, tabs) and through screenshots and viewport coordinates. The `read_page` tool returns the accessibility tree as text with element refs, capped at 50,000 characters. The docs advise executors to prefer refs where the page has a usable accessibility tree, because refs survive layout shifts. The docs also say to build page reads from what the page renders (accessibility tree or visible text), not raw DOM, so hidden text does not reach Claude. https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool
- Reported: that the Claude in Chrome extension mostly uses the accessibility tree and falls back to screenshots. Sources are third-party reverse-engineering write-ups, not Anthropic. https://noemica.io/blog/reverse-engineered-claude-in-chrome

**Google (Gemini in Chrome auto browse; Project Mariner lineage).**
- Confirmed: auto browse is desktop only, US and India, 18+, on paid Google AI plans. It runs in local Chrome with the user's sign-ins (remote browser on mobile only), asks for confirmation on sensitive steps, and Google warns about prompt injection from site content. The help page has no guidance for site operators. https://support.google.com/chrome/answer/16821166
- Reported: that its page reading builds a structured tree with node IDs and accessibility data, plus screenshots (Gemini 3 multimodal). Launched as preview 28 Jan 2026. https://momenticmarketing.com/ai-updates/gemini-chrome-auto-browse-2026-01 , https://dejan.ai/blog/chrome-context-gemini/
- Confirmed: Chrome's Lighthouse has an "Agentic Browsing" category. Its "agent-centric accessibility" audits check element names and labels, accessibility-tree roles and structure, and whether interactive content is hidden from the tree. It also checks CLS and for an `llms.txt`, plus WebMCP registration (needs the origin trial). It gives a pass-ratio, not a 0-100 score, and is explicitly a data-gathering category. Needs Chrome 150+. https://developer.chrome.com/docs/lighthouse/agentic-browsing . This is the closest thing to Google telling site owners what agents want.

**OpenAI.**
- Confirmed (journalism): OpenAI announced on 9 July 2026 that it is shutting down the Atlas browser (launched Oct 2025). Agentic browsing moves to a ChatGPT Chrome extension and a browser inside the ChatGPT desktop app, with a separate cloud browser for agent tasks. https://techcrunch.com/2026/07/09/openai-is-shutting-down-atlas-but-its-ai-browser-ambitions-are-still-growing/
- Confirmed: OpenAI's help centre says Atlas "has been retired and no longer receives updates". https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
- Reported: the exact switch-off date of 9 Aug 2026. https://en.wikipedia.org/wiki/ChatGPT_Atlas
- Not found: any OpenAI document telling site owners how to make a site work for its agent. The 2025 claim that "OpenAI says add ARIA tags" survives only via a secondary blog quoting launch notes (https://simonwillison.net/2025/Oct/21/introducing-chatgpt-atlas/). It was not re-verified at OpenAI, and the product it referred to is gone.
- Confirmed: OpenAI's crawler page lists OAI-SearchBot (ChatGPT search), GPTBot (training), ChatGPT-User (user-initiated visits; robots.txt may not apply). https://developers.openai.com/api/docs/bots

**Perplexity Comet.**
- Reported: Comet reads pages as a YAML accessibility tree plus DOM, using roles, ARIA and labels (reverse-engineering write-ups). https://labs.zenity.io/post/perplexity-comet-a-reversing-story , https://www.harness.io/blog/reverse-engineering-comet
- Confirmed: Perplexity documents PerplexityBot (search index, not training) and Perplexity-User (user-triggered, generally ignores robots.txt). Nothing on Comet or JS rendering. https://docs.perplexity.ai/guides/bots

**Consensus.** The agent browsers that disclose anything use the accessibility tree first and screenshots second. Practical rule: real links, native buttons/inputs, visible labels and accessible names, headings and landmarks, stable layout. That is ordinary web accessibility. No vendor publishes an agent-specific HTML profile.

## 2. Protocols and conventions: what each is and whether it matters

| Item | What it is | Backers | Status (read) | Adoption | Verdict for a content site |
|---|---|---|---|---|---|
| WebMCP | Browser API for pages to register tools for agents | Google and Microsoft editors, W3C Web Machine Learning CG | Confirmed: Draft Community Group Report dated 18 Dec 2026, not a W3C standard or on the standards track. API is `document.modelContext` and `window.toolManager`. Chrome: proposed standard, origin trial from Chrome 149, not shipped, "subject to change", human-in-the-loop focus | Chrome-only trial; Safari/Firefox unclear (reported) | Optional, later. Only useful if the site has actions (a form, a booking). Pure content gains little |
| NLWeb | Microsoft open protocol and reference code for natural-language Q&A over Schema.org data; each instance is an MCP server with `ask` | Microsoft, now repo `nlweb-ai/NLWeb` | Confirmed: MIT, 6.3k stars, "proof-of-concept demonstrations", no releases | Reported: named early adopters, but one analysis found none responding | Skip. Needs a server and vector store, which GitHub Pages cannot host |
| MCP server card (`/.well-known/mcp/server-card.json`) | Static metadata describing an MCP server | MCP maintainers | Confirmed: SEP-1649 closed 26 Jan 2026, moved to PR #2127, outcome not confirmed | Reported: client support sparse | Noise unless the site runs an MCP server |
| agents.json / agents.txt | Two unrelated things share the name: Wildcard's API-flow spec, and an individual IETF Internet-Draft for a well-known capability file | Individuals | Reported: individual draft, not a standard | Reported: scans find essentially none | Noise |
| ai.txt (Spawning) | File asking dataset builders not to train | Spawning | Reported: deployed on some sites (e.g. louvre.fr) | Low | Noise for AI-read goals; opt-out signal only |
| Content Signals (robots.txt) | `Content-Signal: search=yes, ai-input=yes, ai-train=no` lines | Cloudflare, CC0 | Confirmed: launched 24 Sep 2025. Signals are preferences, not enforcement. Omitted signal means no preference | Cloudflare put it on 3.8M managed robots.txt files | Cheap and harmless; worth adding to robots.txt as a stated policy. Nothing enforces it |
| llms.txt | Markdown index file at site root | Community (Answer.AI proposal) | Confirmed: Google says Search does not use it and you need no "AI text files"; harmless if kept for other services. Confirmed: Lighthouse checks for it | Reported: Mueller says no AI system uses it; log studies show few requests. Not verified | Low cost, unproven. A 20-line file is acceptable but do not expect effect. Do not rely on it |

Sources: https://webmachinelearning.github.io/webmcp/ , https://developer.chrome.com/docs/ai/webmcp , https://github.com/nlweb-ai/NLWeb , https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1649 , https://blog.cloudflare.com/content-signals-policy/ , https://developers.google.com/search/docs/appearance/ai-features , reported: https://www.searchenginejournal.com/google-says-llms-txt-is-purely-speculative-for-now/577576/ , https://datatracker.ietf.org/doc/draft-car-agents-txt-wellknown/ , https://presenc.ai/research/nlweb-adoption-2026

Caveat on WebMCP detail: blogs disagree on trial end version (156 vs 162), on whether the declarative API was dropped from the spec (the spec text read here did not show it), and on `navigator` vs `document`. The `document.modelContext` name was confirmed at the spec. Everything else is reported.

## 3. Cloudflare: Markdown for Agents, pay-per-crawl, default blocking

- Confirmed: Markdown for Agents converts HTML to Markdown at Cloudflare's edge when the client sends `Accept: text/markdown`. It returns YAML front matter from meta tags, a cleaned body and JSON-LD. Sets `Vary: Accept`. Available on Pro, Business, Enterprise and SSL for SaaS. HTML only, 6 MiB input cap. Keeps an origin `content-signal` header, else defaults to `ai-train=yes, search=yes, ai-input=yes`. https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents
- Reported: announced 12 Feb 2026; Claude Code and OpenCode send the header; SEO commentary worries about cloaking, and Google has not ruled on it. https://www.searchenginejournal.com/cloudflares-new-markdown-for-ai-bots-what-you-need-to-know/567339/
- Confirmed: AI Crawl Control is on all plans; pay per crawl is private beta. https://developers.cloudflare.com/ai-crawl-control/
- Reported: Cloudflare began default-blocking AI training/agent crawlers on ad-supported pages for new and free zones on 15 Sep 2026, with "Pay Per Use" as a newer model. Several secondary blogs; not found on a Cloudflare primary page (the blog index showed none). https://novaproxy.io/ (see search result list), https://crawlora.net/blog/cloudflare-ai-crawler-block-2026
- Relevance for audax.earth: none directly. It is on GitHub Pages, not Cloudflare. Pages cannot do `Accept` negotiation, so Markdown for Agents would only apply if the domain were fronted by a Cloudflare Pro+ zone. Check that the site is not behind Cloudflare with default bot blocking by accident.

## 4. Readable formats: semantic HTML vs markdown twins

- Confirmed: Google says you do not need new machine-readable files, AI text files, markup or Markdown, no special schema, no chunking or rewriting for AI; AI Overviews/AI Mode use core Search ranking, so standard SEO applies. Pages must be indexed and snippet-eligible. It also points to scaled-content abuse risk and tells people to treat third-party "GEO/AEO" services with caution. https://developers.google.com/search/docs/appearance/ai-features
- Confirmed: Anthropic's browser tool docs favour accessibility-tree references and rendered text. https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool
- Confirmed: Anthropic lists ClaudeBot (training), Claude-User (user-directed fetch), Claude-SearchBot (search); all honour robots.txt; blocking Claude-User/SearchBot may reduce visibility. https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- Confirmed: OpenAI recommends allowing OAI-SearchBot to appear in ChatGPT search. https://developers.openai.com/api/docs/bots
- Confirmed (2024 data, vendor-measured): GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot and ChatGPT-User did not execute JavaScript; Googlebot (and so Gemini) and Applebot render it. https://vercel.com/blog/the-rise-of-the-ai-crawler . Reported: re-tests in 2026 agree, unverified. This is the key fact for a client-rendered SPA.
- Not found: any vendor recommending markdown twins over clean HTML. The only vendor pushing markdown is Cloudflare, as a conversion of HTML rather than a replacement.

## 5. Evidence on AI citation / visibility (GEO, AEO)

- Confirmed: Aggarwal et al., "GEO: Generative Engine Optimization" (KDD 2024) reports visibility gains "up to 40%" from content edits on a benchmark, with domain-dependent effects. It tested a simulated generative engine, not production ChatGPT or Google. https://arxiv.org/abs/2311.09735 . Reported: the best tactics were adding citations, quotations and statistics (secondary summaries; not checked in the paper).
- Confirmed: Chen and Koudas, arXiv 2610.15033 (10 Oct 2026), 158,099 answers and 468,037 citations on commercial questions. Findings: ChatGPT cites only pages its own search retrieved; which pages the search returns explains 32% of variation vs 2.8% for page properties; within a site, pages whose titles and paragraphs match the question get cited more; FAQ blocks, structured data, summary boxes and speed only help in cross-site comparisons; the model's prior knowledge of a brand influences citations. Preprint, not peer-reviewed. https://arxiv.org/abs/2610.15033
- Reported (marketing): specific lift percentages, "AI-ready" scores and adoption counts on vendor blogs. None replicated.
- Net: evidence says being retrievable (indexed, crawlable without JS, matching question wording) and being known matter most. Schema or special files are not shown to be causal.

## Not found / unresolved

- Any OpenAI, Google or Perplexity document on how to make a site friendly to their browsing agents. Chrome's Lighthouse category is the nearest.
- A Cloudflare primary post on the Sept 2026 default-block change (reported only).
- The outcome of MCP PR #2127 (server cards), and WebMCP's trial end version and declarative API status.
- Whether Claude in Chrome and Comet rely mostly on the accessibility tree (reported only).
- Current (2026) first-party tests of JS rendering by AI crawlers; the Vercel data is from Dec 2024.
- Whether any AI vendor reads llms.txt. No vendor confirmed; Google denies for Search.
- contentsignals.org text could not be read.
- The WebMCP spec's last 87k characters were not read.

## Implications for audax.earth

1. Biggest issue: it is a client-rendered React SPA with hash routes (`#camp`). Non-JS AI crawlers likely see an empty shell, and hash fragments are never sent to the server, so every page is one URL to them. Fix by emitting a prerendered static HTML file per route (real paths, meaningful `<title>`, description, canonical, headings, body text) at build time. The existing `tools/build.py` is the place. This helps Google, Bing and every AI crawler at once. Confidence: high on the principle (Vercel, Google), medium on how many current crawlers still skip JS.
2. Give each route a real, crawlable URL and a sitemap.xml. Use real `<a href>` links, not click handlers.
3. For browser agents: semantic landmarks, one h1 per page, labelled buttons and form fields, accessible names on icon-only controls, no content hidden from the accessibility tree, no layout shift. Run Lighthouse's Agentic Browsing category (Chrome 150+) on key pages.
4. robots.txt: explicitly allow OAI-SearchBot, Claude-SearchBot, Claude-User, PerplexityBot, Googlebot; decide on GPTBot/ClaudeBot (training) as a policy choice. Optionally add a Content-Signal line stating the preference.
5. Optional and cheap: a short `llms.txt`. Expect no measured benefit. Skip markdown twins, agents.json, ai.txt, NLWeb, MCP server cards.
6. WebMCP: revisit only if the Join page gets a real form or action; otherwise wait for it to ship outside the origin trial.
7. Write content so each page's title and opening paragraphs match the questions a reader would ask. That is the best-supported GEO finding. Do not mass-produce variant pages (Google flags it).
8. Re-check this report in about 3 months. WebMCP, Lighthouse agentic audits and OpenAI's agent products changed within 2026.
