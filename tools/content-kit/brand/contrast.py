#!/usr/bin/env python3
"""Check WCAG 2.x contrast for every text/background pair the kit uses.

Usage: python3 brand/contrast.py            (prints a Markdown table, exits 1 on any failure)
AA: 4.5:1 for normal text, 3:1 for large text (>= 24px bold / 18.66px bold) and UI marks.
All kit text is >= 24px, but body/meta pairs are still held to 4.5:1.
"""
import sys


def lum(hex_):
    h = hex_.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


DARK = dict(bg="#0d0e12", surface="#15171e", term="#08090c", ink="#f1f3f9", text="#d6dae6",
            muted="#9aa2b8", accent="#7b95ff", accent_soft="#1c2447", good="#3ec77c",
            bad="#ff8a80", warn="#f0a15f", t_text="#d6dae6", t_muted="#8b93a7", line="#2a2f3c")
LIGHT = dict(bg="#f4f6fb", surface="#ffffff", ink="#1a202c", text="#2d3748", muted="#4a5568",
             accent="#1a40d8", accent_soft="#e6ebfc", good="#15803d", bad="#b42318", warn="#a8431a",
             line="#d5dbe6")

# (theme, fg, bg, need, use)
PAIRS = [
    ("dark", "ink", "bg", 4.5, "headings"),
    ("dark", "text", "bg", 4.5, "body"),
    ("dark", "muted", "bg", 4.5, "meta, captions, page no."),
    ("dark", "accent", "bg", 4.5, "accent text, URL"),
    ("dark", "ink", "accent_soft", 4.5, "chip label"),
    ("dark", "ink", "surface", 4.5, "card text"),
    ("dark", "muted", "surface", 4.5, "card meta"),
    ("dark", "t_text", "term", 4.5, "terminal text"),
    ("dark", "t_muted", "term", 4.5, "terminal comments"),
    ("dark", "accent", "term", 4.5, "terminal prompt"),
    ("dark", "good", "term", 4.5, "terminal PASS"),
    ("dark", "bad", "term", 4.5, "terminal FAIL"),
    ("dark", "warn", "term", 4.5, "terminal WARN"),
    ("dark", "good", "surface", 3.0, "diagram pass mark"),
    ("dark", "bad", "surface", 3.0, "diagram fail mark"),
    ("dark", "accent", "bg", 3.0, "chip border, arrows (non-text)"),
    ("light", "ink", "bg", 4.5, "headings"),
    ("light", "text", "bg", 4.5, "body"),
    ("light", "muted", "bg", 4.5, "meta, captions, page no."),
    ("light", "accent", "bg", 4.5, "accent text, URL"),
    ("light", "ink", "accent_soft", 4.5, "chip label"),
    ("light", "ink", "surface", 4.5, "card text"),
    ("light", "muted", "surface", 4.5, "card meta"),
    ("light", "good", "surface", 4.5, "pass label"),
    ("light", "bad", "surface", 4.5, "fail label"),
    ("light", "warn", "surface", 4.5, "warn label"),
    ("light", "accent", "bg", 3.0, "chip border, arrows (non-text)"),
]


def main():
    fails = 0
    print("| Theme | Foreground | Background | Ratio | Needs | Result | Used for |")
    print("|---|---|---|---|---|---|---|")
    for theme, fg, bg, need, use in PAIRS:
        pal = DARK if theme == "dark" else LIGHT
        fgc = pal[fg]
        bgc = pal.get(bg, DARK.get(bg))  # terminal colours are shared by both themes
        r = ratio(fgc, bgc)
        ok = r >= need
        fails += not ok
        print(f"| {theme} | `{fg}` {fgc} | `{bg}` {bgc} | {r:.2f}:1 | {need}:1 | {'AA pass' if ok else 'FAIL'} | {use} |")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
