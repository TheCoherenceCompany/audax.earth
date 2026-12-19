/* The Camp Audax page helpers (page-camp.jsx) that Living Intelligence uses, copied as an
   ES module so this island does not depend on the camp port. Same code as page-camp.jsx;
   CPH paths are root-absolute. When the camp page is ported, both can share one module. */
import React from 'react';
import { PullQuote } from '../components.jsx';

export const CPH = (n) => `/assets/photos/${n}.webp`;

export const cphReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Split into characters for the typewriter reveal, keeping each word in
   an inline-block wrapper so words still wrap as units instead of
   breaking mid-word. Walks text nodes, so inline markup (the <em> in the
   headline) survives with its color intact. */
export const cphSplit = (el) => {
  if (!el || el.dataset.cphSplit) return 0;
  let count = 0;
  const walk = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        if (!child.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const word = document.createElement('span');
          word.className = 'cph-w';
          Array.from(part).forEach((ch) => {
            const c = document.createElement('span');
            c.className = 'cph-c';
            c.textContent = ch;
            word.appendChild(c);
            count += 1;
          });
          frag.appendChild(word);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1) {
        // the rotating clause writes itself and the hidden completion is
        // never seen — neither wants its glyphs staggered on load
        if (child.classList.contains('cph-nosplit')) return;
        walk(child);
      }
    });
  };
  walk(el);
  el.dataset.cphSplit = '1';
  return count;
};

/* Type the headline out character by character. A tiny fade per glyph
   rather than a hard cut — at 76px a hard cut on a hairline serif
   strobes. Returns the ms the last character lands on. */
export const cphStaggerChars = (el, delay = 0, step = 17) => {
  if (!el) return delay;
  const chars = Array.from(el.querySelectorAll('.cph-c'));
  if (!chars.length) return delay;
  chars.forEach((c, i) => { c.style.transitionDelay = (delay + i * step) + 'ms'; });
  return delay + chars.length * step;
};

/* Arm an element's hidden state now; the reveal happens later so the
   browser has painted the start state and the transition actually runs. */
export const cphArm = (el) => { if (el) el.classList.add('cph-rise'); };
export const cphRise = (el, delay = 0) => {
  if (!el) return;
  el.style.transitionDelay = delay + 'ms';
  el.classList.add('cph-in');
};

/* The mono practical line types itself out. It is the one face on the
   page that genuinely is a typewriter, and it is the line every visitor
   is looking for. */
export const cphType = (el, delay = 0, duration = 1150, onDone) => {
  if (!el) return 0;
  // reveal across the element's text nodes so inline markup survives —
  // the date inside this line is its own styled span
  const parts = [];
  const walk = (n) => Array.from(n.childNodes).forEach((c) => {
    if (c.nodeType === 3) parts.push({ node: c, full: c.textContent });
    else if (c.nodeType === 1) walk(c);
  });
  walk(el);
  const total = parts.reduce((a, p) => a + p.full.length, 0);
  if (!total) return 0;
  parts.forEach(p => { p.node.textContent = ''; });
  const step = Math.max(11, duration / total);
  let i = 0;
  // expose a finisher so the failsafe can complete this cleanly instead
  // of racing it
  el._cphFinish = () => {
    clearTimeout(el._cphStart); clearInterval(el._cphTimer);
    parts.forEach(p => { p.node.textContent = p.full; });
    el.classList.remove('cph-typing');
    el._cphFinish = null;
  };
  el._cphStart = setTimeout(() => {
    el.classList.add('cph-typing');
    const t = el._cphTimer = setInterval(() => {
      i += 1;
      let left = i;
      parts.forEach((p) => {
        p.node.textContent = p.full.slice(0, Math.max(0, Math.min(p.full.length, left)));
        left -= p.full.length;
      });
      if (i >= total) {
        clearInterval(t);
        el._cphFinish = null;
        if (onDone) onDone();
        setTimeout(() => el.classList.remove('cph-typing'), 1100);
      }
    }, step);
  }, delay);
  return delay + duration;
};

/* The headline's last clause, typing itself through CAMP_ROTATION. A
   hairline caret rather than the mono block one the practical line gets:
   this is 76px serif, where a block reads as a cursor bug rather than a
   typewriter. Per-character timing is jittered either side of 30ms —
   an exactly even cadence reads as machinery, an uneven one reads as a
   hand — and backspacing runs at half the typing speed, the way a real
   correction does.

   One chained setTimeout rather than an interval, because the delay is
   different at every step. `awake` lets the caller stop the cycle while
   the hero is off screen; nothing should be typing to an empty room. */
export const cphRotate = (el, phrases, delay = 0, awake = () => true) => {
  if (!el || !phrases.length) return undefined;
  const text = document.createTextNode('');
  el.appendChild(text);

  /* Fit, then reserve. Phrases wrap to a different number of lines from
     each other — one for "building hope", three for the long one — and
     without a fixed floor the lede and the buttons get shoved down the
     page mid-word. Neither half can be done in CSS: where a phrase
     breaks depends on the viewport and on the phrase, so the clause is
     stepped down until the longest of the nine fits ROT_LINES lines,
     and that height is then held for all of them. Re-run on resize and
     once the display face has loaded, since both move the wrap points. */
  const ROT_LINES = 2;
  const reserve = () => {
    const held = text.textContent;
    el.style.minHeight = '0px';
    let size = 0.86;
    let lh = 0;
    for (;;) {
      el.style.fontSize = size + 'em';
      lh = parseFloat(window.getComputedStyle(el).lineHeight) || 0;
      let tallest = 0;
      phrases.forEach((phrase) => {
        text.textContent = phrase;
        tallest = Math.max(tallest, el.getBoundingClientRect().height);
      });
      // +2px of slack: sub-pixel line boxes otherwise shrink the clause
      // one step further than it needs for no visible gain
      if (!lh || tallest <= ROT_LINES * lh + 2 || size <= 0.5) break;
      size -= 0.03;
    }
    text.textContent = held;
    el.style.minHeight = Math.ceil(ROT_LINES * lh) + 'px';
  };
  reserve();

  /* Reduced motion gets the anchor phrase, at the size the fit chose so
     the headline is typographically identical, and no reserved floor —
     nothing is going to move under it. */
  if (cphReduced()) {
    text.textContent = phrases[0];
    el.style.minHeight = '';
    return undefined;
  }

  const caret = document.createElement('i');
  caret.className = 'cph-rot-caret';
  el.appendChild(caret);

  // the fallback face wraps differently from Instrument Serif
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
  let rz = null;
  const onResize = () => { clearTimeout(rz); rz = setTimeout(reserve, 150); };
  window.addEventListener('resize', onResize);

  let stopped = false;
  let timer = null;
  const at = (ms, fn) => { timer = setTimeout(fn, ms); };
  // off screen: hold this frame and look again, rather than typing on
  const wait = (fn) => at(400, fn);

  const type = (i, n) => {
    if (stopped) return;
    if (!awake()) { wait(() => type(i, n)); return; }
    const p = phrases[i % phrases.length];
    text.textContent = p.slice(0, n);
    if (n < p.length) { at(28 + Math.random() * 26, () => type(i, n + 1)); return; }
    at(2200, () => erase(i, p.length));
  };
  const erase = (i, n) => {
    if (stopped) return;
    if (!awake()) { wait(() => erase(i, n)); return; }
    text.textContent = phrases[i % phrases.length].slice(0, n);
    if (n > 0) { at(15, () => erase(i, n - 1)); return; }
    at(280, () => type(i + 1, 1));
  };

  at(delay, () => type(0, 1));
  return () => {
    stopped = true;
    clearTimeout(timer);
    clearTimeout(rz);
    window.removeEventListener('resize', onResize);
  };
};

/* Generic scroll reveal for anything below the fold. */
export const CampReveal = ({ children, as: Tag = 'div', ...rest }) => {
  const ref = useCampReveal();
  return <Tag ref={ref} className="cph-obs" {...rest}>{children}</Tag>;
};

/* ─── Body motion ────────────────────────────────────────────────────────
   Everything above this point animates the hero. Everything below it
   animates the other six sections, which until now arrived fully
   painted — the reveal component was written, styled at site.css
   .cph-obs, and never called.

   Four triggered devices (ink, spoken, cascade, kicker) and three
   scrubbed ones (loops, focus, read-ink). See the CAMP BODY MOTION block
   at the end of site.css for what each one does and why it is that and
   not something else. Still no animation library: the triggered half is
   one observer, the scrubbed half is one rAF loop.
   ───────────────────────────────────────────────────────────────────── */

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

export const useCampReveal = (arm) => {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (arm) arm(el);
    return cphObserve(el, cphRevealNow);
  }, []);
  return ref;
};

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

/* A section title: the plain clause rises, the italic accent bleeds in
   out of focus and sharpens. Used on all six q-h1s and the closing h2,
   and deliberately never on the hero, which keeps the typewriter. */
export const CampInk = ({ as: Tag = 'h1', className = '', children, ...rest }) => {
  const ref = useCampReveal((el) => cphWrapWords(el, 'cph-ink-plain', cphInkPick));
  return <Tag ref={ref} className={`cph-ink${className ? ' ' + className : ''}`} {...rest}>{children}</Tag>;
};

/* A pull quote, spoken. Wraps the shared PullQuote rather than
   reimplementing it, so the accent bar, the rules, the measure and the
   balance stay identical to how every other page draws one. The reveal
   class sits on this wrapper, which is also what the observer watches. */
export const CampQuote = ({ children, ...rest }) => {
  const ref = useCampReveal((el) => cphWrapWords(el.querySelector('.pull-quote'), 'cph-word'));
  return (
    <div ref={ref} className="cph-spoken">
      <PullQuote {...rest}>{children}</PullQuote>
    </div>
  );
};

/* A list or a card grid, arriving as something being written. `indent`
   slides items out of a left indent, for anything the eye reads down a
   left edge; the default rise suits card grids. Renders the container
   itself, so callers swap one tag and keep their own classes and styles. */
export const CampCascade = ({ as: Tag = 'div', step = 60, indent, className = '', children, ...rest }) => {
  const ref = useCampReveal((el) => {
    Array.from(el.children).forEach((c, i) => { c.style.transitionDelay = (i * step) + 'ms'; });
  });
  return (
    <Tag
      ref={ref}
      className={`cph-cascade${indent ? ' cph-indent' : ''}${className ? ' ' + className : ''}`}
      {...rest}
    >{children}</Tag>
  );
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

export const useCampScrub = (tick) => {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || cphReduced()) return undefined;
    el.classList.add(...tick.classes);
    return cphAddTick(() => tick.run(el));
  }, []);
  return ref;
};

export const CampGrain = () => {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const cv = ref.current;
    if (!cv || !cv.getContext) return;
    const s = 150;
    cv.width = s; cv.height = s;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(s, s);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 120 + Math.random() * 135;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 26;
    }
    ctx.putImageData(img, 0, 0);
    cv.style.backgroundImage = `url(${cv.toDataURL()})`;
    cv.style.backgroundRepeat = 'repeat';
    ctx.clearRect(0, 0, s, s);
  }, []);
  return <canvas className="cph-veil cph-grain" ref={ref} aria-hidden="true"></canvas>;
};

export const CampTear = ({ image, edge, ground = 'var(--surface-parchment)', flip, deep }) => (
  <div
    className={`cph-tear ${edge}${flip ? ' flip' : ''}${deep ? ' deep' : ''}`}
    style={{ '--tear-image': `url(${image})`, '--tear-ground': ground }}
    aria-hidden="true"
  >
    <span className="cph-tear-ink"></span>
    <span className="cph-tear-ramp"></span>
  </div>
);

export const campKicker = { fontSize: 11, fontWeight: 500, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--ink-500)' };

/* The mono section labels. Previously eighteen copies of `campKicker`
   spread inline through the page, each with its own margin pair; now one
   component, which is also what let them get a drawn rule and a reveal.
   `top` and `bottom` are the margins those copies were already passing. */
export const CampKicker = ({ children, top = 0, bottom = 16 }) => {
  const ref = useCampReveal();
  return (
    <h6 ref={ref} className="cph-kick" style={{ ...campKicker, margin: `${top}px 0 ${bottom}px` }}>
      <span className="cph-kick-t">{children}</span>
    </h6>
  );
};

/* A single accent photograph dropped into a long text passage, so no
   section on this page runs more than a screen or two of pure copy. */
/* `pos` is object-position, and it is not optional thinking: half the
   library is portrait (733×1100) and a portrait source in a 16/9 frame is
   a thin horizontal slice taken from the middle of the picture — which on
   a photograph of a person is their chest. Where the subject's face is
   not in the middle of the frame, say where it is. */
export const CampPhoto = ({ shot, alt, caption, ratio = '16 / 9', pos = 'center' }) => (
  <figure style={{ margin: '48px 0' }}>
    <div style={{ borderRadius: 16, overflow: 'hidden', aspectRatio: ratio }}>
      <img src={CPH(shot)} alt={alt} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, display: 'block' }} />
    </div>
    {caption && (
      <figcaption style={{ fontSize: 12, fontWeight: 400, color: 'var(--ink-500)', margin: '10px 2px 0' }}>{caption}</figcaption>
    )}
  </figure>
);

/* A photograph BESIDE the prose rather than across it — the camp's own
   version of the OS pages' <ArtAside> orb spread, reusing that grid
   (.art-aside in the INK RELIEF block) with a square photo where the orb
   goes. CampPhoto interrupts a run; this one turns it into a spread, which
   is the difference between a page with pictures in it and a page that
   reads as designed. `flip` puts the figure left — alternate it down the
   page or the figures line up into a column and stop registering. */
/* The plate drifts inside its own frame as the spread crosses the
   viewport — a window onto the photograph rather than a print stuck to
   the page. Same scrubbed rAF loop as everything else that responds to
   scroll position here, so it also runs backwards. */
export const cphPlateTick = {
  classes: ['cph-plate-live'],
  run: (el) => {
    const img = el.querySelector('.cph-plate-img');
    if (!img) return;
    // -1 below the fold → 1 above it, the same shape as CampBand
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    if (r.bottom < -200 || r.top > vh + 200) return;
    const p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
    img.style.translate = `0 ${(p * 7).toFixed(2)}%`;
  }
};

export const CampAside = ({ shot, alt, caption, children, flip, ratio, index, style }) => {
  const fig = useCampScrub(cphPlateTick);
  const wipe = useCampReveal();
  return (
    <div className={`art-aside cph-spread${flip ? ' flip' : ''}`} style={style}>
      <div className="art-aside-body">{children}</div>
      <figure className="art-aside-fig cph-plate" ref={fig}>
        <div
          className="cph-plate-win" ref={wipe}
          style={ratio ? { '--ca-ratio': ratio } : null}
        >
          <div
            className="cph-plate-img" role="img" aria-label={alt}
            style={{ backgroundImage: `url(${CPH(shot)})` }}
          ></div>
        </div>
        {caption && (
          <figcaption className="cph-aside-cap">
            {index && <span className="cph-plate-idx">{index}</span>}
            {caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
};

