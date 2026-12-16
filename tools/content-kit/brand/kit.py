"""Shared helpers for the carousel and OG generators (no third-party deps except PyYAML + Playwright)."""
import html
import re
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
FONTS = KIT / "fonts"
LOGO = KIT / "brand" / "logo-mark.svg"

DEFAULT_NAME = "Karim Rabie"
DEFAULT_DOMAIN = "karim-cloud-devops-portfolio.pages.dev"  # placeholder until a custom domain exists

SERIES = {
    # key: (chip text, data-series marker)
    "incivra-log": "INCIVRA Log",
    "broke-fixed": "Broke & Fixed",
    "trick": "Trick",            # rendered as "Trick · <Tool>"
    "why-i-chose": "Why I Chose",
    "field-notes": "Field Notes",
    "learning-log": "Learning Log",
}


def tokens_css():
    css = (KIT / "brand" / "tokens.css").read_text()
    return css.replace("../fonts/", FONTS.as_uri() + "/")


def esc(s):
    return html.escape(str(s), quote=False)


def inline(s):
    """Tiny inline Markdown: `code`, **bold**, ==accent==. Everything else is escaped."""
    parts = re.split(r"(`[^`]+`)", str(s))
    out = []
    for part in parts:
        if part.startswith("`") and part.endswith("`") and len(part) > 1:
            out.append(f"<code>{esc(part[1:-1])}</code>")
        else:
            t = re.sub(r"(\w)'(\w)", "\\1\u2019\\2", part)       # don't -> don’t
            t = re.sub(r'"([^"]+)"', "\u201c\\1\u201d", t)            # "x" -> “x”
            out.append(esc(t))
    s = "".join(out)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"==([^=]+)==", r'<span class="hl">\1</span>', s)
    return s


def chip(series, number=None, tool=None):
    label = SERIES.get(series, series)
    if series == "trick" and tool:
        label = f"Trick · {tool}"
    if number not in (None, ""):
        label += f" #{number}"
    return f'<span class="chip" data-series="{esc(series)}">{esc(label)}</span>'


def lockup(name=DEFAULT_NAME, domain=DEFAULT_DOMAIN, extra=""):
    return (f'<div class="lockup"><img src="{LOGO.as_uri()}" alt="">'
            f'<div><div class="name">{esc(name)}</div><div class="domain">{esc(domain)}</div>{extra}</div></div>')


def term_line(line):
    """Terminal line markup. `$ ` = prompt, `# ` = comment, {ok:..} {err:..} {wrn:..} {c:..} spans."""
    if line.startswith("# "):
        return f'<span class="c">{esc(line)}</span>'
    out = esc(line)
    if line.startswith("$ "):
        out = '<span class="p">$</span>' + out[1:]
    out = re.sub(r"\{(ok|err|wrn|c|p):([^}]*)\}", r'<span class="\1">\2</span>', out)
    return out


# Layout QA run inside the page. Returns a list of {slide, level, msg}.
QA_JS = r"""
(opts) => {
  const out = [];
  const slides = [...document.querySelectorAll(opts.slideSel)];
  slides.forEach((s, i) => {
    const n = i + 1;
    const sr = s.getBoundingClientRect();
    const cs = getComputedStyle(s);
    const safe = { l: sr.left + parseFloat(cs.paddingLeft) - 1, r: sr.right - parseFloat(cs.paddingRight) + 1,
                   t: sr.top + parseFloat(cs.paddingTop) - 1, b: sr.bottom - parseFloat(cs.paddingBottom) + 1 };
    // 1. everything inside the safe area
    s.querySelectorAll('*').forEach(el => {
      if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (r.left < safe.l || r.right > safe.r || r.top < safe.t || r.bottom > safe.b)
        out.push({slide: n, level: 'error', msg: `outside safe area: <${el.tagName.toLowerCase()} class="${el.className.baseVal ?? el.className}"> ${Math.round(r.left-sr.left)},${Math.round(r.top-sr.top)} ${Math.round(r.width)}x${Math.round(r.height)}`});
    });
    // 2. clipped boxes
    s.querySelectorAll('pre, .content, .url, .title-box').forEach(el => {
      if (el.scrollWidth > el.clientWidth + 1) out.push({slide: n, level: 'error', msg: `horizontal overflow in .${el.className || el.tagName}: ${el.scrollWidth} > ${el.clientWidth}`});
      if (el.scrollHeight > el.clientHeight + 1) out.push({slide: n, level: 'error', msg: `vertical overflow in .${el.className || el.tagName}: ${el.scrollHeight} > ${el.clientHeight}`});
    });
    // 3. minimum type size (HTML text and SVG text at rendered scale)
    s.querySelectorAll('*').forEach(el => {
      const hasText = [...el.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
      if (!hasText || ['title','desc','style','script'].includes(el.tagName.toLowerCase())) return;
      const br = el.getBoundingClientRect(); if (!br.width || !br.height) return;
      let px = parseFloat(getComputedStyle(el).fontSize);
      const svg = el.closest('svg');
      if (svg && svg.getScreenCTM()) px *= svg.getScreenCTM().a;
      if (px < opts.minPx - 0.5) out.push({slide: n, level: 'error', msg: `text below ${opts.minPx}px (${px.toFixed(1)}px): "${el.textContent.trim().slice(0, 40)}"`});
    });
    // 4. orphans: a single word alone on the last line
    s.querySelectorAll(opts.orphanSel).forEach(el => {
      const words = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walk.nextNode())) {
        const re = /\S+/g; let m;
        while ((m = re.exec(node.textContent))) {
          const rg = document.createRange(); rg.setStart(node, m.index); rg.setEnd(node, m.index + m[0].length);
          const rr = rg.getClientRects(); if (rr.length) { const q = rr[rr.length - 1]; words.push({w: m[0], mid: (q.top + q.bottom) / 2}); }
        }
      }
      if (words.length < 3) return;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 40;
      let line = 0, ref = words[0].mid;
      words.forEach(w => { if (w.mid - ref > lh / 2) { line++; ref = w.mid; } w.line = line; });
      if (line < 1) return;
      const last = words.filter(w => w.line === line);
      if (last.length === 1) {
        const heading = el.matches(opts.headingSel);
        out.push({slide: n, level: heading ? 'error' : 'warn', msg: `orphan word "${last[0].w}" in .${el.className}`});
      }
    });
  });
  return out;
}
"""
