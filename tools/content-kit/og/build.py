#!/usr/bin/env python3
"""Build a 1200x630 Open Graph image from a blog post's YAML frontmatter.

Usage:
  python3 og/build.py path/to/post.md [more posts...] [--out out/og] [--force]

Reads: title, series (key or label), series_no, project, date_happened, tags, tool (for Trick).
Writes: <out>/<slug>.png where slug = frontmatter `slug` or the file stem.
The title is fitted: 72px down to 52px, max 3 lines, no orphan word; QA as in the carousel.
"""
import argparse
import datetime as dt
import sys
from pathlib import Path

import yaml
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "brand"))
import kit  # noqa: E402
from kit import esc, inline  # noqa: E402

HERE = Path(__file__).resolve().parent
LABEL_TO_KEY = {v.lower(): k for k, v in kit.SERIES.items()}

CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
body { -webkit-font-smoothing: antialiased; }
.og { position: relative; width: 1200px; height: 630px; overflow: hidden; background: var(--bg); color: var(--text);
      font-family: var(--font-sans); padding: 64px 80px 56px 88px; display: flex; flex-direction: column; }
.og::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 8px; background: var(--accent); }
.og::after { content: ""; position: absolute; right: -120px; top: -120px; width: 420px; height: 420px; border-radius: 50%;
             background: radial-gradient(closest-side, var(--accent-soft), transparent); opacity: .9; }
.top { display: flex; align-items: center; justify-content: space-between; position: relative; z-index: 1; }
.meta { font: 400 24px/1.2 var(--font-mono); color: var(--muted); }
.title-box { flex: 1; min-height: 0; display: flex; align-items: center; position: relative; z-index: 1; overflow: hidden; }
h1 { font-weight: 700; line-height: 1.08; letter-spacing: -.025em; color: var(--ink); text-wrap: balance; max-width: 1000px; }
h1 code { font-family: var(--font-mono); font-size: .88em; color: var(--accent); }
.hl { color: var(--accent); }
.foot { display: flex; align-items: center; justify-content: space-between; padding-top: 28px; border-top: 2px solid var(--line); position: relative; z-index: 1; }
.title-box { flex-direction: column; align-items: flex-start; justify-content: center; }
.tags { margin-top: 28px; font: 400 24px/1 var(--font-mono); color: var(--muted); white-space: nowrap; }
.tags span { margin-right: 24px; }
.tags b { color: var(--accent); font-weight: 400; }
.read { font: 600 24px/1 var(--font-mono); color: var(--accent); letter-spacing: .04em; text-transform: uppercase; }
"""


def load(path):
    text = Path(path).read_text()
    if not text.startswith("---"):
        raise SystemExit(f"{path}: no YAML frontmatter")
    fm = yaml.safe_load(text.split("---", 2)[1])
    return fm


def fmt_date(d):
    if not d:
        return ""
    if isinstance(d, str):
        d = dt.date.fromisoformat(d[:10])
    return d.strftime("%-d %b %Y")


def html_for(fm):
    series = str(fm.get("series", "")).strip()
    key = series if series in kit.SERIES else LABEL_TO_KEY.get(series.lower(), series)
    chip = kit.chip(key, fm.get("series_no"), fm.get("tool"))
    meta_bits = [b for b in (fm.get("project"), fm.get("date_happened") and "happened " + fmt_date(fm["date_happened"])) if b]
    meta = " · ".join(esc(b) for b in meta_bits)
    tags = "".join(f"<span><b>#</b>{esc(t)}</span>" for t in (fm.get("tags") or [])[:3])
    tags_html = f'<p class="tags">{tags}</p>' if tags else ""
    return (f'<div class="og">'
            f'<div class="top">{chip}<span class="meta">{meta}</span></div>'
            f'<div class="title-box"><h1>{inline(fm["title"])}</h1>{tags_html}</div>'
            f'<div class="foot">{kit.lockup(fm.get("author", kit.DEFAULT_NAME), fm.get("domain", kit.DEFAULT_DOMAIN))}'
            f'<span class="read">Read the write-up &rarr;</span></div></div>')


FIT_JS = """
() => {
  const h = document.querySelector('h1'), box = document.querySelector('.title-box');
  for (let px = 72; px >= 52; px -= 2) {
    h.style.fontSize = px + 'px';
    const lines = Math.round(h.getBoundingClientRect().height / (px * 1.08));
    if (lines <= 3 && box.scrollHeight <= box.clientHeight) return px;
  }
  return -1;
}
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("posts", nargs="+")
    ap.add_argument("--out", default=str(HERE.parent / "out" / "og"))
    ap.add_argument("--theme", default="dark", choices=["dark", "light"])
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    out = Path(a.out).resolve()
    out.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1200, "height": 630})
        failed = 0
        for post in a.posts:
            fm = load(post)
            slug = fm.get("slug") or Path(post).stem
            page = (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><style>{kit.tokens_css()}{CSS}</style></head>'
                    f'<body class="theme-{a.theme}">{html_for(fm)}</body></html>')
            tmp = out / f".{slug}.html"
            tmp.write_text(page)
            pg.goto(tmp.as_uri())
            pg.evaluate("document.fonts.ready")
            px = pg.evaluate(FIT_JS)
            issues = pg.evaluate(kit.QA_JS, {"slideSel": ".og", "minPx": 24, "orphanSel": "h1", "headingSel": "h1"})
            if px < 0:
                issues.append({"slide": 1, "level": "error", "msg": "title does not fit in 3 lines at 52px: shorten it"})
            for it in issues:
                print(f"[{it['level']}] {slug}: {it['msg']}")
            if any(i["level"] == "error" for i in issues) and not a.force:
                failed += 1
                continue
            pg.locator(".og").screenshot(path=str(out / f"{slug}.png"))
            tmp.unlink()
            print(f"ok: {out / (slug + '.png')} (title {px}px)")
        b.close()
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
