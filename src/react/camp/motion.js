/* The camp page's motion helpers, framework-free: plain DOM functions moved out of
   page-camp.jsx so that both the React components (src/react/camp/camp.jsx) and the
   static Sorrel page's script (src/scripts/camp/sorrel-motion.ts) can use them. Bodies
   are the old file's, unchanged; only `export` was added. */

export const cphReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ── triggered: one observer for the whole page ──────────────────────────
   Roughly sixty elements reveal on entry. One shared observer with a
   Map of play functions, rather than sixty observers each watching a
   single node. Every device here is one-shot, so a target is unobserved
   the moment it fires. */
export const cphPlays = new Map();
let cphIO = null;

export const cphObserve = (el, play) => {
  if (!el) return undefined;
  if (cphReduced() || !('IntersectionObserver' in window)) { play(el); return undefined; }
  if (!cphIO) {
    cphIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const fn = cphPlays.get(e.target);
        cphPlays.delete(e.target);
        cphIO.unobserve(e.target);
        if (fn) fn(e.target);
      });
    }, { rootMargin: '0px 0px -15% 0px', threshold: 0 });
  }
  cphPlays.set(el, play);
  cphIO.observe(el);
  return () => { cphPlays.delete(el); if (cphIO) cphIO.unobserve(el); };
};

/* Arm at mount, reveal on entry. The split has to happen a frame or more
   before the class lands: create the spans and add `cph-in` in the same
   task and the transitions have no computed start value to run from, so
   everything simply appears. Arming in the mount effect and revealing
   from the observer keeps those two events apart by construction. */
export const cphRevealNow = (el) => { if (el) el.classList.add('cph-in'); };

/* One word per inline-block, so words still wrap as units instead of
   breaking mid-word. Walks text nodes only, so the inline markup every
   heading and quote relies on — the <em> carrying the accent color and
   the italic — survives untouched.

   `pick` lets one call give different classes to different branches:
   CampInk uses it to separate the plain clause from the italic accent,
   and to leave the mono `.num` alone. Returning false skips a subtree. */
export const cphWordFrag = (text, cls) => {
  const frag = document.createDocumentFragment();
  text.split(/(\s+)/).forEach((part) => {
    if (!part) return;
    if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
    const w = document.createElement('span');
    w.className = cls;
    w.textContent = part;
    frag.appendChild(w);
  });
  return frag;
};

export const cphWrapWords = (root, cls, pick) => {
  if (!root || root.dataset.cphSplit) return;
  const walk = (node, current) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        if (!child.textContent.trim()) return;
        node.replaceChild(cphWordFrag(child.textContent, current), child);
      } else if (child.nodeType === 1) {
        const next = pick ? pick(child, current) : current;
        if (next === false) return;
        walk(child, next);
      }
    });
  };
  walk(root, cls);
  root.dataset.cphSplit = '1';
};

/* The mile-marker span rises on its own and is never split — it is mono
   caps, where per-word anything reads as a glitch rather than a reveal. */
export const cphInkPick = (el, current) => {
  if (el.classList.contains('num')) { el.classList.add('cph-ink-num'); return false; }
  if (el.tagName === 'EM') return 'cph-ink-em';
  return current;
};

/* ── scrubbed: one rAF loop for the whole page ───────────────────────────
   Three effects whose state is a function of scroll POSITION rather than
   of having crossed a line once, so they run backwards when the reader
   scrolls back up. One passive listener and one rAF for all of them,
   the same shape as CampBand's parallax above.

   Nothing registers under prefers-reduced-motion, and the CSS these
   drive is scoped to classes that are only added alongside a live
   driver — so the reduced path is the page exactly as it is without
   any of this, with nothing to unwind. */
export const cphTicks = new Set();
let cphTicking = false;
export const cphFrame = () => { cphTicking = false; cphTicks.forEach((fn) => fn()); };
export const cphOnScroll = () => {
  if (!cphTicking) { cphTicking = true; requestAnimationFrame(cphFrame); }
};

export const cphAddTick = (fn) => {
  if (!cphTicks.size) {
    window.addEventListener('scroll', cphOnScroll, { passive: true });
    window.addEventListener('resize', cphOnScroll);
  }
  cphTicks.add(fn);
  fn();
  return () => {
    cphTicks.delete(fn);
    if (!cphTicks.size) {
      window.removeEventListener('scroll', cphOnScroll);
      window.removeEventListener('resize', cphOnScroll);
    }
  };
};

export const cphClamp = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);

/* 0 as the element's top crosses 85% of the viewport, 1 as its bottom
   reaches 30% — so an effect plays out over the element's own traverse
   whatever its height, instead of over a fixed number of pixels. */
export const cphProgress = (el) => {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const start = vh * 0.85;
  const span = start - (vh * 0.3 - r.height);
  return span > 0 ? cphClamp((start - r.top) / span) : 1;
};

/* CampCascade's arm step: stagger each child's transition by `step` ms. Was inline in
   CampCascade; shared now because the Sorrel page's script arms cascades too. */
export const cphCascadeArm = (el, step = 60) => {
  Array.from(el.children).forEach((c, i) => { c.style.transitionDelay = (i * step) + 'ms'; });
};
