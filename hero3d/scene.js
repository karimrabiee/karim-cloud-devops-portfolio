// "The Stack": eight frosted-glass slabs (one per Nimbus Store Terraform module) around a light core.
// Loaded lazily by boot.js, which hands over a canvas whose WebGL context already exists.
import { Renderer, Camera, Transform, Mesh, Program, Geometry } from 'ogl';
import { glassVert, glassFrag, coreFrag, quadVert, screenVert, glowFrag, shadowFrag, beamFrag } from './shaders.js';

const D2R = Math.PI / 180;
const N = 8, T = 0.13, GAP = 0.09, GAP_OPEN = 0.42, TWIST = 2.5 * D2R, REST_YAW = 35 * D2R;
const ELEV = 30 * D2R, FIT = 0.72;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const spring = (x) => { const c1 = 1.56, c3 = 2.56; x = clamp(x, 0, 1); return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const inOut = (x) => { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };

/* ---------- geometry ---------- */
function slab(gl, W = 1.6, H = T, R = 0.2, rb = 0.05, cs = 9, bs = 6) {
  const hw = W / 2 - rb, ir = R - rb, yc = H / 2 - rb, c = hw - ir;
  const ring = [];
  [[c, c], [-c, c], [-c, -c], [c, -c]].forEach(([cx, cz], q) => {
    for (let j = 0; j <= cs; j++) {
      const a = (q * 90 + (90 * j) / cs) * D2R, nx = Math.cos(a), nz = Math.sin(a);
      ring.push([cx + nx * ir, cz + nz * ir, nx, nz]);
    }
  });
  const prof = [];
  for (let k = 0; k <= bs; k++) prof.push([(90 - (90 * k) / bs) * D2R, yc]);
  for (let k = 0; k <= bs; k++) prof.push([(-90 * k) / bs * D2R, -yc]);
  const P = [], Nn = [], I = [], n = ring.length;
  prof.forEach(([th, y]) => ring.forEach(([x, z, nx, nz]) => {
    const co = Math.cos(th), si = Math.sin(th);
    P.push(x + nx * rb * co, y + rb * si, z + nz * rb * co); Nn.push(nx * co, si, nz * co);
  }));
  const top = P.length / 3; P.push(0, H / 2, 0); Nn.push(0, 1, 0);
  const bot = top + 1; P.push(0, -H / 2, 0); Nn.push(0, -1, 0);
  const tri = (a, b, d) => {
    // keep every triangle counter-clockwise as seen from outside, so face culling is reliable
    const v = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    const A = v(a), B = v(b), C = v(d);
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const nn = [Nn[a * 3] + Nn[b * 3] + Nn[d * 3], Nn[a * 3 + 1] + Nn[b * 3 + 1] + Nn[d * 3 + 1], Nn[a * 3 + 2] + Nn[b * 3 + 2] + Nn[d * 3 + 2]];
    if (cr[0] * nn[0] + cr[1] * nn[1] + cr[2] * nn[2] < 0) I.push(a, d, b); else I.push(a, b, d);
  };
  for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < n; i++) {
    const a = k * n + i, b = k * n + ((i + 1) % n), d = a + n, e = b + n;
    tri(a, b, d); tri(b, e, d);
  }
  const last = (prof.length - 1) * n;
  for (let i = 0; i < n; i++) { tri(top, i, (i + 1) % n); tri(bot, last + i, last + ((i + 1) % n)); }
  return new Geometry(gl, { position: { size: 3, data: new Float32Array(P) }, normal: { size: 3, data: new Float32Array(Nn) }, index: { data: new Uint16Array(I) } });
}

function capsule(gl, r, len, seg = 20, rs = 6) {
  const P = [], Nn = [], I = [], rows = [];
  for (let k = 0; k <= rs; k++) rows.push([-90 + (90 * k) / rs, -len / 2]);
  for (let k = 0; k <= rs; k++) rows.push([(90 * k) / rs, len / 2]);
  rows.forEach(([p, y0]) => {
    const a = p * D2R, cr = Math.cos(a), sr = Math.sin(a);
    for (let i = 0; i <= seg; i++) {
      const t = (i / seg) * Math.PI * 2, x = Math.cos(t), z = Math.sin(t);
      P.push(x * r * cr, y0 + r * sr, z * r * cr); Nn.push(x * cr, sr, z * cr);
    }
  });
  for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < seg; i++) {
    const a = k * (seg + 1) + i, b = a + 1, d = a + seg + 1, e = d + 1;
    I.push(a, d, b, b, d, e);
  }
  return new Geometry(gl, { position: { size: 3, data: new Float32Array(P) }, normal: { size: 3, data: new Float32Array(Nn) }, index: { data: new Uint16Array(I) } });
}

const quad = (gl) => new Geometry(gl, {
  position: { size: 3, data: new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]) },
  uv: { size: 2, data: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]) },
  index: { data: new Uint16Array([0, 1, 2, 1, 3, 2]) },
});

/* ---------- theme colours ---------- */
const rgb = (s) => {
  s = s.trim();
  if (s[0] === '#') {
    if (s.length === 4) s = '#' + [...s.slice(1)].map((c) => c + c).join('');
    return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  }
  const m = s.match(/[\d.]+/g) || [0, 0, 0];
  return m.slice(0, 3).map((v) => +v / 255);
};
const lerp3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function palette() {
  const root = document.documentElement, cs = getComputedStyle(root), v = (n) => rgb(cs.getPropertyValue(n));
  const dark = root.dataset.theme === 'dark' ? 1 : 0, rim = v('--blue'), card = v('--card'), base = v('--node-data');
  return {
    dark, base, rim, card, top: v('--peach'),
    glow: dark ? rim : rgb('#6f93ee'),
    sky: dark ? lerp3(base, [1, 1, 1], 0.55) : [1, 1, 1],
    floor: dark ? card : lerp3(card, rim, 0.1),
    shadow: dark ? [0, 0, 0] : rgb('#1b2a5e'),
    glowOp: dark ? 0.55 : 0.3, shadowOp: dark ? 0.45 : 0.16,
    alpha: dark ? 0.42 : 0.42, coreI: dark ? 1 : 0.85, add: dark ? 0.85 : 0,
  };
}

/* ---------- scene ---------- */
// Yield to the browser between the heavy setup steps (shader compiles, geometry), so none of them is a long task.
const tick = () => new Promise((r) => setTimeout(r, 0));

export default async function init(fig, canvas, gl, fallback) {
  const stage = fig.querySelector('.h3d-stage');
  const btn = fig.querySelector('.h3d-apply');
  const hint = fig.querySelector('.h3d-hint');
  const live = fig.querySelector('.h3d-live');
  const root = document.documentElement;
  const motionOn = () => root.dataset.motion !== 'off';

  let dpr = Math.min(devicePixelRatio || 1, 2);
  const renderer = new Renderer({ canvas, dpr, alpha: true, premultipliedAlpha: true, antialias: true });
  canvas.className = 'h3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  stage.appendChild(canvas);
  await tick();

  const camera = new Camera(gl, { fov: 30, near: 0.5, far: 40 });
  const scene = new Transform();
  const tilt = new Transform(); tilt.setParent(scene);
  const spin = new Transform(); spin.setParent(tilt);

  let pal = palette(), from = pal, to = pal, tweenStart = -1;
  const U = { base: [...pal.base], rim: [...pal.rim], core: [...pal.rim], sky: [...pal.sky], floor: [...pal.floor] };
  const keyDir = (() => { const k = [-0.55, 0.85, 0.45], l = Math.hypot(...k); return k.map((x) => x / l); })();
  const fillDir = [0.9, 0.1, 0.25];

  // two programs (inner faces first, then outer faces) shared by all slabs; per-slab values are set before each draw
  const glassProgram = (cullFace) => new Program(gl, {
    vertex: glassVert, fragment: glassFrag, transparent: true, depthWrite: false, cullFace,
    uniforms: {
      uBase: { value: [0, 0, 0] }, uRim: { value: U.rim }, uCore: { value: U.core }, uSky: { value: U.sky }, uFloor: { value: U.floor },
      uKeyDir: { value: keyDir }, uFillDir: { value: fillDir }, uAlpha: { value: 0.42 }, uBoost: { value: 0 }, uFlash: { value: 0 },
      uCoreI: { value: 0.6 }, uDark: { value: 0 }, uWarm: { value: 0 },
    },
  });
  const back = glassProgram(gl.FRONT);
  await tick();
  const front = glassProgram(gl.BACK);
  await tick();
  const geo = slab(gl);
  await tick();
  const slabs = [];
  for (let i = 0; i < N; i++) {
    const s = { i, boost: 0, flash: 0, base: [0, 0, 0], m: [] };
    [back, front].forEach((p, j) => {
      const m = new Mesh(gl, { geometry: geo, program: p, frustumCulled: false });
      m.setParent(spin); s.m.push(m);
      m.onBeforeRender(() => {
        const u = p.uniforms;
        u.uBase.value = s.base; u.uBoost.value = s.boost; u.uFlash.value = s.flash;
        u.uAlpha.value = cur.alpha * (j ? 1 : 0.55); u.uCoreI.value = cur.coreI * coreLevel; u.uDark.value = cur.dark; u.uWarm.value = s.i === N - 1 ? 1 : 0;
      });
    });
    slabs.push(s);
  }

  const stackH = N * T + (N - 1) * GAP;
  const core = new Mesh(gl, {
    geometry: capsule(gl, 0.08, stackH + 0.1), frustumCulled: false,
    program: new Program(gl, { vertex: glassVert, fragment: coreFrag, transparent: true, depthWrite: false, depthTest: false,
      uniforms: { uCore: { value: U.core }, uI: { value: 0.6 }, uPulse: { value: -9 }, uAdd: { value: 0 }, uOrigin: { value: [0, 0, 0] } } }),
  });
  core.setParent(spin);
  await tick();

  const q = quad(gl);
  const glow = new Mesh(gl, { geometry: q, frustumCulled: false,
    program: new Program(gl, { vertex: screenVert, fragment: glowFrag, transparent: true, depthWrite: false, depthTest: false, cullFace: false,
      uniforms: { uColor: { value: [...pal.glow] }, uOpacity: { value: 0.3 }, uAdd: { value: 0 }, uView: { value: [0, 0, 1] } } }) });
  await tick();
  const shadow = new Mesh(gl, { geometry: q, frustumCulled: false,
    program: new Program(gl, { vertex: quadVert, fragment: shadowFrag, transparent: true, depthWrite: false, depthTest: false, cullFace: false,
      uniforms: { uColor: { value: [...pal.shadow] }, uOpacity: { value: 0.16 } } }) });
  await tick();
  const beam = new Mesh(gl, { geometry: q, frustumCulled: false,
    program: new Program(gl, { vertex: quadVert, fragment: beamFrag, transparent: true, depthWrite: false, depthTest: false, cullFace: false,
      uniforms: { uColor: { value: U.core }, uI: { value: 0.6 }, uPulse: { value: -9 }, uAdd: { value: 0 } } }) });
  await tick();
  beam.setParent(tilt);
  beam.rotation.x = -ELEV;
  // draw order: shadow, glow, then the object
  shadow.setParent(scene); glow.setParent(scene);
  scene.children = [shadow, glow, tilt];
  tilt.children = [spin, beam];

  // camera: 30 degrees above the horizon, framed so the stack fills about 72% of the canvas height
  const dist = (aspect) => {
    const vh = (stackH * Math.cos(ELEV) + 2.2 * Math.sin(ELEV)) / FIT;
    const half = Math.tan(15 * D2R);
    return Math.max(vh / 2 / half, 2.3 / FIT / 2 / (half * Math.min(aspect, 1)));
  };
  const place = (aspect) => {
    const d = dist(aspect);
    camera.position.set(0, Math.sin(ELEV) * d, Math.cos(ELEV) * d);
    camera.lookAt([0, -0.04, 0]);
      };
  shadow.rotation.x = -Math.PI / 2;

  /* ---------- state ---------- */
  let cur = { ...pal };
  let visible = false, raf = 0, last = 0, t = 0, coreLevel = 0.6;
  let tiltT = [0, 0], tiltC = [0, 0];
  let dragYaw = 0, dragPitch = 0, smYaw = 0, smPitch = 0, vel = 0, lastTouch = -1e9, dragging = false;
  let applyAt = -1e9, pulseAt = -1e9, exploded = 0, pulseDur = 1.4;
  let frames = 0, acc = 0, prevRaf = 0, hotUntil = 0;

  const applyTween = (now) => {
    const k = tweenStart < 0 ? 1 : clamp((now - tweenStart) / 400, 0, 1);
    const e = inOut(k);
    for (const key of ['base', 'rim', 'card', 'top', 'glow', 'sky', 'floor', 'shadow']) cur[key] = lerp3(from[key], to[key], e);
    for (const key of ['dark', 'glowOp', 'shadowOp', 'alpha', 'coreI', 'add']) cur[key] = mix(from[key], to[key], e);
    U.rim.splice(0, 3, ...cur.rim); U.core.splice(0, 3, ...cur.rim); U.sky.splice(0, 3, ...cur.sky); U.floor.splice(0, 3, ...cur.floor);
    glow.program.uniforms.uColor.value = cur.glow; shadow.program.uniforms.uColor.value = cur.shadow;
    shadow.program.uniforms.uOpacity.value = cur.shadowOp;
    glow.program.uniforms.uAdd.value = cur.add * 0.8; core.program.uniforms.uAdd.value = cur.add;
    if (k >= 1) tweenStart = -1;
  };

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.dpr = dpr;
    renderer.setSize(w, h);
    camera.perspective({ aspect: w / h });
    glow.program.uniforms.uView.value = [w * dpr / 2, h * dpr / 2, Math.min(w, h) * dpr / 2];
    place(w / h);
    kick();
  };

  /* ---------- per-frame update ---------- */
  const update = (now, dt) => {
    const on = motionOn();
    if (on) t += dt;
    if (tweenStart >= 0) applyTween(now);

    // pointer tilt and drag
    const f = on ? 1 - Math.pow(1 - 0.06, dt * 60) : 1;
    tiltC[0] += (tiltT[0] - tiltC[0]) * f; tiltC[1] += (tiltT[1] - tiltC[1]) * f;
    if (!dragging && on) {
      if (Math.abs(vel) > 1e-4) { dragYaw += vel; vel *= Math.pow(0.92, dt * 60); }
      else vel = 0;
      if (now - lastTouch > 2000 && (dragYaw || dragPitch)) {
        const k = 1 - Math.pow(1 - 0.08, dt * 60);
        dragYaw -= dragYaw * k; dragPitch -= dragPitch * k;
        if (Math.abs(dragYaw) < 1e-4 && Math.abs(dragPitch) < 1e-4) dragYaw = dragPitch = 0;
      }
    }
    const sm = on ? 1 - Math.pow(1 - 0.25, dt * 60) : 1;
    smYaw += (dragYaw - smYaw) * sm; smPitch += (dragPitch - smPitch) * sm;

    const sway = on ? 8 * D2R * Math.sin((t / 14) * Math.PI * 2) : 0;
    const bob = on ? 0.04 * Math.sin((t / 6) * Math.PI * 2) : 0;
    spin.rotation.y = REST_YAW + sway + tiltC[0] + smYaw;
    tilt.rotation.x = tiltC[1] + smPitch;
    tilt.position.y = bob;

    // explode (apply)
    const ta = now - applyAt;
    const es = [];
    for (let i = 0; i < N; i++) {
      let e;
      if (!on) e = exploded;
      else {
        const open = spring((ta - i * 45) / 700);
        const close = 1 - inOut((ta - 2215 - (N - 1 - i) * 30) / 600);
        e = ta < 0 ? 0 : Math.min(open, close);
      }
      es.push(e);
    }
    const eAvg = es.reduce((a, b) => a + b, 0) / N;
    spin.scale.set(mix(1, 0.62, clamp(eAvg, 0, 1.1)));

    let y = 0; const ys = [0];
    for (let i = 1; i < N; i++) { y += T + mix(GAP, GAP_OPEN, es[i]); ys.push(y); }
    const mid = y / 2;

    // pulse: every 7 s, or once on apply; each slab brightens as it passes and decays over 300 ms
    const y0 = -mid - 0.25, y1 = mid + 0.25;
    let pt = -1;
    if (on) {
      const sinceApply = (now - pulseAt) / 1000;
      if (sinceApply >= 0 && sinceApply < pulseDur + 0.4) pt = sinceApply / pulseDur;
      else { const c = t % 7; if (c < 1.4 && t > 1.2) pt = c / 1.4; }
    }
    const pY = pt >= 0 ? mix(y0, y1, pt) : -99;
    core.program.uniforms.uPulse.value = pY;
    core.program.uniforms.uI.value = coreLevel * cur.coreI;
    // the beam quad spans the stack; map the pulse into its -1..1 space
    const bh = (y1 - y0) / 2 * spin.scale[0];
    beam.scale.set(0.9, bh, 1);
    beam.program.uniforms.uPulse.value = pY > -90 ? (pY * spin.scale[0]) / bh : -9;
    beam.program.uniforms.uI.value = coreLevel * cur.coreI * (cur.dark ? 0.75 : 0.55);
    beam.program.uniforms.uAdd.value = cur.add;
    core.scale.set(1, (y1 - y0 - 0.3) / (stackH + 0.26), 1);
    const speed = (y1 - y0) / pulseDur;

    const zs = [];
    slabs.forEach((s, i) => {
      const sy = ys[i] - mid;
      s.m.forEach((m) => { m.position.y = sy; m.rotation.y = i * TWIST * (1 + es[i] * 1.6); });
      let b = 0;
      if (pY > -90) {
        const d = pY - sy;
        b = d < 0 ? Math.exp(-((d / 0.1) ** 2)) : Math.max(0, 1 - d / speed / 0.3) ** 2;
      }
      s.boost = 0.6 * b;
      const isTop = i === N - 1;
      s.flash = isTop && now - pulseAt < (pulseDur + 0.6) * 1000 ? b * 1.2 : 0;
      s.base = isTop ? cur.top : cur.base;
    });
    shadow.position.y = -mid * spin.scale[0] - 0.16 + bob * 0.3;
    const ss = (cur.dark ? 1.7 : 2.1) * mix(1, 0.8, clamp(eAvg, 0, 1)); shadow.scale.set(ss, ss, 1);
    glow.program.uniforms.uOpacity.value = cur.glowOp * (on ? 1 + 0.08 * Math.sin((t / 6) * Math.PI * 2) : 1);

    // back-to-front: sort slabs by distance to the camera
    scene.updateMatrixWorld();
    slabs.forEach((s) => {
      const m = s.m[0].worldMatrix, c = camera.position;
      zs[s.i] = Math.hypot(m[12] - c[0], m[13] - c[1], m[14] - c[2]);
    });
    const order = slabs.slice().sort((a, b) => zs[b.i] - zs[a.i]);
    // inner faces of every slab, then the light core, then the outer faces: the core reads as inside the glass
    spin.children = [...order.map((s) => s.m[0]), core, ...order.map((s) => s.m[1])];

    const busy = on || dragging || tweenStart >= 0 || Math.abs(dragYaw - smYaw) > 1e-4;
    return busy;
  };

  const render = () => renderer.render({ scene, camera, sort: false, frustumCull: false, update: true });

  let first = true;
  // Full frame rate while the visitor interacts (drag, apply, tilt, theme tween); 30 fps for the idle drift.
  const hot = (now) => !motionOn() || dragging || tweenStart >= 0 || now < hotUntil || now - lastTouch < 3500 || Math.abs(vel) > 1e-4;
  const frame = (now) => {
    raf = 0;
    const iv = prevRaf ? now - prevRaf : 1000 / 60;
    prevRaf = now;
    if (!first && last && !hot(now) && now - last < 1000 / 30 - 4) { kick(); return; }
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    last = now;
    const more = update(now, dt);
    render();
    if (first) {
      first = false;
      fig.classList.add('is-live');
      btn.hidden = false;
      fig.dispatchEvent(new CustomEvent('hero3d:ready', { bubbles: true }));
    }
    // adaptive quality: drop to DPR 1 if the average frame over 60 frames is slower than 22 ms
    // (measured on the display's frame interval, so the 30 fps idle cap does not count as slow)
    if (more && dpr > 1) {
      acc += Math.min(iv, 100) / 1000; frames++;
      if (frames === 60) { if (acc / 60 > 0.022) { dpr = 1; resize(); } frames = 0; acc = 0; }
    }
    if (more) kick(); else last = prevRaf = 0;
  };
  function kick() {
    if (!raf && visible && !document.hidden && !lost) raf = requestAnimationFrame(frame);
  }

  /* ---------- interaction ---------- */
  const fine = matchMedia('(pointer: fine)');
  const main = fig.closest('.main') || document.body;
  main.addEventListener('pointermove', (e) => {
    if (!fine.matches || e.pointerType !== 'mouse' || !motionOn()) return;
    const r = main.getBoundingClientRect();
    tiltT[0] = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1) * 10 * D2R;
    tiltT[1] = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1) * 6 * D2R;
    hotUntil = performance.now() + 1200;
    kick();
  });
  main.addEventListener('pointerleave', () => { tiltT = [0, 0]; hotUntil = performance.now() + 1500; kick(); });

  let px = 0, py = 0, sx = 0, sy = 0, moved = false, pid = null;
  const P15 = 15 * D2R;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    pid = e.pointerId; sx = px = e.clientX; sy = py = e.clientY; moved = false; dragging = true; vel = 0;
    stage.setPointerCapture?.(pid);
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;
    if (!moved) { moved = true; fig.classList.add('is-dragging'); }
    const dx = e.clientX - px, dy = e.clientY - py;
    px = e.clientX; py = e.clientY;
    dragYaw += dx * 0.01; vel = dx * 0.01;
    dragPitch = clamp(dragPitch + dy * 0.01, -P15, P15);
    lastTouch = performance.now();
    kick();
  });
  const end = (e, cancel) => {
    if (e.pointerId !== pid) return;
    pid = null; dragging = false; fig.classList.remove('is-dragging');
    lastTouch = performance.now();
    if (!moved && !cancel) apply();
    if (!motionOn()) vel = 0;
    kick();
  };
  stage.addEventListener('pointerup', (e) => end(e, false));
  stage.addEventListener('pointercancel', (e) => end(e, true));

  btn.addEventListener('click', () => apply());
  btn.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!k) return;
    e.preventDefault();
    dragYaw += k[0] * P15;
    dragPitch = clamp(dragPitch + k[1] * P15, -P15, P15);
    vel = 0; lastTouch = performance.now();
    kick();
  });
  addEventListener('hero3d:apply', () => apply(), true);

  const hintText = hint.textContent;
  let capTimer = 0;
  function apply() {
    const now = performance.now();
    const say = (msg) => { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 50); };
    if (motionOn()) {
      if (now - applyAt < 2900) return;
      applyAt = now; pulseAt = now + 80; pulseDur = 1.0; hotUntil = now + 3600;
    } else {
      exploded = exploded ? 0 : 1;
      if (!exploded) {
        // closing the stack: restore the hint and say so
        clearTimeout(capTimer);
        hint.textContent = hintText; fig.classList.remove('is-applied');
        say('Stack closed.');
        kick();
        return;
      }
    }
    hint.textContent = 'apply complete · 8 Terraform modules';
    fig.classList.add('is-applied');
    clearTimeout(capTimer);
    capTimer = setTimeout(() => { hint.textContent = hintText; fig.classList.remove('is-applied'); }, 2500);
    say('Exploded view: eight Terraform modules of Nimbus Store.');
    kick();
  }

  /* ---------- lifecycle ---------- */
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { last = 0; kick(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else { last = 0; kick(); } });
  new MutationObserver(() => {
    from = { ...cur }; to = palette(); tweenStart = performance.now();
    if (!motionOn()) { tiltT = [0, 0]; tiltC = [0, 0]; vel = 0; }
    else if (exploded) { exploded = 0; hint.textContent = hintText; fig.classList.remove('is-applied'); }
    kick();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
  new ResizeObserver(resize).observe(stage);

  let lost = false;
  canvas.addEventListener('webglcontextlost', () => { lost = true; if (raf) cancelAnimationFrame(raf); raf = 0; canvas.remove(); fallback(fig); });

  applyTween(performance.now());
  resize();
  visible = true; kick(); // first frame, even before the observer reports
}
