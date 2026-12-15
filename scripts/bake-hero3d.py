"""Bakes the no-WebGL fallback for the hero object ("The Stack") from the real scene.

Usage (after `npm run build` and with `npx vite preview --port 4173` running):
  python3 scripts/bake-hero3d.py [http://localhost:4173/]
Needs Python Playwright (with Chromium), Pillow and NumPy. Writes public/images/hero3d/stack-{light,dark}.v1.webp (bump VERSION, and the name in hero3d/boot.js, when the look changes:
/images/* is served with immutable caching).

The scene is rendered at its rest pose (yaw 35 degrees, core at 60%, glow and shadow) with motion off,
over the card colour of each theme. Additive light cannot live in a plain alpha image, so each pixel is
converted to a colour and alpha that reproduce exactly the same result over that card colour; the
transparent area around the object holds the glow and contact shadow.
"""
import asyncio, io, sys
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/?gl=force'
VERSION = 'v1'  # cache-busting name: /images/* is immutable for a year
OUT = Path(__file__).resolve().parent.parent / 'public' / 'images' / 'hero3d'
MAX_BYTES = 30 * 1024
# Headless Chromium runs WebGL on SwiftShader, which a real visitor's browser would refuse via
# failIfMajorPerformanceCaveat; allow it here so the bake can render.
ALLOW_SOFTWARE_GL = """(() => { const g = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (t, o) { if (o) { o = Object.assign({}, o); delete o.failIfMajorPerformanceCaveat; } return g.call(this, t, o); }; })();"""
ISOLATE = """(card) => { const s = document.createElement('style');
s.textContent = `body * { visibility: hidden !important; } .h3d-canvas { visibility: visible !important; }
html, body { background: ${card} !important; } .bg-art { display: none !important; }`;
document.head.appendChild(s); }"""


def unblend(rgb, card):
    """Straight-alpha RGBA that gives `rgb` when composited over the solid `card` colour."""
    r, c = rgb.astype(np.float64) / 255, np.array(card, dtype=np.float64) / 255
    up = np.where(r > c, (r - c) / np.maximum(1 - c, 1e-6), 0)
    down = np.where(r < c, (c - r) / np.maximum(c, 1e-6), 0)
    a = np.clip(np.max(np.maximum(up, down), axis=2), 0, 1)
    safe = np.maximum(a, 1e-6)[..., None]
    x = np.clip((r - c * (1 - a[..., None])) / safe, 0, 1)
    x[a < 1 / 255] = 0
    return Image.fromarray(np.dstack([x * 255, a * 255]).round().astype(np.uint8), 'RGBA')


def blur(ch, r=3):
    n = int(3 * r + .5); k = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * r * r)); k /= k.sum()
    f = lambda v: np.convolve(np.pad(v, n, mode='edge'), k, 'valid')
    return np.apply_along_axis(f, 1, np.apply_along_axis(f, 0, ch))


def smooth_faint(img):
    """Colour is ill-defined where alpha is tiny; replace it there by an alpha-weighted blur so it compresses well."""
    A = np.asarray(img).astype(np.float64) / 255
    a, X = A[..., 3], A[..., :3]
    P = X * a[..., None]
    Xs = np.clip(np.dstack([blur(P[..., i]) for i in range(3)]) / np.maximum(blur(a), 1e-4)[..., None], 0, 1)
    w = np.clip((0.35 - a) / 0.35, 0, 1)[..., None]
    return Image.fromarray((np.dstack([X * (1 - w) + Xs * w, a]) * 255).round().astype(np.uint8), 'RGBA')


def solid_body(img, card):
    """Make the glass body opaque (its colour already includes the card behind it) so the alpha channel is
    simple and stays lossless; only the faint glow and shadow around it keep partial alpha. The image is
    shown only on the card of its own theme, so the result looks the same and compresses to a third."""
    A = np.asarray(img).astype(np.float64) / 255
    a0, c = A[..., 3], np.array(card, dtype=np.float64) / 255
    R = A[..., :3] * a0[..., None] + c * (1 - a0[..., None])
    m = (blur((a0 > 0.12).astype(np.float64), 4) > 0.5).astype(np.float64)
    a = np.maximum(a0, np.clip(blur(m, 1.2), 0, 1))
    X = np.clip((R - c * (1 - a[..., None])) / np.maximum(a, 1e-6)[..., None], 0, 1)
    return Image.fromarray((np.dstack([X, a]) * 255).round().astype(np.uint8), 'RGBA')


def save_small(img, path):
    for q in range(90, 40, -5):
        buf = io.BytesIO()
        img.save(buf, 'WEBP', quality=q, alpha_quality=100, method=6)
        if buf.tell() <= MAX_BYTES:
            path.write_bytes(buf.getvalue())
            return q, buf.tell()
    raise SystemExit(f'{path.name}: cannot fit in {MAX_BYTES} bytes (last {buf.tell()})')


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        for theme in ['light', 'dark']:
            ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=2, bypass_csp=True)
            pg = await ctx.new_page()
            await pg.add_init_script(ALLOW_SOFTWARE_GL)
            await pg.add_init_script(f"try{{localStorage.setItem('theme','{theme}');localStorage.setItem('motion','off')}}catch(e){{}}")
            await pg.goto(URL, wait_until='networkidle')
            await pg.wait_for_selector('.h3d.is-live', timeout=20000)
            card = await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--card').trim()")
            await pg.evaluate(ISOLATE, card)
            await pg.wait_for_timeout(1200)
            stage = pg.locator('.h3d-stage')
            await stage.evaluate('e => e.scrollIntoView({block: "center"})')
            await pg.wait_for_timeout(600)
            box = await stage.bounding_box()
            if round(box['width']) != 300:
                raise SystemExit(f'expected a 300px stage at 1440px, got {box["width"]}')
            shot = Image.open(io.BytesIO(await pg.screenshot(clip=box))).convert('RGB').resize((600, 600), Image.LANCZOS)
            rgb = tuple(int(card[i:i + 2], 16) for i in (1, 3, 5))
            img = solid_body(smooth_faint(unblend(np.asarray(shot), rgb)), rgb)
            q, n = save_small(img, OUT / f'stack-{theme}.{VERSION}.webp')
            print(f'stack-{theme}.{VERSION}.webp: 600x600, quality {q} (lossless alpha), {n / 1024:.1f} KB')
            await ctx.close()
        await b.close()

asyncio.run(main())
