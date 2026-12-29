/* components.jsx as an ES module, for the React islands (camp, living-intelligence).
   Same markup and classes as the old file, with two changes shared with the .astro
   components: links instead of onClick navigation (Button takes `href`), and Lucide icons
   rendered as SVG by lucide-react instead of the runtime <i data-lucide> swap.
   Static pages use the .astro equivalents in src/components/. */
import React from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, ChevronUp, Download } from 'lucide-react';
import { ART, CAMP_JOIN_URL, GROUND, JOIN_URL } from '../lib/site';
import { href } from '../lib/routes';

export { ART, CAMP_JOIN_URL, GROUND, JOIN_URL, href };

const ICONS = {
  'arrow-down': ArrowDown, 'arrow-right': ArrowRight, 'arrow-up-right': ArrowUpRight, check: Check,
  'chevron-left': ChevronLeft, 'chevron-right': ChevronRight, 'chevron-up': ChevronUp, download: Download,
};

/** Replaces <i data-lucide="name">. Add a name to ICONS when a page needs a new one. */
export const Icon = ({ name, className, style }) => {
  const C = ICONS[name];
  if (!C) throw new Error(`Icon "${name}" is not in src/react/components.jsx ICONS`);
  return <C className={className} style={style} aria-hidden="true" />;
};

export const Logo = ({ size = 30, variant }) => {
  const src = variant === 'white'
    ? '/assets/audax-os-logo-white-512.png'
    : size <= 32 ? '/assets/audax-os-logo-128.png'
    : size <= 64 ? '/assets/audax-os-logo-256.png'
    : '/assets/audax-os-logo-512.png';
  return <img src={src} width={size} height={size} alt="Audax OS" style={{ display: 'block' }} />;
};

/** Was a <button onClick>; every one navigated, so it is a link. `external` opens a new tab. */
export const Button = ({ children, variant = 'primary', size, icon, href: to, external, onClick }) => (
  <a
    href={to}
    onClick={onClick}
    className={`btn btn-${variant}${size === 'lg' ? ' btn-lg' : ''}`}
    {...(external ? { target: '_blank', rel: 'noopener' } : {})}
  >
    <span>{children}</span>
    {icon && <Icon name={icon} />}
  </a>
);

export const Eyebrow = ({ children, soft, color }) => (
  <div className={`eyebrow${soft ? ' eyebrow-soft' : ''}`} style={color ? { color } : null}>{children}</div>
);

export const SectionHead = ({ eyebrow, title, sub, center }) => (
  <div className={`section-head${center ? ' center' : ''}`}>
    {eyebrow && <Eyebrow soft={center}>{eyebrow}</Eyebrow>}
    <h2 dangerouslySetInnerHTML={{ __html: title }}></h2>
    {sub && <p>{sub}</p>}
  </div>
);

export const PullQuote = ({ children, html }) => (
  html
    ? <blockquote className="pull-quote" dangerouslySetInnerHTML={{ __html: html }}></blockquote>
    : <blockquote className="pull-quote">{children}</blockquote>
);

export const WashRule = ({ image, flip, tall, height, from, to }) => (
  <div
    className={`wash-rule${flip ? ' flip' : ''}${tall ? ' tall' : ''}`}
    style={{
      ...(height ? { '--wr-h': `${height}px` } : null),
      ...(from ? { '--wr-from': GROUND[from] || from } : null),
      ...(to ? { '--wr-to': GROUND[to] || to } : null),
    }}
    aria-hidden="true"
  >
    <div className="wash-rule-art" style={{ '--wr-image': `url(${image})` }}></div>
  </div>
);

export const ArtAside = ({ image, children, flip, wide, caption }) => (
  <div className={`art-aside${flip ? ' flip' : ''}${wide ? ' wide' : ''}`}>
    <div className="art-aside-body">{children}</div>
    <figure className="art-aside-fig">
      <span className="art-aside-orb" style={{ '--aa-image': `url(${image})` }} aria-hidden="true"></span>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  </div>
);

export const ChapterBand = ({ image, numeral, label, kicker, tint = 'forest' }) => (
  <aside className={`chapter-band tint-${tint}`} style={{ '--band-image': `url(${image})` }} aria-hidden="false">
    <div className="chapter-band-art"></div>
    <div className="chapter-band-grain"></div>
    <div className="chapter-band-inner">
      {kicker && <span className="chapter-kicker">{kicker}</span>}
      <span className="chapter-numeral">{numeral}</span>
      <span className="chapter-label">{label}</span>
    </div>
  </aside>
);

export const CtaBand = ({ title, body, primary = 'Join to co-create', primaryHref = JOIN_URL, secondary = null, secondaryHref }) => (
  <section className="cta-band" style={{ '--cta-image': `url(${ART.wave})` }}>
    <div className="wash"></div>
    <div className="cta-band-inner">
      <h2 dangerouslySetInnerHTML={{ __html: title }}></h2>
      {body && <p>{body}</p>}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button variant="join" href={primaryHref} external={primaryHref.startsWith('http')} icon="arrow-right">{primary}</Button>
        {secondary && <Button variant="ghost" href={secondaryHref}>{secondary}</Button>}
      </div>
    </div>
  </section>
);
