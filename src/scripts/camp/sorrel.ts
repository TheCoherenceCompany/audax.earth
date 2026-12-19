/* The Sorrel page is static HTML rendered from the camp page's React parts. This script
   does what those parts' effects did on the old site, on the same markup:
   - CampNav: the `scrolled` class and the host lockup's dark variant once scrolled, and
     the brand button scrolling back to the top;
   - CampInk, CampQuote, CampCascade, CampKicker: arm on load, reveal on entry, using the
     same helpers as the React components (src/react/camp/motion.js). */
import {
  cphObserve, cphRevealNow, cphWrapWords, cphInkPick, cphCascadeArm,
  // @ts-ignore: plain JS module shared with the React island
} from '../../react/camp/motion.js';

const LOCKUP = '/assets/gathering/lockup-white.svg';
const LOCKUP_DARK = '/assets/gathering/lockup-dark.svg';

function startNav() {
  const nav = document.querySelector<HTMLElement>('.cph-nav');
  if (!nav) return;
  const img = nav.querySelector<HTMLImageElement>('.cph-nav-tg img');
  const on = () => {
    const scrolled = window.scrollY > 8;
    nav.classList.toggle('scrolled', scrolled);
    if (img) img.src = scrolled ? LOCKUP_DARK : LOCKUP;
  };
  on();
  window.addEventListener('scroll', on);
  nav.querySelector('.nav-brand')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function startReveals() {
  const arm = (sel: string, fn?: (el: HTMLElement) => void) =>
    document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
      if (fn) fn(el);
      cphObserve(el, cphRevealNow);
    });
  arm('.cph-ink', (el) => cphWrapWords(el, 'cph-ink-plain', cphInkPick));
  arm('.cph-spoken', (el) => cphWrapWords(el.querySelector('.pull-quote'), 'cph-word'));
  arm('.cph-cascade', (el) => cphCascadeArm(el, 60));
  arm('.cph-kick');
}

export function startSorrel() {
  startNav();
  startReveals();
}
