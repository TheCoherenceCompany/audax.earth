# calliope-vox, the communication foundation: review and plan (web, brand, print, social)

**Date:** 2026-12-19
**Inputs:** `Web_Foundation_Agent_Handoff.md` v1.0 and `Astro_Website_Standard.md` v1.0 (both 19 December 2026), the four-site survey and reviews in `research/` (same date).
**Order set by Victor:** audax.earth, the-gathering.earth, coherence.tv, emet.audax.earth.

## Review of the Web Foundation proposal

**Verdict: agree with changes.** The architecture is right: four layers (skills, standards, reusable workflows, starter), one repository per site with its own release control, shared npm packages only after three sites show real duplication, brand never shared, phases with exit conditions. Its exit test ("a second agent launches a second site without rebuilding the pipeline") is the right measure.

### Changes

1. **Pilot first, extract second.** The proposal builds the foundation repo, five skills, standards, workflows and a starter with a demo before the first real site. Abstractions designed before any real migration will be wrong. Migrate audax.earth first, then extract the starter, workflows and skills from what actually worked, and prove them on the-gathering.earth.
2. **Add a migration skill.** The proposal is written for new sites. All four of our first jobs are migrations of live sites (baseline, URL mapping, redirects, visual parity, switch-over). `website-migrate` is the first skill we need; `website-design` and the expansion catalogue can wait.
3. **Start with two skills, not five:** `website-migrate` and `website-seo` (raw-HTML, metadata, schema and crawler checks). Add `website-create` when the first new site starts. Write each skill after the work has been done once, not before.
4. **Ship the skills as a plugin in a Vorski-Imagineering marketplace,** the same way `gogogo` and the Audax toolkit already ship. That solves the proposal's own discovery problem (a skills folder in another repo is invisible to agents) and gives versioning for free.
5. **Native CSS with tokens by default; Tailwind optional.** audax.earth carries 180 KB of hand-written CSS and coherence.tv 52 KB. The starter should not install Tailwind.
6. **Drop the project-prefix URL mode as a requirement.** All four sites live at the root of their own domain. Keep the base-path helper, skip testing both modes on every build.
7. **Reuse what exists instead of adding parallel documents.** The per-site `VISION/BRAND/DESIGN/...` set overlaps with the Imagineering project records and existing brand folders (`brand/` in the-gathering.earth). A short `docs/site.md` that points to them is enough.
8. **Hosting per site.** GitHub Pages through Actions for audax.earth, the-gathering.earth and emet.audax.earth. coherence.tv is a company's sales site, so check Pages' commercial-use limit before deciding; Cloudflare is the fallback. Redirects are not a reason to leave Pages (the Canva paths mostly carry over, and Cloudflare DNS can add redirects in front).
9. **Defer:** examples catalogue, portfolio maintenance agent, shared npm package. All three are right for phase three of the proposal, not now.

### How this fails

- The audax.earth pilot drags on (hero canvas, Living Intelligence, the camp page's live fetch) and the foundation never gets extracted.
- The extracted starter is shaped too closely around audax.earth and the gathering migration has to fight it.
- Deploy-on-merge collides with the public-review step the-gathering.earth requires before every push. The deploy workflow must run only on `main`, after the existing review.

## Scope widened: a communication system, not only web (2026-12-19)

Victor's direction: the shared repository covers the whole public communication system (brand kits, web, print, social, writing), not only websites. Working name `Vorski-Imagineering/calliope-vox`, plugin `calliope-vox`.

### What already exists (confirmed in the repos)

| Where | What | Shared or brand-specific |
|---|---|---|
| audax.earth | `brand/` (README index, `tokens.json` generated from CSS, report stylesheet), `tools/make_pdf.py` (Markdown to branded A4 PDF via headless Chrome), `tools/brand_tokens.py`, `SKILL.md` (`audax-os-design`) | Engine shared; tokens, imagery, rules local |
| the-gathering.earth | `brand/` (guide, kit with `brand-tokens.json`, logos, icons, Instagram templates), `style/`, skills: `canva-to-template`, `canva-images`, `instagram-post`, `remove-background`, `public-review`, `rebuild-page`, `site-page`, `test-page`, `hexagons` | `hexagons` local; the rest generalise |
| imagineering plugin | `create-voice`, `create-theme`, `doc-page`, `review-sales-material` | Overlap to settle (see below) |

### The brand contract: what makes it coherent

Every brand repository holds its brand in one standard shape, and every shared tool reads only that shape:

```text
brand/
├── README.md        the kit's index and the short rules
├── tokens.json      colours, type, spacing in one schema for all brands (W3C design-tokens format, to confirm)
├── voice.md         who we are, how we sound, words we use and avoid
├── logos/  icons/  imagery/
└── templates/       Instagram, slides, report covers: brand-specific layouts
```

Today audax.earth (`brand/tokens.json`) and the-gathering.earth (`brand/kit/brand-tokens.json`) use two different shapes. Aligning them is the first piece of work.

### Repository layout

```text
calliope-vox/
├── .claude-plugin/marketplace.json
├── plugins/calliope-vox/skills/
│   ├── brand-kit/          create or update a brand kit in the contract shape (from audax.earth's work)
│   ├── brand-voice/        voice and writing prompts per channel (settle with imagineering's create-voice)
│   ├── public-review/      check what a push publishes (from the-gathering.earth)
│   ├── website-migrate/    website-seo/
│   ├── report-pdf/         branded PDF from Markdown (make_pdf.py generalised to read tokens)
│   ├── social-post/        canva-to-template/   canva-images/   remove-background/
├── plugins/calliope-vox/tools/    Python scripts the skills run (no package needed)
├── .github/workflows/      reusable build, check and deploy workflows
├── starter/                Astro starter for a new site
└── packages/astro-core/    later, after three sites
```

Skills are the procedures; `tools/` holds the engines; each brand repo holds only its own data and brand-specific skills (for example `hexagons`).

### Decision: overlap with the imagineering plugin

Imagineering runs projects; calliope-vox covers outward communication. Recommended: `brand/voice.md` is the one place a brand's voice lives; imagineering's `create-voice` writes it there, and `brand-voice` reads it. `doc-page` and `create-theme` stay in imagineering but read `brand/tokens.json`.

### Order (unchanged principle: extract only what has been proven)

1. audax.earth web pilot (phase 1, as below).
2. Extract: web workflows, `website-migrate`, `website-seo`, plus `brand-kit` and `report-pdf` from audax.earth's existing kit. Define the brand contract.
3. the-gathering.earth: move its kit to the contract; extract `social-post`, `canva-to-template`, `canva-images`, `remove-background`, `public-review`; web migration from the starter.
4. coherence.tv, then emet.audax.earth: each gets a brand kit in the contract shape as part of its migration.

Extra cost for the communication layer on top of the web plan: about 2–5M tokens (aligning two token schemas, generalising five or six skills and two Python tools). Guess; the token-schema alignment is the uncertain part.

## Print: `report-pdf` for all brands (added 2026-12-19)

Built and merged in audax.earth (#14): `tools/make_pdf.py` turns Markdown with front matter and short markers (`::: chapter`, `::: wash`, `::: aside`, `::: stats`, `::: note`, `::: agent`, `::: photo`, pull quotes) into an A4 PDF via headless Chrome, styled by `brand/report/report.css`. `brand/report/example.pdf` is the Audax kit on paper. Today it is Audax-only in three places: the script loads Audax's CSS, fonts, logo and the `ART` map in `components.jsx`; `report.css` names Audax tokens (`--forest-700`, `--surface-parchment`); and the art devices assume a sumi-e library.

### Work

1. **Generalise the engine: done** (Vorski-Imagineering/calliope-vox#2). `make_pdf.py` and `report.css` live in `plugins/calliope-vox/tools/` and read every colour, font, logo and art piece from the brand's `tokens.json` in the brand-contract schema (`docs/brand-contract.md`, #1). Proven on Audax: `examples/audax-earth/` renders `example.md` to the same 7 pages. **No per-brand `theme.json` or `theme.css`:** `tokens.json` is the one source of each brand's look. Report-specific choices a brand needs go in its `brand.$extensions.calliope-vox` entry (for example how chapter bands behave without art, a media shape, editions), and the contract gets those keys when the first brand needs them. A brand may keep a small optional `report.css` for layout devices the token format can't express (the Gathering's hexagon cut), holding no colour values or font names; the report skill enforces that rule. *Decided 2026-12-19.*
2. **the-gathering.earth (phase 3).** Its kit moves to the contract shape first (contract section 5.2). Then the report needs: canvas `#F6F7EE`, deep forest `#192F2B`, olive `#989B4B` accent; Newsreader titles, Red Hat Text body, Red Hat Display as the `ui` font, Red Hat Mono tags; ink washes from `brand/kit/` and `style/` as `art.items`. Its own devices: hexagon-cut photos and asides (height = 1.1255 × width) and `edition: portugal` (etc.) swapping in the edition lockup and accent. Orange at most once, probably never in reports. Check values against the live view.the-gathering.earth/brand/, since the repo copy is a snapshot. Example PDF plus a note in its `brand/README.md`.
3. **coherence.tv (phase 4).** A contract `tokens.json` first. White ground, teal `#4BDBDB` only accent, Instrument Serif + Lexend Light, `assets/coherence-logo.svg`. No painted art, so chapter bands and washes fall back to its teal-to-white gradient (`gradient` token), and asides take a photo or nothing. Check its fonts are self-hosted (its print page loads Google Fonts, which can fail when Chrome renders offline). Example PDF plus a reports section in its `SKILL.md`.

Each theme ships as its own PR with its example PDF checked page by page (`pdftoppm -r 50`): no near-empty pages and no table row stranded on a page. Cost: about 1–2M for the Gathering theme (hexagons and editions), 0.5–1M for Coherence. Guesses; already counted in the communication-layer estimate above.

## How sharing works

One public repository, `Vorski-Imagineering/calliope-vox`, with four delivery channels. Each site repo stays independent and pulls from it.

| What is shared | Lives in web-foundation as | How a site gets it | How updates reach a site |
|---|---|---|---|
| Know-how (migrate, SEO checks) | Claude Code plugin `website` in the repo's own marketplace, like `gogogo` and the Audax toolkit | `/plugin` install once per machine | Plugin update; no change in the site repo |
| Build, checks, deploy | Reusable workflows in `.github/workflows/` | A 10-line caller in the site: `uses: Vorski-Imagineering/calliope-vox/.github/workflows/astro-deploy.yml@<tag>` (works across orgs because the repo is public) | Dependabot opens a PR bumping the tag; each site merges on its own |
| Starting a new site | `starter/` folder | `npm create astro -- --template Vorski-Imagineering/calliope-vox/starter` (to verify), so no separate template repo | None: a copy. That is why shared code later moves into the package |
| Shared code (SEO head, JSON-LD, robots and llms.txt generators) | `packages/astro-core`, phase 3 only | `npm install` from the public npm registry (GitHub Packages needs a token even for public packages, reported) | Dependabot PR per site |

Until the package exists (phases 1–2) shared code is copied from the starter. Not sharing: brand, CSS, content, page layouts.

## Decisions needed before phase 1

Defaults in brackets; each is Victor's call.

1. Where the foundation lives: [`Vorski-Imagineering/calliope-vox`, public, consumed by both organisations].
2. AI training crawlers in `robots.txt`: [allow all; the sites are open by design].
3. Canonical home on audax.earth: [`/` is the Why page; `/why/` redirects to `/`].
4. Tailwind: [optional, not in the starter].

## Phases

### Phase 1 · audax.earth (pilot)

Branch in `TheCoherenceCompany/audax.earth`. The live site stays on the current set-up until sign-off.

1. **Baseline:** list every route in `ROUTES`, screenshot each at mobile and desktop, record a Lighthouse run and the raw HTML.
2. **Scaffold Astro** in the repo with strict TypeScript, static output, directory URLs. Keep `site.css` and `colors_and_type.css` as global CSS.
3. **Port pages:** static sections to `.astro` components; React islands only where needed (hero canvas, Living Intelligence canvas, the camp page's team fetch, any interactive diagram).
4. **Routes:** `/<key>/` per route; real `<a href>` navigation; a small script on `/` that forwards old `/#key` and `/#key/section` links; `living-intelligence/` becomes the real page.
5. **Search and agents:** shared head (title, description, canonical, Open Graph, 1200×630 share image), JSON-LD (`Organization`, `WebSite`, `Event` for the camp), sitemap, `robots.txt`, branded 404, optional `llms.txt`. Fix the stale camp date.
6. **CI:** quality workflow on pull requests; deploy workflow publishing only `dist/` to Pages via Actions.
7. **Verify:** raw HTML of every route readable with JavaScript off; screenshots match the baseline; Lighthouse against the budgets in the proposal (exceptions documented for the hero canvas).
8. **Switch** the Pages source to Actions after Victor's visual sign-off.

**Exit:** live on Astro, visually matching, every route readable from the raw HTTP response.

### Phase 2 · Extract the foundation (small)

From what phase 1 actually used: the starter template, the two reusable workflows (quality, deploy), and the `website-migrate` and `website-seo` skills as a plugin. Record lessons in `knowledge/`.

**Exit:** the starter builds a blank site that passes the quality workflow.

### Phase 3 · the-gathering.earth

1. Scope the repository (over 4,000 files including project records) and decide the site's folder.
2. Map the 33 Canva addresses from the live sitemap to the new pages; list any that need redirects.
3. Migrate the static HTML pages to Markdown and records (events, partners) from the starter; `es/` and `pt/` with reciprocal `hreflang`.
4. Same verification as phase 1; then the domain switch from Canva, which is the team's decision and goes through the repo's public review.

**Exit:** built from the starter and shared workflows with no copied pipeline logic (the proposal's own test).

### Phase 4 · coherence.tv

Decide hosting first (commercial-use check). Port about 30 pages; the design-export conversion gets written down here as part of `website-migrate`. After this third site, compare duplicated code and extract a shared package only where it is real.

### Phase 5 · emet.audax.earth

Mostly mechanical: 40+ posts to Markdown, RSS feed, keep the existing `robots.txt`, sitemap and `llms.txt` behaviour. Its copy-pasted head tags become the shared head.

## Rough cost (tokens; guesses, factor 2–3)

| Phase | What drives it | Tokens |
|---|---|---|
| 1 audax.earth | 2.1 MB source, about 14 routes, islands, screenshot comparison | 4–10M |
| 2 Extract foundation | Mostly moving proven code, two skills | 1–2M |
| 3 the-gathering.earth | 66 pages, two languages, scoping a 4,000-file repo, URL map | 3–10M |
| 4 coherence.tv | 3 MB source, about 30 pages, first package extraction | 3–8M |
| 5 emet.audax.earth | 0.6 MB, mechanical | 1–2M |
| **Total** | | **about 12–32M** |

Phase 1 is what could prove these figures wrong. Its first two steps (baseline and porting one page with the hero canvas) are the cheap measurement.

## Victor's review points

Phase 0 decisions; visual sign-off on audax.earth before the switch; the gathering domain switch (team); the coherence.tv hosting decision.
