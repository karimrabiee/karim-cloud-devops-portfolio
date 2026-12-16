#!/usr/bin/env python3
"""Build a LinkedIn PDF carousel (1080x1350 pages) + per-slide PNGs + alt.txt from a YAML slide file.

Usage:
  python3 carousel/build.py carousel/samples/broke-fixed-trivy.yaml [--out out/] [--force] [--scale 1]

Output: <out>/<file-stem>/{carousel.pdf, slide-01.png ..., alt.txt, slides.html}
The build runs a layout QA pass (safe area, clipping, min 24px type, orphan words in headings)
and stops with exit code 1 on any error unless --force is given.
"""
import argparse
import sys
from pathlib import Path

import yaml
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "brand"))
import kit  # noqa: E402
from kit import esc, inline  # noqa: E402

HERE = Path(__file__).resolve().parent
TYPES = {"cover", "problem", "step", "diagram", "takeaway", "end"}


def term_block(title, lines, right=""):
    body = "\n".join(kit.term_line(l) for l in lines)
    return (f'<div class="term"><div class="term-bar"><span>{esc(title)}</span><span>{esc(right)}</span></div>'
            f'<pre>{body}</pre></div>')


def lines_block(lines):
    if not lines:
        return ""
    return '<div class="lines">' + "".join(f'<p class="body">{inline(l)}</p>' for l in lines) + "</div>"


def url_html(u):
    """Break a URL only after '/', never at the hyphens inside the domain."""
    u = str(u).replace("https://", "")
    host, _, path = u.partition("/")
    segs = [p for p in path.split("/")]
    tail = "".join(f"/<wbr>{esc(p)}" if p else "/" for p in segs) if path else ""
    return f'<span class="nobr">{esc(host)}</span>{tail}'


def render_slide(s, i, n, meta):
    t = s.get("type")
    if t not in TYPES:
        raise SystemExit(f"slide {i}: unknown type {t!r} (use one of {sorted(TYPES)})")
    chip = kit.chip(meta["series"], meta.get("series_no"), meta.get("tool"))
    top = f'<div class="top">{chip}<span class="pageno">{i:02d} / {n:02d}</span></div>'
    nxt = "" if i == n else f'<span class="next">swipe <b>&rarr;</b></span>'
    foot = f'<div class="foot">{kit.lockup(meta["name"], meta["domain"])}{nxt}</div>'

    if t == "cover":
        inner = ""
        if s.get("meta"):
            inner += f'<p class="meta meta-line">{inline(s["meta"])}</p>'
        inner += f'<h1 class="hook">{inline(s["hook"])}</h1>'
        if s.get("sub"):
            inner += f'<p class="lead">{inline(s["sub"])}</p>'
        foot = f'<div class="foot">{kit.lockup(meta["name"], meta["domain"])}<span class="next">{n} slides <b>&rarr;</b></span></div>'
    elif t == "problem":
        inner = f'<p class="kicker">{esc(s.get("kicker", "The problem"))}</p><h2 class="title">{inline(s["title"])}</h2>'
        if s.get("text"):
            inner += f'<p class="lead" style="margin-top:32px">{inline(s["text"])}</p>'
        term = s["terminal"]
        inner += term_block(term.get("title", "terminal"), term["lines"], term.get("right", ""))
        if s.get("note"):
            inner += f'<p class="meta" style="margin-top:24px">{inline(s["note"])}</p>'
    elif t == "step":
        inner = ""
        if s.get("number") is not None:
            inner += f'<div class="step-no">{esc(str(s["number"]).zfill(2))}</div>'
        if s.get("kicker"):
            inner += f'<p class="kicker">{esc(s["kicker"])}</p>'
        inner += f'<h2 class="title">{inline(s["title"])}</h2>'
        lines = s.get("lines", [])
        if len(lines) > 3:
            raise SystemExit(f"slide {i}: step slides take 1-3 lines, got {len(lines)}")
        inner += lines_block(lines)
        if s.get("code"):
            c = s["code"]
            inner += term_block(c.get("title", ""), c["lines"], c.get("right", ""))
        if s.get("figure") is not None:  # big accent figure at the foot of the slide, e.g. "9" + "/14"
            of = f'<span class="of">{esc(s["figure_of"])}</span>' if s.get("figure_of") else ""
            inner += f'<div class="figure">{esc(s["figure"])}{of}</div>'
    elif t == "diagram":
        svg_path = (Path(meta["_src"]).parent / s["svg"]).resolve()
        svg = svg_path.read_text()
        svg = svg[svg.index("<svg"):]  # drop XML prolog
        inner = ""
        if s.get("kicker"):
            inner += f'<p class="kicker">{esc(s["kicker"])}</p>'
        inner += f'<h2 class="title">{inline(s["title"])}</h2><div class="diagram-wrap">{svg}</div>'
        if s.get("caption"):
            inner += f'<p class="meta caption">{inline(s["caption"])}</p>'
    elif t == "takeaway":
        inner = f'<p class="kicker">{esc(s.get("kicker", "Takeaway"))}</p><p class="statement">{inline(s["statement"])}</p>'
        if s.get("text"):
            inner += f'<p class="lead">{inline(s["text"])}</p>'
        inner += lines_block(s.get("lines", []))
    else:  # end
        role = f'<div class="role">{esc(meta["role"])}</div>' if meta.get("role") else ""
        inner = (f'<p class="kicker">{esc(s.get("kicker", "Read more"))}</p>'
                 f'<h2 class="cta">{inline(s.get("cta", "Full write-up on my blog"))}</h2>'
                 f'<p class="url">{url_html(s.get("url", meta.get("url", "")))}</p>')
        if s.get("text"):
            inner += f'<p class="lead">{inline(s["text"])}</p>'
        inner += f'<div class="big-lockup">{kit.lockup(meta["name"], meta["domain"], role)}</div>'
        foot = f'<div class="foot"><span class="meta">{esc(s.get("footer", ""))}</span><span class="pageno"></span></div>'
        if not s.get("footer"):
            foot = ""

    return f'<section class="slide {t}">{top}<div class="content">{inner}</div>{foot}</section>'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slides")
    ap.add_argument("--out", default=str(HERE.parent / "out"))
    ap.add_argument("--force", action="store_true", help="write files even if layout QA finds errors")
    ap.add_argument("--theme", choices=["dark", "light"], help="override meta.theme")
    ap.add_argument("--scale", type=float, default=1, help="PNG device scale (1 = 1080x1350)")
    a = ap.parse_args()

    src = Path(a.slides).resolve()
    doc = yaml.safe_load(src.read_text())
    meta = {"name": kit.DEFAULT_NAME, "domain": kit.DEFAULT_DOMAIN, "theme": "dark", **doc.get("meta", {})}
    meta["_src"] = str(src)
    if a.theme:
        meta["theme"] = a.theme
    slides = doc["slides"]
    n = len(slides)

    body = "".join(render_slide(s, i + 1, n, meta) for i, s in enumerate(slides))
    page = (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{esc(src.stem)}</title>'
            f'<style>{kit.tokens_css()}\n{(HERE / "slides.css").read_text()}</style></head>'
            f'<body class="theme-{esc(meta["theme"])}">{body}</body></html>')

    out = Path(a.out).resolve() / (src.stem + ("-" + a.theme if a.theme else ""))
    out.mkdir(parents=True, exist_ok=True)
    html_path = out / "slides.html"
    html_path.write_text(page)

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=a.scale)
        pg.goto(html_path.as_uri())
        pg.evaluate("document.fonts.ready")
        bad_fonts = pg.evaluate("[...document.fonts].filter(f => f.status !== 'loaded').map(f => f.family + ' ' + f.weight)")
        issues = pg.evaluate(kit.QA_JS, {
            "slideSel": ".slide", "minPx": 24,
            "orphanSel": ".hook, .title, .statement, .cta, .lead, .body",
            "headingSel": ".hook, .title, .statement, .cta",
        })
        for f in bad_fonts:
            issues.append({"slide": 0, "level": "warn", "msg": f"font not used/loaded: {f}"})
        for it in issues:
            print(f"[{it['level']}] slide {it['slide']}: {it['msg']}")
        errors = [x for x in issues if x["level"] == "error"]
        if errors and not a.force:
            b.close()
            raise SystemExit(f"{len(errors)} layout error(s); fix the slide file or pass --force")

        for old in out.glob("slide-*.png"):
            old.unlink()
        for i, el in enumerate(pg.locator(".slide").all(), 1):
            el.screenshot(path=str(out / f"slide-{i:02d}.png"))
        pg.emulate_media(media="print")
        pg.pdf(path=str(out / "carousel.pdf"), width="1080px", height="1350px", print_background=True,
               margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        b.close()

    alt = [f"Slide {i}: {s.get('alt', '').strip() or '(alt text missing)'}" for i, s in enumerate(slides, 1)]
    (out / "alt.txt").write_text("\n\n".join(alt) + "\n")
    missing = [i for i, s in enumerate(slides, 1) if not s.get("alt")]
    if missing:
        print(f"[warn] alt text missing on slides {missing}")
    print(f"ok: {out}/carousel.pdf + {n} PNGs + alt.txt")


if __name__ == "__main__":
    main()
