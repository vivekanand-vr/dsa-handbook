// A visualization is a pure function: inputs -> list of frames. The player only draws frames.

/** active: being looked at now · compare: weighed against it · change: just written
 *  done: final · mark: remembered (best, pivot, window) · dim: out of play */
export type Tone = 'active' | 'compare' | 'change' | 'done' | 'mark' | 'dim';
export type Val = string | number;
export type Tones = Record<string, Tone>;

export type Cell = { id: Val; v: Val; hole?: boolean };
export type TreeNode = { id: Val; v: Val; parent: Val | null; side?: 'l' | 'r'; slot?: number };

export type View =
  | { k: 'array'; label?: string; cells: Cell[]; tones?: Tones; ptr?: Record<string, number>; range?: [number, number]; bars?: boolean; index?: Val[] | false; empty?: string; wrap?: boolean }
  | { k: 'stack'; label: string; items: Val[]; tone?: Tone }
  | { k: 'queue'; label: string; items: Val[]; tone?: Tone; ends?: [string, string] }
  | { k: 'map'; label: string; entries: [Val, Val][]; hot?: Val; empty?: string }
  /** prev: the backward links of a doubly linked list, drawn under the forward ones */
  | { k: 'list'; label?: string; vals: Val[]; next: (number | null)[]; prev?: (number | null)[]; ptr: Record<string, number | null>; tones?: Tones }
  | { k: 'tree'; label?: string; nodes: TreeNode[]; shown?: number; tones?: Tones; ptr?: Record<string, Val | null>; badges?: Record<string, Val> }
  | { k: 'graph'; width?: number; nodes: { id: number; x: number; y: number; v?: Val }[]; edges: { a: number; b: number; w?: number }[]; directed?: boolean; tones?: Tones; edgeTones?: Tones; badges?: Record<string, Val> }
  | { k: 'spans'; label: string; items: [number, number][]; max: number; tones?: Tones; empty?: string }
  | { k: 'grid'; label?: string; rows: Val[][]; tones?: Tones; rowHead?: Val[]; colHead?: Val[] };

export type Frame = {
  /** text of the C++ line being executed; append "@2" for its second occurrence */
  at: string;
  note: string;
  vars?: Record<string, Val | boolean>;
  views: View[];
};

export type Input = {
  key: string;
  label: string;
  /** rows: a matrix or a list of pairs, rows separated by semicolons */
  kind: 'ints' | 'int' | 'text' | 'tree' | 'rows';
  value: string;
  /** limits: number of items (ints, tree), rows (rows), length (text) or value (int) */
  max: number;
  min?: number;
  /** allowed range of each number in a list */
  range?: [number, number];
  /** rows only: fewest and most values in a row */
  cols?: [number, number];
  pattern?: RegExp;
  hint?: string;
};

export type Args = Record<string, any>;

/** A named input to dry run. Inputs it leaves out keep their default value. */
export type Example = { label: string; set: Record<string, string> };

export type Viz = {
  id: string;
  title: string;
  /** heading in the visualizer gallery */
  group: string;
  blurb: string;
  /** the C++ file this animates: code and page link both come from it */
  file: string;
  /** which functions of that file to show, by how their first line starts */
  fns: string[];
  inputs: Input[];
  examples?: Example[];
  /** a rule across inputs; returns the message to show when it is broken */
  check?: (args: Args) => string | null;
  build: (args: Args) => Frame[];
};

export class Rec {
  frames: Frame[] = [];
  add(at: string, note: string, views: View[], vars?: Frame['vars']) {
    if (this.frames.length < 600) this.frames.push({ at, note, views, vars });
  }
}

export const cells = (a: Val[]): Cell[] => a.map((v, i) => ({ id: i, v }));
export const span = (from: number, to: number, tone: Tone): Tones => {
  const t: Tones = {};
  for (let i = from; i <= to; i++) t[i] = tone;
  return t;
};

/** A row of cells. Pointers and ranges that have run off the array are left out. */
export const row = (a: Val[], tones: Tones = {}, ptr: Record<string, number> = {}, range?: [number, number], label?: string): View => {
  const on = Object.entries(ptr).filter(([, i]) => i >= 0 && i < a.length);
  return { k: 'array', label, cells: cells(a), tones, ptr: on.length ? Object.fromEntries(on) : undefined, range: range && range[0] <= range[1] ? range : undefined };
};
/** A result that grows: wraps onto new lines, no index row, "empty" until something is in it. */
export const out = (label: string, a: Val[], tones: Tones = {}): View => ({ k: 'array', label, cells: cells(a), tones, index: false, empty: 'empty', wrap: true });
/** Gives every position whose value passes the test the same tone. */
export const where = <T,>(a: T[], test: (v: T, i: number) => boolean, tone: Tone): Tones => Object.fromEntries(a.flatMap((v, i) => (test(v, i) ? [[i, tone]] : [])));
/** An integer as w binary digits (two's complement), with place values underneath. */
export const binary = (label: string, v: number, w: number, tones: Tones = {}): View => ({ k: 'array', label, cells: cells([...(v >>> 0).toString(2).padStart(w, '0').slice(-w)]), index: Array.from({ length: w }, (_, i) => 2 ** (w - 1 - i)), tones });
/** Tones for the set bits of v in a row drawn by binary(). */
export const ones = (v: number, w: number, tone: Tone): Tones => where(Array.from({ length: w }), (_, i) => ((v >> (w - 1 - i)) & 1) === 1, tone);
export const width = (...v: number[]) => Math.max(4, ...v.map((x) => Math.abs(x).toString(2).length));
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function parseInput(input: Input, raw: string): { value?: any; error?: string } {
  const s = raw.trim();
  const int = (x: string) => (/^-?\d+$/.test(x) ? Number(x) : NaN);
  if (input.kind === 'int') {
    const v = int(s);
    const min = input.min ?? 0;
    if (Number.isNaN(v) || v < min || v > input.max) return { error: `${input.label}: enter a whole number from ${min} to ${input.max}.` };
    return { value: v };
  }
  if (input.kind === 'text') {
    if (s.length < (input.min ?? 1) || s.length > input.max) return { error: `${input.label}: use ${input.min ?? 1} to ${input.max} characters.` };
    if (input.pattern && !input.pattern.test(s)) return { error: `${input.label}: ${input.hint}.` };
    return { value: s };
  }
  if (input.kind === 'rows') {
    const lines = s.split(';').map((l) => l.trim()).filter(Boolean);
    const [a, b] = input.cols!;
    if (lines.length < (input.min ?? 1) || lines.length > input.max) return { error: `${input.label}: enter ${input.min ?? 1} to ${input.max} rows, separated by semicolons.` };
    const rows: any[] = [];
    for (const l of lines) {
      const { value, error } = parseInput({ ...input, kind: 'ints', min: a, max: b }, l);
      if (error) return { error };
      rows.push(value);
    }
    if (rows.some((x) => x.length !== rows[0].length)) return { error: `${input.label}: every row needs the same number of values.` };
    return { value: rows };
  }
  const parts = s.split(/[\s,]+/).filter(Boolean);
  const [lo, hi] = input.range ?? [-99, 99];
  if (parts.length < (input.min ?? 1) || parts.length > input.max) return { error: `${input.label}: enter ${input.min === input.max ? input.max : `${input.min ?? 1} to ${input.max}`} values, separated by commas.` };
  const out = parts.map((p) => (input.kind === 'tree' && p === 'null' ? null : int(p)));
  if (out.some((v) => v !== null && (Number.isNaN(v) || v < lo || v > hi))) {
    return { error: `${input.label}: every value must be a whole number from ${lo} to ${hi}${input.kind === 'tree' ? ', or null' : ''}.` };
  }
  if (input.kind === 'tree' && out[0] === null) return { error: `${input.label}: the first value is the root and cannot be null.` };
  return { value: out };
}

/** Reads every example of a visualization, the default input first. */
export const examplesOf = (v: Viz): Example[] => (v.examples ? [{ label: 'Default', set: {} }, ...v.examples] : []);

export type BinNode = { id: number; v: number; l: BinNode | null; r: BinNode | null };

/** LeetCode-style level order, e.g. [1, 2, 3, null, 4] */
export function treeFrom(level: (number | null)[]): { root: BinNode; nodes: TreeNode[] } {
  const nodes: TreeNode[] = [];
  const make = (v: number, parent: number | null, side?: 'l' | 'r'): BinNode => {
    const n = { id: nodes.length, v, l: null, r: null };
    nodes.push({ id: n.id, v, parent, side });
    return n;
  };
  const root = make(level[0]!, null);
  const queue = [root];
  for (let i = 1; i < level.length && queue.length; ) {
    const p = queue.shift()!;
    for (const side of ['l', 'r'] as const) {
      const v = level[i++];
      if (v == null) continue;
      p[side] = make(v, p.id, side);
      queue.push(p[side]!);
    }
  }
  return { root, nodes };
}

/** The nodes as they hang now, for trees that change shape. */
export function flat(root: BinNode | null): TreeNode[] {
  const list: TreeNode[] = [];
  const go = (n: BinNode | null, parent: number | null, side?: 'l' | 'r') => {
    if (!n) return;
    list.push({ id: n.id, v: n.v, parent, side });
    go(n.l, n.id, 'l');
    go(n.r, n.id, 'r');
  };
  go(root, null);
  return list;
}

/** Finds which displayed code line a frame's `at` text refers to. */
export function lineOf(lines: string[], at: string): number {
  const [, text, nth] = at.match(/^(.*?)(?:@(\d))?$/s)!;
  let left = Number(nth ?? 1);
  return lines.findIndex((l) => l.includes(text) && --left === 0);
}

/** Cuts the named top-level functions (or classes) out of a C++ source. */
export function pickFunctions(code: string, starts: string[]): string[] {
  const src = code.split('\n');
  const out: string[] = [];
  for (const s of starts) {
    const from = src.findIndex((l) => l.startsWith(s));
    if (from < 0) throw new Error(`No line starts with "${s}"`);
    let depth = 0;
    let opened = false;
    let to = from;
    for (; to < src.length; to++) {
      const l = src[to].replace(/\/\/.*$/, '').replace(/'[{}]'/g, '');
      for (const c of l) {
        if (c === '{') (depth++, (opened = true));
        if (c === '}') depth--;
      }
      if (opened && depth <= 0) break;
    }
    if (out.length) out.push('');
    out.push(...src.slice(from, to + 1));
  }
  return out;
}
