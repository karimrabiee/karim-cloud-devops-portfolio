// Boots "The Stack" hero object. Waits for the page to settle (window load + 1.5 s idle, or the first
// pointer, scroll or key input) and for the slot to be near the viewport, then checks for a GPU and loads
// the scene chunk. Software renderers (SwiftShader, llvmpipe...) get the baked image instead: they cannot
// draw the glass smoothly. `?gl=force` skips that check, for testing on machines without a GPU.
const fig = document.querySelector('[data-hero3d]');
const force = /[?&]gl=force(&|$)/.test(location.search);

const fallback = (f) => {
  if (f.querySelector('.h3d-img')) return;
  const base = document.documentElement.dataset.root || '';
  ['light', 'dark'].forEach((t) => {
    const img = new Image(600, 600);
    img.className = 'h3d-img h3d-img-' + t;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = base + 'images/hero3d/stack-' + t + '.v1.webp';
    f.querySelector('.h3d-stage').appendChild(img);
  });
  f.classList.add('is-static');
  f.querySelector('.h3d-apply').hidden = true;
};

const go = () => {
  const canvas = document.createElement('canvas');
  const o = { alpha: true, premultipliedAlpha: true, antialias: true, failIfMajorPerformanceCaveat: !force };
  let gl = null;
  try { gl = canvas.getContext('webgl2', o) || canvas.getContext('webgl', o); } catch (e) { /* no WebGL */ }
  if (gl && !force) {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    if (/SwiftShader|llvmpipe|softpipe|Software|Microsoft Basic Render/i.test(name || '')) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      gl = null;
    }
  }
  if (!gl) return fallback(fig);
  import('./scene.js').then((m) => m.default(fig, canvas, gl, fallback)).catch(() => fallback(fig));
};

if (fig) {
  let settled = false, near = false, started = false;
  const ev = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart', 'wheel'];
  const maybe = () => { if (settled && near && !started) { started = true; go(); } };
  const settle = () => {
    if (settled) return;
    settled = true;
    ev.forEach((e) => removeEventListener(e, settle, true));
    maybe();
  };
  ev.forEach((e) => addEventListener(e, settle, { capture: true, passive: true }));
  const idle = () => setTimeout(() => (window.requestIdleCallback || ((f) => setTimeout(f, 50)))(settle, { timeout: 2000 }), 1500);
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    near = true;
    maybe();
  }, { rootMargin: '200px' });
  io.observe(fig);
}
