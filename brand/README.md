# Audax OS brand kit

Everything you need to make something that looks and sounds like Audax OS (a report, a PDF, a deck, a social post or a page) in one place. The kit does not copy the site's files. It points at them, so it can't drift from audax.earth.

Start with the PDF: [`report/example.pdf`](report/example.pdf) is the brand kit on paper.

| Where | What |
|---|---|
| [`report/example.pdf`](report/example.pdf) | **The brand kit as a 7-page PDF**: palette, type, voice, imagery, the mark |
| [`report/`](report/README.md) | **Reports**: write Markdown, get a branded A4 PDF (`python tools/make_pdf.py report.md`) |
| [`tokens.json`](tokens.json) | Every token as data (colour, type, spacing, radii, shadows, motion, logo files, the art map). Generated: `python tools/brand_tokens.py` |
| [`../src/styles/colors_and_type.css`](../src/styles/colors_and_type.css) | **The source** of every token, as CSS custom properties, with the reasoning in comments |
| [`../README.md`](../README.md) | The full design guide: voice, visual foundations, iconography |
| [`../SKILL.md`](../SKILL.md) | The `audax-os-design` skill: how an assistant should use all this |
| [`../preview/`](../preview/) | One HTML card per token group (colour, type, buttons, chips…) |
| `../public/assets/audax-os-logo*.png` | The mark: master 1254 px, 128/256/512 on light, white 512 on forest |
| `../public/assets/fonts/` | Instrument Serif, Hanken Grotesk, JetBrains Mono as WOFF2, with their licences (SIL OFL) |
| `../public/assets/backgrounds/*.webp` | Eight horizontal sumi-e washes |
| `../public/assets/accent-images/*.webp` | Ten square orbs, ensos and groves |
| `../public/assets/photos/` | Photographs used on the site (WebP) |

## The short version

| Use | Value |
|---|---|
| Page ground | Parchment `#FBFAF3` (`--surface-parchment`), or white |
| Inset and alternate sections | Paper `#F7F5EC` |
| The brand colour (links, buttons, the italic accent) | Forest 700 `#1F4D2E` |
| Deep grounds, sumi-e ink | Forest 900 `#0E2419` |
| The only secondary highlight, used rarely | Lichen 500 `#B8C766` |
| The sign-up button, and nothing else | Ember 500 `#B4501F` with white text |
| Headings / body / captions | Ink 900 `#14130E` / Ink 700 `#3A3830` / Ink 500 `#807D72` |
| Titles, big numbers, pull quotes | Instrument Serif 400, tracking −0.025em |
| Everything else | Hanken Grotesk Light 300, line height 1.6 |
| Overlines and the `AUDAX OS` wordmark | Hanken 500, uppercase, tracking +0.22em |
| The only flourish | One or two words in *italic forest* |

## Rules that hold everywhere

- **Parchment and white carry 70% or more of any surface.** Empty space is content.
- **Art goes between sections or beside prose, never behind type.** Every image is ink on near-white paper and is composited with `multiply`. Orbs also need `brightness(1.081)` because they sit on `#ECEEED`.
- **Use only the WebP art**, never the PNG originals beside it (twenty times the weight).
- **No more than about three screens, or two printed pages, of text without imagery.**
- **The mark** is pure black on light and white on forest. Never tint or recolour it, and never set it under 32 px or 10 mm.
- **Voice:** calm, precise, unhurried. Agents are coaches, connectors and companions, never supervisors. No emoji, no exclamation marks, no "leverage", "unlock" or "AI-powered".

## Making things

- **A PDF report:** see [`report/README.md`](report/README.md).
- **Anything else with an assistant:** ask it to use the `audax-os-design` skill (`SKILL.md` at the root of this repo). It reads this kit.
- **Another tool (Canva, Figma, slides):** take colours and type from `tokens.json`, the fonts from `public/assets/fonts/`, and the art from the WebP folders.

After changing `colors_and_type.css` or the `ART` map (`src/lib/site.ts`), run `python tools/brand_tokens.py` and rebuild `report/example.pdf`.
