// Fails if content could leak something private before it goes public.
// Usage: node scripts/check-sensitive.mjs [paths...]   (default: content/)
// Checks: 12-digit AWS account IDs, ARNs, AWS access key IDs (AKIA/ASIA), IPv4 addresses
// (documentation ranges and localhost allowed), *.amazonaws.com hostnames, and e-mail addresses
// other than the public one already shown on the site.
//
// A false positive on one line can be allowed by ending that line with: <!-- sensitive-ok: reason -->
// Use it rarely, and say why in the pull request.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const ALLOWED_EMAILS = new Set(['kareemrabie2020@gmail.com']); // the public address in the site header and footer
const ALLOWED_IP = /^(203\.0\.113\.\d{1,3}|198\.51\.100\.\d{1,3}|192\.0\.2\.\d{1,3}|127\.0\.0\.1|0\.0\.0\.0)$/;
const TEXT = /\.(md|mdx|markdown|txt|html?|ya?ml|json|jsonc|tf|hcl|sh|mjs|js|ts|css|csv)$/i;

const RULES = [
  { name: 'AWS access key ID', re: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g },
  { name: 'AWS ARN', re: /\barn:aws[a-z-]*:[^\s"'`)<>]*/g },
  { name: 'amazonaws.com hostname', re: /\b[\w.-]+\.amazonaws\.com(?:\.cn)?\b/gi },
  { name: '12-digit number (possible AWS account ID)', re: /(?<![\d.-])\d{12}(?![\d.-])/g },
  { name: '12-digit number (possible AWS account ID)', re: /(?<!\d)\d{4}-\d{4}-\d{4}(?!\d)/g },
  { name: 'IPv4 address', re: /(?<![\d.])(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}(?![\d.])/g, allow: (m) => ALLOWED_IP.test(m) },
  { name: 'e-mail address', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, allow: (m) => ALLOWED_EMAILS.has(m.toLowerCase()) || /^git@github\.com$/i.test(m) },
];

function walk(p, out = []) {
  if (!existsSync(p)) return out;
  if (statSync(p).isDirectory()) {
    for (const f of readdirSync(p)) if (!['node_modules', 'dist', '.git'].includes(f)) walk(join(p, f), out);
  } else if (TEXT.test(p)) out.push(p);
  return out;
}

const targets = (process.argv.slice(2).length ? process.argv.slice(2) : ['content']).map((p) => join(root, p));
const files = targets.flatMap((t) => walk(t));
const findings = [];
for (const file of files) {
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (/<!--\s*sensitive-ok:\s*\S/.test(line)) return;
    for (const rule of RULES) {
      for (const m of line.matchAll(rule.re)) {
        if (rule.allow?.(m[0])) continue;
        const shown = m[0].length > 8 ? `${m[0].slice(0, 4)}…${m[0].slice(-2)}` : m[0]; // never echo the full value into CI logs
        findings.push(`${relative(root, file)}:${i + 1}: ${rule.name} (${shown})`);
      }
    }
  });
}

if (findings.length) {
  console.error(`Sensitive data check failed (${findings.length}):\n- ${findings.join('\n- ')}\n\nRemove or mask the value (for example 123456789012 -> <ACCOUNT_ID>, an IP -> 203.0.113.10).`);
  process.exit(1);
}
console.log(`Sensitive data check passed: ${files.length} files scanned.`);
