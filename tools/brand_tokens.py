#!/usr/bin/env python3
"""Write brand/tokens.json from the live tokens in colors_and_type.css and the ART map.

    python tools/brand_tokens.py

colors_and_type.css stays the one source. Run this after changing it, so tools
that want data (Canva, Figma, a slide maker, another site) read the same values.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
css = (ROOT / "colors_and_type.css").read_text(encoding="utf-8")
root = re.search(r":root\s*\{(.*?)\n\}", css, re.S).group(1)
raw = dict(re.findall(r"--([\w-]+):\s*([^;]+);", re.sub(r"/\*.*?\*/", "", root, flags=re.S)))
raw = {k: " ".join(v.split()) for k, v in raw.items()}


def group(prefix):
    return {k: v for k, v in raw.items() if k.startswith(prefix)}


jsx = (ROOT / "components.jsx").read_text(encoding="utf-8")
art = dict(re.findall(r"(\w+):\s*'([^']+)'", re.search(r"const ART = \{(.*?)\n\};", jsx, re.S).group(1)))

tokens = {
    "_source": "Generated from colors_and_type.css and the ART map in components.jsx by tools/brand_tokens.py. Do not edit by hand.",
    "color": {
        "forest": group("forest-"), "lichen": group("lichen-"), "ember": group("ember-"),
        "ink": group("ink-"), "surface": group("surface-"),
        "semantic": {k: raw[k] for k in ("success", "warning", "danger", "info", "accent", "highlight")},
    },
    "gradient": group("grad-"),
    "font": {
        "family": {"display": "Instrument Serif", "body": "Hanken Grotesk", "mono": "JetBrains Mono"},
        "stack": group("font-"), "weight": group("w-"), "size": group("t-"),
        "lineHeight": group("lh-"), "tracking": group("tracking-"),
        "files": "assets/fonts/ (SIL Open Font License, see LICENSE-*.txt)",
    },
    "space": group("space-"), "radius": group("radius-"), "shadow": group("shadow-"),
    "motion": {**group("ease-"), **group("dur-")},
    "layout": {**group("container-"), "gutter": raw.get("gutter")},
    "logo": {
        "master": "assets/audax-os-logo.png",
        "onLight": ["assets/audax-os-logo-128.png", "assets/audax-os-logo-256.png", "assets/audax-os-logo-512.png"],
        "onForest": "assets/audax-os-logo-white-512.png",
        "minSize": "32px / 10mm",
    },
    "art": art,
}

out = ROOT / "brand" / "tokens.json"
out.write_text(json.dumps(tokens, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"wrote {out.relative_to(ROOT)}: {len(raw)} tokens, {len(art)} art pieces")
