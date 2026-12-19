# Audax OS reports (A4 PDF)

Write a report in Markdown and run one command:

```
python tools/make_pdf.py path/to/report.md            # writes report.pdf beside it
python tools/make_pdf.py report.md -o out/report.pdf
python tools/make_pdf.py report.md --html             # also keeps report.html, to look at in a browser
```

It needs Python 3 and Google Chrome (headless; set `CHROME=/path` if it is somewhere unusual). On a Mac it also uses the built-in `sips` to pass the art to Chrome as JPEG, which keeps a report around 3 MB instead of 8 MB.

[`example.md`](example.md) uses every device below. Its PDF, [`example.pdf`](example.pdf), is the brand kit on paper.

## What you get for free

- A cover: a wash at the top, the mark, the overline, the title (an *italic* word turns forest), the subtitle, and the author and date at the foot.
- A running footer on every page after the cover: `AUDAX OS — TITLE` on the left, the page number in Instrument Serif on the right.
- Ordinary Markdown in the brand's type: `##` headings in Instrument Serif, `###` in Hanken, `####` as a tracked overline, lists, tables with a forest rule under the header, code, links and images.

## Front matter

```
---
title: The Audax OS *brand kit*
subtitle: One or two sentences.
overline: Audax OS · Report        # the tracked line above the title
author: Vorski Imagineering
date: December 2026
cover: crest                       # any ART key, or none for no cover
footer: Audax OS — Short title     # optional; defaults to "Audax OS — <title>"
lang: en
---
```

## Devices

| Write | You get |
|---|---|
| `## 01 Palette` | A heading with `01` as a small forest eyebrow above it |
| `> A sentence.` then `> — Who said it` | A pull quote: serif italic in forest, with the name as a tracked caption. Never with art behind it |
| `::: chapter II \| Type [spray]` | A chapter band: new page, wash across the top, a big italic numeral and a label. The art in `[ ]` is optional (default `crest`) |
| `::: wash ribbons` (add `flip` to mirror) | A slim wordless wash between two sections |
| `::: aside orbHalf` … `:::` (add `flip` for orb on the left) | Prose beside an orb |
| `::: stats` then lines like `70% \| of any surface` … `:::` | A row of big serif numbers with captions |
| `::: note Title` … `:::` | A soft forest panel |
| `::: agent iris` … `:::` | An agent's words: white card with the forest-300 left edge |
| `::: photo assets/photos/canopy.webp` (a path as the site serves it, from `public/`) then a caption line … `:::` | A photo with its caption |
| `::: pagebreak` | Start a new page |

Art keys are the names in the `ART` map in `src/lib/site.ts`:

- Washes: `wave`, `spray`, `crest`, `ribbons`, `burst`, `drift`.
- Orbs: `orbHalf`, `orbScript`, `orbCanopy`, `orbDense`, `orbSlope`, `orbMesh`, `ensoOpen`, `ensoBold`, `groveDark`, `groveMist`.

Avoid `tide` and `thicket` as visible ink. Image paths are relative to the Markdown file, or to the repository root.

## The rules, as on the site

- Art goes between sections or beside prose, never behind type.
- No more than about two printed pages of text without a wash, an orb or a photo.
- Use chapter bands for real chapters only. Use a wash for a breath.
- One italic word in forest is the only flourish. Don't use bold for emphasis in headings, and no emoji.

## Changing the look

Every value comes from `src/styles/colors_and_type.css` and `public/assets/fonts/fonts.css`. The print layout itself is in [`report.css`](report.css). When you change a device, rebuild `example.pdf` and look at every page:

```
python tools/make_pdf.py brand/report/example.md
```

Two things to know before changing `report.css`:

- **Multiply needs a ground.** An element with `isolation: isolate` and no background multiplies against nothing, so its art shows its white paper. The wash rule and chapter band have a parchment background for this reason. The orb's figure has no isolation at all.
- **No negative top margin on anything that breaks to a new page.** Chrome draws the part pulled upward at the foot of the previous page.
