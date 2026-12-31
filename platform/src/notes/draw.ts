// Short forms for the still pictures in the notes. They return the same views the player draws.
import { cells, treeFrom, type Tone, type Tones, type Val, type View } from '../viz/core.ts';

export type Panel = {
  /** number of the section the picture belongs to, e.g. "3" for "3. The Algorithm" */
  to: string;
  title: string;
  text: string;
  views: View[];
};
export type Story = { panels: Panel[]; /** id of the visualization to run inside the note */ run?: string };

const TONE: Record<string, Tone> = { a: 'active', c: 'compare', x: 'change', d: 'done', m: 'mark', '-': 'dim' };
/** One letter per position: a active, c compare, x change, d done, m mark, - dim, anything else plain. */
export const paint = (s = ''): Tones => Object.fromEntries([...s].flatMap((ch, i) => (TONE[ch] ? [[i, TONE[ch]]] : [])));

type RowOptions = { label?: string; ptr?: Record<string, number>; range?: [number, number]; bars?: boolean; index?: Val[] | false };
/** A row of cells. A string is split into its characters. */
export const row = (a: Val[] | string, tones?: string, o: RowOptions = {}): View => ({ k: 'array', cells: cells([...a]), tones: paint(tones), ...o });
export const bars = (a: number[], tones?: string, o: RowOptions = {}): View => row(a, tones, { ...o, bars: true });
export const list = (label: string, a: Val[], tones?: string): View => ({ k: 'array', label, cells: cells(a), tones: paint(tones), index: false, wrap: true });
export const bits = (label: string, digits: string, tones?: string): View => row(digits, tones, { label, index: [...digits].map((_, i) => 2 ** (digits.length - 1 - i)) });
export const stack = (label: string, items: Val[]): View => ({ k: 'stack', label, items });
export const queue = (label: string, items: Val[]): View => ({ k: 'queue', label, items, ends: ['front', 'back'] });
export const table = (label: string, entries: [Val, Val][], hot?: Val): View => ({ k: 'map', label, entries, hot });
export const spans = (label: string, max: number, items: [number, number][], tones?: string): View => ({ k: 'spans', label, max, items, tones: paint(tones) });

/** Rows of values; tones holds one string per row. */
export const grid = (rows: (Val[] | string)[], tones: string[] = [], o: { label?: string; rowHead?: Val[]; colHead?: Val[] } = {}): View => ({
  k: 'grid', ...o, rows: rows.map((r) => [...r]),
  tones: Object.fromEntries(tones.flatMap((s, i) => Object.entries(paint(s)).map(([j, t]) => [`${i},${j}`, t]))),
});

type Named = { label?: string; badges?: Val[]; ptr?: Record<string, number> };
const badge = (b?: Val[]) => (b ? Object.fromEntries(b.flatMap((v, i) => (v === '' ? [] : [[i, v]]))) : undefined);
/** A binary tree in level order. Tones and badges count the existing nodes from the top. */
export const tree = (level: (number | null)[], tones?: string, o: Named = {}): View => ({ k: 'tree', nodes: treeFrom(level).nodes, tones: paint(tones), label: o.label, ptr: o.ptr, badges: badge(o.badges) });
/** Any tree, written as "root<child|child<leaf>>". Tones count the nodes in reading order. */
export const nest = (s: string, tones?: string, o: Named = {}): View => {
  const nodes: { id: number; v: Val; parent: number | null }[] = [];
  const open: number[] = [];
  for (const part of s.match(/[<>|]|[^<>|]+/g)!) {
    if (part === '<') open.push(nodes.length - 1);
    else if (part === '>') open.pop();
    else if (part !== '|') nodes.push({ id: nodes.length, v: part, parent: open.at(-1) ?? null });
  }
  return { k: 'tree', nodes, tones: paint(tones), label: o.label, ptr: o.ptr, badges: badge(o.badges) };
};

/** Edges are "a-b" or "a-b:weight"; edge tones are listed in the same order. */
export const graph = (at: [number, number][], edges: string, o: { tones?: string; lit?: string; badges?: Val[]; directed?: boolean; names?: Val[] } = {}): View => {
  const e = edges.split(' ').map((x) => x.split(/[-:]/).map(Number)).map(([a, b, w]) => ({ a, b, w }));
  const lit = paint(o.lit);
  return {
    k: 'graph', width: 340, directed: o.directed, tones: paint(o.tones), badges: badge(o.badges), edges: e,
    nodes: at.map(([x, y], id) => ({ id, x, y, v: o.names?.[id] })),
    edgeTones: Object.fromEntries(e.flatMap(({ a, b }, i) => (lit[i] ? [[`${Math.min(a, b)}-${Math.max(a, b)}`, lit[i]]] : []))),
  };
};

/** A linked list. Without next, every node points at the one after it. */
export const links = (vals: Val[], ptr: Record<string, number>, tones?: string, o: { next?: (number | null)[]; prev?: (number | null)[]; label?: string } = {}): View => ({
  k: 'list', vals, ptr, tones: paint(tones), label: o.label, prev: o.prev,
  next: o.next ?? vals.map((_, i) => (i + 1 < vals.length ? i + 1 : null)),
});
export const back = (n: number) => Array.from({ length: n }, (_, i) => (i ? i - 1 : null));

export const pic = (to: string, title: string, text: string, ...views: View[]): Panel => ({ to, title, text, views });
