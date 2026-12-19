/* Audax OS site · Agents: the Audax framework report "Three kinds of agent"

   Five routes, all rendered from the report itself:
     agents        hub: the framework at a glance and sections 01–03, downloads,
                   and the way into the other three parts
     agents-kinds  chapters I–II   (sections 04–08)
     agents-hold   chapter III     (sections 09–13)
     agents-next   chapters IV–V   (sections 14–15, research notes)
     agents-ja     the Japanese edition, whole, on one page (lang="ja")

   The words live in agents-report.jsx / agents-report-ja.jsx, generated from the
   report's Markdown by tools/report_to_page.py. Never edit the wording here or there:
   change the report and run the tool again. This file only decides how the report's
   devices (chapter, wash, aside, note, agent, pull quote, table) are drawn, using
   the site's own ChapterBand, WashRule and ArtAside.

   A part starts at the chapter band whose numeral is in AG_PARTS[].from, so the
   split survives edits to the report as long as its chapters keep their numerals. */

const AG_PDF_EN = 'assets/reports/three-kinds-of-agent.pdf';
const AG_PDF_JA = 'assets/reports/three-kinds-of-agent.ja.pdf';

const AG_PARTS = [
  { key: 'agents', from: null },
  { key: 'agents-kinds', from: 'I' },
  { key: 'agents-hold', from: 'III' },
  { key: 'agents-next', from: 'IV' },
];

// Split the report's blocks into the four parts, at the chapter bands named above.
const agSplit = (blocks) => {
  const starts = AG_PARTS.map(p => (p.from ? blocks.findIndex(b => b.t === 'chapter' && b.numeral === p.from) : 0));
  return AG_PARTS.map((p, i) => {
    const part = blocks.slice(starts[i], i + 1 < starts.length ? starts[i + 1] : blocks.length);
    const h2s = part.filter(b => b.t === 'h2');
    const chapters = part.filter(b => b.t === 'chapter');
    return {
      ...p,
      blocks: part,
      sections: h2s,
      // the part's name: its chapters' own labels, or the hub's first section
      label: chapters.length ? chapters.map(c => c.label).join(' · ') : h2s[0].text,
      range: h2s.length > 1 ? `${h2s[0].num}–${h2s[h2s.length - 1].num}` : (h2s[0] ? h2s[0].num : ''),
    };
  });
};

const agHtml = (html) => ({ __html: html });

// Washes the site adds where the report has none, so no stretch of the page runs
// past ~3000px of text (CLAUDE.md). Keyed by the section they come before; the
// report's own washes and chapter bands stay where the report put them.
const AG_BREATH = {
  '06': { art: 'wave' },
  '07': { art: 'spray', flip: true },
  '10': { art: 'burst' },
  '11': { art: 'wave', flip: true },
};

// ---------------------------------------------------------------- one block
const AgBlock = ({ b }) => {
  switch (b.t) {
    case 'h3': return <h3 className="ag-h3" dangerouslySetInnerHTML={agHtml(b.html)}></h3>;
    case 'h4': return <h4 className="ag-h4" dangerouslySetInnerHTML={agHtml(b.html)}></h4>;
    case 'p': return <p dangerouslySetInnerHTML={agHtml(b.html)}></p>;
    case 'ul':
    case 'ol': {
      const Tag = b.t;
      return <Tag className="ag-list">{b.items.map((x, i) => <li key={i} dangerouslySetInnerHTML={agHtml(x)}></li>)}</Tag>;
    }
    case 'table':
      return (
        <div className="ag-table-wrap">
          <table className={`ag-table${b.head ? '' : ' ag-table-kv'}`}>
            {b.head && (
              <thead><tr>{b.head.map((c, i) => <th key={i} scope="col" dangerouslySetInnerHTML={agHtml(c)}></th>)}</tr></thead>
            )}
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (b.head || j > 0)
                    ? <td key={j} dangerouslySetInnerHTML={agHtml(c)}></td>
                    : <th key={j} scope="row" dangerouslySetInnerHTML={agHtml(c)}></th>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'quote':
      return (
        <blockquote className="pull-quote ag-quote">
          <p dangerouslySetInnerHTML={agHtml(b.html)}></p>
          {b.cite && <cite dangerouslySetInnerHTML={agHtml(b.cite)}></cite>}
        </blockquote>
      );
    case 'note':
      return (
        <aside className="ag-note">
          {b.title && <div className="ag-note-title">{b.title}</div>}
          <AgBlocks blocks={b.blocks} />
        </aside>
      );
    case 'agent':
      return (
        <div className="ag-agent">
          {b.title && <div className="ag-agent-name">{b.title}</div>}
          <AgBlocks blocks={b.blocks} />
        </div>
      );
    case 'aside':
      return (
        <ArtAside image={ART[b.art]} flip={b.flip}>
          <AgBlocks blocks={b.blocks} />
        </ArtAside>
      );
    case 'img':
      return (
        <figure className="ag-figure">
          <a href={b.src} target="_blank" rel="noopener">
            <img src={b.src} alt={b.alt} loading="lazy" decoding="async" />
          </a>
        </figure>
      );
    default: return null;
  }
};

const AgBlocks = ({ blocks }) => blocks.map((b, i) => <AgBlock key={i} b={b} />);

// ---------------------------------------------------------------- the flow
// Chapter bands and washes run full width between sections; everything else
// sits in a section, and each `## NN` heading opens a new one (id sNN, so a
// link can point at it: #agents-hold/s12).
const AgFlow = ({ blocks }) => {
  const out = [];
  let buf = [];
  const flush = () => {
    if (!buf.length) return;
    const h2 = buf[0].t === 'h2' ? buf[0] : null;
    const rest = h2 ? buf.slice(1) : buf;
    out.push(
      <section key={`s${out.length}`} className="section ag-sec" id={h2 ? `s${h2.num}` : undefined}>
        <div className="container">
          {h2 && (
            <h2 className="q-h1 ag-h2">
              <span className="num">{h2.num}</span>
              <span dangerouslySetInnerHTML={agHtml(h2.html)}></span>
            </h2>
          )}
          <div className="q-body ag-body"><AgBlocks blocks={rest} /></div>
        </div>
      </section>
    );
    buf = [];
  };
  blocks.forEach((b, i) => {
    if (b.t === 'chapter') {
      flush();
      out.push(<ChapterBand key={`c${i}`} image={ART[b.art]} numeral={b.numeral} label={b.label} />);
    } else if (b.t === 'wash') {
      flush();
      out.push(<WashRule key={`w${i}`} image={ART[b.art]} flip={b.flip} />);
    } else {
      if (b.t === 'h2') {
        flush();
        const extra = AG_BREATH[b.num];
        const prev = blocks[i - 1];
        if (extra && !(prev && (prev.t === 'wash' || prev.t === 'chapter'))) {
          out.push(<WashRule key={`x${i}`} image={ART[extra.art]} flip={extra.flip} />);
        }
      }
      buf.push(b);
    }
  });
  flush();
  return out;
};

// ---------------------------------------------------------------- chrome
const AgDownloads = ({ ja }) => (
  <div className="hero-ctas ag-downloads">
    {ja ? (
      <>
        <a className="btn btn-primary btn-lg" href={AG_PDF_JA} download>
          <span>PDF をダウンロード</span><i data-lucide="download"></i>
        </a>
        <a className="btn btn-secondary btn-lg" href="#agents" lang="en">
          <span>English</span><i data-lucide="arrow-right"></i>
        </a>
      </>
    ) : (
      <>
        <a className="btn btn-primary btn-lg" href={AG_PDF_EN} download>
          <span>Download the PDF</span><i data-lucide="download"></i>
        </a>
        <a className="btn btn-secondary btn-lg" href="#agents-ja" lang="ja">
          <span>日本語版</span><i data-lucide="arrow-right"></i>
        </a>
      </>
    )}
  </div>
);

// The four parts as a row of links; the current one is marked.
const AgPartNav = ({ parts, current, onNav }) => (
  <nav className="ag-partnav" aria-label="Parts of the report">
    {parts.map((p, i) => (
      <a
        key={p.key}
        href={`#${p.key}`}
        className={p.key === current ? 'on' : ''}
        aria-current={p.key === current ? 'page' : undefined}
        onClick={(e) => { e.preventDefault(); onNav(p.key); }}
      >
        <span className="ag-partnav-n">{p.range}</span>
        <span className="ag-partnav-l">{p.label}</span>
      </a>
    ))}
  </nav>
);

// Previous / next part, at the foot of each page.
const AgPager = ({ parts, current, onNav }) => {
  const i = parts.findIndex(p => p.key === current);
  const prev = parts[i - 1], next = parts[i + 1];
  return (
    <section className="section ag-pager-sec">
      <div className="container">
        <div className="ag-pager">
          {prev ? (
            <a href={`#${prev.key}`} className="ag-pager-prev" onClick={(e) => { e.preventDefault(); onNav(prev.key); }}>
              <span className="ag-pager-k">Previous · {prev.range}</span>
              <span className="ag-pager-l">{prev.label}</span>
            </a>
          ) : <span />}
          {next ? (
            <a href={`#${next.key}`} className="ag-pager-next" onClick={(e) => { e.preventDefault(); onNav(next.key); }}>
              <span className="ag-pager-k">Next · {next.range}</span>
              <span className="ag-pager-l">{next.label}</span>
            </a>
          ) : <span />}
        </div>
        <AgPartNav parts={parts} current={current} onNav={onNav} />
      </div>
    </section>
  );
};

const AgHero = ({ meta, children, ja }) => (
  <section className="hero-small ag-hero" style={{ '--hero-image': `url(${ART[meta.cover] || ART.wave})` }}>
    <div className="hero-wash"></div>
    <div className="container">
      <div className="hero-inner">
        <Eyebrow>{meta.overline}</Eyebrow>
        <h1 className="display" dangerouslySetInnerHTML={agHtml(meta.title)}></h1>
        {children}
        <p className="ag-byline">{meta.author} · {meta.date}</p>
        <AgDownloads ja={ja} />
      </div>
    </div>
  </section>
);

// ---------------------------------------------------------------- pages
// The hub: hero, the report's opening and sections 01–03, then the way on.
const PageAgents = ({ onNav }) => {
  const R = window.AGENTS_REPORT_EN;
  const parts = agSplit(R.blocks);
  return (
    <div lang="en-GB" className="ag-page">
      <AgHero meta={R.meta}>
        <p className="lede" dangerouslySetInnerHTML={agHtml(R.meta.subtitle)}></p>
      </AgHero>

      <AgFlow blocks={parts[0].blocks} />

      {/* Site copy, not the report's: where the framework sits in Audax OS,
          and the way into the rest of the report. US spelling, as the rest of the site. */}
      <WashRule image={ART.spray} />
      <section className="section ag-sec ag-next" lang="en-US">
        <div className="container">
          <h2 className="q-h1 ag-h2">
            <span className="num">Read on</span>
            <span>The rest of the <em>framework</em></span>
          </h2>
          <div className="q-body ag-body">
            <p>
              This framework is the first working piece of Audax OS. The <a href="#modes/h2a" onClick={(e) => { e.preventDefault(); onNav('modes', 'h2a'); }}>Modes</a> page
              asks how people and agents should work together; three kinds of agent, and the charters,
              playbooks and skills they hold, are a first answer for the second and third modes,
              Human to Agent and Agent to Agent. It is version 0.01, and it will be tested with teams
              from January 2027.
            </p>
          </div>
          <div className="ag-cards">
            {parts.slice(1).map(p => (
              <a key={p.key} href={`#${p.key}`} className="ag-card" onClick={(e) => { e.preventDefault(); onNav(p.key); }}>
                <span className="ag-card-n">{p.range}</span>
                <span className="ag-card-t">{p.label}</span>
                <ul>
                  {p.sections.map(s => <li key={s.num}><span>{s.num}</span> {s.text}</li>)}
                </ul>
                <span className="ag-card-go">Read <i data-lucide="arrow-right"></i></span>
              </a>
            ))}
          </div>
          <div className="hero-ctas ag-test">
            <Button variant="join" icon="arrow-right" onClick={() => onNav('build')}>Help test it with your team</Button>
          </div>
        </div>
      </section>
    </div>
  );
};

// One of the three reading parts.
const AgPart = ({ partKey, onNav }) => {
  const R = window.AGENTS_REPORT_EN;
  const parts = agSplit(R.blocks);
  const part = parts.find(p => p.key === partKey);
  return (
    <div lang="en-GB" className="ag-page">
      <section className="ag-head">
        <div className="container">
          <Eyebrow>{R.meta.overline}</Eyebrow>
          <p className="ag-head-title">
            <a href="#agents" onClick={(e) => { e.preventDefault(); onNav('agents'); }} dangerouslySetInnerHTML={agHtml(R.meta.title)}></a>
            <a className="ag-head-pdf" href={AG_PDF_EN} download>PDF <i data-lucide="download"></i></a>
          </p>
          <AgPartNav parts={parts} current={partKey} onNav={onNav} />
        </div>
      </section>
      <h1 className="ag-sr">{part.label}</h1>
      <AgFlow blocks={part.blocks} />
      <AgPager parts={parts} current={partKey} onNav={onNav} />
    </div>
  );
};

const PageAgentsKinds = (p) => <AgPart partKey="agents-kinds" {...p} />;
const PageAgentsHold = (p) => <AgPart partKey="agents-hold" {...p} />;
const PageAgentsNext = (p) => <AgPart partKey="agents-next" {...p} />;

// The Japanese edition: the whole report on one page, with its own contents list.
// The few words around the report (contents, download, English) are site copy.
const PageAgentsJa = () => {
  const R = window.AGENTS_REPORT_JA;
  const sections = R.blocks.filter(b => b.t === 'h2');
  // lang on <html> too, so the browser picks Japanese fonts and line breaking
  React.useEffect(() => {
    const html = document.documentElement;
    const was = html.lang;
    html.lang = 'ja';
    return () => { html.lang = was; };
  }, []);
  return (
    <div lang="ja" className="ag-page ag-ja">
      <AgHero meta={R.meta} ja>
        <p className="lede" dangerouslySetInnerHTML={agHtml(R.meta.subtitle)}></p>
      </AgHero>
      <section className="ag-toc-sec">
        <div className="container">
          <nav className="ag-toc" aria-label="目次">
            <div className="ag-note-title">目次</div>
            <ol>
              {sections.map(s => (
                <li key={s.num}><a href={`#agents-ja/s${s.num}`}><span>{s.num}</span> {s.text}</a></li>
              ))}
            </ol>
          </nav>
        </div>
      </section>
      <AgFlow blocks={R.blocks} />
    </div>
  );
};

window.PageAgents = PageAgents;
window.PageAgentsKinds = PageAgentsKinds;
window.PageAgentsHold = PageAgentsHold;
window.PageAgentsNext = PageAgentsNext;
window.PageAgentsJa = PageAgentsJa;
