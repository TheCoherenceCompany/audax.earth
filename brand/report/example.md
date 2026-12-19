---
title: The Audax OS *brand kit*
subtitle: How Audax looks, sounds and prints: the palette, the type, the ink and the rules that hold them together.
overline: Audax OS · Brand kit
author: Vorski Imagineering
date: December 2026
cover: crest
---

## 01 The brand in one page

Audax OS is a calm workspace where humans and AI agents practise, decide and build together. The look follows from that: warm paper, deep forest ink, a lot of empty space, and painted sumi-e washes where a page needs to breathe.

::: stats
70% | of any surface is parchment or white
1 | primary accent: deep forest `#1F4D2E`
1 | flourish: an italic word in forest
0 | emoji, bounces or extra gradients
:::

Everything in this document is built from the same tokens as audax.earth. Change a colour in `colors_and_type.css` and the site and every report change with it.

> Treat empty space as content. The brushwork earns its weight by sitting in a lot of quiet.
> — The design system

::: chapter I | Colour [wave]

## 02 Palette

Parchment and white do most of the work. Forest is the only primary accent. Lichen is the only secondary highlight, and it is used rarely. Ember appears on one thing only: the button that opens the sign-up page.

::: aside orbHalf
### Why so little colour

The painted washes already carry the mood. If the interface added more hue on top, the art would stop reading as ink on paper and start reading as decoration.

Greys stay warm and slightly green. Nothing is cold blue-grey, and nothing is pure black on pure white.
:::

| Name | Token | Hex | Use |
|---|---|---|---|
| Parchment | `--surface-parchment` | `#FBFAF3` | Page ground |
| Paper | `--surface-paper` | `#F7F5EC` | Inset and alternate sections |
| Forest 900 | `--forest-900` | `#0E2419` | Sumi-e ink, deep grounds |
| Forest 700 | `--forest-700` | `#1F4D2E` | The brand: links, buttons, italic accent |
| Forest 300 | `--forest-300` | `#9CBFA3` | Rules, the agent edge |
| Forest 050 | `--forest-050` | `#F0F4EC` | Notes and soft panels |
| Lichen 500 | `--lichen-500` | `#B8C766` | One highlight, rarely |
| Ember 500 | `--ember-500` | `#B4501F` | The sign-up button only |
| Ink 900 | `--ink-900` | `#14130E` | Headings |
| Ink 700 · 500 | `--ink-700` `--ink-500` | `#3A3830` `#807D72` | Body text · captions |


::: chapter II | Type [spray]

## 03 Two faces, one flourish

**Instrument Serif** sets titles, big numbers and pull quotes. **Hanken Grotesk Light** sets everything else. Both are self-hosted under the SIL Open Font License, in `public/assets/fonts/`.

- Display: Instrument Serif 400, tracking −0.025em, line height about 1.05.
- Body: Hanken Grotesk 300, line height 1.6, never below 1.5.
- Overlines: Hanken 500, uppercase, tracking +0.22em. This is also how `AUDAX OS` is set as a wordmark.
- Code and agent traces: JetBrains Mono.

#### The one flourish

When a heading needs emphasis, set one or two words in *italic forest*. Do not reach for bold, all-caps or another colour.

::: wash ribbons

## 04 Voice

Calm, precise, present, unhurried. Agents are coaches, connectors and companions, never supervisors. People are practitioners, not users.

::: aside ensoOpen flip
### Say

- Declarative statements, sentence case, full stops.
- Systems words: practice, circle, gathering, tend, hold, weave.
- Buttons in one to three words: *Start a circle*, *Open the OS*.

### Don't say

- Emoji, exclamation marks, rhetorical questions.
- Leverage, unlock, supercharge, transform, AI-powered.
:::

::: agent iris
good morning. a few things have moved since you stepped away. shall we look at them together?
:::

An agent always speaks like this: lowercase first person, full stops, one question at a time. In print, its words sit on white with a soft forest edge. It never gets an avatar or a robot face.

::: chapter III | Ink and imagery [ribbons]

## 05 The sumi-e library

Two sets of Midjourney art live in `public/assets/`. **Washes** are wide horizontal brushwork for bands between sections. **Orbs** are square compositions to set beside a column of prose. The site and these reports name them in one map, `ART` in `src/lib/site.ts`.

| Washes | Orbs |
|---|---|
| `wave` `spray` `crest` `ribbons` `burst` `drift` | `orbHalf` `orbScript` `orbCanopy` `orbDense` |
| Avoid as visible ink: `tide`, `thicket` | `orbSlope` `orbMesh` `ensoOpen` `ensoBold` `groveDark` `groveMist` |

::: note The rules for imagery
- Art goes **between** sections or **beside** prose. Never behind type.
- Every image is ink on near-white paper, so it is composited with *multiply*. The paper drops out and only the brushwork lands.
- Never crop an orb, never mask it radially, never tint it.
- Only the WebP files. The PNGs beside them are the source art and weigh twenty times more.
- No run of text longer than about three screens, or two printed pages, without a wash, an orb or a photo.
:::

::: aside groveMist
### The mark

A calligraphic sigil: a vesica-piscis eye in a circle, a seed above, a drop below. It reads as an eye, a seed and a gathering at once.

Pure black on light, white on forest. Never tinted, never recoloured, never smaller than 32 px or 10 mm.
:::

## 06 Making a report like this one

Write Markdown, then run one command. The tool adds the cover, the running footer and page numbers, and turns a few short markers into the devices shown above.

```
python tools/make_pdf.py brand/report/example.md
```

The full list of markers is in `brand/report/README.md`.
