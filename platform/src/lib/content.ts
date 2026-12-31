import type { ModuleInfo, NoteEntry } from '../../scripts/catalog.ts';
import type { ParsedFile } from '../../scripts/parse.ts';
import type { Entry } from '../../scripts/catalog.ts';
import links from '../data/links.json';
import outputs from '../data/outputs.json';
import raw from '../generated/content.json';

export type Problem = Entry & ParsedFile;
const data = raw as unknown as { modules: ModuleInfo[]; notes: NoteEntry[]; problems: Problem[] };

export const { modules, notes, problems } = data;
export const url = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p;
export const inModule = (slug: string) => problems.filter((p) => p.module === slug);
export const notesOf = (slug: string) => notes.filter((n) => n.module === slug);
export const outputOf = (p: Entry) => (outputs as Record<string, { output?: string }>)[p.file]?.output ?? '';

/** Where to solve it: always LeetCode or GeeksforGeeks. */
export const linkOf = (p: Entry) => (links as Record<string, string>)[p.route.slice(1)];
const SITES = { 'leetcode.com': 'LeetCode', 'geeksforgeeks.org': 'GeeksforGeeks', 'takeuforward.org': 'takeUforward', 'interviewbit.com': 'InterviewBit', 'spoj.com': 'SPOJ' };
export const siteOf = (link: string) => Object.entries(SITES).find(([host]) => link.includes(host))?.[1] ?? 'the web';

export const BOOKS = [
  { slug: 'complexity-analysis', title: 'Complexity analysis', blurb: 'What Big O means, how to read it from code, how sorting algorithms compare, and a cheat sheet for interviews.' },
  { slug: 'cpp-reference', title: 'C++ containers', blurb: 'What each STL container offers, what every call costs, and the usual traps.' },
];
