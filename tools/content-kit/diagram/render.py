#!/usr/bin/env python3
"""Render a kit SVG to PNG with the kit fonts and theme (for LinkedIn single-image posts or checking).

Usage: python3 diagram/render.py diagram/incivra-architecture.svg [--theme dark|light] [--scale 2] [--out out/diagram]
"""
import argparse
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "brand"))
import kit  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("svg")
ap.add_argument("--theme", default="dark", choices=["dark", "light"])
ap.add_argument("--scale", type=float, default=1)
ap.add_argument("--width", type=int, default=0, help="render width in px (default: viewBox width)")
ap.add_argument("--out", default=str(Path(__file__).resolve().parent.parent / "out" / "diagram"))
a = ap.parse_args()

src = Path(a.svg).resolve()
svg = src.read_text()
svg = svg[svg.index("<svg"):]
out = Path(a.out).resolve()
out.mkdir(parents=True, exist_ok=True)
page = (f'<!doctype html><html><head><meta charset="utf-8"><style>{kit.tokens_css()}'
        f'body{{margin:0;background:var(--bg);}} svg{{display:block;{"width:%dpx;" % a.width if a.width else ""}}}</style></head>'
        f'<body class="theme-{a.theme}">{svg}</body></html>')
tmp = out / f".{src.stem}.html"
tmp.write_text(page)
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(device_scale_factor=a.scale)
    pg.goto(tmp.as_uri())
    pg.evaluate("document.fonts.ready")
    dst = out / f"{src.stem}-{a.theme}.png"
    pg.locator("svg").first.screenshot(path=str(dst))
    b.close()
tmp.unlink()
print(f"ok: {dst}")
