# Review: "Astro website standard for coding agents" v1.0

**Date:** 2026-12-19
**Reviewed:** `Astro_Website_Standard.md` (v1.0, 19 December 2026), received from Victor.
**Method:** compared the proposal against the survey of our four sites (`one-web-stack-for-all-sites--2026-12-19.md`) and the three research reports of the same date, plus a check of CSS size in audax.earth and coherence.tv and of language folders in the-gathering.earth. Judgement, not new web research.

## Verdict

Agree with changes. The core matches my own recommendation: Astro static output, complete HTML per page, shared head and JSON-LD, sitemap, a separate robots policy for discovery and training, and `llms.txt` as optional. Its quality budget and "read it with JavaScript off" rule are the right acceptance tests. On two points it is better than mine: start with a template and extract shared packages only after real reuse; and build structured records (events, people) that feed HTML, JSON-LD and exports together.

## Changes

1. **Make native CSS with tokens the default and Tailwind optional.** audax.earth has 180 KB of hand-written `site.css` (confirmed) and coherence.tv 52 KB of `styles.css` (confirmed). Moving them to Tailwind is rewrite work with no reader or crawler benefit. Tailwind can stay as an option for new sites.
2. **Do not fix the host as GitHub Pages.** The proposal flags Pages' own limit on commercial use, and coherence.tv is a company's sales site. Decide per site. (Correction, same day: redirects are not a reason to leave Pages. The new the-gathering.earth keeps the Canva paths as folders, Pages adds the trailing slash itself, and the few renamed pages can use an instant-forward stub or Cloudflare redirect rules in front of Pages.) The proposal already keeps `dist/` portable, so this changes only the deploy workflow.
3. **Drop the dual URL mode (project-prefix and root) as a requirement.** Every site of ours ends on a custom domain at the root. Testing both modes on every build is cost without use. Keep it only if github.io drafts are kept for staging; with Cloudflare preview deploys they are not needed.
4. **Pilot on our real sites, not the proposal's examples.** Minimal: emet.audax.earth (static HTML, 40+ posts). Multilingual and event-rich: the-gathering.earth (has `es/` and `pt/`, confirmed), before its domain leaves Canva. Immersive with React islands: audax.earth. Then coherence.tv.
5. **Add the missing step: design exports to Astro.** audax.earth and coherence.tv both come from the same design-system workflow (`colors_and_type.css`, `ui_kits/`, JSX run through in-browser Babel). Without a documented conversion step, new pages will keep arriving in that form.
6. **Decide where the site lives inside Imagineering repos.** the-gathering.earth's repo also holds project records, documents and transcripts (over 4,000 files). The proposed layout assumes the repo is the site. Either put the Astro project in a `site/` folder or split it out.
7. **Spell out URL migration.** "Preserve inbound links" needs a concrete plan: a client-side shim for audax.earth's `#` links (servers never see fragments), and a check of the 33 Canva addresses in the live sitemap against the new folders, with forwards only for renamed pages.

## Strongest point against the proposal

It is written for an ideal new portfolio (fifteen multilingual sites, Eternal Forest, Regen OS). Our real job is migrating four existing sites with large hand-written CSS and React code. Its default stack (Tailwind, no React, GitHub Pages) fits new sites better than these four.

## How it fails

- Stage one (a full starter with demo, two URL modes, Lighthouse CI, Playwright, axe, Lychee) becomes a project in itself before any real site moves.
- Tailwind is imposed and the existing CSS is rewritten for nothing.
- A Pages deploy for coherence.tv hits the commercial-use limit.
