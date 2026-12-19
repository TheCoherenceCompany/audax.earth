/* Shared logic for the Agents pages, carried over from page-agents.jsx. */
import { ART } from '../../lib/site';

export const AG_PDF_EN = '/assets/reports/three-kinds-of-agent.pdf';
export const AG_PDF_JA = '/assets/reports/three-kinds-of-agent.ja.pdf';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Block = Record<string, any>;
export interface Part {
  key: string; from: string | null; blocks: Block[]; sections: Block[]; label: string; range: string;
}

const AG_PARTS = [
  { key: 'agents', from: null },
  { key: 'agents-kinds', from: 'I' },
  { key: 'agents-hold', from: 'III' },
  { key: 'agents-next', from: 'IV' },
];

/* Split the report's blocks into the four parts, at the chapter bands named above. */
export const agSplit = (blocks: Block[]): Part[] => {
  const starts = AG_PARTS.map(p => (p.from ? blocks.findIndex(b => b.t === 'chapter' && b.numeral === p.from) : 0));
  return AG_PARTS.map((p, i) => {
    const part = blocks.slice(starts[i], i + 1 < starts.length ? starts[i + 1] : blocks.length);
    const h2s = part.filter(b => b.t === 'h2');
    const chapters = part.filter(b => b.t === 'chapter');
    return {
      ...p,
      blocks: part,
      sections: h2s,
      label: chapters.length ? chapters.map(c => c.label).join(' · ') : h2s[0].text,
      range: h2s.length > 1 ? `${h2s[0].num}–${h2s[h2s.length - 1].num}` : (h2s[0] ? h2s[0].num : ''),
    };
  });
};

/* Washes the site adds where the report has none (CLAUDE.md: no run of text past ~3000px). */
export const AG_BREATH: Record<string, { art: string; flip?: boolean }> = {
  '06': { art: 'wave' },
  '07': { art: 'spray', flip: true },
  '10': { art: 'burst' },
  '11': { art: 'wave', flip: true },
};

/* tools/report_to_page.py writes image paths root-absolute ("/assets/..."); this keeps an
   older relative path ("assets/...") working too, since pages live at /<key>/. */
export const abs = (p: string) => (p && !p.startsWith('/') && !/^https?:/.test(p) ? `/${p}` : p);

export const artOf = (name: string): string => (ART as Record<string, string>)[name];

export type FlowItem =
  | { kind: 'chapter'; b: Block }
  | { kind: 'wash'; art: string; flip?: boolean }
  | { kind: 'section'; h2: Block | null; rest: Block[] };

/* Chapter bands and washes run full width; everything else sits in a section, and each
   `## NN` heading opens a new one (id sNN). */
export const agFlow = (blocks: Block[]): FlowItem[] => {
  const out: FlowItem[] = [];
  let buf: Block[] = [];
  const flush = () => {
    if (!buf.length) return;
    const h2 = buf[0].t === 'h2' ? buf[0] : null;
    out.push({ kind: 'section', h2, rest: h2 ? buf.slice(1) : buf });
    buf = [];
  };
  blocks.forEach((b, i) => {
    if (b.t === 'chapter') { flush(); out.push({ kind: 'chapter', b }); }
    else if (b.t === 'wash') { flush(); out.push({ kind: 'wash', art: b.art, flip: b.flip }); }
    else {
      if (b.t === 'h2') {
        flush();
        const extra = AG_BREATH[b.num];
        const prev = blocks[i - 1];
        if (extra && !(prev && (prev.t === 'wash' || prev.t === 'chapter'))) {
          out.push({ kind: 'wash', art: extra.art, flip: extra.flip });
        }
      }
      buf.push(b);
    }
  });
  flush();
  return out;
};
