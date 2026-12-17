/* Interactive parts of blog posts with `interactive: true` (see docs/BLOG.md, "Interactive posts").
   Progressive enhancement: every block is readable HTML without this file. Loaded as a module from
   the site's own origin, so it passes the CSP (script-src 'self'). No inline styles: state is shown
   with the hidden attribute, aria-* attributes and classes from /blog-interactive.css. */

const root = document.querySelector('.prose.ix');

if (root) {
  const $$ = (sel, el = root) => Array.from(el.querySelectorAll(sel));
  const make = (tag, props = {}, text) => {
    const el = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => el.setAttribute(k, v));
    if (text != null) el.textContent = text;
    return el;
  };

  // one polite live region for every status message on the page
  const status = make('p', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
  root.append(status);
  const say = (msg) => { status.textContent = ''; window.setTimeout(() => { status.textContent = msg; }, 60); };

  /* ---------- topic chips: show or hide sections and problem cards ---------- */
  const blocks = $$('.ix-topic, .ix-card');
  const showTopic = (key, label) => {
    let sections = 0; let cards = 0;
    blocks.forEach((b) => {
      const show = key === 'all' || b.dataset.topics.split(' ').includes(key);
      b.hidden = !show;
      if (show) { if (b.classList.contains('ix-card')) cards += 1; else sections += 1; }
    });
    $$('[data-ix-empty]').forEach((p) => { p.hidden = cards !== 0; });
    say(key === 'all' ? 'Showing everything.' : `Showing ${sections} ${sections === 1 ? 'section' : 'sections'} and ${cards} problem ${cards === 1 ? 'card' : 'cards'} about ${label}.`);
  };

  const filters = root.querySelector('[data-ix-filters]');
  let chips = [];
  if (filters) {
    const items = $$('li', filters).map((li) => {
      const [key, ...rest] = li.textContent.split(':');
      return { key: key.trim(), label: rest.join(':').trim() };
    }).filter((t) => /^[a-z0-9-]+$/.test(t.key) && t.label);
    const bar = make('div', { class: 'chips ix-chips', role: 'group', 'aria-label': 'Show only one topic' });
    const count = (key) => blocks.filter((b) => b.dataset.topics.split(' ').includes(key)).length;
    [{ key: 'all', label: 'All' }, ...items].forEach((t) => {
      const b = make('button', { type: 'button', class: 'chip', 'data-topic': t.key, 'aria-pressed': String(t.key === 'all') }, t.label);
      const n = make('span', { class: 'count', 'aria-hidden': 'true' }, String(t.key === 'all' ? blocks.length : count(t.key)));
      b.append(n);
      bar.append(b);
    });
    filters.replaceChildren(make('p', { class: 'ix-label', id: 'ix-filter-label' }, 'Show only:'), bar);
    bar.setAttribute('aria-labelledby', 'ix-filter-label');
    bar.removeAttribute('aria-label');
    filters.hidden = false;
    chips = $$('button', bar);
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      showTopic(c.dataset.topic, c.firstChild.textContent);
    }));
  }
  const resetFilter = () => {
    if (!chips.length || chips[0].getAttribute('aria-pressed') === 'true') return;
    chips.forEach((x, i) => x.setAttribute('aria-pressed', String(i === 0)));
    blocks.forEach((b) => { b.hidden = false; });
    $$('[data-ix-empty]').forEach((p) => { p.hidden = true; });
  };

  /* ---------- open a problem card: from the finder, or from a #problem-... link ---------- */
  const openCard = (id, focus) => {
    const card = document.getElementById(id);
    if (!card || !card.classList.contains('ix-card')) return false;
    resetFilter();
    card.open = true;
    card.classList.add('ix-flash');
    window.setTimeout(() => card.classList.remove('ix-flash'), 1600);
    card.scrollIntoView({ block: 'start', behavior: document.documentElement.dataset.motion === 'on' ? 'smooth' : 'auto' });
    if (focus) card.querySelector('summary').focus({ preventScroll: true });
    return true;
  };
  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); if (id.startsWith('problem-')) openCard(id, false); };
  window.addEventListener('hashchange', fromHash);
  fromHash();

  const finder = root.querySelector('[data-ix-finder]');
  if (finder) {
    const links = $$('a[href^="#problem-"]', finder);
    if (links.length) {
      const form = make('form', { class: 'ix-finder-form', novalidate: '' });
      const label = make('label', { for: 'ix-symptom' }, 'What do you see?');
      const select = make('select', { id: 'ix-symptom', name: 'symptom' });
      select.append(make('option', { value: '' }, 'Pick a symptom…'));
      links.forEach((a) => select.append(make('option', { value: a.getAttribute('href').slice(1) }, a.textContent.trim())));
      const go = make('button', { type: 'submit', class: 'btn ix-go' }, 'Show the fix');
      const row = make('div', { class: 'ix-finder-row' });
      row.append(select, go);
      form.append(label, row);
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (!select.value) { say('Pick a symptom first.'); select.focus(); return; }
        history.replaceState(null, '', `#${select.value}`);
        if (openCard(select.value, true)) say(`Opened: ${select.options[select.selectedIndex].text}.`);
      });
      const list = finder.querySelector('ul, ol');
      if (list) list.replaceWith(form); else finder.append(form);
    }
  }

  /* ---------- tables keep their table roles when CSS stacks them on a phone ---------- */
  $$('table').forEach((t) => {
    t.setAttribute('role', 'table');
    $$('thead, tbody', t).forEach((g) => g.setAttribute('role', 'rowgroup'));
    $$('tr', t).forEach((r) => r.setAttribute('role', 'row'));
    $$('th', t).forEach((c) => c.setAttribute('role', 'columnheader'));
    $$('td', t).forEach((c) => c.setAttribute('role', 'cell'));
  });

  /* ---------- copy buttons on code blocks ---------- */
  $$('pre.code').forEach((pre) => {
    const btn = make('button', { type: 'button', class: 'ix-copy', 'aria-label': 'Copy this code' }, 'Copy');
    btn.addEventListener('click', async () => {
      const text = pre.querySelector('code')?.innerText ?? pre.innerText;
      let ok = false;
      try { await navigator.clipboard.writeText(text.replace(/\n$/, '')); ok = true; } catch { ok = false; }
      btn.textContent = ok ? 'Copied' : 'Select and copy';
      say(ok ? 'Code copied to the clipboard.' : 'Copy did not work here. Select the text and copy it.');
      window.setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
    });
    // the button sits in a wrapper, not inside <pre>, so it stays put when long code scrolls sideways
    const wrap = make('div', { class: 'ix-code' });
    pre.replaceWith(wrap);
    wrap.append(pre, btn);
  });

  /* ---------- checklist saved in this browser (localStorage, if allowed) ---------- */
  const store = {
    get(k) { try { return JSON.parse(window.localStorage.getItem(k) || '[]'); } catch { return []; } },
    set(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  };
  $$('[data-ix-checklist]').forEach((box, n) => {
    const key = `ix:${location.pathname}:${box.dataset.ixChecklist}`;
    const items = $$('li', box);
    if (!items.length) return;
    const saved = new Set(store.get(key));
    const progress = make('p', { class: 'ix-progress' });
    const update = () => {
      const done = items.filter((li) => li.querySelector('input').checked).length;
      progress.textContent = `${done} of ${items.length} done`;
      return done;
    };
    items.forEach((li, i) => {
      const id = `ix-check-${n}-${i}`;
      const input = make('input', { type: 'checkbox', id });
      input.checked = saved.has(i);
      const label = make('label', { for: id });
      label.append(...li.childNodes);
      li.replaceChildren(input, label);
      li.classList.add('ix-check');
      input.addEventListener('change', () => {
        const on = items.map((x, j) => (x.querySelector('input').checked ? j : -1)).filter((j) => j >= 0);
        const kept = store.set(key, on);
        const done = update();
        say(`${done} of ${items.length} done.${kept ? '' : ' Not saved: this browser blocks storage.'}`);
      });
    });
    const clear = make('button', { type: 'button', class: 'chip ix-clear' }, 'Clear the list');
    clear.addEventListener('click', () => {
      items.forEach((li) => { li.querySelector('input').checked = false; });
      store.set(key, []);
      update();
      say('List cleared.');
    });
    const foot = make('div', { class: 'ix-check-foot' });
    foot.append(progress, clear);
    box.append(foot);
    box.classList.add('ix-ready');
    update();
  });
}
