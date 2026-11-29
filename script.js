/* Karim Rabie portfolio: small, dependency-free behaviour.
   Theme, menu, diagram motion, counters, the deployment walkthrough, copy-to-clipboard. */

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
const currentTheme = () => root.dataset.theme === 'light' ? 'light' : 'dark';
const themeButton = $('.theme-toggle');
function syncThemeUi() {
  const dark = currentTheme() === 'dark';
  themeButton?.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  $$('meta[name="theme-color"]').forEach((m) => { m.content = dark ? '#0b0d12' : '#f4f8fc'; });
}
themeButton?.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  store.set('theme', next);
  syncThemeUi();
});
syncThemeUi();

/* ---------- header and menu ---------- */
const header = $('.site-header');
const nav = $('#site-nav');
const menuButton = $('.menu-toggle');
const onScroll = () => {
  header?.classList.toggle('scrolled', window.scrollY > 8);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menuButton?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('#site-nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuButton.focus(); } });
matchMedia('(min-width: 1101px)').addEventListener?.('change', (e) => { if (e.matches) setMenu(false); });
$('.bn-more')?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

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

/* motion switch (also respects prefers-reduced-motion through theme-init.js) */
const motionButton = $('.motion-toggle');
const motionLabel = $('.motion-label');
function syncMotionUi() {
  const off = !motionOn();
  motionButton?.setAttribute('aria-pressed', String(off));
  if (motionLabel) motionLabel.textContent = off ? 'Play motion' : 'Pause motion';
  svgs.forEach(syncSvg);
}
motionButton?.addEventListener('click', () => {
  root.dataset.motion = motionOn() ? 'off' : 'on';
  store.set('motion', root.dataset.motion);
  syncMotionUi();
  pipeline.sync();
});
syncMotionUi();

/* highlight layers on the Nimbus diagram */
$$('figure[data-layers]').forEach((fig) => {
  const buttons = $$('.chip-btn', fig);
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

/* ---------- gentle reveal for section heads ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); } });
}, { threshold: 0.15 });
$$('.reveal').forEach((el) => revealObserver.observe(el));

/* ---------- counters in the evidence list ---------- */
function countUp(el) {
  const target = Number(el.dataset.count);
  if (!motionOn() || target === 0) { el.textContent = String(target); return; }
  const duration = 1100;
  let start;
  el.textContent = '0';
  requestAnimationFrame(function frame(now) {
    start ??= now;
    const p = Math.min((now - start) / duration, 1);
    el.textContent = String(Math.round(target * (1 - (1 - p) ** 3)));
    if (p < 1) requestAnimationFrame(frame);
  });
}
const ledger = $('.ledger') || $('.stats');
if (ledger) {
  new IntersectionObserver((entries, obs) => {
    entries.forEach((e) => { if (e.isIntersecting) { $$('[data-count]', ledger).forEach(countUp); obs.disconnect(); } });
  }, { threshold: 0.3 }).observe(ledger);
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
  $$('.img-open').forEach((btn) => btn.addEventListener('click', () => {
    opener = btn;
    titleEl.textContent = btn.dataset.title;
    openLink.href = btn.dataset.full;
    img.alt = $('img', btn).alt;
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
      ...[['About', ''], ['Portfolio', 'portfolio/'], ['Resume', 'resume/'], ['Journey', 'journey/'], ['Notes', '#notes'], ['Contact', 'contact/'], ['Terminal', 'terminal/'], ['Infrastructure', 'infrastructure/'], ['Design system', 'design-system/']]
      .map(([label, path]) => ({ group: 'Page', label, run: () => go(path) })),
    { group: 'Project', label: 'Nimbus Store: diagrams and results', run: () => go('portfolio/#project-nimbus') },
    { group: 'Project', label: 'Image processing pipeline: diagrams', run: () => go('portfolio/#project-pipeline') },
    { group: 'Section', label: 'Skills', run: () => go('resume/#skills') },
    { group: 'Section', label: 'Certifications', run: () => go('resume/#credentials') },
    { group: 'Section', label: 'How my deployments work', run: () => go('infrastructure/#workflow') },
    { group: 'Action', label: 'Download CV (PDF)', run: () => { const a = document.createElement('a'); a.href = CV; a.download = ''; document.body.append(a); a.click(); a.remove(); toast('Downloading the CV'); } },
    { group: 'Action', label: 'Copy email address', run: copyEmail },
    { group: 'Action', label: 'Switch color theme', run: () => themeButton?.click() },
    { group: 'Action', label: 'Pause or play motion', run: () => motionButton?.click() },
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
  $('.search-btn')?.addEventListener('click', openPalette);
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
    help: ['Commands: help, whoami, projects, skills, certs, experience, contact, cv, ls, neofetch, date, theme, clear'],
    whoami: ['Karim Rabie Eladl, junior DevOps engineer in Mansoura, Egypt.', 'AWS Certified Solutions Architect – Associate and HashiCorp Certified: Terraform Associate.', 'Open to junior DevOps, cloud and cloud operations roles in Egypt, Saudi Arabia, hybrid or remote. Open to relocation.'],
    projects: [
      'Nimbus Store: secure Multi-AZ 3-tier web app on AWS (Terraform, GitHub Actions, OIDC)',
      '  https://github.com/karimrabiee/AWS-Secure-Scalable-Web-Application-Architecture',
      'Global secure image processing pipeline (Lambda, S3, SQS, DynamoDB, CloudFront)',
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
    ls: ['projects/  certs/  courses/  resume.pdf  README.md', 'Try: projects, certs, experience, neofetch'],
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
    const cases = $('#projects'); if (cases) cases.hidden = !showCases;
    if (!fromHash) history.replaceState(null, '', key === 'all' ? location.pathname : '#' + key);
  };
  chips.forEach((chip) => chip.addEventListener('click', () => apply(chip.dataset.pf)));
  const fromHash = () => { const h = location.hash.slice(1); if (['projects', 'certifications', 'courses'].includes(h)) { apply(h, true); $('#index')?.scrollIntoView({ behavior: 'auto' }); } };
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

/* ---------- journey timeline ---------- */
const timeline = $('#timeline-list');
if (timeline) {
  const items = $$('.tl-item', timeline);
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } }), { threshold: 0.2 });
  items.forEach((i) => io.observe(i));
  const update = () => {
    const r = timeline.getBoundingClientRect();
    const p = (innerHeight * 0.6 - r.top) / r.height;
    timeline.style.setProperty('--tl', String(motionOn() ? Math.min(1, Math.max(0, p)) : 1));
  };
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
  /* year and type filters with a live count */
  let year = 'all', type = 'all';
  const count = $('#tl-count');
  const refilter = () => {
    let n = 0;
    $$('.tl-group', timeline).forEach((g) => {
      let any = false;
      $$('.tl-item', g).forEach((it) => {
        const show = (year === 'all' || g.dataset.year === year) && (type === 'all' || it.dataset.type === type);
        it.hidden = !show; if (show) { any = true; n += 1; it.classList.add('visible'); }
      });
      g.hidden = !any;
    });
    if (count) count.textContent = String(n);
    update();
  };
  $$('[data-year]').forEach((b) => b.tagName === 'BUTTON' && b.addEventListener('click', () => {
    year = b.dataset.year; $$('button[data-year]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); refilter();
  }));
  $$('button[data-type]').forEach((b) => b.addEventListener('click', () => {
    type = b.dataset.type; $$('button[data-type]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); refilter();
  }));
}

/* ---------- interactive topology on the infrastructure page ---------- */
const topo = $('.site-svg');
if (topo) {
  const info = $('#topo-info');
  const nodes = $$('.n[data-id]', topo);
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

$('#year')&&($('#year').textContent = String(new Date().getFullYear()));

/* ---------- multi-page navigation polish ---------- */
(() => {
  document.body.classList.add('route-ready');
  const progress = document.createElement('div');
  progress.className = 'route-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  const normalize = (url) => `${url.pathname.replace(/\/+$/, '') || '/'}${url.search}`;
  const current = normalize(new URL(location.href));
  $$('a[href]').forEach((a) => {
    if (a.matches('.dashboard-nav a, .site-nav a')) {
      try {
        const url = new URL(a.href, location.href);
        const samePath = normalize(url) === current;
        const sameSection = location.hash ? url.hash === location.hash : (!url.hash || url.hash === '#about');
        const same = samePath && sameSection;
        a.classList.toggle('active', same);
        if (same) a.setAttribute('aria-current', 'page'); else if (a.getAttribute('aria-current') === 'page') a.removeAttribute('aria-current');
      } catch {}
    }
  });
  const isTransitionable = (a, event) => {
    if (!a || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (a.target && a.target !== '_self' || a.hasAttribute('download') || a.closest('nav[aria-label="Footer"]')) return false;
    const url = new URL(a.href, location.href);
    return url.origin === location.origin && normalize(url) !== current;
  };
  document.addEventListener('click', (event) => {
    const a = event.target.closest?.('a[href]');
    if (!isTransitionable(a, event)) return;
    event.preventDefault();
    progress.classList.add('is-on');
    document.body.classList.add('route-leaving');
    window.setTimeout(() => { location.href = a.href; }, 190);
  });
})();
