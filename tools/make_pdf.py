#!/usr/bin/env python3
"""Turn a Markdown report into an Audax OS branded A4 PDF.

    python tools/make_pdf.py report.md               # writes report.pdf beside it
    python tools/make_pdf.py report.md -o out.pdf
    python tools/make_pdf.py report.md --html        # also keep report.html (to preview in a browser)

Needs only Python 3 and Google Chrome (headless). The look lives in
brand/report/report.css, which builds on the site's own src/styles/colors_and_type.css
and self-hosted fonts, so a report always matches the live site.

The Markdown is ordinary Markdown plus a front matter block and a few brand
devices. See brand/report/README.md for the full list, and
brand/report/example.md for every device in use.
"""
import argparse, hashlib, html, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSS = ROOT / "brand" / "report" / "report.css"
PUBLIC = ROOT / "public"   # the site's served files: assets/ lives here
TOKENS_CSS = ROOT / "src" / "styles" / "colors_and_type.css"
CHROME_CANDIDATES = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "google-chrome", "chromium", "chromium-browser", "chrome",
]


# ---------------------------------------------------------------- art map
def load_art():
    """The site's ART map (src/lib/site.ts), so reports and site share one source."""
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from site_art import load_art as site_art
    return {k: (PUBLIC / v).as_uri() for k, v in site_art().items()}


ART = load_art()
LOGO = (PUBLIC / "assets" / "audax-os-logo-512.png").as_uri()


# Chrome decodes WebP and stores it losslessly in the PDF (a 100 KB wash becomes
# 1.6 MB), but it embeds a JPEG as it is. So opaque art goes in as a JPEG copy,
# made with macOS `sips` into a cache. Without sips the WebP is used as is.
JPEG_CACHE = Path(tempfile.gettempdir()) / "audax-pdf-jpeg"
SIPS = shutil.which("sips")


def as_jpeg(uri):
    if not SIPS or not uri.startswith("file://") or not uri.endswith(".webp"):
        return uri
    from urllib.parse import unquote, urlparse
    src = Path(unquote(urlparse(uri).path))
    JPEG_CACHE.mkdir(exist_ok=True)
    out = JPEG_CACHE / (hashlib.sha1(str(src).encode()).hexdigest()[:12] + f"-{int(src.stat().st_mtime)}.jpg")
    if not out.exists():
        r = subprocess.run([SIPS, "-s", "format", "jpeg", "-s", "formatOptions", "82", str(src), "--out", str(out)],
                           capture_output=True)
        if r.returncode != 0:
            return uri
    return out.as_uri()


def art(key, fallback="wave"):
    if key in ART:
        return as_jpeg(ART[key])
    sys.exit(f"Unknown art '{key}'. Use one of: {', '.join(sorted(ART))}")


# ---------------------------------------------------------------- inline
def inline(text, base):
    """Escape, then apply inline Markdown: code, images, links, bold, italic."""
    codes = []
    def stash(m):
        codes.append(f"<code>{html.escape(m.group(1))}</code>")
        return f"\x00{len(codes) - 1}\x00"
    text = re.sub(r"`([^`]+)`", stash, text)
    text = html.escape(text, quote=False)

    def img(m):
        return f'<img src="{resolve(m.group(2), base)}" alt="{html.escape(m.group(1))}">'
    text = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", img, text)
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"(?<![\w_])_(?!\s)(.+?)(?<!\s)_(?![\w_])", r"<em>\1</em>", text)
    text = text.replace(" -- ", " – ").replace("--", "–")
    return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], text)


def resolve(path, base):
    if re.match(r"^[a-z]+:", path):
        return path
    if path in ART:
        return as_jpeg(ART[path])
    p = (base / path) if not path.startswith("/") else Path(path)
    if not p.exists() and (ROOT / path).exists():
        p = ROOT / path
    if not p.exists() and (PUBLIC / path.lstrip("/")).exists():
        p = PUBLIC / path.lstrip("/")   # "assets/..." as the site serves it
    return as_jpeg(p.resolve().as_uri())


# ---------------------------------------------------------------- blocks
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


def table(rows, base):
    cells = [[c.strip() for c in r.strip().strip("|").split("|")] for r in rows]
    head, body = cells[0], [r for r in cells[2:]]
    aligns = []
    for c in cells[1]:
        aligns.append("right" if c.endswith(":") and not c.startswith(":")
                      else "center" if c.startswith(":") and c.endswith(":") else "")
    def td(tag, c, i):
        a = aligns[i] if i < len(aligns) and aligns[i] else ""
        style = f' style="text-align:{a}"' if a else ""
        return f"<{tag}{style}>{inline(c, base)}</{tag}>"
    out = ["<table><thead><tr>", *(td("th", c, i) for i, c in enumerate(head)), "</tr></thead><tbody>"]
    for r in body:
        out += ["<tr>", *(td("td", c, i) for i, c in enumerate(r)), "</tr>"]
    out.append("</tbody></table>")
    return "".join(out)


def render(lines, base):
    out, i, para = [], 0, []

    def flush():
        if para:
            out.append(f"<p>{inline(' '.join(para), base)}</p>")
            para.clear()

    while i < len(lines):
        ln = lines[i]
        s = ln.strip()

        if not s:
            flush(); i += 1; continue

        # --- fenced code
        if s.startswith("```"):
            flush(); j = i + 1; buf = []
            while j < len(lines) and not lines[j].strip().startswith("```"):
                buf.append(lines[j]); j += 1
            out.append(f"<pre><code>{html.escape(chr(10).join(buf))}</code></pre>")
            i = j + 1; continue

        # --- brand devices: ::: name args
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
                out.append(
                    f'<section class="chapter-band"><div class="art" style="background-image:url(\'{art(key)}\')"></div>'
                    f'<div class="numeral">{html.escape(numeral.strip())}</div>'
                    f'<div class="label">{html.escape(label.strip())}</div></section>')
                i += 1; continue
            if name == "wash":
                parts = args.split()
                key = parts[0] if parts else "wave"
                flip = " flip" if "flip" in parts else ""
                out.append(f'<div class="wash-rule{flip}"><div class="art" style="background-image:url(\'{art(key)}\')"></div></div>')
                i += 1; continue
            if name == "pagebreak":
                out.append('<div class="pagebreak"></div>'); i += 1; continue

            # block devices that close with a bare :::
            j = i + 1; inner = []
            while j < len(lines) and lines[j].strip() != ":::":
                inner.append(lines[j]); j += 1
            i = j + 1
            if name == "aside":
                parts = args.split()
                key = parts[0] if parts else "orbHalf"
                flip = " flip" if "flip" in parts else ""
                out.append(f'<div class="art-aside{flip}"><div class="prose">{render(inner, base)}</div>'
                           f'<figure><img src="{art(key)}" alt=""></figure></div>')
            elif name == "photo":
                # ::: photo path/to/image.webp  then caption lines
                cap = inline(" ".join(x.strip() for x in inner if x.strip()), base)
                out.append(f'<figure class="photo"><img src="{resolve(args, base)}" alt="">'
                           f'{f"<figcaption>{cap}</figcaption>" if cap else ""}</figure>')
            elif name == "stats":
                items = []
                for row in inner:
                    if "|" in row:
                        n, _, t = row.partition("|")
                        items.append(f'<div class="stat"><div class="n">{inline(n.strip(), base)}</div>'
                                     f'<div class="t">{inline(t.strip(), base)}</div></div>')
                out.append(f'<div class="stats">{"".join(items)}</div>')
            elif name in ("note", "agent"):
                title = f'<div class="note-title">{html.escape(args)}</div>' if args else ""
                out.append(f'<div class="{name}">{title}{render(inner, base)}</div>')
            else:
                sys.exit(f"Unknown device ':::{name}'. Use chapter, wash, aside, photo, stats, note, agent, pagebreak.")
            continue

        # --- headings
        m = re.match(r"^(#{1,4})\s+(.*)$", s)
        if m:
            flush()
            level = len(m.group(1))
            text = m.group(2)
            eyebrow = ""
            em = re.match(r"^(\d+(?:\.\d+)*)[.)]?\s+(.*)$", text)
            if em and level == 2:
                eyebrow, text = em.group(1), em.group(2)
            pre = f'<span class="eyebrow">{eyebrow}</span>' if eyebrow else ""
            out.append(f"<h{level}>{pre}{inline(text, base)}</h{level}>")
            i += 1; continue

        # --- rule
        if re.match(r"^(-{3,}|\*{3,})$", s):
            flush(); out.append("<hr>"); i += 1; continue

        # --- pull quote
        if s.startswith(">"):
            flush(); buf = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                buf.append(lines[i].strip()[1:].strip()); i += 1
            cite = ""
            if buf and re.match(r"^(—|--|-)\s", buf[-1]):
                cite = re.sub(r"^(—|--|-)\s*", "", buf.pop())
            body = inline(" ".join(b for b in buf if b), base)
            out.append(f'<blockquote><p>{body}</p>{f"<cite>{inline(cite, base)}</cite>" if cite else ""}</blockquote>')
            continue

        # --- table
        if s.startswith("|") and i + 1 < len(lines) and re.match(r"^\|?\s*:?-{2,}", lines[i + 1].strip()):
            flush(); rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(lines[i]); i += 1
            out.append(table(rows, base)); continue

        # --- lists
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
            tag = "ol" if ordered else "ul"
            out.append(f"<{tag}>" + "".join(f"<li>{inline(x, base)}</li>" for x in items) + f"</{tag}>")
            continue

        para.append(s); i += 1

    flush()
    return "\n".join(out)


# ---------------------------------------------------------------- page
def css_string(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def build_html(md_path):
    text = md_path.read_text(encoding="utf-8")
    meta, lines = front_matter(text.splitlines())
    base = md_path.parent.resolve()
    title = meta.get("title", md_path.stem.replace("-", " ").title())
    subtitle = meta.get("subtitle", "")
    overline = meta.get("overline", "Audax OS · Report")
    date = meta.get("date", "")
    author = meta.get("author", "")
    cover_art = art(meta.get("cover", "crest"))
    running = meta.get("footer", f"Audax OS — {re.sub(r'[*_]', '', title)}")
    plain_title = re.sub(r"[*_]", "", title)

    by = " · ".join(x for x in (author, date) if x)
    cover = "" if meta.get("cover", "") == "none" else f"""
<section class="cover">
  <div class="cover-art" style="background-image:url('{cover_art}')"></div>
  <img class="cover-mark" src="{LOGO}" alt="Audax OS">
  <div class="cover-text">
    <div class="overline">{html.escape(overline)}</div>
    <h1 class="cover-title">{inline(title, base)}</h1>
    {f'<p class="cover-sub">{inline(subtitle, base)}</p>' if subtitle else ''}
  </div>
  <div class="cover-foot"><span>{html.escape(by)}</span><span>audax.earth</span></div>
</section>"""

    return f"""<!doctype html>
<html lang="{meta.get('lang', 'en')}">
<head>
<meta charset="utf-8">
<title>{html.escape(plain_title)}</title>
<link rel="stylesheet" href="{(PUBLIC / 'assets' / 'fonts' / 'fonts.css').as_uri()}">
<link rel="stylesheet" href="{TOKENS_CSS.as_uri()}">
<link rel="stylesheet" href="{CSS.as_uri()}">
<style>@page {{ @bottom-left {{ content: {css_string(running.upper())}; }} }}</style>
</head>
<body>
{cover}
<main class="doc">
{render(lines, base)}
</main>
</body>
</html>
"""


def find_chrome():
    env = os.environ.get("CHROME")
    for c in ([env] if env else []) + CHROME_CANDIDATES:
        if c and (Path(c).exists() or shutil.which(c)):
            return c if Path(c).exists() else shutil.which(c)
    sys.exit("Google Chrome not found. Install it, or set CHROME=/path/to/chrome.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("markdown", type=Path)
    ap.add_argument("-o", "--out", type=Path)
    ap.add_argument("--html", action="store_true", help="also keep the HTML beside the PDF")
    a = ap.parse_args()

    md = a.markdown.resolve()
    out = (a.out or md.with_suffix(".pdf")).resolve()
    page = build_html(md)

    with tempfile.TemporaryDirectory() as tmp:
        html_path = Path(tmp) / "report.html"
        html_path.write_text(page, encoding="utf-8")
        cmd = [find_chrome(), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
               "--allow-file-access-from-files", "--virtual-time-budget=8000",
               f"--user-data-dir={tmp}/profile", f"--print-to-pdf={out}", html_path.as_uri()]
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
        if r.returncode != 0 or not out.exists():
            sys.exit(f"Chrome failed:\n{r.stderr[-2000:]}")
    if a.html:
        out.with_suffix(".html").write_text(page, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
