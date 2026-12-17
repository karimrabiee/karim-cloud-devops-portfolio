// Vite plugin: serves the generated pages as if they were index.html files on disk.
// Nothing is written into the source tree, so generated HTML is never committed by mistake.
// - build: every generated route is a Rollup input (see vite.config.js); this plugin loads its HTML.
// - dev:   pages are rendered on each request (drafts included) and the browser reloads when content/ changes.
import { join } from 'node:path';
import { ROOT, loadContent } from './load.mjs';
import { renderSite } from './site.mjs';
import { postsIndex, fillPostLists, POSTS_JSON } from './posts-index.mjs';

const CODE_CSS = '/code-theme.css';
const absFor = (route) => join(ROOT, route, 'index.html');

export function contentPages() {
  let rendered = null; // { byFile: Map<abs path, html>, css }
  let isDev = false;

  const render = async () => {
    const { pages, css } = await renderSite(isDev ? { drafts: true } : {});
    rendered = { byFile: new Map([...pages].map(([route, html]) => [absFor(route), html])), css };
    return rendered;
  };

  return {
    name: 'karim-content-pages',
    enforce: 'pre',
    configResolved(config) { isDev = config.command === 'serve'; },
    async buildStart() { if (!isDev) await render(); },
    // posts.json: the list of published posts for the search palette and the terminal (fetched from the same origin)
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: POSTS_JSON, source: JSON.stringify(postsIndex(loadContent())) });
    },
    // hand-written pages: fill <!-- posts:latest --> lists (home "Latest notes", "Keep reading" on old posts)
    // and stamp <time data-build-date> with the build day
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const today = new Date().toISOString().slice(0, 10);
        const dated = html.replace(/<time data-build-date datetime="[^"]*">[^<]*<\/time>/g, `<time data-build-date datetime="${today}">${today}</time>`);
        return fillPostLists(dated, ctx.path, loadContent(isDev ? { drafts: true } : {}));
      },
    },
    resolveId(id) {
      const [path, query] = id.split('?');
      if (path === CODE_CSS || path === join(ROOT, CODE_CSS)) return join(ROOT, CODE_CSS) + (query ? `?${query}` : '');
      if (rendered?.byFile.has(id)) return id;
      return null;
    },
    async load(id) {
      if (id.split('?')[0] === join(ROOT, CODE_CSS)) return (rendered || (await render())).css;
      return rendered?.byFile.get(id) ?? null;
    },
    configureServer(server) {
      server.watcher.add(join(ROOT, 'content'));
      server.watcher.on('all', (_event, file) => {
        if (file.startsWith(join(ROOT, 'content')) || file.startsWith(join(ROOT, 'scripts', 'content'))) {
          rendered = null;
          const mod = server.moduleGraph.getModuleById(join(ROOT, CODE_CSS));
          if (mod) server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      });
      server.middlewares.use(async (req, res, next) => {
        try {
          if ((req.url || '').split('?')[0] === '/' + POSTS_JSON) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify(postsIndex(loadContent({ drafts: true }))));
          }
          const path = decodeURIComponent((req.url || '/').split('?')[0]);
          const route = path.replace(/^\//, '').replace(/(index\.html)?$/, '').replace(/\/$/, '');
          if (!route) return next();
          const { byFile } = rendered || (await render());
          const html = byFile.get(absFor(route));
          if (!html) return next();
          if (!path.endsWith('/') && !path.endsWith('index.html')) { res.statusCode = 301; res.setHeader('Location', path + '/'); return res.end(); }
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(await server.transformIndexHtml(path, html, req.originalUrl));
        } catch (err) {
          next(err);
        }
      });
    },
  };
}
