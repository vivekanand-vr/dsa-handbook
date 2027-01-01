// The trackers. Each sheet is its own way to group the same solutions, with its own progress.
import sde from '../data/sde-sheet.json';
import { EXTRA } from '../data/roadmap.ts';
import { inModule, linkOf, modules, type Problem, problems } from './content.ts';

export type Row = {
  /** what progress is stored under: unique inside its sheet, and never changed */
  id: string;
  title: string;
  /** site path of the solution; left out while there is none */
  page?: string;
  link?: string;
  level?: string;
};
export type Topic = { slug: string; title: string; sections: { title: string; rows: Row[] }[] };
export type Sheet = { id: string; title: string; blurb: string; path: string; topics: Topic[] };

/** Solutions that are here for the SDE sheet only. Every other solution is in the A2Z tracker, except those of the contest topics (EXTRA). */
export const NOT_IN_A2Z = new Set(sde.notInA2Z);

const fromModule = (p: Problem): Row => ({ id: p.route.slice(1), title: p.title, page: p.route, link: linkOf(p) });

export const A2Z: Sheet = {
  id: 'a2z',
  title: 'A2Z sheet',
  blurb: 'Every topic from the ground up',
  path: '/tracker',
  topics: modules.filter((m) => !EXTRA.includes(m.slug)).map((m) => {
    const mine = inModule(m.slug).filter((p) => !NOT_IN_A2Z.has(p.route.slice(1)));
    return { slug: m.slug, title: m.title, sections: m.sections.map((s) => ({ title: s.title, rows: mine.filter((p) => p.section === s.slug).map(fromModule) })) };
  }),
};

export const SDE: Sheet = {
  id: 'sde',
  title: 'SDE sheet',
  blurb: 'The top interview problems, for a quick round',
  path: '/tracker/sde',
  topics: (sde.topics as { title: string; sections: { title: string; problems: Row[] }[] }[]).map((t) => ({
    slug: t.title.toLowerCase().replace(/ /g, '-'),
    title: t.title,
    sections: t.sections.map((s) => ({ title: s.title, rows: s.problems.map((p) => ({ ...p, page: p.page && `/${p.page}` })) })),
  })),
};

export const SHEETS = [A2Z, SDE];
export const rowsIn = (t: Topic) => t.sections.flatMap((s) => s.rows);
export const rowsOf = (s: Sheet) => s.topics.flatMap(rowsIn);

/** Every place a solution has in the trackers. One solution can answer two problems of a sheet. */
export const placesOf = (p: Problem) => SHEETS.flatMap((sheet) => rowsOf(sheet).filter((row) => row.page === p.route).map((row, _, all) => ({ sheet, row, shared: all.length > 1 })));
for (const row of SHEETS.flatMap(rowsOf)) if (row.page && !problems.some((p) => p.route === row.page)) throw new Error(`Tracker: "${row.title}" points to ${row.page}, which does not exist`);
