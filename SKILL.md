---
name: audax-os-design
description: Use this skill to generate well-branded interfaces and assets for Audax OS — the operating system for human + AI agent collaboration — and for any Audax report or PDF. Either for production, throwaway prototypes, decks, mocks, or printed reports. Contains the brand kit (brand/), design guidelines, colors, type, fonts, brand imagery (sumi-e + watercolor washes), a Markdown-to-PDF report tool, and a UI kit recreating the Audax OS workspace.
user-invocable: true
---

Read `brand/README.md` first (the kit's index and the short version), then the `README.md` file within this skill, and explore the other available files (`src/styles/colors_and_type.css`, `brand/tokens.json`, `public/assets/`, `ui_kits/audax-os/`, `preview/`).

## Reports and PDFs

For a report, brief, proposal or any printed document, write Markdown and run `python tools/make_pdf.py <file>.md` (Chrome headless; writes the PDF beside it). Read `brand/report/README.md` for the front matter and the devices (`::: chapter`, `::: wash`, `::: aside`, `::: stats`, `::: note`, `::: agent`, `::: photo`, pull quotes). `brand/report/example.md` uses every one. After rendering, look at every page (`pdftoppm -r 50 -png out.pdf p`) and fix any page that is mostly empty or a table row stranded on its own page.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out of this skill into the target project and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules in `README.md` to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

## Quick rules of thumb

- **Palette.** Warm parchment (`#FBFAF3`) and white do 70%+ of the work. Deep forest (`--forest-700` = `#1F4D2E`) is the only primary accent. Lichen yellow-green (`--lichen-500` = `#B8C766`) is the only secondary highlight — use rarely. Ember (`--ember-500` = `#B4501F`, white label) is for the sign-up button only.
- **Type.** Pairing — **Instrument Serif** (regular + italic) for display, **Hanken Grotesk Light (300)** for body. Italic in deep forest is the only accent.
- **Gradient.** Vertical deep-forest → sage → parchment. Full-bleed. Generous height. Top of hero / section opener / slide masthead only.
- **Imagery.** Sumi-e brushstrokes + watercolor washes in `public/assets/backgrounds/` and `public/assets/accent-images/` — the `.webp` files only, named in the `ART` map in `src/lib/site.ts`. Composited with `mix-blend-mode: multiply`. Between sections or beside prose, never behind type. Orbs: `brightness(1.081)`, never cropped or masked. Always paired with whitespace. Never tinted, never tiled. No more than ~3 screens (2 printed pages) of text without imagery.
- **Whitespace.** Treat empty as content. Section padding 96–160px vertical. Card padding 32–48px.
- **Decoration.** None — no emoji, no illustrated UI, no colored shadows, no extra gradients.
- **Mark.** Always pure black on light, white on forest. Never tint, recolor, or use under 32px.
- **Motion.** 200–320ms, ease-out, 12px upward fades. **No bounce, no spring, no slide-from-side.**

## How AI agents are represented

- Agents are **coaches, connectors, companions** — never supervisors.
- Agent surfaces are calm. Their voice is plain, lowercase first-person, full stops, no emoji.
- Agents have a single visual marker: a soft `--forest-300` left edge on their message bubbles, and the brand sigil (smaller) above their name on first appearance. Never a robot avatar, never a cartoon face.

## What this brand is NOT

- Not a SaaS landing page. No "AI-powered" framing.
- Not playful. No emoji, no bounce, no rainbow gradients.
- Not clinical. No cold blue-greys, no high-contrast black/white, no Inter.
- Not corporate. No "leverage", no "supercharge", no "transform your workflow".
