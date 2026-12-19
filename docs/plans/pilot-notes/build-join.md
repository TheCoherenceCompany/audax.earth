# Pilot notes: build and join (port 4336)

## What was done
- `src/pages/build/index.astro` (from page-build.jsx) with `src/components/build/{QHead,CircleCard,AudRow}.astro` and data in `src/data/build.ts`.
- `src/pages/join/index.astro` (from page-join.jsx), `src/scripts/join/form.ts`, `src/styles/shims-join.css`.
- Sign-up buttons and the seven `.aud-cta` links are real links to `JOIN_URL` (`target="_blank" rel="noopener"`).
- Build page: the hero keeps the `<h1>`; the ten numbered `<h1 class="q-h1">` are `<h2 class="q-h1">`. No visual change.
- Hero images were relative paths in the JSX; they now use `ART.drift` (root-absolute).

## Join form
Static markup, same fields, placeholders and default role. The typed script prevents default on submit (and on the button click, which was a `type="button"` calling the same handler), shows the toast for 5 s, clears the text fields and leaves the role as chosen; it also moves the `checked` class on the role pills. The toast is in the HTML with `display:none`; its check icon is styled in the shim. **The form sends nothing anywhere, as on the live site. Open issue for Victor: it needs a backend (or a mailto/form service) before the page promises "We reply to every application".**

## Verification (live baseline vs Astro, JS on; JS off gives identical numbers)
| key | viewport | height old/new | diff % | sameText on/off |
|---|---|---|---|---|
| build | desktop | 15579 / 15579 | 0.008 | true / true |
| build | mobile | 21961 / 21961 | 0.004 | true / true |
| join | desktop | 6083 / 6083 | 0.020 | true / true |
| join | mobile | 7874 / 7874 | 0.005 | true / true |

Diffs are the nav row (same sub-pixel/brand-font effect as the Why page). Console: no errors or warnings. `astro check`: one error, pre-existing in `src/components/LivingHero.astro` (`window.setTimeout` on type `never`), not in these files.
