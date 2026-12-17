// Markdown -> HTML at build time. Code is highlighted by Shiki into plain HTML with CSS classes
// (no inline style attributes and no client JavaScript), so it passes the site's strict CSP.
import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import container from 'markdown-it-container';
import { createHighlighter } from 'shiki';
import { transformerStyleToClass } from '@shikijs/transformers';

const THEME = 'github-dark-default';
const LANGS = ['bash', 'shell', 'console', 'hcl', 'terraform', 'yaml', 'json', 'dockerfile', 'python', 'javascript', 'typescript', 'sql', 'ini', 'toml', 'diff', 'markdown', 'html', 'css', 'powershell', 'text'];
// ids already used by the page shell; a heading with the same slug gets a suffix
const RESERVED_IDS = new Set(['main', 'top', 'more-sheet', 'lightbox', 'lb-title', 'lb-open', 'lb-img', 'palette', 'pal-input', 'pal-list', 'toast', 'year', 'ah', 'ahb', 'aha', 'cloud', 'art', 'post-list', 'post-count', 'blog-search', 'no-posts']);

let highlighterPromise;
const getHighlighter = () => (highlighterPromise ||= createHighlighter({ themes: [THEME], langs: LANGS }));

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const slug = (s) => {
  const base = s.toLowerCase().trim().replace(/[`'".,:;!?()[\]{}<>/\\*+=|@#$%^~]/g, '').replace(/&/g, 'and').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'section';
  return RESERVED_IDS.has(base) ? `${base}-section` : base;
};

/** Creates a renderer. Call `css()` after rendering every page to get the code-colour stylesheet. */
export async function createMarkdown() {
  const highlighter = await getHighlighter();
  const toClass = transformerStyleToClass({ classPrefix: 'sk-' });
  const loaded = new Set(highlighter.getLoadedLanguages());

  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: false,
    highlight(code, lang) {
      const language = (lang || 'text').toLowerCase();
      const known = loaded.has(language) ? language : 'text';
      const html = highlighter.codeToHtml(code.replace(/\n$/, ''), {
        lang: known, theme: THEME,
        transformers: [
          { name: 'strip-pre-style', pre(node) { delete node.properties.style; delete node.properties.tabindex; node.properties.class = 'code'; node.properties['data-lang'] = language; } },
          toClass,
        ],
      });
      return html;
    },
  });

  md.use(anchor, {
    slugify: slug,
    level: [2, 3],
    tabIndex: false,
    permalink: anchor.permalink.linkInsideHeader({ symbol: '#', placement: 'after', class: 'h-anchor', ariaHidden: true }),
  });

  // ::: evidence [title]  ->  the "what I tested / did not test" box every post should carry
  md.use(container, 'evidence', {
    render(tokens, i) {
      const m = tokens[i].info.trim().match(/^evidence\s*(.*)$/);
      if (tokens[i].nesting === 1) return `<aside class="evidence" aria-label="Evidence"><p class="evidence-title">${escapeHtml(m?.[1] || 'Evidence')}</p>\n`;
      return '</aside>\n';
    },
  });
  // ::: note  ->  the site's existing highlighted note style
  md.use(container, 'note', { render: (tokens, i) => (tokens[i].nesting === 1 ? '<div class="note">\n' : '</div>\n') });

  // Interactive blocks (docs/BLOG.md, "Interactive posts"). Each one is plain, readable HTML on its own;
  // /blog-interactive.js adds the behaviour only on posts with `interactive: true`.
  const words = (s) => s.trim().split(/\s+/).filter((w) => /^[a-z0-9-]+$/.test(w)).join(' ');
  // ::: topics git setup        -> a block of sections that the topic chips can show or hide
  md.use(container, 'topics', {
    render: (tokens, i) => (tokens[i].nesting === 1 ? `<div class="ix-topic" data-topics="${escapeHtml(words(tokens[i].info.trim().slice(6)))}">\n` : '</div>\n'),
  });
  // ::: problem <id> <topics...> | Title with `code`   -> a collapsible card (works without JavaScript)
  md.use(container, 'problem', {
    validate: (params) => /^problem\s+[a-z0-9-]+[^|]*\|.+/.test(params.trim()),
    render(tokens, i) {
      if (tokens[i].nesting !== 1) return '</div></details>\n';
      const m = tokens[i].info.trim().match(/^problem\s+([a-z0-9-]+)([^|]*)\|(.+)$/);
      return `<details class="ix-card" id="problem-${m[1]}" data-topics="${escapeHtml(words(m[2]))}"><summary><span class="ix-card-title">${md.renderInline(m[3].trim())}</span></summary><div class="ix-card-body">\n`;
    },
  });
  // ::: filters  (a list of "key: Label")  -> topic chips; hidden until JavaScript builds the buttons
  md.use(container, 'filters', { render: (tokens, i) => (tokens[i].nesting === 1 ? '<div class="ix-filters" data-ix-filters hidden>\n' : '</div>\n') });
  // ::: finder  (a list of links to problem cards)  -> a "pick a symptom" select; a list of links without JavaScript
  md.use(container, 'finder', { render: (tokens, i) => (tokens[i].nesting === 1 ? '<div class="ix-finder" data-ix-finder>\n' : '</div>\n') });
  // ::: checklist <key>  (a list)  -> checkboxes saved in this browser; a plain list without JavaScript
  md.use(container, 'checklist', {
    render: (tokens, i) => (tokens[i].nesting === 1 ? `<div class="ix-checklist" data-ix-checklist="${escapeHtml(words(tokens[i].info.trim().slice(9)) || 'list')}">\n` : '</div>\n'),
  });

  // external links open in a new tab, like the rest of the site; images load lazily
  const defaultLink = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
  md.renderer.rules.link_open = (tokens, i, opts, env, self) => {
    const href = tokens[i].attrGet('href') || '';
    if (/^https?:\/\//.test(href)) { tokens[i].attrSet('target', '_blank'); tokens[i].attrSet('rel', 'noopener noreferrer'); }
    return defaultLink(tokens, i, opts, env, self);
  };
  const defaultImage = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, i, opts, env, self) => {
    tokens[i].attrSet('loading', 'lazy');
    tokens[i].attrSet('decoding', 'async');
    return defaultImage(tokens, i, opts, env, self);
  };
  // wide tables scroll inside their own box on small screens
  md.renderer.rules.table_open = () => '<div class="table-wrap"><table>\n';
  md.renderer.rules.table_close = () => '</table></div>\n';

  return {
    render: (src) => md.render(src),
    css: () => `/* generated by scripts/content/markdown.mjs from the Shiki theme ${THEME} */\n${toClass.getCSS()}\n`,
  };
}
