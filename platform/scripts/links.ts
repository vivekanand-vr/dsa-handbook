// Notes link to each other and to .cpp files by relative path. This maps those to site pages.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog, REPO } from './catalog.ts';

// GitHub Actions sets GITHUB_REPOSITORY, so a renamed repo needs no change here
const GITHUB = `https://github.com/${process.env.GITHUB_REPOSITORY ?? 'vivekanand-vr/ds-algo-resources'}/blob/master/`;
let table: Map<string, string> | undefined;

function routes() {
  if (table) return table;
  const c = buildCatalog();
  table = new Map([...c.problems, ...c.notes].map((e) => [e.file.toLowerCase(), e.route]));
  for (const m of c.modules) {
    table.set(m.folder.toLowerCase(), `/${m.slug}`);
    for (const s of m.sections) {
      const dir = c.problems.find((p) => p.module === m.slug && p.section === s.slug)?.file.split('/').slice(0, -1).join('/');
      if (dir && dir !== m.folder) table.set(dir.toLowerCase(), `/${m.slug}#${s.slug}`);
    }
    if (c.notes.some((n) => n.route === `/${m.slug}/notes/overview`)) table.set(`${m.folder}/notes`.toLowerCase(), `/${m.slug}/notes/overview`);
  }
  table.set('readme.md', '/');
  return table;
}

/** Site path for a relative link found in `file`, or null when it is not a repo link. */
export function resolveLink(href: string, file: string): string | null {
  if (!href || /^([a-z]+:|#|\/)/i.test(href)) return null;
  const [target, hash] = href.split('#');
  const rel = path.posix.normalize(path.posix.join(path.posix.dirname(file), decodeURIComponent(target))).replace(/\/$/, '');
  const route = routes().get(rel.toLowerCase());
  if (!route) return rel.startsWith('..') ? null : GITHUB + encodeURI(rel);
  return hash ? route.split('#')[0] + '#' + hash : route;
}

export const repoLinks = (base: string) => ({
  name: 'repo-links',
  element: {
    filter: ['a'],
    visit(node: any, ctx: any) {
      if (!ctx.fileURL || typeof node.properties?.href !== 'string') return;
      const file = path.relative(REPO, fileURLToPath(ctx.fileURL)).replaceAll('\\', '/');
      const to = resolveLink(node.properties.href, file);
      if (to) ctx.setProperty(node, 'href', to.startsWith('/') ? base.replace(/\/$/, '') + to : to);
    },
  },
});
