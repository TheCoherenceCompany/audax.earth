#!/usr/bin/env python3
"""Turn an Audax report written in Markdown (the brand kit's format, see
brand/report/README.md) into page data the site renders.

    python tools/report_to_page.py <report.md> <out.jsx> <CONST_NAME>

    python tools/report_to_page.py \
        ../AudaxOS/ideas/publish/audax-framework-0.01/three-kinds-of-agent.md \
        agents-report.jsx AGENTS_REPORT_EN

The report's words are carried over exactly; nothing is rewritten. The output is
a .jsx file holding one constant, `{ meta, blocks }`, that page-agents.jsx renders
with the site's own devices (ChapterBand, WashRule, ArtAside, PullQuote). Run it
again whenever the report changes, then bump ?v= in dev.html and run
tools/build.py as usual.

Images in the report (`images/<name>.svg`) are expected in assets/diagrams/.
Copy them there; the site never links into another repository.
"""
import html, json, re, sys
from pathlib import Path

ART_KEYS = {
    "burst", "thicket", "tide", "ribbons", "drift", "wave", "spray", "crest",
    "orbScript", "orbCanopy", "orbDense", "orbHalf", "orbSlope", "orbMesh",
    "ensoOpen", "ensoBold", "groveDark", "groveMist",
}


def inline(text):
    """Escape, then apply inline Markdown: code, links, bold, italic."""
    codes = []

    def stash(m):
        codes.append(f"<code>{html.escape(m.group(1))}</code>")
        return f"\x00{len(codes) - 1}\x00"
    text = re.sub(r"`([^`]+)`", stash, text)
    text = html.escape(text, quote=False)

    def link(m):
        label, href = m.group(1), m.group(2)
        ext = ' target="_blank" rel="noopener"' if re.match(r"^https?:", href) else ""
        return f'<a href="{html.escape(href)}"{ext}>{label}</a>'
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"(?<![\w_])_(?!\s)(.+?)(?<!\s)_(?![\w_])", r"<em>\1</em>", text)
    return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], text)


def image_src(path):
    return "assets/diagrams/" + Path(path).name


def art(key):
    if key not in ART_KEYS:
        sys.exit(f"Unknown art '{key}'")
    return key


def front_matter(lines):
    meta = {}
    if lines and lines[0].strip() == "---":
        for i in range(1, len(lines)):
            if lines[i].strip() == "---":
                for ln in lines[1:i]:
                    if ":" in ln:
                        k, v = ln.split(":", 1)
                        meta[k.strip().lower()] = v.strip().strip('"')
                return meta, lines[i + 1:]
    return meta, lines


def table(rows):
    cells = [[c.strip() for c in r.strip().strip("|").split("|")] for r in rows]
    head, body = cells[0], cells[2:]
    return {
        "t": "table",
        "head": None if not any(head) else [inline(c) for c in head],
        "rows": [[inline(c) for c in r] for r in body],
    }


def parse(lines):
    out, i, para = [], 0, []

    def flush():
        if para:
            out.append({"t": "p", "html": inline(" ".join(para))})
            para.clear()

    while i < len(lines):
        s = lines[i].strip()
        if not s:
            flush(); i += 1; continue

        m = re.match(r"^:::\s*(\w+)\s*(.*)$", s)
        if m:
            flush()
            name, args = m.group(1).lower(), m.group(2).strip()
            if name == "chapter":
                numeral, _, label = args.partition("|")
                key = "crest"
                km = re.search(r"\[(\w+)\]\s*$", label)
                if km:
                    key, label = km.group(1), label[:km.start()]
                out.append({"t": "chapter", "numeral": numeral.strip(),
                            "label": label.strip(), "art": art(key)})
                i += 1; continue
            if name == "wash":
                parts = args.split()
                out.append({"t": "wash", "art": art(parts[0] if parts else "wave"),
                            "flip": "flip" in parts})
                i += 1; continue
            if name == "pagebreak":
                i += 1; continue   # print-only

            j, inner = i + 1, []
            while j < len(lines) and lines[j].strip() != ":::":
                inner.append(lines[j]); j += 1
            i = j + 1
            if name == "aside":
                parts = args.split()
                out.append({"t": "aside", "art": art(parts[0] if parts else "orbHalf"),
                            "flip": "flip" in parts, "blocks": parse(inner)})
            elif name in ("note", "agent"):
                out.append({"t": name, "title": args, "blocks": parse(inner)})
            else:
                sys.exit(f"Unsupported device ':::{name}'")
            continue

        m = re.match(r"^(#{2,4})\s+(.*)$", s)
        if m:
            flush()
            level, text = len(m.group(1)), m.group(2)
            block = {"t": f"h{level}"}
            em = re.match(r"^(\d+)\s+(.*)$", text)
            if em and level == 2:
                block["num"], text = em.group(1), em.group(2)
            block["html"] = inline(text)
            block["text"] = re.sub(r"\*", "", text)
            out.append(block)
            i += 1; continue

        m = re.match(r"^!\[([^\]]*)\]\(([^)\s]+)\)$", s)
        if m:
            flush()
            out.append({"t": "img", "src": image_src(m.group(2)), "alt": m.group(1)})
            i += 1; continue

        if s.startswith(">"):
            flush(); buf = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                buf.append(lines[i].strip()[1:].strip()); i += 1
            cite = ""
            if buf and re.match(r"^(—|--|-)\s", buf[-1]):
                cite = re.sub(r"^(—|--|-)\s*", "", buf.pop())
            out.append({"t": "quote", "html": inline(" ".join(b for b in buf if b)),
                        "cite": inline(cite) if cite else ""})
            continue

        if s.startswith("|") and i + 1 < len(lines) and re.match(r"^\|?\s*:?-{2,}", lines[i + 1].strip()):
            flush(); rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(lines[i]); i += 1
            out.append(table(rows)); continue

        if re.match(r"^([-*]|\d+[.)])\s+", s):
            flush()
            ordered = bool(re.match(r"^\d", s))
            items = []
            while i < len(lines) and lines[i].strip():
                t = lines[i].strip()
                lm = re.match(r"^([-*]|\d+[.)])\s+(.*)$", t)
                if lm:
                    items.append(lm.group(2))
                elif items:
                    items[-1] += " " + t
                else:
                    break
                i += 1
            out.append({"t": "ol" if ordered else "ul", "items": [inline(x) for x in items]})
            continue

        para.append(s); i += 1

    flush()
    return out


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    src, dest, name = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
    meta, body = front_matter(src.read_text(encoding="utf-8").splitlines())
    meta = {k: (inline(v) if k in ("title", "subtitle") else v) for k, v in meta.items()}
    data = {"meta": meta, "blocks": parse(body)}
    js = json.dumps(data, ensure_ascii=False, indent=1)
    dest.write_text(
        f"/* Generated by tools/report_to_page.py from {src.name}. Do not edit by hand:\n"
        f"   change the report, then run the tool again. */\n\n"
        f"const {name} = {js};\n\nwindow.{name} = {name};\n",
        encoding="utf-8")
    print(f"{dest}: {len(data['blocks'])} blocks")


if __name__ == "__main__":
    main()
