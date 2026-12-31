// After a build: every internal link and #anchor in dist/ must exist. Usage: npm run check:links
import fs from 'node:fs';
import path from 'node:path';
const dist = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, '../dist'));
const base = (process.env.BASE ?? '').replace(/\/$/, '');
const pages = new Map<string, string>();
const files = new Set<string>();
for (const f of fs.readdirSync(dist, { recursive: true, encoding: 'utf8' })) {
  const p = '/' + f.replaceAll('\\', '/');
  files.add(p);
  if (p.endsWith('.html')) pages.set(p.replace(/\/?index\.html$/, '') || '/', fs.readFileSync(path.join(dist, f), 'utf8'));
}
const ids = new Map([...pages].map(([k, h]) => [k, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const bad = new Map<string, string[]>();
let n = 0;
for (const [page, html] of pages) {
  for (const m of html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:)/.test(href)) continue;
    n++;
    const [address, hash] = href.split('#');
    const p = address.split('?')[0];
    const to = p ? decodeURI(p.slice(base.length)).replace(/\/$/, '') || '/' : page;
    const ok = (pages.has(to) && (!hash || ids.get(to)!.has(decodeURIComponent(hash)))) || files.has(to);
    if (!ok) bad.set(href, [...(bad.get(href) ?? []), page]);
  }
}
console.log(`${pages.size} pages, ${n} internal links, ${bad.size} broken targets`);
for (const [h, from] of bad) console.log(`  ${h}   <- ${from.slice(0, 3).join(', ')}${from.length > 3 ? ` +${from.length - 3}` : ''}`);
process.exitCode = bad.size ? 1 : 0;
