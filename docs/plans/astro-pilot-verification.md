# Astro pilot: verification (2026-12-19)

Method: `npm run build`, `astro preview` on localhost, then `tools/astro/baseline.mjs --mode path`
(full-page screenshots at 1440×900 and 390×844, reduced motion, visible text) with JavaScript on and
off, compared with the live-site baseline in `docs/baseline/` by `tools/astro/compare.mjs`
(pixelmatch, threshold 0.1). `tools/astro/check-dist.mjs`: 16/16 routes, 0 errors, 0 warnings.
`astro check`: 0 errors, 0 warnings.

## Every route against the live baseline

| key | viewport | height old/new | diff % JS on | text JS on | diff % JS off | text JS off |
|---|---|---|---|---|---|---|
| agents | desktop | 9407/9407 | 0.014 | true | 0.014 | true |
| agents | mobile | 12346/12346 | 0.004 | true | 0.004 | true |
| agents-hold | desktop | 11976/11976 | 0.01 | true | 0.01 | true |
| agents-hold | mobile | 14639/14639 | 0.006 | true | 0.006 | true |
| agents-ja | desktop | 47419/47419 | 0.009 | true | 0.009 | true |
| agents-ja | mobile | 61693/61693 | 0.007 | true | 0.02 | true |
| agents-kinds | desktop | 15766/15766 | 0.008 | true | 0.008 | true |
| agents-kinds | mobile | 19465/19465 | 0.004 | true | 0.032 | true |
| agents-next | desktop | 9185/9185 | 0.013 | true | 0.013 | true |
| agents-next | mobile | 12591/12591 | 0.007 | true | 0.007 | true |
| build | desktop | 15579/15579 | 0.008 | true | 0.008 | true |
| build | mobile | 21961/21961 | 0.004 | true | 0.004 | true |
| camp | desktop | 33065/33065 | 0 | true | 0.029 | false |
| camp | mobile | 40950/40950 | 0 | true | 0.031 | false |
| join | desktop | 6083/6083 | 0.02 | true | 0.02 | true |
| join | mobile | 7874/7874 | 0.005 | true | 0.005 | true |
| layers | desktop | 26795/26795 | 0.01 | true | 0.01 | true |
| layers | mobile | 33906/33906 | 0.013 | true | 0.005 | true |
| living-intelligence | desktop | 21572/21572 | 0.002 | true | 8.115 | false |
| living-intelligence | mobile | 26438/26438 | 0.005 | true | 5.615 | false |
| map | desktop | 10696/10696 | 0.012 | true | 0.012 | true |
| map | mobile | 13232/13232 | 0.004 | true | 0.004 | true |
| modes | desktop | 21181/21181 | 0.012 | true | 0.012 | true |
| modes | mobile | 28777/28777 | 0.004 | true | 0.012 | true |
| sorrel | desktop | 5437/5437 | 0.001 | true | 0.002 | true |
| sorrel | mobile | 6813/6813 | 0 | true | 0.005 | true |
| spheres | desktop | 24772/24772 | 0.011 | true | 0.011 | true |
| spheres | mobile | 30970/30970 | 0.004 | true | 0.006 | true |
| whofor | desktop | 25221/25221 | 0.073 | true | 0.073 | true |
| whofor | mobile | 24960/24960 | 0.069 | true | 0.069 | true |
| why | desktop | 8798/8798 | 0.014 | true | 0.014 | true |
| why | mobile | 10955/10955 | 0.004 | true | 0.004 | true |

- **JS on:** every page has the live page's exact visible text and exact height. Pixel differences are
  sub-pixel text positions, mostly in the nav row (and the nav wordmark now in Hanken Grotesk, as
  agreed). Who For's 0.07 % is two animated diagrams the old capture caught mid-motion.
- **JS off:** 14 of 16 routes have identical text. Camp: the hero's typed clause shows its settled
  version, and the movement badge reads "Movement I" (the baseline had scrolled to VII). Living
  Intelligence: the two canvases are blank without JS (8 % / 6 % of pixels), and the typed clause
  appears once instead of twice. Heights are identical on both.

## Lighthouse (local preview, one run each; live figures over the network)

| page | preset | perf | a11y | best pr. | SEO | LCP | TBT | CLS | bytes |
|---|---|---|---|---|---|---|---|---|---|
| home | mobile | 100 | 95 | 100 | 100 | 1.1 s | 30 ms | 0 | Total size was 786 KiB |
| home | desktop | 100 | 93 | 100 | 100 | 0.3 s | 0 ms | 0 | Total size was 786 KiB |
| camp | mobile | 99 | 95 | 96 | 100 | 1.2 s | 30 ms | 0.076 | (after the hero fix) |
| camp | desktop | 100 | 95 | 96 | 100 | 0.3 s | 0 ms | 0.001 | Total size was 5,273 KiB |
| living-intelligence | mobile | 100 | 93 | 100 | 100 | 1.2 s | 50 ms | 0.007 | Total size was 2,171 KiB |
| living-intelligence | desktop | 100 | 95 | 100 | 100 | 0.3 s | 0 ms | 0.003 | Total size was 2,171 KiB |
| spheres | mobile | 82 | 93 | 100 | 100 | 4.9 s | 0 ms | 0 | Total size was 1,589 KiB |
| spheres | desktop | 99 | 92 | 100 | 100 | 0.9 s | 0 ms | 0 | Total size was 1,589 KiB |
| live home | mobile | 89 | 91 | 100 | 100 | 3.0 s | 50 ms | 0 | 1,207 KiB |
| live camp | mobile | 70 | 95 | 96 | 100 | 7.1 s | 20 ms | 0.013 | 5,629 KiB |
| live spheres | mobile | 79 | 93 | 100 | 100 | 4.5 s | 0 ms | 0 | 2,005 KiB |

- The first camp run scored 57 (LCP 17.1 s, CLS 0.215): the hero photograph waited for the React
  island to hydrate before fading in, and the typing effect collapsed the server-rendered lines
  under the headline. Fixed (CSS fade from first paint, preload of the first photo, line heights
  held while typing). Camp CLS 0.076 is within "good" (≤ 0.1) but above live's 0.013.
- Spheres mobile (82, LCP 4.9 s) is on a par with live (79, 4.5 s): it is image weight (washes),
  not the port.
- Local preview and the live site are not on the same network, so compare scores, not milliseconds.

## Forwarding (tested in Chrome against the preview)

| Opened | Lands on |
|---|---|
| `/#camp` | `/camp/` |
| `/#spheres/value` | `/spheres/#value` |
| `/#why` | `/` |
| `/#why/foo` | `/#foo` |
| `/#nothing` | stays (in-page anchor) |
| `/why/` | `/` |
| `/why/#x` | `/#x` |
| `/missing/#camp` | `/camp/` (via the 404 page) |
