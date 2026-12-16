// The post list used outside the generated blog pages, so a new post shows up everywhere without
// editing script.js or a hand-written page:
// - posts.json (written into dist/ at build) feeds the search palette and the terminal `blog` command;
// - <!-- posts:latest n=3 --> ... <!-- /posts --> in a hand-written page is replaced by the newest posts.
import { TAGS } from './taxonomy.mjs';

export const POSTS_JSON = 'posts.json';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const monthYear = (d) => `${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;

/** Newest first. `url` is relative to the site root (no leading slash), so it works under a sub-path. */
export function postsIndex(content) {
  return {
    posts: content.all.map((e) => ({
      title: e.data.title,
      url: `${e.route}/`,
      kind: e.kind,
      date: e.data.date_published,
      month: monthYear(e.data.date_published),
      series: e.data.series ? `${e.data.series} #${e.data.series_no}` : '',
      tags: e.data.tags.map((t) => TAGS[t]),
    })),
  };
}

const MARKER = /<!-- posts:latest(?: n=(\d+))? -->[\s\S]*?<!-- \/posts -->/g;

/** Replaces every posts:latest block. `path` is the page URL path, used to skip the page itself and to build relative links. */
export function fillPostLists(html, path, content) {
  if (!html.includes('<!-- posts:latest')) return html;
  const route = String(path || '/').replace(/^\//, '').replace(/index\.html$/, '').replace(/\/$/, '');
  const prefix = route ? '../'.repeat(route.split('/').length) : '';
  const posts = content.posts.filter((e) => e.route !== route);
  return html.replace(MARKER, (_m, n) => {
    const items = posts.slice(0, Number(n || 3)).map((e) => `<li><time datetime="${e.data.date_published}">${monthYear(e.data.date_published)}</time><a href="${prefix}${e.route}/">${esc(e.data.title)}</a></li>`);
    return `<!-- posts:latest${n ? ` n=${n}` : ''} -->${items.join('')}<!-- /posts -->`;
  });
}
