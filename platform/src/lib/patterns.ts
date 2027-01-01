// Joins patterns.ts with the catalogue: titles, links, and the note section that explains each pattern. Build time only.
import { getCollection } from 'astro:content';
import { PATTERNS } from '../data/patterns.ts';
import { EXTRA } from '../data/roadmap.ts';
import { linkOf, modules, notes, problems, siteOf, url } from './content.ts';
import type { Item, Level } from './practice.ts';

const LEVEL: Record<string, Level> = { e: 'Easy', m: 'Medium', h: 'Hard' };
const entries = await getCollection('notes');
const byRoute = new Map(problems.map((p) => [p.route.slice(1), p]));

function noteFor(topic: string, ref?: string) {
  const [slug, no] = (ref ?? 'overview').split('#');
  const route = `/${topic}/notes/${slug}`;
  const note = notes.find((n) => n.route === route);
  if (!note) throw new Error(`patterns.ts: no note ${route}`);
  const headings: { slug: string; text: string }[] = (entries.find((e) => e.id === route)?.rendered?.metadata as any)?.headings ?? [];
  const at = no && headings.find((h) => h.text.startsWith(`${no}. `));
  if (no && !at) throw new Error(`patterns.ts: ${route} has no section ${no}`);
  return { href: url(route) + (at ? `#${at.slug}` : ''), title: note.title === 'Overview' ? 'Topic overview' : note.title };
}

export type PatternInfo = { id: string; title: string; topic: string; clue: string; near: string[]; note: { href: string; title: string }; /** a contest topic */ extra: boolean };
export const patterns: PatternInfo[] = PATTERNS.map(({ id, title, topic, clue, near, note }) => ({ id, title, topic, clue, near, note: noteFor(topic, note), extra: EXTRA.includes(topic) }));

/** Every problem that can be in a practice set, in learning order. */
export const items: Item[] = PATTERNS.flatMap((p) =>
  p.problems.split(' ').filter((x) => !x.startsWith('~')).map((x) => {
    const named = x.startsWith('=');
    const [slug, level] = x.slice(+named).split(':');
    const id = slug.includes('/') ? slug : `${p.topic}/${slug}`;
    const problem = byRoute.get(id)!;
    const link = linkOf(problem);
    return { id, title: problem.title, level: LEVEL[level], pattern: p.id, link, site: siteOf(link), ...(named && { named }) };
  }),
);
export const topics = modules.map((m) => ({ slug: m.slug, title: m.title }));
