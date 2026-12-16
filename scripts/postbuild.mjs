// Runs after `vite build`: writes sitemap.xml, feed.xml, robots.txt, llms.txt and 404.html using the site URL from .env.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { routes, lastmod } from '../vite.config.js';
import { loadContent } from './content/load.mjs';
import { renderFeed } from './content/site.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const envFile = readFileSync(root + '.env', 'utf8');
const SITE = (process.env.VITE_SITE_URL || envFile.match(/^VITE_SITE_URL=(.+)$/m)?.[1] || '').trim().replace(/\/?$/, '/');
if (!/^https?:\/\//.test(SITE)) throw new Error('VITE_SITE_URL must be an absolute URL');
const today = new Date().toISOString().slice(0, 10);

// lastmod: blog pages use updated / date_published from their frontmatter; hand-written pages use the
// date of the last commit that touched them (falls back to today outside a git checkout).
const gitDate = (file) => { try { return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { cwd: root, encoding: 'utf8' }).trim(); } catch { return ''; } };
const lastmodFor = (r) => lastmod[r] || gitDate(r ? `${r}/index.html` : 'index.html') || today;
const urls = routes.map((r) => (r ? r + '/' : ''));
const priority = (u) => (u === '' ? '1.0' : /^(portfolio|resume|blog)\/$/.test(u) ? '0.9' : /^(blog|til|start)\//.test(u) ? '0.7' : '0.5');
writeFileSync(dist + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  routes.map((r) => { const u = r ? r + '/' : ''; return `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${lastmodFor(r)}</lastmod>\n    <priority>${priority(u)}</priority>\n  </url>`; }).join('\n') + '\n</urlset>\n');
writeFileSync(dist + 'feed.xml', renderFeed(loadContent(), SITE));
writeFileSync(dist + 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
writeFileSync(dist + 'llms.txt', `# Karim Rabie

> Junior DevOps and cloud engineer in Mansoura, Egypt. AWS Certified Solutions Architect - Associate and HashiCorp Certified: Terraform Associate. Builds AWS infrastructure as code and ships it through GitHub Actions pipelines that sign in with IAM OIDC. Available for work and projects.

## Pages
- [About](${SITE}): profile, track record, areas of work
- [Portfolio](${SITE}portfolio/): four projects with architecture diagrams, certifications and courses
- [Resume](${SITE}resume/): experience, education, core competencies, tools
- [Journey](${SITE}journey/): timeline of courses, projects and certifications
- [Blog](${SITE}blog/): notes on AWS, Terraform, GitHub Actions OIDC, WAF testing and serverless pipelines
- [RSS feed](${SITE}feed.xml): every published post and TIL note
- [Contact](${SITE}contact/)
- [Infrastructure](${SITE}infrastructure/): how this site is delivered and how the Terraform project deploys

## Facts
- Certifications are verifiable on Credly: https://www.credly.com/users/karim.rabie
- Source code: https://github.com/karimrabiee
- CV (PDF): ${SITE}Karim_Rabie_Junior_DevOps_Engineer_CV.pdf
- Results on the site come from a Terraform dev environment and manual builds, and are shown with their limits.
`);
const base = new URL(SITE).pathname; // "/karim-cloud-devops-portfolio/" on GitHub Pages, "/" on a root domain
writeFileSync(dist + '404.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self'" />
  <title>Page not found | Karim Rabie</title>
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="${base}404.css" />
</head>
<body>
  <main>
    <img src="${base}logo-mark.svg" alt="" width="56" height="56" />
    <h1>404</h1>
    <p>This page does not exist. Try the portfolio instead.</p>
    <p><a href="${base}">Go to the portfolio</a></p>
  </main>
</body>
</html>
`);
writeFileSync(dist + '.nojekyll', '');
console.log(`postbuild: sitemap (${urls.length} urls), feed.xml, robots, llms.txt and 404.html written for ${SITE}`);
