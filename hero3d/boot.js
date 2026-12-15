// Boots "The Stack" hero object: waits until the slot is near the viewport and the browser is idle,
// checks for WebGL, then loads the scene chunk. Without WebGL it shows the baked image instead.
const fig = document.querySelector('[data-hero3d]');

const fallback = (f) => {
  if (f.querySelector('.h3d-img')) return;
  const base = document.documentElement.dataset.root || '';
  ['light', 'dark'].forEach((t) => {
    const img = new Image(600, 600);
    img.className = 'h3d-img h3d-img-' + t;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = base + 'images/hero3d/stack-' + t + '.webp';
    f.querySelector('.h3d-stage').appendChild(img);
  });
  f.classList.add('is-static');
  f.querySelector('.h3d-apply').hidden = true;
};

const go = () => {
  const canvas = document.createElement('canvas');
  const o = { alpha: true, premultipliedAlpha: true, antialias: true, failIfMajorPerformanceCaveat: true };
  let gl = null;
  try { gl = canvas.getContext('webgl2', o) || canvas.getContext('webgl', o); } catch (e) { /* no WebGL */ }
  if (!gl) return fallback(fig);
  import('./scene.js').then((m) => m.default(fig, canvas, gl, fallback)).catch(() => fallback(fig));
};

if (fig) {
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(go, { timeout: 2000 });
  }, { rootMargin: '200px' });
  io.observe(fig);
}
