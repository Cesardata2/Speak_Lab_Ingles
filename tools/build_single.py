#!/usr/bin/env python3
"""Genera un único archivo HTML (CSS, datos y JS incluidos) que funciona offline."""
import base64, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src" if (ROOT / "src").exists() else ROOT
OUT = ROOT / "dist" / "speak-lab.html"

html = (SRC / "index.html").read_text(encoding="utf-8")

css = (SRC / "css" / "styles.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="css/styles.css">', "<style>\n" + css + "\n</style>")

def inline(m):
    code = (SRC / m.group(1)).read_text(encoding="utf-8")
    assert "</script" not in code
    return "<script>\n" + code + "\n</script>"

html = re.sub(r'<script src="([^"]+)"></script>', inline, html)

svg = (SRC / "icons" / "icon.svg").read_bytes()
uri = "data:image/svg+xml;base64," + base64.b64encode(svg).decode()
html = html.replace('<link rel="icon" href="icons/icon.svg" type="image/svg+xml">', f'<link rel="icon" href="{uri}" type="image/svg+xml">')
html = html.replace('<link rel="manifest" href="manifest.webmanifest">\n', "")
html = html.replace('<link rel="apple-touch-icon" href="icons/icon-192.png">\n', "")

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html, encoding="utf-8")
print(f"OK {OUT.relative_to(ROOT)} ({OUT.stat().st_size/1024:.0f} KB)")
