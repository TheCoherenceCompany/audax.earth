"""Read the site's ART map (src/lib/site.ts) for the Python tools.

The map is the one source of the sumi-e library: the site, the PDF reports
(tools/make_pdf.py) and brand/tokens.json (tools/brand_tokens.py) all use it.

    from site_art import load_art, PUBLIC
    load_art()  # {"wave": "assets/backgrounds/....webp", ...}

Paths come back as served paths without the leading slash ("assets/..."); the
file on disk is PUBLIC / path.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
SITE_TS = ROOT / "src" / "lib" / "site.ts"


def load_art():
    src = SITE_TS.read_text(encoding="utf-8")
    prefixes = dict(re.findall(r"^const (\w+) = '([^']+)';", src, re.M))
    block = re.search(r"export const ART = \{(.*?)\n\}", src, re.S)
    if not block:
        raise SystemExit(f"No ART map found in {SITE_TS}")
    art = {}
    for key, prefix, rest in re.findall(r"(\w+):\s*`\$\{(\w+)\}([^`]+)`", block.group(1)):
        art[key] = (prefixes[prefix] + rest).lstrip("/")
    return art
