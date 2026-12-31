import { BOOKS, modules, notes, problems, url } from '../lib/content.ts';
const name = (slug: string) => modules.find((m) => m.slug === slug)?.title ?? BOOKS.find((b) => b.slug === slug)?.title ?? '';
export const GET = () =>
  Response.json([
    { t: 'How to study DSA', m: 'Guide', u: url('/study'), k: 'roadmap order plan learn master patterns interview competitive' },
    { t: 'Practice sets', m: 'Practice', u: url('/practice'), k: 'problem set random contest review points' },
    { t: 'Name the pattern', m: 'Practice', u: url('/practice/quiz'), k: 'quiz recognise' },
    ...modules.map((m) => ({ t: m.title, m: 'Topic', u: url(`/${m.slug}`), k: '' })),
    ...problems.map((p) => ({ t: p.title, m: name(p.module), u: url(p.route), k: `${p.source?.site ?? ''} ${p.source?.id ?? ''} ${p.approaches.map((a) => a.title).join(' ')}`.toLowerCase() })),
    ...notes.map((n) => ({ t: n.title === 'Overview' ? `${name(n.module)} overview` : n.title, m: `${name(n.module)}, note`, u: url(n.route), k: n.heading.toLowerCase() })),
  ]);
