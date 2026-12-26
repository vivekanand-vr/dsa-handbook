// Helpers for the heap, graph, dynamic programming and trie visualizations.
import { cells, type Example, type Frame, type Input, plural, Rec, type Tones, type TreeNode, type Val, type View } from './core.ts';

/** Example rows: a label, then one value per key. A missing value keeps the default. */
export const ex = (keys: string[], ...rows: (string | undefined)[][]): Example[] =>
  rows.map(([label, ...v]) => ({ label: label!, set: Object.fromEntries(keys.flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]!]]))) }));
export const words = (s: string) => s.trim().split(/[\s,]+/).filter(Boolean);
export const csv = (a: Val[]) => a.join(', ');
export const inf = (v: number): Val => (Number.isFinite(v) ? v : '∞');
export const quote = (s: string) => `"${s}"`;

/** A recorder for runs that can get long: past the budget steps are counted, not kept. */
export class Steps extends Rec {
  skipped = 0;
  override add(at: string, note: string, views: View[], vars?: Frame['vars']) {
    if (this.frames.length < 560) this.frames.push({ at, note, views, vars });
    else this.skipped++;
  }
  /** The closing frame, always kept. It carries the answer. */
  end(at: string, note: string, views: View[], ans: Val | boolean, vars: Frame['vars'] = {}) {
    this.frames.push({ at, note: note + (this.skipped ? ` (${plural(this.skipped, 'more step')} not shown)` : ''), views, vars: { ...vars, ans } });
    return this.frames;
  }
}

// ---------- heaps ----------

/** A binary heap that can draw itself. Each value keeps its id, so it slides when it moves. */
export class Heap<T> {
  a: { id: number; x: T }[] = [];
  made = 0;
  above: (a: T, b: T) => boolean;
  show: (x: T) => Val;
  label: string;
  constructor(label: string, above: (a: T, b: T) => boolean, show: (x: T) => Val = String) {
    this.label = label;
    this.above = above;
    this.show = show;
  }
  get size() {
    return this.a.length;
  }
  get top() {
    return this.a[0].x;
  }
  swap(i: number, j: number) {
    [this.a[i], this.a[j]] = [this.a[j], this.a[i]];
  }
  /** The slot that belongs on top among i and its children. */
  best(i: number) {
    let b = i;
    for (const c of [2 * i + 1, 2 * i + 2]) if (c < this.size && this.above(this.a[c].x, this.a[b].x)) b = c;
    return b;
  }
  push(x: T) {
    const id = this.made++;
    this.a.push({ id, x });
    for (let i = this.size - 1; i > 0 && this.above(this.a[i].x, this.a[(i - 1) >> 1].x); i = (i - 1) >> 1) this.swap(i, (i - 1) >> 1);
    return id;
  }
  pop(): T {
    const { x } = this.a[0];
    const last = this.a.pop()!;
    if (this.size) {
      this.a[0] = last;
      for (let i = 0, b; (b = this.best(i)) !== i; i = b) this.swap(i, b);
    }
    return x;
  }
  /** Tones go by slot, or to the value with the given id. */
  view(tones: Tones = {}, id?: number, tone: Tones[string] = 'change'): View {
    const t: Tones = Object.fromEntries(Object.entries(tones).filter(([i]) => this.a[+i]).map(([i, x]) => [this.a[+i].id, x]));
    if (id !== undefined && this.a.some((e) => e.id === id)) t[id] = tone;
    const nodes: TreeNode[] = this.a.map((e, i) => ({ id: e.id, v: this.show(e.x), slot: i, parent: i ? this.a[(i - 1) >> 1].id : null }));
    return { k: 'tree', label: this.label, nodes, tones: t };
  }
}

// ---------- graphs ----------

export const ek = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const HEX = [[0.08, 0.5], [0.32, 0.14], [0.32, 0.86], [0.62, 0.14], [0.62, 0.86], [0.92, 0.5]];
/** Where to draw n vertices: a fixed picture for six, otherwise around an ellipse, so no edge runs through a vertex. */
export const place = (n: number, from = 0) =>
  Array.from({ length: n }, (_, i) => {
    if (n === 1) return { id: from, x: 0.5, y: 0.5 };
    if (n === 6) return { id: i + from, x: HEX[i][0], y: HEX[i][1] };
    const t = 2 * Math.PI * (i / n);
    return { id: i + from, x: 0.5 - 0.42 * Math.cos(t), y: 0.5 - 0.42 * Math.sin(t) };
  });
export const links = (edges: number[][]) => edges.map(([a, b, w]) => ({ a, b, w }));
/** Neighbours in input order, as the C++ builds them. */
export const adjacency = (n: number, edges: number[][], directed = false) => {
  const adj: { v: number; w: number }[][] = Array.from({ length: n }, () => []);
  for (const [a, b, w = 1] of edges) {
    adj[a].push({ v: b, w });
    if (!directed) adj[b].push({ v: a, w });
  }
  return adj;
};
export const edgeRule = (n: number, edges: number[][], { directed = false, from = 0 } = {}): string | null => {
  const seen = new Set<string>();
  for (const [a, b] of edges) {
    if (a < from || b < from || a >= n + from || b >= n + from) return `Edges: vertices are numbered ${from} to ${n + from - 1}.`;
    if (a === b) return 'Edges: a vertex cannot be joined to itself.';
    const k = directed ? `${a}>${b}` : ek(a, b);
    if (seen.has(k)) return `Edges: ${a}, ${b} is there twice.`;
    seen.add(k);
  }
  return null;
};
export const paint = (ids: Iterable<Val>, tone: Tones[string]): Tones => Object.fromEntries([...ids].map((i) => [i, tone]));

/** Disjoint sets drawn as trees: roots on top, an arrow from each element to its parent. */
export const forest = (parent: number[], ids: number[], tones: Tones = {}): View => {
  const pos: Record<number, { x: number; y: number }> = {};
  let next = 0;
  let deep = 1;
  const put = (x: number, depth: number): number => {
    deep = Math.max(deep, depth);
    const xs = ids.filter((c) => c !== x && parent[c] === x).map((c) => put(c, depth + 1));
    const at = xs.length ? (xs[0] + xs.at(-1)!) / 2 : next++;
    pos[x] = { x: at, y: depth };
    return at;
  };
  ids.filter((x) => parent[x] === x).forEach((x) => put(x, 0));
  const step = Math.min(0.45, 0.95 / deep);
  return { k: 'graph', directed: true, nodes: ids.map((id) => ({ id, x: (pos[id].x + 0.5) / next, y: 0.05 + pos[id].y * step })), edges: ids.filter((x) => parent[x] !== x).map((x) => ({ a: x, b: parent[x] })), tones };
};
/** Union by size with path compression, as in the C++ helper class. */
export class Sets {
  parent: number[];
  size: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = Array(n).fill(1);
  }
  find(x: number): number {
    return this.parent[x] === x ? x : (this.parent[x] = this.find(this.parent[x]));
  }
  union(x: number, y: number) {
    let [a, b] = [this.find(x), this.find(y)];
    if (a === b) return false;
    if (this.size[a] < this.size[b]) [a, b] = [b, a];
    this.parent[b] = a;
    this.size[a] += this.size[b];
    return true;
  }
  /** Root and members of each set, as a map view. */
  view(label: string, among: number[], name: (i: number) => Val = (i) => i, hot?: number): View {
    const all = new Map<number, Val[]>();
    for (const i of among) all.set(this.find(i), [...(all.get(this.find(i)) ?? []), name(i)]);
    return map(label, [...all].map(([r, m]) => [name(r), m.join(' ')]), hot === undefined ? undefined : name(this.find(hot)));
  }
}

// ---------- grids and tables ----------

export const xy = (r: number, c: number) => `${r},${c}`;
export const area = (r0: number, c0: number, r1: number, c1: number, tone: Tones[string]): Tones => {
  const t: Tones = {};
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) t[xy(r, c)] = tone;
  return t;
};
export const grid = (label: string, rows: Val[][], tones: Tones = {}, rowHead?: Val[], colHead?: Val[]): View => ({ k: 'grid', label, rows: rows.map((x) => [...x]), tones, rowHead, colHead });
/** A tone for each cell, worked out from its value. */
export const tint = <T extends Val>(rows: T[][], pick: (v: T, r: number, c: number) => Tones[string] | undefined | false): Tones => {
  const t: Tones = {};
  rows.forEach((x, r) => x.forEach((v, c) => {
    const tone = pick(v, r, c);
    if (tone) t[xy(r, c)] = tone;
  }));
  return t;
};
export const blank = (n: number, m: number, v: Val = ''): Val[][] => Array.from({ length: n }, () => Array(m).fill(v));
export const upTo = (n: number, from = 0) => Array.from({ length: n }, (_, i) => i + from);
/** A row of values with its own label. */
export const line = (label: string, a: Val[], tones: Tones = {}, ptr?: Record<string, number>, index?: Val[]): View => {
  const on = Object.entries(ptr ?? {}).filter(([, i]) => i >= 0 && i < a.length);
  return { k: 'array', label, cells: cells(a), tones, ptr: on.length ? Object.fromEntries(on) : undefined, index };
};
export const map = (label: string, entries: [Val, Val][], hot?: Val): View => ({ k: 'map', label, entries: entries.map((e) => [e[0], e[1]]), hot });
export const queue = (label: string, items: Val[]): View => ({ k: 'queue', label, items: [...items], ends: ['front', 'back'] });
export const best = (label: string, items: Val[]): View => ({ k: 'queue', label, items: [...items], ends: ['top', ''] });
export const stack = (label: string, items: Val[]): View => ({ k: 'stack', label, items: [...items] });
/** Draws one graph again and again with different tones. */
export const drawer = (n: number, edges: number[][], { directed = false, from = 0, names }: { directed?: boolean; from?: number; names?: Val[] } = {}) => {
  const nodes = place(n, from).map((x, i) => ({ ...x, v: names?.[i] }));
  const drawn = links(edges);
  return (tones: Tones = {}, edgeTones: Tones = {}, badges?: Record<string, Val>): View => ({ k: 'graph', nodes, edges: drawn, directed, tones, edgeTones, badges });
};
export const nInput = (value: string, max = 8, label = 'Vertices'): Input => ({ key: 'n', label, kind: 'int', value, min: 1, max });
export const edgesInput = (value: string, { cols = 2, top = 9, max = 14, label = 'Edges (a pair per row)', key = 'edges' } = {}): Input => ({ key, label, kind: 'rows', value, min: 0, max, cols: [cols, cols], range: [0, top] });
export const gridInput = (key: string, label: string, value: string, range: [number, number], { max = 5, cols = 6 } = {}): Input => ({ key, label, kind: 'rows', value, min: 1, max, cols: [1, cols], range });
