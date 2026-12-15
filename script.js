/* Karim Rabie portfolio: small, dependency-free behaviour.
   Every feature checks that its elements exist, so each page only runs what it uses. */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const root = document.documentElement;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage can be blocked */ } },
};
const motionOn = () => root.dataset.motion !== 'off';
const ROOT = root.dataset.root || '';

/* ---------- theme ---------- */
const themeButtons = $$('.theme-btn');
function syncTheme() {
  const dark = root.dataset.theme === 'dark';
  themeButtons.forEach((b) => {
    b.setAttribute('aria-label', dark ? 'Dark theme, switch to light' : 'Light theme, switch to dark');
    const t = $('.theme-label', b); if (t) t.textContent = dark ? 'Dark' : 'Light';
  });
  $$('meta[name="theme-color"]').forEach((m) => { m.content = dark ? '#0d0e12' : '#f4f6fb'; });
}
function applyTheme() {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  store.set('theme', root.dataset.theme);
  syncTheme();
}
/* the whole page crossfades between themes (240ms) where view transitions exist and motion is on */
function toggleTheme() {
  if (!document.startViewTransition || !motionOn()) { applyTheme(); return; }
  root.classList.add('vt-theme');
  const vt = document.startViewTransition(applyTheme);
  vt.finished.finally(() => root.classList.remove('vt-theme'));
}
themeButtons.forEach((b) => b.addEventListener('click', toggleTheme));
syncTheme();
const themeButton = { click: toggleTheme };

/* ---------- follow prefers-reduced-motion live, unless the visitor chose a motion setting ---------- */
const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
reduceQuery.addEventListener?.('change', (e) => {
  if (store.get('motion')) return;
  root.dataset.motion = e.matches ? 'off' : 'on';
  window.dispatchEvent(new Event('motionchange'));
});

/* ---------- phone: "More" sheet ---------- */
const sheet = $('#more-sheet');
const moreBtn = $('.bn-more');
if (sheet && moreBtn) {
  const setSheet = (open) => {
    sheet.classList.toggle('open', open);
    moreBtn.setAttribute('aria-expanded', String(open));
    if (open) $('a, button', sheet)?.focus(); else moreBtn.focus();
  };
  moreBtn.addEventListener('click', () => setSheet(!sheet.classList.contains('open')));
  $('.sheet-bg', sheet)?.addEventListener('click', () => setSheet(false));
  sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') setSheet(false); });
  $$('a, button', sheet).forEach((el) => el.addEventListener('click', () => { if (el.matches('a')) sheet.classList.remove('open'); else setSheet(false); }));
}

/* ---------- back to top ---------- */
const toTop = $('.to-top');
if (toTop) {
  const onScroll = () => toTop.classList.toggle('show', window.scrollY > 700);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: motionOn() ? 'smooth' : 'auto' }));
}

/* ---------- segmented section tabs: sticky, highlight the section in view ---------- */
$$('.seg[data-spy]').forEach((seg) => {
  const links = $$('a[href^="#"]', seg);
  const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  const mark = (id) => links.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + id)));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) mark(e.target.id); });
  }, { rootMargin: '-18% 0px -70% 0px' });
  targets.forEach((t) => io.observe(t));
  if (links[0]) links[0].setAttribute('aria-current', 'true');
  links.forEach((a) => a.addEventListener('click', (e) => {
    const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
    e.preventDefault(); t.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto', block: 'start' });
    history.replaceState(null, '', a.getAttribute('href')); mark(t.id);
  }));
});

/* ---------- gentle prefetch so page changes feel instant ---------- */
const prefetched = new Set();
function prefetch(url) {
  if (!url || prefetched.has(url) || /^(mailto:|tel:|#)/.test(url)) return;
  const u = new URL(url, location.href);
  if (u.origin !== location.origin || u.pathname === location.pathname || /\.(pdf|png|webp|svg|jpe?g)$/i.test(u.pathname)) return;
  prefetched.add(url);
  const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.href; document.head.append(l);
}
const nav = navigator.connection;
if (!(nav && (nav.saveData || /2g/.test(nav.effectiveType || '')))) {
  $$('.side nav a, .bottom-nav a').forEach((a) => {
    a.addEventListener('pointerenter', () => prefetch(a.href), { passive: true });
    a.addEventListener('touchstart', () => prefetch(a.href), { passive: true });
  });
  (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => $$('.side nav a').slice(0, 4).forEach((a) => prefetch(a.href)));
}

/* ---------- diagrams: draw in once, run packets only while visible ---------- */
const svgs = $$('svg.anim');
const inView = new WeakSet();
const entered = new WeakSet();
const syncSvg = (svg) => {
  if (!svg.pauseAnimations) return;
  if (motionOn() && inView.has(svg)) svg.unpauseAnimations(); else svg.pauseAnimations();
};
svgs.forEach((svg) => svg.pauseAnimations?.());
const svgObserver = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) {
      inView.add(target);
      if (!entered.has(target)) { entered.add(target); target.classList.add('is-in'); }
    } else inView.delete(target);
    syncSvg(target);
  });
}, { threshold: 0.2 });
svgs.forEach((svg) => svgObserver.observe(svg));

/* ---------- motion switch (also respects prefers-reduced-motion through theme-init.js) ---------- */
const motionButton = $('.motion-toggle');
const motionLabel = $('.motion-label');
function syncMotionUi() {
  const off = !motionOn();
  motionButton?.setAttribute('aria-pressed', String(off));
  if (motionLabel) motionLabel.textContent = off ? 'Play motion' : 'Pause motion';
  svgs.forEach(syncSvg);
}
addEventListener('motionchange', () => { syncMotionUi(); pipeline.sync(); });
motionButton?.addEventListener('click', () => {
  root.dataset.motion = motionOn() ? 'off' : 'on';
  store.set('motion', root.dataset.motion);
  syncMotionUi(); pipeline.sync();
});
syncMotionUi();

/* highlight layers on the Nimbus diagram */
$$('figure[data-layers]').forEach((fig) => {
  const buttons = $$('.chip', fig);
  buttons.forEach((btn) => btn.addEventListener('click', () => {
    fig.dataset.focus = btn.dataset.focus;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  }));
});

/* ---------- typed tool line in the hero ---------- */
const typed = $('#typed-words');
if (typed) {
  const words = ['Terraform', 'GitHub Actions', 'AWS', 'IAM OIDC', 'Linux and networking'];
  let w = 0, i = 0, deleting = false, timer = 0;
  const step = () => {
    if (!motionOn()) { typed.textContent = words.join(', '); return; }
    const word = words[w];
    i += deleting ? -1 : 1;
    typed.textContent = word.slice(0, i);
    let delay = deleting ? 45 : 85;
    if (!deleting && i === word.length) { deleting = true; delay = 1500; }
    else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
    timer = setTimeout(step, delay);
  };
  const restart = () => { clearTimeout(timer); step(); };
  step();
  new MutationObserver(restart).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
}

/* ---------- counters ---------- */
function countUp(el) {
  const target = Number(el.dataset.count); const suffix = el.dataset.suffix || '';
  if (!motionOn() || target === 0) { el.textContent = target + suffix; return; }
  const duration = 1000; let start; el.textContent = '0' + suffix;
  requestAnimationFrame(function frame(now) {
    start ??= now;
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - (1 - p) ** 3)) + suffix;
    if (p < 1) requestAnimationFrame(frame);
  });
}
const counterRoot = $('.ledger') || $('.stats');
if (counterRoot) {
  new IntersectionObserver((entries, obs) => {
    entries.forEach((e) => { if (e.isIntersecting) { $$('[data-count]', counterRoot).forEach(countUp); obs.disconnect(); } });
  }, { threshold: 0.3 }).observe(counterRoot);
}

/* ---------- deployment walkthrough ---------- */
const pipeline = (() => {
  const list = $('#pipeline');
  if (!list) return { sync() {} };
  const steps = $$('.step', list);
  const readout = $('#pipeline-readout');
  const replayBtn = $('#pipeline-replay');
  const notes = [
    'A push or pull request starts CI: ruff, pytest, terraform validate and Checkov, with no AWS credentials.',
    'A person starts the deploy workflow by hand.',
    'The workflow assumes an AWS role through OIDC. No stored keys.',
    'terraform plan shows what would change.',
    'A manual approval in a GitHub Environment lets the deploy continue.',
    'terraform apply runs the saved plan.',
    'A smoke test checks /health and /ready.',
  ];
  const finalNote = 'All seven steps passed. In my dev environment: 2 of 2 targets healthy across two zones.';
  let timer = 0, running = false, visible = false, finished = false;

  const measure = () => {
    const first = $('.dot-n', steps[0]); const last = $('.dot-n', steps[steps.length - 1]);
    if (!first || !last) return;
    const a = first.getBoundingClientRect(); const b = last.getBoundingClientRect();
    list.style.setProperty('--track-x', Math.round(b.left + b.width / 2 - a.left - a.width / 2) + 'px');
    list.style.setProperty('--track-y', Math.round(b.top + b.height / 2 - a.top - a.height / 2) + 'px');
  };
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(list);
  const paint = (index) => {
    steps.forEach((s, i) => { s.dataset.state = i < index ? 'done' : i === index ? 'active' : 'pending'; });
    list.style.setProperty('--p', String(Math.min(Math.max(index, 0), steps.length - 1) / (steps.length - 1)));
  };
  const say = (text) => { readout.textContent = text; };
  const showFinished = () => {
    paint(steps.length); list.style.setProperty('--p', '1'); list.dataset.running = 'false'; say(finalNote); finished = true; running = false;
  };
  function stop() { clearTimeout(timer); running = false; list.dataset.running = 'false'; }
  function run(loop) {
    stop(); finished = false; running = true; list.dataset.running = 'true';
    let i = 0;
    const tick = () => {
      if (i >= steps.length) {
        showFinished();
        if (loop && motionOn() && visible) timer = setTimeout(() => run(true), 5200);
        return;
      }
      paint(i); say(notes[i]); i += 1;
      timer = setTimeout(tick, 1400);
    };
    tick();
  }
  replayBtn?.addEventListener('click', () => run(false));
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && !running && !finished) { motionOn() ? run(true) : showFinished(); }
    if (!visible && running) stop();
    if (visible && finished && motionOn() && !running) timer = setTimeout(() => run(true), 3000);
  }, { threshold: 0.4 }).observe(list);
  return {
    sync() {
      if (!motionOn()) { stop(); showFinished(); }
      else if (visible && !running) run(true);
    },
  };
})();

/* ---------- toast + copy email ---------- */
const toastEl = $('#toast');
let toastTimer = 0;
function toast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}
const copyBtn = $('#copy-email');
const copyStatus = $('#copy-status');
const EMAIL = copyBtn?.dataset.email || 'kareemrabie2020@gmail.com';
async function copyEmail() {
  let message;
  try { await navigator.clipboard.writeText(EMAIL); message = 'Copied ' + EMAIL; }
  catch { message = 'Could not copy automatically. The address is ' + EMAIL; }
  if (copyStatus) { copyStatus.textContent = message; setTimeout(() => { copyStatus.textContent = ''; }, 4000); }
  toast(message);
}
copyBtn?.addEventListener('click', copyEmail);

/* ---------- tabs (diagram switcher) ---------- */
$$('.tabs').forEach((tabs) => {
  const list = $$('[role="tab"]', tabs);
  const select = (tab, focus) => {
    list.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  list.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); select(list[(i + step + list.length) % list.length], true); }
      else if (e.key === 'Home') { e.preventDefault(); select(list[0], true); }
      else if (e.key === 'End') { e.preventDefault(); select(list[list.length - 1], true); }
    });
  });
});

/* ---------- image lightbox with zoom and drag ---------- */
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const lightbox = $('#lightbox');
if (lightbox) {
  const stage = $('.lb-stage', lightbox);
  const img = $('#lb-img');
  const titleEl = $('#lb-title');
  const openLink = $('#lb-open');
  let scale = 1, fitWidth = 0, opener = null;
  const paint = () => { img.style.width = Math.round(fitWidth * scale) + 'px'; };
  const fit = () => {
    if (!img.naturalWidth) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    fitWidth = Math.max(280, Math.min(stage.clientWidth, stage.clientHeight * ratio));
    scale = 1; paint(); stage.scrollTo(0, 0);
  };
  const zoom = (factor) => {
    const before = { x: stage.scrollLeft + stage.clientWidth / 2, y: stage.scrollTop + stage.clientHeight / 2, w: img.clientWidth };
    scale = Math.min(5, Math.max(1, scale * factor)); paint();
    const k = img.clientWidth / before.w;
    stage.scrollTo(before.x * k - stage.clientWidth / 2, before.y * k - stage.clientHeight / 2);
  };
  $$('.img-open, [data-lightbox]').forEach((btn) => btn.addEventListener('click', () => {
    opener = btn;
    titleEl.textContent = btn.dataset.title;
    openLink.href = btn.dataset.full;
    img.alt = btn.dataset.alt || $('img', btn)?.alt || '';
    img.onload = fit;
    img.src = btn.dataset.full;
    lightbox.showModal();
    requestAnimationFrame(fit);
  }));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.hasAttribute('data-close')) lightbox.close();
    const z = e.target.dataset?.zoom;
    if (z === 'in') zoom(1.5); else if (z === 'out') zoom(1 / 1.5); else if (z === 'fit') fit();
  });
  lightbox.addEventListener('close', () => { opener?.focus(); img.src = PIXEL; });
  addEventListener('resize', () => { if (lightbox.open) fit(); });
  lightbox.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') zoom(1.5);
    else if (e.key === '-') zoom(1 / 1.5);
    else if (e.key === '0') fit();
  });
  /* drag to pan when zoomed in */
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (scale === 1 || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, l: stage.scrollLeft, t: stage.scrollTop };
    stage.setPointerCapture(e.pointerId); stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    stage.scrollLeft = drag.l - (e.clientX - drag.x); stage.scrollTop = drag.t - (e.clientY - drag.y);
  });
  const endDrag = () => { drag = null; stage.classList.remove('dragging'); };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
}

/* ---------- quick search (Ctrl/Cmd + K) ---------- */
const palette = $('#palette');
if (palette) {
  const input = $('#pal-input');
  const list = $('#pal-list');
  const CV = ROOT + 'Karim_Rabie_Junior_DevOps_Engineer_CV.pdf';
  const go = (path) => { location.href = ROOT + path; };
  const ext = (url) => () => window.open(url, '_blank', 'noopener');
  const commands = [
    ...[['About', ''], ['Portfolio', 'portfolio/'], ['Resume', 'resume/'], ['Journey', 'journey/'], ['Blog', 'blog/'], ['Contact', 'contact/'], ['Terminal', 'terminal/'], ['Infrastructure', 'infrastructure/'], ['Design system', 'design-system/']]
      .map(([label, path]) => ({ group: 'Page', label, run: () => go(path) })),
    { group: 'Project', label: 'Nimbus Store: diagrams and results', run: () => go('portfolio/#project-nimbus') },
    { group: 'Project', label: 'Image processing pipeline: diagrams', run: () => go('portfolio/#project-pipeline') },
    { group: 'Section', label: 'Skills and tools', run: () => go('resume/#tools') },
    { group: 'Section', label: 'Certifications', run: () => go('resume/#education') },
    { group: 'Section', label: 'How my deployments work', run: () => go('infrastructure/#workflow') },
    { group: 'Post', label: 'Console first, then Terraform', run: () => go('blog/console-before-terraform/') },
    { group: 'Post', label: 'GitHub Actions to AWS without access keys', run: () => go('blog/github-actions-oidc-aws/') },
    { group: 'Action', label: 'Download CV (PDF)', run: () => { const a = document.createElement('a'); a.href = CV; a.download = ''; document.body.append(a); a.click(); a.remove(); toast('Downloading the CV'); } },
    { group: 'Action', label: 'Copy email address', run: copyEmail },
    { group: 'Action', label: 'Switch color theme', run: () => toggleTheme() },
    ...($('.intro') ? [{ group: 'Action', label: 'Run terraform apply on the hero', run: applyHero }] : []),
    { group: 'Action', label: 'Pause or play motion', run: () => (motionButton ? motionButton.click() : toast('Motion controls are on the About and Infrastructure pages')) },
    { group: 'Repository', label: 'Nimbus Store (3-tier AWS app)', run: ext('https://github.com/karimrabiee/AWS-Secure-Scalable-Web-Application-Architecture') },
    { group: 'Repository', label: 'Secure image processing pipeline', run: ext('https://github.com/karimrabiee/global-secure-image-processing-pipeline') },
    { group: 'Repository', label: 'Secure enterprise network (CCNA)', run: ext('https://github.com/karimrabiee/Secure-Enterprise-Network-CCNA') },
    { group: 'Repository', label: 'Smart healthcare AI platform', run: ext('https://github.com/karimrabiee/smart-healthcare-ai-platform') },
    { group: 'Link', label: 'GitHub profile', run: ext('https://github.com/karimrabiee') },
    { group: 'Link', label: 'LinkedIn', run: ext('https://www.linkedin.com/in/karim-rabiee/') },
    { group: 'Link', label: 'Credly badges', run: ext('https://www.credly.com/users/karim.rabie') },
  ];
  let shown = [], active = 0;
  const render = () => {
    const q = input.value.trim().toLowerCase();
    shown = commands.filter((c) => !q || q.split(/\s+/).every((w) => (c.label + ' ' + c.group).toLowerCase().includes(w)));
    active = Math.min(active, Math.max(shown.length - 1, 0));
    list.replaceChildren(...(shown.length ? shown.map((c, i) => {
      const li = document.createElement('li');
      li.id = 'pal-' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(i === active));
      const a = document.createElement('span'); a.textContent = c.label;
      const g = document.createElement('small'); g.textContent = c.group;
      li.append(a, g);
      li.addEventListener('click', () => choose(i));
      li.addEventListener('mousemove', () => { if (active !== i) { active = i; mark(); } });
      return li;
    }) : (() => { const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'Nothing matches that.'; return [li]; })()));
    input.setAttribute('aria-activedescendant', shown.length ? 'pal-' + active : '');
  };
  const mark = () => {
    $$('#pal-list [role="option"]').forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
    input.setAttribute('aria-activedescendant', 'pal-' + active);
    document.getElementById('pal-' + active)?.scrollIntoView({ block: 'nearest' });
  };
  function choose(i) { const c = shown[i]; if (!c) return; palette.close(); setTimeout(c.run, 30); }
  const openPalette = () => { if (palette.open) return; input.value = ''; active = 0; render(); palette.showModal(); input.focus(); };
  input.addEventListener('input', () => { active = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(shown.length, 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(shown.length, 1); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
  });
  palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });
  $$('.search-btn').forEach((b) => b.addEventListener('click', openPalette));
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.open ? palette.close() : openPalette(); }
  });
}

/* ---------- terminal ---------- */
const termOut = $('#term-out');
if (termOut) {
  const form = $('#term-form');
  const input = $('#term-in');
  const history_ = [];
  let hIndex = 0;
  const outputs = {
    help: ['Commands: help, whoami, projects, blog, skills, certs, experience, contact, cv, ls, neofetch, date, theme, clear'],
    whoami: ['Karim Rabie Eladl, junior DevOps engineer in Mansoura, Egypt.', 'AWS Certified Solutions Architect – Associate and HashiCorp Certified: Terraform Associate.', 'Available for work and projects. Looking for junior DevOps, cloud and cloud operations roles in Egypt, Saudi Arabia, hybrid or remote. Open to relocation.'],
    projects: [
      'Nimbus Store: secure Multi-AZ 3-tier web app on AWS (Terraform, GitHub Actions, OIDC)',
      '  https://github.com/karimrabiee/AWS-Secure-Scalable-Web-Application-Architecture',
      'Secure image processing pipeline (Lambda, S3, SQS, DynamoDB, CloudFront)',
      '  https://github.com/karimrabiee/global-secure-image-processing-pipeline',
      'Secure enterprise network, CCNA lab (VLANs, OSPF, ACLs, NAT)',
      '  https://github.com/karimrabiee/Secure-Enterprise-Network-CCNA',
      'Smart healthcare AI platform, graduation project (Flask, TensorFlow)',
      '  https://github.com/karimrabiee/smart-healthcare-ai-platform',
    ],
    skills: ['Built in projects: Terraform, GitHub Actions, IAM OIDC, AWS (VPC, EC2, ALB, RDS, S3, Lambda, SQS, DynamoDB, CloudFront), WAF, KMS, Secrets Manager, CloudWatch, CloudTrail, Python, Bash.', 'Learned in courses and labs: Docker, Kubernetes fundamentals, Linux, Cisco networking.'],
    certs: ['AWS Certified Solutions Architect – Associate (SAA-C03), Sep 2026 to Sep 2029', '  https://www.credly.com/earner/earned/badge/1cdb1e21-054e-4958-8b5a-5cb115b66817', 'HashiCorp Certified: Terraform Associate (004), Sep 2026 to Sep 2028', '  https://www.credly.com/earner/earned/badge/8a81ca74-819c-4c95-953c-4701a9d97988'],
    experience: ['Freelance web developer and website operations, self-employed, Dec 2022 to present.', 'Six live Arabic (RTL) WordPress sites for clients in Riyadh and Jeddah: DNS, SSL renewal, backups and rollback.', 'No full-time DevOps role yet. The cloud projects are independent work.'],
    contact: ['Email: ' + EMAIL, 'LinkedIn: https://www.linkedin.com/in/karim-rabiee/', 'GitHub: https://github.com/karimrabiee'],
    blog: ['Console first, then Terraform', 'GitHub Actions to AWS without access keys', 'A WAF block count is not a measure of accuracy', 'Dev is single-AZ, prod is Multi-AZ', 'A serverless image pipeline', 'Read them at ' + new URL(ROOT + 'blog/', location.href).href],
    ls: ['projects/  certs/  courses/  blog/  resume.pdf  README.md', 'Try: projects, blog, certs, experience, neofetch'],
    date: [new Date().toString()],
    neofetch: [
      '        .--.          karim@cloud',
      '     .-(    ).        -----------',
      '    (___.__)__)       Role: Junior DevOps Engineer',
      '                      Location: Mansoura, Egypt',
      '   AWS | Terraform    Certs: AWS SAA, Terraform Associate',
      '   GitHub Actions     Projects: 4, with diagrams',
      '                      Shell: this page',
      '                      Status: open to work',
    ],
    sudo: ['karim is not in the sudoers file. This incident will be reported to nobody.'],
    cv: ['Download the CV: ' + new URL(ROOT + 'Karim_Rabie_Junior_DevOps_Engineer_CV.pdf', location.href).href],
  };
  const print = (lines, cls) => {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    lines.forEach((line, i) => {
      if (i) p.append(document.createElement('br'));
      line.split(/(https?:\/\/\S+)/).forEach((part) => {
        if (/^https?:\/\//.test(part)) {
          const a = document.createElement('a'); a.href = part; a.textContent = part;
          if (part.endsWith('.pdf')) a.download = ''; else { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          p.append(a);
        } else p.append(part);
      });
    });
    termOut.append(p);
    termOut.scrollTop = termOut.scrollHeight;
  };
  const run = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    print(['$ ' + raw.trim()], 'cmd');
    history_.push(raw.trim()); hIndex = history_.length;
    if (cmd === 'clear') { termOut.replaceChildren(); return; }
    if (cmd === 'theme') { themeButton?.click(); print(['Theme switched.']); return; }
    if (cmd.startsWith('sudo')) { print(outputs.sudo); return; }
    if (outputs[cmd]) { print(outputs[cmd]); return; }
    print(['command not found: ' + cmd + '. Type help for the list.'], 'dim');
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history_.length) { e.preventDefault(); hIndex = Math.max(0, hIndex - 1); input.value = history_[hIndex] || ''; }
    else if (e.key === 'ArrowDown' && history_.length) { e.preventDefault(); hIndex = Math.min(history_.length, hIndex + 1); input.value = history_[hIndex] || ''; }
  });
  $$('[data-cmd]').forEach((b) => b.addEventListener('click', () => run(b.dataset.cmd)));
  print(['Welcome. Type help to see what I can answer, or tap a command below.'], 'dim');
}

/* ---------- portfolio filter (cards with counts, case studies follow) ---------- */
const pfFilters = $('.pf-filters');
if (pfFilters) {
  const chips = $$('[data-pf]', pfFilters);
  const apply = (key, fromHash) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.pf === key)));
    $$('.pf-card').forEach((card) => { card.hidden = key !== 'all' && card.dataset.cat !== key; });
    const showCases = key === 'all' || key === 'projects';
    $$('.project[data-cat]').forEach((p) => { p.hidden = !showCases; });
    $$('.cases-only').forEach((el) => { el.hidden = !showCases; });
    if (!fromHash) history.replaceState(null, '', key === 'all' ? location.pathname : '#' + key);
  };
  chips.forEach((chip) => chip.addEventListener('click', () => apply(chip.dataset.pf)));
  const fromHash = () => { const h = location.hash.slice(1); if (['projects', 'certifications', 'badges', 'courses'].includes(h)) { apply(h, true); $('#index')?.scrollIntoView({ behavior: 'auto' }); } };
  fromHash(); addEventListener('hashchange', fromHash);
}

/* ---------- education filter on the resume ---------- */
const eduFilter = $('.edu-filter');
if (eduFilter) {
  const chips = $$('[data-edu-filter]', eduFilter);
  chips.forEach((chip) => chip.addEventListener('click', () => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    $$('[data-edu]').forEach((el) => { el.hidden = chip.dataset.eduFilter !== 'all' && el.dataset.edu !== chip.dataset.eduFilter; });
  }));
}


/* ---------- interactive topology on the infrastructure page ---------- */
const topo = $('.site-svg');
if (topo) {
  const info = $('#topo-info');
  const nodes = $$('[data-id]', topo);
  let selected = null;
  const clear = () => {
    selected = null; topo.classList.remove('tracing');
    $$('.hot, .sel', topo).forEach((el) => el.classList.remove('hot', 'sel'));
    nodes.forEach((n) => n.setAttribute('aria-pressed', 'false'));
    if (info) info.textContent = 'Nothing selected. Pick a node to see what it does.';
  };
  const select = (node) => {
    if (selected === node) { clear(); return; }
    clear(); selected = node; topo.classList.add('tracing');
    const id = node.dataset.id; const linked = new Set([id]);
    $$('[data-a]', topo).forEach((el) => { if (el.dataset.a === id || el.dataset.b === id) { el.classList.add('hot'); linked.add(el.dataset.a); linked.add(el.dataset.b); } });
    nodes.forEach((n) => { if (linked.has(n.dataset.id)) n.classList.add('hot'); });
    node.classList.add('sel'); node.setAttribute('aria-pressed', 'true');
    if (info) info.textContent = node.getAttribute('aria-label').split(':')[0] + ': ' + node.dataset.info;
  };
  nodes.forEach((n) => {
    n.addEventListener('click', () => select(n));
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n); } });
  });
  topo.addEventListener('click', (e) => { if (e.target === topo) clear(); });
  $('#copy-url')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href.split('#')[0]); toast('Copied the page URL'); } catch { toast('Copy this address: ' + location.href); }
  });
}

/* ---------- contact form (opens the mail app) ---------- */
const mailForm = $('#mail-form');
if (mailForm) {
  mailForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(mailForm);
    const name = String(f.get('name') || '').trim();
    const company = String(f.get('company') || '').trim();
    const subject = 'Message from ' + name + (company ? ' (' + company + ')' : '') + ' via your portfolio';
    const body = String(f.get('message') || '').trim() + '\n\n' + name + (company ? '\n' + company : '');
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    const note = $('#mf-note'); if (note) note.textContent = 'Opening your email app. If nothing opens, write to ' + EMAIL + '.';
  });
}

/* ---------- design system: show the live color values ---------- */
const swatches = $$('.swatch[data-var]');
if (swatches.length) {
  const paint = () => {
    const cs = getComputedStyle(root);
    swatches.forEach((sw) => {
      const v = cs.getPropertyValue(sw.dataset.var).trim();
      sw.style.setProperty('--sw', v);
      const code = sw.parentElement.querySelector('[data-hex]'); if (code) code.textContent = sw.dataset.var + '  ' + v;
    });
  };
  paint();
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}


/* ---------- copy link buttons ---------- */
$$('[data-copy-url]').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href.split('#')[0]); toast('Copied the page URL'); } catch { toast('Copy this address: ' + location.href); }
}));

/* ---------- blog: search, category filter, counts ---------- */
const blogList = $('#post-list');
if (blogList) {
  const posts = $$('.post', blogList);
  const input = $('#blog-search');
  const chips = $$('[data-cat]', $('.blog-cats') || document);
  const none = $('#no-posts');
  const count = $('#post-count');
  let cat = 'all';
  const run = () => {
    const q = (input?.value || '').trim().toLowerCase();
    let n = 0;
    posts.forEach((p) => {
      const show = (cat === 'all' || p.dataset.cats.split('|').includes(cat)) && (!q || p.dataset.text.includes(q));
      p.hidden = !show; if (show) n += 1;
    });
    if (none) none.hidden = n !== 0;
    if (count) count.textContent = String(n);
  };
  input?.addEventListener('input', run);
  chips.forEach((c) => c.addEventListener('click', () => { cat = c.dataset.cat; chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c))); run(); }));
}

/* ---------- year in the footer ---------- */
if ($('#year')) $('#year').textContent = String(new Date().getFullYear());

/* ========== v4 motion system ========== */

/* segmented control: one pill (decorative) slides to the active item */
$$('.seg').forEach((seg) => {
  const items = $$(':scope > a, :scope > button', seg);
  if (!items.length) return;
  const pill = document.createElement('span');
  pill.className = 'seg-pill'; pill.setAttribute('aria-hidden', 'true');
  seg.prepend(pill); seg.classList.add('has-pill');
  const place = () => {
    const on = items.find((el) => el.getAttribute('aria-current') === 'true' || el.getAttribute('aria-pressed') === 'true');
    if (!on) { pill.style.opacity = '0'; return; }
    pill.style.width = on.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    pill.style.opacity = '1';
  };
  place();
  requestAnimationFrame(() => requestAnimationFrame(() => pill.classList.add('ready')));
  new MutationObserver(place).observe(seg, { subtree: true, attributes: true, attributeFilter: ['aria-current', 'aria-pressed'] });
  if (window.ResizeObserver) new ResizeObserver(place).observe(seg);
});

/* scroll reveal: section titles and list items rise in once; anything already in view shows at once */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const groups = [...$$('.main .sec-title').map((el) => [el]), ...['.stats', '.areas', '.badges', '.writing-list'].flatMap((sel) => $$('.main ' + sel).map((ul) => [...ul.children]))];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
  const fold = innerHeight * 0.9;
  groups.forEach((items) => items.forEach((el, i) => {
    if (el.getBoundingClientRect().top < fold) return;
    el.style.setProperty('--i', String(Math.min(i, 6)));
    el.classList.add('rv');
    io.observe(el);
  }));
})();

/* credential badges tilt toward a fine pointer (at most 8 degrees) */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  $$('.badges li').forEach((li) => {
    const img = $('img', li); if (!img) return;
    li.addEventListener('pointermove', (e) => {
      if (!motionOn()) return;
      const r = li.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5;
      img.classList.add('is-tilting');
      img.style.setProperty('--ry', (x * 16).toFixed(2) + 'deg');
      img.style.setProperty('--rx', (-y * 16).toFixed(2) + 'deg');
    });
    li.addEventListener('pointerleave', () => {
      img.classList.remove('is-tilting');
      img.style.setProperty('--rx', '0deg'); img.style.setProperty('--ry', '0deg');
    });
  });
}

/* no page transition when motion is off (the CSS also turns them off for reduced motion) */
addEventListener('pageswap', (e) => { if (!motionOn()) e.viewTransition?.skipTransition(); });

/* Ctrl+K "Run terraform apply on the hero": back to the top, then tell the 3D stack to apply */
function applyHero() {
  const fire = () => document.dispatchEvent(new CustomEvent('hero3d:apply', { bubbles: true }));
  if (window.scrollY < 4 || !motionOn()) { window.scrollTo(0, 0); fire(); return; }
  let done = false;
  const once = () => { if (done) return; done = true; removeEventListener('scrollend', once); fire(); };
  addEventListener('scrollend', once);
  setTimeout(once, 900);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* a quiet hello for the curious, once per session */
(() => {
  try { if (sessionStorage.getItem('hello')) return; sessionStorage.setItem('hello', '1'); } catch { /* storage can be blocked */ }
  const sha = $('.foot .build a')?.textContent.trim();
  console.log(
    "%cHi, I'm Karim.%c This site is static: no server, database, cookies, tracking or third-party requests." + (sha ? ' Built from ' + sha + '.' : '') + ' Source: github.com/karimrabiee/karim-cloud-devops-portfolio · try /terminal/',
    'color:#1a40d8;font-weight:700', 'color:inherit',
  );
})();
