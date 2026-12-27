// One source for the shared page shell: top bar, footer, phone navigation, "More" sheet and dialogs.
//   node scripts/shell.mjs          rewrites the shell in every hand-written page
//   node scripts/shell.mjs --check  fails if a page has drifted (part of npm run check)
// Generated blog pages copy the shell from contact/index.html at build time (scripts/content/site.mjs).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const LEGACY_POSTS = ['console-before-terraform', 'dev-single-az-prod-multi-az', 'github-actions-oidc-aws', 'serverless-image-pipeline', 'waf-block-count'];
const pages = ['', 'portfolio', 'resume', 'journey', 'contact', 'terminal', 'infrastructure', 'design-system', ...LEGACY_POSTS.map((p) => `blog/${p}`)];

const CV = 'Karim_Rabie_Junior_DevOps_Engineer_CV.pdf';
const EMAIL = 'kareemrabie2020@gmail.com';
const REPO = 'https://github.com/karimrabiee/karim-cloud-devops-portfolio';

const icon = (d, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  home: '<path d="M4 11 12 4l8 7M6 9.500V20h12V9.500"/>',
  work: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  resume: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
  blog: '<path d="M3 5.500C5 4.500 8 4.500 12 6.500c4-2 7-2 9-1V19c-2-1-5-1-9 1-4-2-7-2-9-1z M12 6.500V20"/>',
  mail: '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',
  journey: '<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>',
  terminal: '<path d="m5 8 4 4-4 4M12 17h7"/>',
  infra: '<path d="M3 5h18v4H3zM5 9v10h14V9M10 13h4"/>',
  design: '<path d="M7.500 3 12 10H3zM14 4h6v6h-6zM12 20a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="m20 20-4.200-4.200"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z"/>',
  down: '<path d="M12 3v12m0 0 4.500-4.500M12 15l-4.500-4.500M4 20h16"/>',
  up: '<path d="m6 14 6-6 6 6"/>',
};

const MAIN = [['portfolio', 'Projects', I.work], ['resume', 'Resume', I.resume], ['blog', 'Blog', I.blog], ['contact', 'Contact', I.mail]];
const MORE = [['journey', 'Journey', I.journey], ['infrastructure', 'Infrastructure', I.infra], ['terminal', 'Terminal', I.terminal], ['design-system', 'Design system', I.design]];
const SOCIAL = [['LinkedIn', 'https://www.linkedin.com/in/karim-rabiee/'], ['GitHub', 'https://github.com/karimrabiee'], ['Credly', 'https://www.credly.com/users/karim.rabie']];
const themeBtn = (cls) => `<button class="${cls} theme-btn" type="button">${icon(I.sun, 'sun')}${icon(I.moon, 'moon')}<span class="theme-label">Light</span></button>`;

function shell(route) {
  const R = route ? '../'.repeat(route.split('/').length) : '';
  const section = route.split('/')[0];
  const here = (r) => (section === r ? ' aria-current="page"' : '');
  const link = ([r, label], inner = label) => `<a href="${r ? `${R}${r}/` : R || './'}"${here(r)}>${inner}</a>`;
  const before = `<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <svg class="defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <marker id="ah" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M1 1.5 8.5 5 1 8.5z" /></marker>
      <marker id="ahb" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk-b" d="M1 1.5 8.5 5 1 8.5z" /></marker>
      <marker id="aha" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk-a" d="M1 1.5 8.5 5 1 8.5z" /></marker>
    </defs>
  </svg>
  <header class="top" id="top">
    <div class="top-in">
      <a href="${R || './'}" class="brand"${here('')}><img src="/images/karim-avatar-160.webp" width="36" height="36" alt="" /><span><b>Karim Rabie</b><small>DevOps and cloud engineer</small></span></a>
      <nav class="top-nav" aria-label="Main">${MAIN.map((p) => link(p)).join('')}</nav>
      <div class="top-tools">
        <button class="icon-btn search-btn" type="button" aria-label="Search" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">${icon(I.search)}<kbd>Ctrl K</kbd></button>
        ${themeBtn('icon-btn')}
        <a class="btn btn-primary btn-cv" href="${R}${CV}" download>${icon(I.down)}<span>CV</span></a>
      </div>
    </div>
  </header>
  <div class="page">
      `;
  const after = `
  </div>
  <footer class="foot">
    <div class="foot-in">
      <div class="foot-me"><p><b>Karim Rabie Eladl</b></p><p>DevOps and cloud engineer in Mansoura, Egypt. Open to roles in Egypt, Saudi Arabia, the UAE or remote.</p><a class="foot-mail" href="mailto:${EMAIL}">${EMAIL}</a></div>
      <nav aria-label="Profiles"><h2>Profiles</h2><ul>${SOCIAL.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a></li>`).join('')}</ul></nav>
      <nav aria-label="More pages"><h2>More</h2><ul>${MORE.map((p) => `<li>${link(p)}</li>`).join('')}</ul></nav>
    </div>
    <p class="foot-end"><span>© <span id="year">2026</span> Karim Rabie Eladl</span><a href="${REPO}" target="_blank" rel="noopener noreferrer">Source code of this site</a></p>
  </footer>
  <nav class="bottom-nav" aria-label="Quick navigation">${[['', 'Home', I.home], ...MAIN.slice(0, 3)].map((p) => link(p, `${icon(p[2])}<span>${p[1]}</span>`)).join('')}<button class="bn-more" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="more-sheet">${icon(I.more)}<span>More</span></button></nav>
  <div class="sheet" id="more-sheet" role="dialog" aria-label="More pages"><div class="sheet-bg"></div><div class="sheet-panel">${[MAIN[3], ...MORE].map((p) => link(p, `${icon(p[2])}${p[1]}`)).join('')}
    <button class="search-btn" type="button">${icon(I.search)}Search</button>
    ${themeBtn('sheet-theme')}
  </div></div>
  <dialog id="lightbox" class="lightbox" aria-label="Diagram viewer">
    <div class="lb-inner">
      <div class="lb-bar">
        <span class="lb-title" id="lb-title"></span>
        <span class="lb-tools">
          <button type="button" class="chip" data-zoom="out">Zoom out</button>
          <button type="button" class="chip" data-zoom="fit">Fit</button>
          <button type="button" class="chip" data-zoom="in">Zoom in</button>
          <a class="chip lb-link" id="lb-open" href="#" target="_blank" rel="noopener">Open image</a>
          <button type="button" class="chip lb-close" data-close>Close</button>
        </span>
      </div>
      <div class="lb-stage" tabindex="0"><img id="lb-img" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" /></div>
    </div>
  </dialog>
  <dialog id="palette" class="palette" aria-label="Quick search">
    <div class="pal-inner">
      <input id="pal-input" type="text" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" placeholder="Find a page, project or post" spellcheck="false" autocomplete="off" aria-label="Search pages, projects, posts and actions" />
      <ul id="pal-list" role="listbox" aria-label="Results"></ul>
      <p class="pal-foot"><kbd>↑</kbd> <kbd>↓</kbd> to move, <kbd>Enter</kbd> to open, <kbd>Esc</kbd> to close</p>
    </div>
  </dialog>
  <button class="to-top" type="button" aria-label="Back to top">${icon(I.up)}</button>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
</body>
</html>
`;
  return { before, after };
}

const check = process.argv.includes('--check');
const drifted = [];
for (const route of pages) {
  const file = root + (route ? `${route}/` : '') + 'index.html';
  const html = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const body = html.indexOf('<body>'); const main = html.indexOf('<main'); const end = html.indexOf('</main>') + 7;
  if (body < 0 || main < 0 || end < 7) throw new Error(`${file}: needs <body> and <main>`);
  const { before, after } = shell(route);
  const next = html.slice(0, body) + before + html.slice(main, end) + after;
  if (next === html) continue;
  drifted.push(route || 'home');
  if (!check) writeFileSync(file, next);
}
if (check && drifted.length) { console.error(`Shell differs in: ${drifted.join(', ')}. Run: npm run shell`); process.exit(1); }
console.log(check ? `Shell is identical on ${pages.length} pages.` : `Shell written to ${drifted.length} of ${pages.length} pages.`);
