// Every module in FULL is fully covered: every problem has a visualization
// with several dry runs, and every answer is checked against an independent one on random input.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Args, examplesOf, type Frame, lineOf, parseInput, pickFunctions, type Viz } from '../src/viz/core.ts';
import { VIZ, vizById } from '../src/viz/index.ts';
import { buildCatalog } from './catalog.ts';
import { pageCode } from './page-code.ts';

const FULL = ['arrays', 'binary-search', 'strings', 'linked-list', 'bit-manipulation', 'binary-search-trees', 'stacks-and-queues', 'sliding-window-and-two-pointers', 'greedy-algorithms', 'recursion', 'binary-trees', 'heaps', 'graphs', 'dynamic-programming', 'tries', 'advanced-topics'];
const covered = buildCatalog().problems.filter((p) => FULL.includes(p.module));
const sources = new Map<string, string[]>();
const codeOf = (v: Viz) => {
  if (!sources.has(v.id)) sources.set(v.id, pickFunctions(pageCode(v.file), v.fns));
  return sources.get(v.id)!;
};
const inspect = (v: Viz, frames: Frame[], what: string) => {
  assert.ok(frames.length > 1 && frames.length < 600, `${v.id}, ${what}: ${frames.length} frames`);
  for (const f of frames) {
    const i = lineOf(codeOf(v), f.at);
    assert.ok(i >= 0, `${v.id}, ${what}: no code line matches "${f.at}"`);
    assert.ok(!codeOf(v)[i].trim().startsWith('//'), `${v.id}, ${what}: "${f.at}" points at a comment`);
    assert.doesNotMatch(f.note, /undefined|NaN|null\b|\[object/, `${v.id}, ${what}`);
    for (const w of f.views) {
      if (w.k === 'array') {
        assert.equal(new Set(w.cells.map((c) => c.id)).size, w.cells.length, `${v.id}, ${what}: cell ids`);
        for (const [name, p] of Object.entries(w.ptr ?? {})) assert.ok(p >= 0 && p < w.cells.length, `${v.id}, ${what}: pointer ${name} is off the array`);
      }
      if (w.k === 'tree') assert.equal(new Set(w.nodes.map((n) => n.id)).size, w.nodes.length, `${v.id}, ${what}: node ids`);
    }
  }
};

test('every problem in the covered modules has a visualization with dry runs', () => {
  assert.ok(covered.length > 60);
  for (const p of covered) {
    const v = VIZ.find((x) => x.file === p.file);
    assert.ok(v, `no visualization for ${p.file}`);
    assert.ok(examplesOf(v).length >= 4, `${v.id}: too few examples`);
  }
  assert.equal(new Set(VIZ.map((v) => v.id)).size, VIZ.length, 'ids are unique');
  assert.equal(new Set(VIZ.map((v) => v.file)).size, VIZ.length, 'one visualization per file');
});

for (const v of VIZ.filter((x) => x.examples)) {
  test(`${v.id}: every example runs`, () => {
    const list = examplesOf(v);
    assert.equal(new Set(list.map((e) => e.label)).size, list.length, 'labels are unique');
    assert.equal(new Set(list.map((e) => JSON.stringify(v.inputs.map((i) => e.set[i.key] ?? i.value)))).size, list.length, 'inputs are unique');
    for (const e of list) {
      for (const k of Object.keys(e.set)) assert.ok(v.inputs.some((i) => i.key === k), `${e.label}: unknown input ${k}`);
      const args: Args = {};
      for (const i of v.inputs) {
        const { value, error } = parseInput(i, e.set[i.key] ?? i.value);
        assert.equal(error, undefined, e.label);
        args[i.key] = value;
      }
      assert.equal(v.check?.(args) ?? null, null, e.label);
      inspect(v, v.build(args), e.label);
    }
  });
}

let seed = 11;
const rnd = (lo: number, hi: number) => lo + ((seed = (seed * 48271) % 2147483647) % (hi - lo + 1));
const list = (n: number, lo: number, hi: number) => Array.from({ length: n }, () => rnd(lo, hi));
const asc = (a: number[]) => [...a].sort((x, y) => x - y);
const shuffle = (a: number[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const distinct = (n: number, lo: number, hi: number) => shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, n);
const csv = (a: unknown[]) => a.join(', ');
const rowsOf = (m: number[][]) => m.map(csv).join('; ');
const matrix = (n: number, m: number, lo: number, hi: number) => Array.from({ length: n }, () => list(m, lo, hi));
const subs = (a: number[]) => a.flatMap((_, i) => a.slice(i).map((_, j) => a.slice(i, i + j + 1)));
const add = (a: number[]) => a.reduce((x, y) => x + y, 0);
const xor = (a: number[]) => a.reduce((x, y) => x ^ y, 0);
const pop = (n: number) => n.toString(2).replace(/0/g, '').length;
const combos = (a: number[], k: number): number[][] => (k === 0 ? [[]] : a.flatMap((x, i) => combos(a.slice(i + 1), k - 1).map((c) => [x, ...c])));
const quoted = (sets: number[][]) => [...new Set(sets.map((s) => `[${csv(s)}]`))].sort().join(' ');

/** Random inputs, and the answer worked out another way. Returning null skips the round. */
const compare = (id: string, make: () => [Args, unknown] | null, tidy: (x: any) => unknown = (x) => x) =>
  test(`${id}: correct on random input`, () => {
    const v = vizById(id);
    let ran = 0;
    for (let i = 0; i < 120; i++) {
      const made = make();
      if (!made) continue;
      const [args, want] = made;
      const what = JSON.stringify(args);
      assert.equal(v.check?.(args) ?? null, null, what);
      const frames = v.build(structuredClone(args));
      inspect(v, frames, what);
      const got = frames.at(-1)!.vars!.ans;
      assert.notEqual(got, undefined, `${what}: no answer`);
      // some problems have several right answers: then the expected value is a test for one
      if (typeof want === 'function') assert.ok(want(got), `${what}: ${got}`);
      else assert.equal(tidy(got), want, what);
      ran++;
    }
    assert.ok(ran > 25, `only ${ran} rounds`);
  });
const arr = (make: () => number[], want: (a: number[]) => unknown) => () => {
  const a = make();
  return [{ arr: a }, want(a)] as [Args, unknown];
};

// arrays
compare('rotated-sorted-check', arr(() => { const s = asc(list(rnd(1, 8), 0, 6)); const p = rnd(0, s.length - 1); return rnd(0, 2) ? [...s.slice(p), ...s.slice(0, p)] : shuffle(s); }, (a) => a.some((_, i) => { const b = [...a.slice(i), ...a.slice(0, i)]; return csv(b) === csv(asc(b)); })));
compare('rotate-array', () => { const a = list(rnd(1, 12), 0, 99); const k = rnd(0, 50); const p = k % a.length; return [{ arr: a, k }, csv([...a.slice(p), ...a.slice(0, p)])]; });
compare('second-largest', arr(() => list(rnd(1, 9), -9, 9), (a) => asc([...new Set(a)]).at(-2) ?? -1));
compare('union', () => { const [a, b] = [asc(list(rnd(1, 9), 0, 9)), asc(list(rnd(1, 9), 0, 9))]; return [{ a, b }, csv(asc([...new Set([...a, ...b])]))]; });
compare('missing-number', () => { const n = rnd(1, 11); const a = distinct(n, 0, n); return [{ arr: a }, Array.from({ length: n + 1 }, (_, i) => i).find((x) => !a.includes(x))]; });
compare('consecutive-ones', arr(() => list(rnd(1, 14), 0, 1), (a) => Math.max(...a.join('').split('0').map((s) => s.length))));
for (const id of ['single-number', 'single-number-bits']) compare(id, () => { const [one, ...rest] = distinct(rnd(1, 6), 0, 63); return [{ arr: shuffle([one, ...rest, ...rest]) }, one]; });
const longest = (a: number[], k: number) => Math.max(0, ...subs(a).filter((s) => add(s) === k).map((s) => s.length));
compare('longest-sum-k', () => { const a = list(rnd(1, 10), -5, 5); const k = rnd(-6, 8); return [{ arr: a, k }, longest(a, k)]; });
compare('longest-sum-zero', arr(() => list(rnd(1, 10), -5, 5), (a) => longest(a, 0)));
compare('remove-duplicates', arr(() => asc(list(rnd(1, 12), 0, 6)), (a) => new Set(a).size));
compare('move-zeros-loop', arr(() => list(rnd(1, 12), 0, 3), (a) => csv([...a.filter(Boolean), ...a.filter((x) => !x)])));
compare('sort-colors', arr(() => list(rnd(1, 12), 0, 2), (a) => csv(asc(a))));
compare('next-permutation', arr(() => list(rnd(1, 5), 0, 4), (a) => {
  const perms = (x: number[]): number[][] => (x.length < 2 ? [x] : x.flatMap((y, i) => perms([...x.slice(0, i), ...x.slice(i + 1)]).map((p) => [y, ...p])));
  const every = [...new Set(perms(a).map(csv))].sort();
  return every[(every.indexOf(csv(a)) + 1) % every.length];
}));
compare('stock', arr(() => list(rnd(1, 12), 0, 30), (a) => Math.max(0, ...a.flatMap((x, i) => a.slice(i).map((y) => y - x)))));
compare('rearrange-signs', () => { const n = rnd(1, 6); const p = list(n, 1, 9); const m = list(n, -9, -1); const [x, y] = [[...p], [...m]]; const mix: number[] = []; while (x.length || y.length) mix.push(x.length && (!y.length || rnd(0, 1)) ? x.shift()! : y.shift()!); return [{ arr: mix }, csv(p.flatMap((v, i) => [v, m[i]]))]; });
compare('adjacent-pairs', arr(() => list(rnd(2, 12), -9, 30), (a) => Math.max(...subs(a).filter((s) => s.length > 1).map((s) => { const [x, y] = asc(s); return x + y; }))));
compare('leaders', arr(() => list(rnd(1, 12), -9, 20), (a) => csv(a.filter((x, i) => a.slice(i).every((y) => y <= x)))));
compare('longest-consecutive', arr(() => list(rnd(1, 10), -6, 9), (a) => { let best = 0; for (let s = -6; s <= 9; s++) for (let l = 0; a.includes(s + l); l++) best = Math.max(best, l + 1); return best; }));
compare('subarray-sum-count', () => { const a = list(rnd(1, 10), -4, 4); const k = rnd(-5, 6); return [{ arr: a, k }, subs(a).filter((s) => add(s) === k).length]; });
compare('subarrays-xor-k', () => { const a = list(rnd(1, 10), 0, 7); const k = rnd(0, 8); return [{ arr: a, k }, subs(a).filter((s) => xor(s) === k).length]; });
compare('set-zeros', () => { const m = matrix(rnd(1, 5), rnd(1, 5), 0, 5); return [{ m }, rowsOf(m.map((r, i) => r.map((x, j) => (m[i].includes(0) || m.some((q) => q[j] === 0) ? 0 : x))))]; });
compare('rotate-matrix', () => { const n = rnd(1, 5); const m = matrix(n, n, 0, 99); return [{ m }, rowsOf(m.map((r, i) => r.map((_, j) => m[n - 1 - j][i])))]; });
compare('spiral-order', () => {
  const m = matrix(rnd(1, 5), rnd(1, 6), 0, 99);
  // peel off the top row, then turn the rest a quarter
  const peel = (x: number[][]): number[] => (x.length && x[0].length ? [...x[0], ...peel(x[0].map((_, j) => x.slice(1).map((r) => r[j])).reverse())] : []);
  return [{ m }, csv(peel(m))];
});
compare('pascal', () => { const n = rnd(1, 9); const f = (x: number): number => (x < 2 ? 1 : x * f(x - 1)); return [{ n }, csv(Array.from({ length: n }, (_, j) => f(n - 1) / f(j) / f(n - 1 - j)))]; });
compare('majority-two', arr(() => list(rnd(1, 12), 0, 4), (a) => csv(asc([...new Set(a)].filter((x) => a.filter((y) => y === x).length > Math.floor(a.length / 3))))), (s: string) => (s ? csv(asc(s.split(', ').map(Number))) : ''));
compare('three-sum', arr(() => list(rnd(3, 10), -5, 5), (a) => quoted(combos(asc(a), 3).filter((c) => add(c) === 0))), (s: string) => (s ? s.split(/(?<=\]) /).sort().join(' ') : ''));
compare('four-sum', () => { const a = list(rnd(4, 8), -5, 5); const target = rnd(-6, 6); return [{ arr: a, target }, quoted(combos(asc(a), 4).filter((c) => add(c) === target))]; }, (s: string) => (s ? s.split(/(?<=\]) /).sort().join(' ') : ''));
compare('merge-intervals', () => {
  const m = Array.from({ length: rnd(1, 7) }, () => asc(list(2, 0, 20)));
  // half steps tell touching intervals (merged) from neighbours with a gap (kept apart)
  const on = Array.from({ length: 42 }, (_, i) => m.some(([a, b]) => i >= 2 * a && i <= 2 * b));
  const want: number[][] = [];
  on.forEach((x, i) => { if (x && !on[i - 1]) want.push([i / 2, i / 2]); if (x) want.at(-1)![1] = i / 2; });
  return [{ m }, rowsOf(want)];
});
compare('merge-sorted-arrays', () => { const [a, b] = [asc(list(rnd(1, 6), -9, 20)), asc(list(rnd(1, 6), -9, 20))]; return [{ a, b }, csv(asc([...a, ...b]))]; });
compare('missing-repeating', () => { const n = rnd(2, 12); const all = Array.from({ length: n }, (_, i) => i + 1); const [x, y] = distinct(2, 1, n); return [{ arr: shuffle(all.map((v) => (v === y ? x : v))) }, `${x}, ${y}`]; });
compare('inversion-count', arr(() => list(rnd(1, 8), 0, 9), (a) => combos(a, 2).filter(([x, y]) => x > y).length));
compare('reverse-pairs', arr(() => list(rnd(1, 8), -9, 20), (a) => combos(a, 2).filter(([x, y]) => x > 2 * y).length));
compare('max-product', arr(() => list(rnd(1, 9), -4, 4), (a) => Math.max(...subs(a).map((s) => s.reduce((x, y) => x * y, 1))) + 0));

// binary search
const sortedList = (n: number, lo: number, hi: number) => asc(list(n, lo, hi));
const distinctAsc = (n: number, lo: number, hi: number) => asc(distinct(n, lo, hi));
const rotate = (a: number[]) => { const p = rnd(0, a.length - 1); return [...a.slice(p), ...a.slice(0, p)]; };
/** The smallest possible largest part when a is cut into at most k runs, by trying every cut. */
const minMaxSplit = (a: number[], k: number): number => {
  const go = (i: number, p: number): number => {
    if (i === a.length) return 0;
    if (!p) return Infinity;
    let best = Infinity;
    for (let j = i, s = 0; j < a.length; j++) best = Math.min(best, Math.max((s += a[j]), go(j + 1, p - 1)));
    return best;
  };
  return go(0, k);
};
const floorCeil = (a: number[], x: number) => { const f = a.filter((v) => v <= x); const c = a.filter((v) => v >= x); return `${f.length ? Math.max(...f) : -1}, ${c.length ? Math.min(...c) : -1}`; };

compare('binary-search', () => { const a = distinctAsc(rnd(1, 12), -20, 40); const target = rnd(-22, 42); return [{ arr: a, target }, a.indexOf(target)]; });
compare('bs-floor', () => { const a = sortedList(rnd(1, 12), 0, 20); const x = rnd(-2, 22); return [{ arr: a, x }, a.findLastIndex((v) => v <= x)]; });
compare('bs-search-insert', () => { const a = distinctAsc(rnd(1, 12), 0, 30); const t = rnd(-2, 32); return [{ arr: a, t }, a.filter((v) => v < t).length]; });
compare('bs-floor-ceil-unsorted', () => { const a = list(rnd(1, 12), 0, 20); const x = rnd(0, 22); return [{ arr: a, x }, floorCeil(a, x)]; });
compare('bs-floor-ceil', () => { const a = sortedList(rnd(1, 12), 0, 20); const x = rnd(0, 22); return [{ arr: a, x }, floorCeil(a, x)]; });
compare('bs-ceil', () => { const a = sortedList(rnd(1, 12), 0, 20); const x = rnd(-2, 22); return [{ arr: a, x }, a.findIndex((v) => v >= x)]; });
compare('bs-first-last', () => { const a = sortedList(rnd(1, 12), 0, 6); const target = rnd(-1, 7); return [{ arr: a, target }, a.includes(target) ? `${a.indexOf(target)}, ${a.lastIndexOf(target)}` : '-1, -1']; });
compare('bs-count', () => { const a = sortedList(rnd(1, 12), 0, 6); const target = rnd(-1, 7); return [{ arr: a, target }, a.filter((v) => v === target).length]; });
compare('rotated-search', () => { const a = rotate(distinctAsc(rnd(1, 12), 0, 30)); const x = rnd(0, 30); return [{ arr: a, x }, a.indexOf(x)]; });
compare('bs-rotated-dups', () => { const a = rotate(sortedList(rnd(1, 12), 0, 5)); const x = rnd(-1, 6); return [{ arr: a, x }, a.includes(x)]; });
compare('bs-rotated-min', arr(() => rotate(distinctAsc(rnd(1, 12), -20, 40)), (a) => Math.min(...a)));
compare('bs-single', () => { const [one, ...rest] = distinct(rnd(1, 6), 0, 40); return [{ arr: asc([one, ...rest, ...rest]) }, one]; });
compare('bs-rotation-count', arr(() => rotate(distinctAsc(rnd(1, 12), 0, 40)), (a) => a.indexOf(Math.min(...a))));
compare('bs-row-max-ones', () => { const c = rnd(1, 8); const m = Array.from({ length: rnd(1, 6) }, () => asc(list(c, 0, 1))); const ones = m.map(add); const best = Math.max(...ones); return [{ m }, best ? ones.indexOf(best) : -1]; });
compare('bs-matrix', () => { const [n, c] = [rnd(1, 5), rnd(1, 6)]; const flat = sortedList(n * c, -30, 60); const x = rnd(-32, 62); return [{ m: Array.from({ length: n }, (_, i) => flat.slice(i * c, i * c + c)), x }, flat.includes(x)]; });
compare('bs-matrix-ii', () => {
  const [n, c] = [rnd(1, 5), rnd(1, 6)];
  // each cell is at least its upper and left neighbours, so rows and columns both rise
  const m: number[][] = Array.from({ length: n }, () => Array(c).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) m[i][j] = Math.max(i ? m[i - 1][j] : 0, j ? m[i][j - 1] : 0) + rnd(0, 4);
  const x = rnd(0, 40);
  return [{ m, x }, m.flat().includes(x)];
});
compare('bs-matrix-median', () => { const [n, c] = [rnd(1, 5), rnd(1, 7)]; if ((n * c) % 2 === 0) return null; const m = Array.from({ length: n }, () => sortedList(c, 0, 30)); return [{ m }, asc(m.flat())[(n * c - 1) / 2]]; });
compare('bs-sqrt', () => { const x = rnd(0, 1000); return [{ x }, Math.floor(Math.sqrt(x))]; });
compare('bs-nth-root', () => { const n = rnd(1, 6); const m = rnd(0, 2) ? rnd(0, 1000) : rnd(1, 6) ** n; if (m > 1000) return null; let root = -1; for (let r = 0; r <= m; r++) if (r ** n === m) root = r; return [{ n, m }, root]; });
compare('bs-koko', () => { const a = list(rnd(1, 8), 1, 40); const h = rnd(a.length, 30); let s = 1; while (add(a.map((p) => Math.ceil(p / s))) > h) s++; return [{ arr: a, h }, s]; });
compare('bs-bouquets', () => {
  const a = list(rnd(1, 12), 1, 30);
  const [m, k] = [rnd(1, 4), rnd(1, 4)];
  if (m * k > a.length) return [{ arr: a, m, k }, -1];
  const made = (d: number) => a.map((x) => (x <= d ? '1' : '0')).join('').split('0').reduce((s, run) => s + Math.floor(run.length / k), 0);
  let d = 1;
  while (made(d) < m) d++;
  return [{ arr: a, m, k }, d];
});
compare('bs-divisor', () => { const a = list(rnd(1, 8), 1, 60); const threshold = rnd(a.length, 60); let d = 1; while (add(a.map((v) => Math.ceil(v / d))) > threshold) d++; return [{ arr: a, threshold }, d]; });
compare('bs-ship', () => { const a = list(rnd(1, 8), 1, 30); const days = rnd(1, 8); return [{ arr: a, days }, minMaxSplit(a, days)]; });
compare('bs-kth-missing', () => { const a = distinctAsc(rnd(1, 10), 1, 30); const k = rnd(1, 20); return [{ arr: a, k }, Array.from({ length: 80 }, (_, i) => i + 1).filter((v) => !a.includes(v))[k - 1]]; });
compare('bs-cows', () => { const s = distinct(rnd(2, 8), 0, 60); const k = rnd(2, s.length); return [{ arr: s, k }, Math.max(...combos(asc(s), k).map((c) => Math.min(...c.slice(1).map((v, i) => v - c[i]))))]; });
compare('bs-pages', () => { const a = list(rnd(1, 8), 1, 60); const k = rnd(1, 9); return [{ arr: a, k }, k > a.length ? -1 : minMaxSplit(a, k)]; });
compare('bs-split-array', () => { const a = list(rnd(1, 8), 0, 60); const k = rnd(1, a.length); return [{ arr: a, k }, minMaxSplit(a, k)]; });
compare('bs-painters', () => { const a = list(rnd(1, 8), 1, 60); const [painters, unit] = [rnd(1, 10), rnd(1, 10)]; return [{ arr: a, painters, unit }, minMaxSplit(a.map((x) => x * unit), painters) % 10000003]; });
compare('bs-median-two', () => { const [a, b] = [sortedList(rnd(0, 8), -50, 50), sortedList(rnd(0, 8), -50, 50)]; const all = asc([...a, ...b]); if (!all.length) return null; const h = all.length >> 1; return [{ a, b }, all.length % 2 ? all[h] : (all[h - 1] + all[h]) / 2]; });
compare('bs-kth-two', () => { const [a, b] = [sortedList(rnd(0, 8), -50, 50), sortedList(rnd(0, 8), -50, 50)]; const all = asc([...a, ...b]); if (!all.length) return null; const k = rnd(1, all.length); return [{ a, b, k }, all[k - 1]]; });

// any peak is a valid answer, so these check the property instead of one expected index
test('bs-peak and bs-peak-2d: land on a peak on random input', () => {
  const [v, g] = [vizById('bs-peak'), vizById('bs-peak-2d')];
  for (let i = 0; i < 120; i++) {
    const a = distinct(rnd(1, 12), -40, 40);
    assert.equal(v.check!({ arr: a }), null);
    let f = v.build({ arr: a });
    inspect(v, f, csv(a));
    const p = f.at(-1)!.vars!.ans as number;
    assert.ok((p === 0 || a[p - 1] < a[p]) && (p === a.length - 1 || a[p + 1] < a[p]), `${csv(a)}: index ${p} is not a peak`);
    const [n, c] = [rnd(1, 5), rnd(1, 6)];
    const vals = distinct(n * c, -60, 60);
    const m = Array.from({ length: n }, (_, r) => vals.slice(r * c, r * c + c));
    assert.equal(g.check!({ m }), null);
    f = g.build({ m });
    inspect(g, f, rowsOf(m));
    const [r, q] = String(f.at(-1)!.vars!.ans).split(', ').map(Number);
    const around = [[r - 1, q], [r + 1, q], [r, q - 1], [r, q + 1]].filter(([x, y]) => m[x]?.[y] !== undefined);
    assert.ok(around.every(([x, y]) => m[x][y] < m[r][q]), `${rowsOf(m)}: (${r}, ${q}) is not a peak`);
  }
});

// the answer is a real number found to a tolerance
test('bs-gas-station: within 1e-6 of the best gap on random input', () => {
  const v = vizById('bs-gas-station');
  for (let i = 0; i < 80; i++) {
    const st = distinctAsc(rnd(2, 10), 0, 99);
    const k = rnd(0, 20);
    const gaps = st.slice(1).map((x, j) => x - st[j]);
    // giving each new station to the gap with the longest pieces is optimal
    const parts = gaps.map(() => 1);
    for (let s = 0; s < k; s++) {
      let b = 0;
      gaps.forEach((g, j) => { if (g / parts[j] > gaps[b] / parts[b]) b = j; });
      parts[b]++;
    }
    const want = Math.max(...gaps.map((g, j) => g / parts[j]));
    assert.equal(v.check!({ arr: st }), null);
    const f = v.build({ arr: st, k });
    inspect(v, f, csv(st));
    const got = f.at(-1)!.vars!.ans as number;
    assert.ok(got >= want - 1e-9 && got - want <= 1e-6, `${csv(st)}, k = ${k}: got ${got}, want ${want}`);
  }
});

// strings
const str = (n: number, alpha: string) => Array.from({ length: n }, () => alpha[rnd(0, alpha.length - 1)]).join('');
const nest = (d: number): string => Array.from({ length: rnd(d ? 1 : 0, 3) }, () => `(${d ? nest(d - 1) : ''})`).join('');
const isPal = (x: string) => x === [...x].reverse().join('');
const counts = (x: string) => { const m = new Map<string, number>(); for (const c of x) m.set(c, (m.get(c) ?? 0) + 1); return m; };
const toRoman = (n: number) => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((acc, [v, sym]) => { while (n >= (v as number)) { acc += sym; n -= v as number; } return acc; }, '');
compare('str-remove-outer', () => { const s = nest(2); if (!s || s.length > 20) return null; let b = 0; let o = ''; for (const ch of s) { if (ch === ')') b--; if (b > 0) o += ch; if (ch === '(') b++; } return [{ s }, o]; });
compare('str-reverse-words', () => { const w = Array.from({ length: rnd(1, 4) }, () => str(rnd(1, 3), 'ab')); const sp = () => str(rnd(0, 2), ' _'); const s = sp() + w.join(` ${sp()}`) + sp(); return [{ s }, w.reverse().join(' ')]; });
compare('str-largest-odd', () => { const num = str(rnd(1, 10), '0123456789'); const i = Math.max(...[...num].map((d, k) => (Number(d) % 2 ? k : -1))); return [{ num }, num.slice(0, i + 1)]; });
compare('str-lcp', () => { const pre = str(rnd(0, 3), 'ab'); const w = Array.from({ length: rnd(1, 5) }, () => pre + str(rnd(rnd(0, 1), 8 - pre.length), 'ab')).filter(Boolean); if (!w.length) return null; let k = 0; while (w.every((x) => k < x.length && x[k] === w[0][k])) k++; return [{ arr: w.join(' ') }, w[0].slice(0, k)]; });
compare('str-isomorphic', () => { const s = str(rnd(1, 8), 'abc'); const t = rnd(0, 4) ? str(s.length, 'xyz') : str(rnd(1, 8), 'xyz'); const ok = s.length === t.length && [...s].every((_, i) => [...s].every((__, j) => (s[i] === s[j]) === (t[i] === t[j]))); return [{ s, t }, ok]; });
compare('str-rotate', () => { const s = str(rnd(1, 6), 'ab'); const k = rnd(0, s.length); const goal = rnd(0, 2) ? s.slice(k) + s.slice(0, k) : str(rnd(1, 6), 'ab'); return [{ s, goal }, s.length === goal.length && [...goal].some((_, i) => goal.slice(i) + goal.slice(0, i) === s)]; });
compare('str-anagram', () => { const s = str(rnd(1, 8), 'abc'); const t = rnd(0, 1) ? shuffle([...s].map((c) => c.charCodeAt(0))).map((c) => String.fromCharCode(c)).join('') : str(rnd(1, 8), 'abc'); return [{ s, t }, [...s].sort().join('') === [...t].sort().join('')]; });
compare('str-freq-sort', () => { const s = str(rnd(1, 12), 'aAb1c'); const f = counts(s); return [{ s }, [...f.keys()].sort((a, b) => f.get(b)! - f.get(a)! || (a < b ? -1 : 1)).map((c) => c.repeat(f.get(c)!)).join('')]; });
compare('str-max-depth', () => { const s = [...nest(2)].map((c) => (rnd(0, 3) ? c : `${c}${rnd(0, 9)}`)).join(''); if (!s || s.length > 24) return null; let d = 0; let best = 0; for (const c of s) { d += c === '(' ? 1 : c === ')' ? -1 : 0; best = Math.max(best, d); } return [{ s }, best]; });
compare('str-roman', () => { const n = rnd(1, 3999); const s = toRoman(n); return s.length <= 15 ? [{ s }, n] : null; });
compare('str-k-distinct', () => { const a = list(rnd(1, 8), 1, 4); const k = rnd(1, 4); return [{ arr: a, k }, subs(a).filter((x) => new Set(x).size === k).length]; });
compare('str-atoi', () => {
  const s = str(rnd(0, 3), ' ') + (rnd(0, 2) ? str(rnd(0, 1), '+-') : '') + str(rnd(0, 13), '0123456789') + str(rnd(0, 3), 'a.-1 ');
  if (!s.trim() || s.length > 22) return null;
  const m = s.match(/^ *([+-]?)(\d+)/);
  const v = m ? BigInt(m[1] + m[2]) : 0n;
  return [{ s }, Number(v > 2147483647n ? 2147483647n : v < -2147483648n ? -2147483648n : v)];
});
compare('str-longest-palindrome', () => { const s = str(rnd(1, 10), 'ab'); for (let L = s.length; ; L--) for (let i = 0; i + L <= s.length; i++) if (isPal(s.slice(i, i + L))) return [{ s }, s.slice(i, i + L)]; });
compare('str-beauty', () => { const s = str(rnd(1, 7), 'abc'); return [{ s }, add(subs([...s].map((c) => c.charCodeAt(0))).map((x) => { const v = [...counts(String.fromCharCode(...x)).values()]; return Math.max(...v) - Math.min(...v); }))]; });
compare('str-min-add', () => { const s = str(rnd(1, 16), '()'); let t = s; while (t.includes('()')) t = t.replace('()', ''); return [{ s }, t.length]; });
compare('str-count-say', () => { const n = rnd(1, 9); let t = '1'; for (let i = 1; i < n; i++) t = t.replace(/(.)\1*/g, (run) => `${run.length}${run[0]}`); return [{ n }, t]; });
compare('str-strstr', () => { const needle = str(rnd(1, 4), 'ab'); const hay = str(rnd(1, 14), 'ab'); return [{ hay, needle }, hay.indexOf(needle)]; });
compare('str-repeated-match', () => { const a = str(rnd(1, 3), 'ab'); const b = str(rnd(1, 10), 'ab'); const k = Array.from({ length: Math.ceil(b.length / a.length) + 2 }, (_, i) => i + 1).find((i) => a.repeat(i).includes(b)); return [{ a, b }, k ?? -1]; });
compare('str-shortest-palindrome', () => { const s = str(rnd(1, 7), 'ab'); let p = s.length; while (!isPal(s.slice(0, p))) p--; return [{ s }, [...s.slice(p)].reverse().join('') + s]; });
compare('lps', () => { const s = str(rnd(1, 12), 'ab'); let k = s.length - 1; while (k > 0 && s.slice(0, k) !== s.slice(s.length - k)) k--; return [{ s }, s.slice(0, k)]; });
compare('str-pal-subseq', () => { const s = str(rnd(1, 8), 'abcd'); const seen = new Set<string>(); for (let m = 1; m < 1 << s.length; m++) { const x = [...s].filter((_, i) => m & (1 << i)).join(''); if (isPal(x)) seen.add(x); } return [{ s }, seen.size]; });

// hard stacks and queues: word break and the caches, checked against plain simulations
compare('word-break', () => {
  const dict = [...new Set(Array.from({ length: rnd(1, 4) }, () => str(rnd(1, 3), 'ab')))];
  const s = str(rnd(1, 10), 'ab');
  const can = (x: string): boolean => x === '' || dict.some((w) => x.startsWith(w) && can(x.slice(w.length)));
  return [{ s, dict: dict.join(' ') }, can(s)];
});
const opsText = () => Array.from({ length: rnd(1, 12) }, () => (rnd(0, 1) ? `get ${rnd(1, 4)}` : `put ${rnd(1, 4)} ${rnd(0, 9)}`)).join(', ');
const runCache = (cap: number, ops: string, lfuMode: boolean) => {
  const got: number[] = [];
  const val = new Map<number, number>();
  const uses = new Map<number, number>();
  const last = new Map<number, number>();
  let clock = 0;
  const use = (k: number) => { uses.set(k, (uses.get(k) ?? 0) + 1); last.set(k, clock++); };
  for (const [cmd, a, b] of ops.split(', ').map((x) => x.split(' '))) {
    const k = Number(a);
    if (cmd === 'get') { if (val.has(k)) { use(k); got.push(val.get(k)!); } else got.push(-1); continue; }
    if (cap === 0) continue;
    if (!val.has(k) && val.size === cap) {
      const victim = [...val.keys()].sort((x, y) => (lfuMode ? uses.get(x)! - uses.get(y)! : 0) || last.get(x)! - last.get(y)!)[0];
      val.delete(victim); uses.delete(victim); last.delete(victim);
    }
    val.set(k, Number(b));
    use(k);
  }
  return got.length ? got.join(', ') : 'no get calls';
};
compare('lru-cache', () => { const cap = rnd(1, 4); const ops = opsText(); return [{ cap, ops }, runCache(cap, ops, false)]; });
compare('lfu-cache', () => { const cap = rnd(0, 4); const ops = opsText(); return [{ cap, ops }, runCache(cap, ops, true)]; });

// linked lists: list answers are the values read from the head, "empty" for no nodes
const shown = (a: unknown[]) => (a.length ? csv(a) : 'empty');
const without = (a: number[], i: number) => a.filter((_, j) => j !== i);
const vals = (lo = 1, hi = 8, a = -9, b = 9) => list(rnd(lo, hi), a, b);
compare('ll-insert-end', () => { const v = vals(0, 7); const x = rnd(-9, 9); return [{ vals: v, x }, csv([...v, x])]; });
compare('ll-delete-node', () => { const v = vals(2, 7); const pos = rnd(0, v.length - 2); return [{ vals: v, pos }, csv(without(v, pos))]; });
compare('ll-length', () => { const v = vals(0, 7); return [{ vals: v }, v.length]; });
compare('ll-search', () => { const v = vals(0, 7, 0, 5); const key = rnd(0, 6); return [{ vals: v, key }, v.includes(key)]; });
compare('middle-of-list', () => { const v = vals(1, 7); return [{ vals: v }, v[Math.floor(v.length / 2)]]; });
compare('reverse-list', () => { const v = vals(1, 7); return [{ vals: v }, csv([...v].reverse())]; });
const looped = () => { const v = vals(1, 7); return { vals: v, pos: rnd(0, 2) ? rnd(0, v.length - 1) : -1 }; };
compare('cycle-detection', () => { const a = looped(); return [a, a.pos >= 0]; });
compare('ll-loop-start', () => { const a = looped(); return [a, a.pos]; });
compare('ll-loop-length', () => { const a = looped(); return [a, a.pos >= 0 ? a.vals.length - a.pos : 0]; });
compare('ll-palindrome', () => { const h = vals(0, 4, 0, 2); const v = rnd(0, 2) ? [...h, ...(rnd(0, 1) ? [rnd(0, 2)] : []), ...[...h].reverse()] : vals(1, 8, 0, 2); return v.length ? [{ vals: v }, csv(v) === csv([...v].reverse())] : null; });
compare('ll-odd-even', () => { const v = vals(1, 8); return [{ vals: v }, csv([...v.filter((_, i) => i % 2 === 0), ...v.filter((_, i) => i % 2 === 1)])]; });
compare('ll-remove-nth', () => { const v = vals(1, 8); const k = rnd(1, v.length); return [{ vals: v, k }, shown(without(v, v.length - k))]; });
compare('ll-delete-middle', () => { const v = vals(1, 8); return [{ vals: v }, shown(without(v, Math.floor(v.length / 2)))]; });
compare('ll-sort', () => { const v = vals(1, 8); return [{ vals: v }, csv(asc(v))]; });
compare('ll-sort-012', () => { const v = vals(1, 8, 0, 2); return [{ vals: v }, csv(asc(v))]; });
compare('ll-intersection', () => { const [a, b, c] = [vals(0, 5), vals(0, 5), rnd(0, 2) ? vals(0, 4) : []]; return [{ a, b, c }, (a.length || c.length) && (b.length || c.length) && c.length ? c[0] : 'nullptr']; });
const digitsOf = (n: bigint) => String(n).split('').map(Number);
compare('ll-add-one', () => { const v = rnd(0, 2) ? digitsOf(BigInt(rnd(0, 9999999))) : Array(rnd(1, 7)).fill(9); return [{ vals: v }, csv(digitsOf(BigInt(v.join('')) + 1n))]; });
compare('ll-add-two', () => { const [x, y] = [BigInt(rnd(0, 999999)), BigInt(rnd(0, 3) ? rnd(0, 999999) : 999999)]; const back = (n: bigint) => digitsOf(n).reverse(); return [{ a: back(x), b: back(y) }, csv(back(x + y))]; });
compare('dll-insert', () => { const v = vals(0, 7); const p = v.length ? rnd(0, v.length - 1) : 0; const x = rnd(-9, 9); return [{ vals: v, p, x }, csv(v.length ? [...v.slice(0, p + 1), x, ...v.slice(p + 1)] : [x])]; });
compare('dll-delete', () => { const v = vals(1, 7); const k = rnd(1, v.length); return [{ vals: v, k }, shown(without(v, k - 1))]; });
compare('dll-reverse', () => { const v = vals(0, 7); return [{ vals: v }, shown([...v].reverse())]; });
compare('dll-delete-all', () => { const v = vals(0, 8, 0, 3); const x = rnd(0, 3); return [{ vals: v, x }, shown(v.filter((y) => y !== x))]; });
compare('dll-pair-sum', () => { const v = asc(distinct(rnd(1, 8), 0, 12)); const target = rnd(0, 24); const pairs = combos(v, 2).filter((c) => add(c) === target); return [{ vals: v, target }, pairs.length ? pairs.map(([a, b]) => `(${a}, ${b})`).join(' ') : 'none']; });
compare('dll-remove-dups', () => { const v = asc(vals(0, 8, 0, 4)); return [{ vals: v }, shown([...new Set(v)])]; });
compare('ll-reverse-k', () => { const v = vals(1, 8); const k = rnd(1, 8); const o: number[] = []; for (let i = 0; i < v.length; i += k) { const b = v.slice(i, i + k); o.push(...(b.length === k ? b.reverse() : b)); } return [{ vals: v, k }, csv(o)]; });
compare('ll-rotate', () => { const v = vals(1, 8); const k = rnd(0, 20); const p = v.length - (k % v.length); return [{ vals: v, k }, csv([...v.slice(p), ...v.slice(0, p)])]; });
compare('ll-flatten', () => { const cols = Array.from({ length: rnd(1, 5) }, () => asc(list(rnd(1, 4), 0, 60))); return [{ cols: cols.map(csv).join('; ') }, csv(asc(cols.flat()))]; });
compare('ll-copy-random', () => { const v = vals(0, 6); const rand = v.map(() => rnd(-1, v.length - 1)); return [{ vals: v, rand }, shown(v.map((x, i) => `${x}:${rand[i]}`))]; });

// bits and numbers
compare('kth-bit', () => { const [n, k] = [rnd(0, 1023), rnd(0, 9)]; return [{ n, k }, n.toString(2).padStart(10, '0')[9 - k] === '1']; });
compare('even-odd', () => { const n = rnd(0, 1023); return [{ n }, n % 2 === 0]; });
compare('power-of-two', () => { const n = rnd(0, 2) ? rnd(0, 1023) : 2 ** rnd(0, 9); return [{ n }, pop(n) === 1]; });
compare('xor-swap', () => { const [a, b] = list(2, 0, 255); return [{ a, b }, `${b}, ${a}`]; });
compare('max-xor-range', () => { const [l, r] = asc(list(2, 0, 90)); let best = 0; for (let a = l; a <= r; a++) for (let b = a; b <= r; b++) best = Math.max(best, a ^ b); return [{ l, r }, best]; });
compare('divide', () => { const [a, b] = [rnd(-999, 999), rnd(-40, 40)]; return b ? [{ a, b }, Math.trunc(a / b) + 0] : null; });
compare('set-bits-1-to-n', () => { const n = rnd(1, 15); return [{ n }, add(Array.from({ length: n }, (_, i) => pop(i + 1)))]; });
compare('bit-flips', () => { const [a, b] = list(2, 0, 1023); const f = (n: number) => n.toString(2).padStart(10, '0'); return [{ a, b }, [...f(a)].filter((c, i) => c !== f(b)[i]).length]; });
compare('xor-range', () => { const [l, r] = asc(list(2, 0, 15)); return [{ l, r }, xor(Array.from({ length: r - l + 1 }, (_, i) => l + i))]; });
compare('subsets-bitmask', () => { const a = distinct(rnd(1, 4), -9, 9); const all = a.reduce<number[][]>((s, x) => [...s, ...s.map((t) => [...t, x])], [[]]); return [{ arr: a }, all.map((s) => `{${csv(s)}}`).join(' ')]; });
compare('two-odd', () => { const [x, y, ...rest] = distinct(rnd(2, 5), 0, 63); return [{ arr: shuffle([x, y, ...rest, ...rest, ...(rnd(0, 1) ? [x, x] : [])]) }, csv(asc([x, y]))]; });
const isPrime = (n: number) => n > 1 && !Array.from({ length: n }, (_, i) => i).some((d) => d > 1 && n % d === 0);
compare('prime-factors', () => { const n = rnd(1, 2000); return [{ n }, csv(Array.from({ length: n + 1 }, (_, d) => d).filter((d) => d && n % d === 0 && isPrime(d)))]; });
compare('divisor-sum', () => { const n = rnd(1, 12); let s = 0; for (let k = 1; k <= n; k++) for (let d = 1; d <= k; d++) if (k % d === 0) s += d; return [{ n }, s]; });
compare('spf-sieve', () => { const x = rnd(2, 99); const f: number[] = []; for (let y = x, d = 2; y > 1; ) y % d ? d++ : (f.push(d), (y /= d)); return [{ x }, csv(f)]; });
compare('fast-pow', () => { const [x, n] = [rnd(-9, 9), rnd(-30, 30)]; return x || n >= 0 ? [{ x, n }, Number((x ** n).toPrecision(6))] : null; });

// binary search trees
type Node = { v: number; l: Node | null; r: Node | null };
const grow = (vals: number[]): Node | null => vals.reduce<Node | null>((t, v) => {
  const put = (n: Node | null): Node => (!n ? { v, l: null, r: null } : v < n.v ? { ...n, l: put(n.l) } : { ...n, r: put(n.r) });
  return put(t);
}, null);
const levels = (root: Node | null) => {
  const out: (number | null)[] = [];
  const q = [root];
  while (q.length) {
    const n = q.shift()!;
    out.push(n ? n.v : null);
    if (n) q.push(n.l, n.r);
  }
  while (out.length && out.at(-1) === null) out.pop();
  return out;
};
const text = (level: (number | null)[]) => level.map((v) => v ?? 'null').join(', ');
const values = (n: Node | null): number[] => (n ? [...values(n.l), n.v, ...values(n.r)] : []);
const parse = (level: (number | null)[]): Node | null => {
  if (!level.length) return null;
  const root: Node = { v: level[0]!, l: null, r: null };
  const q = [root];
  for (let i = 1; i < level.length; ) {
    const p = q.shift()!;
    for (const s of ['l', 'r'] as const) { const v = level[i++]; if (v != null) q.push((p[s] = { v, l: null, r: null })); }
  }
  return root;
};
const rising = (a: number[]) => a.every((x, i) => !i || a[i - 1] < x);
const bst = (max = 10) => { const vals = distinct(rnd(1, max), 0, 30); const root = grow(vals)!; return { vals: asc(vals), root, level: levels(root) }; };
/** Any shape, any values: grown as a BST, then filled with random numbers. */
const wild = () => { const { level } = bst(7); return level.map((v) => (v === null ? null : rnd(0, 2) ? v : rnd(0, 30))); };

compare('bst-min-max', () => { const t = bst(); return [{ level: t.level }, `${t.vals[0]}, ${t.vals.at(-1)}`]; });
compare('bst-ceil', () => { const t = bst(); const x = rnd(0, 32); return [{ level: t.level, x }, t.vals.find((v) => v >= x) ?? -1]; });
compare('bst-floor', () => { const t = bst(); const x = rnd(0, 32); return [{ level: t.level, x }, t.vals.findLast((v) => v <= x) ?? -1]; });
compare('bst-delete', () => { const t = bst(); const key = rnd(0, 3) ? t.vals[rnd(0, t.vals.length - 1)] : rnd(0, 30); return [{ level: t.level, key }, csv(t.vals.filter((v) => v !== key))]; }, (s: string) => { const got = values(parse(s ? s.split(', ').map((x) => (x === 'null' ? null : Number(x))) : [])); return rising(got) ? csv(got) : `not a BST: ${s}`; });
compare('bst-kth-smallest', () => { const t = bst(); const k = rnd(1, 12); return [{ level: t.level, k }, t.vals[k - 1] ?? -1]; });
compare('bst-validate', () => { const level = wild(); return [{ level }, rising(values(parse(level)))]; });
compare('bst-lca', () => {
  const t = bst();
  const [p, q] = [0, 0].map(() => t.vals[rnd(0, t.vals.length - 1)]);
  const both = (n: Node): Node => [n.l, n.r].reduce<Node>((best, c) => (c && [p, q].every((x) => values(c).includes(x)) ? both(c) : best), n);
  return [{ level: t.level, p, q }, both(t.root).v];
});
compare('bst-from-preorder', () => { const t = bst(); const pre = (n: Node | null): number[] => (n ? [n.v, ...pre(n.l), ...pre(n.r)] : []); return [{ arr: pre(t.root) }, text(t.level)]; });
compare('bst-successor', () => { const t = bst(); const k = rnd(0, 3) ? t.vals[rnd(0, t.vals.length - 1)] : rnd(0, 30); return [{ level: t.level, k }, t.vals.includes(k) ? (t.vals.find((v) => v > k) ?? -1) : -1]; });
compare('bst-iterator', () => { const t = bst(); return [{ level: t.level }, csv(t.vals)]; });
compare('bst-two-sum', () => { const t = bst(); const k = rnd(0, 50); return [{ level: t.level, k }, combos(t.vals, 2).some((c) => add(c) === k)]; });
compare('bst-recover', () => {
  const t = bst();
  if (t.vals.length < 2) return null;
  const [a, b] = distinct(2, 0, t.vals.length - 1).map((i) => t.vals[i]);
  return [{ level: t.level.map((v) => (v === a ? b : v === b ? a : v)) }, text(t.level)];
});
compare('largest-bst', () => {
  const level = wild();
  const every = (n: Node | null): Node[] => (n ? [n, ...every(n.l), ...every(n.r)] : []);
  return [{ level }, Math.max(...every(parse(level)).map(values).filter(rising).map((v) => v.length))];
});

// stacks and queues: designs are checked against a plain array, conversions against an expression tree
const opsOf = (names: string[], valued: string) => Array.from({ length: rnd(1, 12) }, () => { const n = names[rnd(0, names.length - 1)]; return n === valued ? `${n} ${rnd(-9, 20)}` : n; }).join(', ');
const runDesign = (ops: string, lifo: boolean, returns: string[]) => {
  const a: number[] = [];
  const got: number[] = [];
  for (const [n, x] of ops.split(', ').map((s) => s.split(' '))) {
    if (n === 'push' || n === 'enqueue') { a.push(Number(x)); continue; }
    if (n === 'getMin') { got.push(a.length ? Math.min(...a) : -1); continue; }
    if (returns.includes(n)) got.push(a.length ? (lifo ? a.at(-1)! : a[0]) : -1);
    if (n === 'pop' || n === 'dequeue') lifo ? a.pop() : a.shift();
  }
  return got.length ? csv(got) : 'nothing returned';
};
compare('stack-from-queue', () => { const ops = opsOf(['push', 'pop', 'top'], 'push'); return [{ ops }, runDesign(ops, true, ['pop', 'top'])]; });
compare('queue-from-stacks', () => { const ops = opsOf(['push', 'pop', 'peek'], 'push'); return [{ ops }, runDesign(ops, false, ['pop', 'peek'])]; });
compare('stack-linked-list', () => { const ops = opsOf(['push', 'pop', 'peek'], 'push'); return [{ ops }, runDesign(ops, true, ['peek'])]; });
compare('queue-linked-list', () => { const ops = opsOf(['enqueue', 'dequeue', 'front'], 'enqueue'); return [{ ops }, runDesign(ops, false, ['front'])]; });
compare('min-stack', () => { const ops = opsOf(['push', 'push', 'pop', 'top', 'getMin'], 'push'); return [{ ops }, runDesign(ops, true, ['top'])]; });

type Expr = string | [string, Expr, Expr];
const PRI: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
const expr = (d: number): Expr => (d === 0 || rnd(0, 2) === 0 ? 'abcxyz2'[rnd(0, 6)] : ['+-*/^'[rnd(0, 4)], expr(d - 1), expr(d - 1)]);
const postOf = (e: Expr): string => (typeof e === 'string' ? e : postOf(e[1]) + postOf(e[2]) + e[0]);
const preOf = (e: Expr): string => (typeof e === 'string' ? e : e[0] + preOf(e[1]) + preOf(e[2]));
const fullOf = (e: Expr): string => (typeof e === 'string' ? e : `(${fullOf(e[1])}${e[0]}${fullOf(e[2])})`);
/** the infix text with only the brackets precedence and associativity need ('^' groups to the right) */
const infixOf = (e: Expr): string => {
  if (typeof e === 'string') return e;
  const [op, l, r] = e;
  const side = (c: Expr, right: boolean) => {
    if (typeof c === 'string') return c;
    const wrap = PRI[c[0]] < PRI[op] || (PRI[c[0]] === PRI[op] && (op === '^' ? !right : right));
    return wrap ? `(${infixOf(c)})` : infixOf(c);
  };
  return side(l, false) + op + side(r, true);
};
const fits = (s: string) => s.length <= 15;
compare('infix-to-postfix', () => { const e = expr(3); const s = infixOf(e); return fits(s) ? [{ s }, postOf(e)] : null; });
compare('infix-to-prefix', () => { const e = expr(3); const s = infixOf(e); return fits(s) ? [{ s }, preOf(e)] : null; });
compare('prefix-to-infix', () => { const e = expr(3); const s = preOf(e); return fits(s) ? [{ s }, fullOf(e)] : null; });
compare('prefix-to-postfix', () => { const e = expr(3); const s = preOf(e); return fits(s) ? [{ s }, postOf(e)] : null; });
compare('postfix-to-prefix', () => { const e = expr(3); const s = postOf(e); return fits(s) ? [{ s }, preOf(e)] : null; });
compare('postfix-to-infix', () => { const e = expr(3); const s = postOf(e); return fits(s) ? [{ s }, fullOf(e)] : null; });

const firstAfter = (arr: number[], i: number, test: (x: number) => boolean, wrap = false) => {
  const n = arr.length;
  for (let d = 1; d < (wrap ? n : n - i); d++) if (test(arr[(i + d) % n])) return arr[(i + d) % n];
  return -1;
};
compare('balanced-brackets', () => {
  const s = str(rnd(1, 14), '()[]{}');
  let t = s;
  while (/\(\)|\[\]|\{\}/.test(t)) t = t.replace(/\(\)|\[\]|\{\}/g, '');
  return [{ s }, t === ''];
});
compare('next-greater', () => { const arr = list(rnd(1, 10), 0, 20); return [{ arr }, csv(arr.map((x, i) => firstAfter(arr, i, (y) => y > x)))]; });
compare('next-greater-ii', () => { const arr = list(rnd(1, 7), 0, 9); return [{ arr }, csv(arr.map((x, i) => firstAfter(arr, i, (y) => y > x, true)))]; });
compare('next-smaller', () => { const arr = list(rnd(1, 8), 0, 9); return [{ arr }, csv(arr.map((x, i) => firstAfter(arr, i, (y) => y < x)))]; });
compare('count-greater-right', () => {
  const arr = list(rnd(1, 8), 0, 9);
  const inds = list(rnd(1, 8), 0, arr.length - 1);
  return [{ arr, inds }, csv(inds.map((i) => arr.slice(i + 1).filter((y) => y > arr[i]).length))];
});
compare('window-max', () => { const arr = list(rnd(1, 12), -9, 20); const k = rnd(1, arr.length); return [{ arr, k }, csv(arr.slice(0, arr.length - k + 1).map((_, i) => Math.max(...arr.slice(i, i + k))))]; });
compare('trapping-rain-water', () => { const arr = list(rnd(1, 12), 0, 9); return [{ arr }, add(arr.map((h, i) => Math.min(Math.max(...arr.slice(0, i + 1)), Math.max(...arr.slice(i))) - h))]; });
compare('sum-subarray-mins', () => { const arr = list(rnd(1, 7), 1, 9); return [{ arr }, add(subs(arr).map((s) => Math.min(...s)))]; });
compare('sum-subarray-ranges', () => { const arr = list(rnd(1, 6), -9, 9); return [{ arr }, add(subs(arr).map((s) => Math.max(...s) - Math.min(...s)))]; });
compare('asteroid-collision', () => {
  const arr = list(rnd(1, 8), 1, 9).map((x) => (rnd(0, 1) ? x : -x));
  const st: number[] = [];
  for (const x of arr) {
    let alive = true;
    while (alive && x < 0 && st.length && st.at(-1)! > 0) {
      if (st.at(-1)! < -x) st.pop();
      else { if (st.at(-1)! === -x) st.pop(); alive = false; }
    }
    if (alive) st.push(x);
  }
  return [{ arr }, st.length ? csv(st) : 'none'];
});
compare('remove-k-digits', () => {
  const num = str(rnd(1, 9), '0123459');
  const k = rnd(0, num.length);
  let best = '';
  for (let m = 0; m < 1 << num.length; m++) {
    if (num.length - (m.toString(2).split('1').length - 1) !== k) continue;
    const kept = [...num].filter((_, i) => m & (1 << i)).join('').replace(/^0+/, '') || '0';
    if (!best || kept.length < best.length || (kept.length === best.length && kept < best)) best = kept;
  }
  return [{ num, k }, best];
});
compare('largest-rectangle', () => { const arr = list(rnd(1, 10), 0, 9); return [{ arr }, Math.max(...subs(arr).map((s) => s.length * Math.min(...s)))]; });
compare('maximal-rectangle', () => {
  const m = Array.from({ length: rnd(1, 4) }, () => [] as number[]);
  const w = rnd(1, 5);
  for (const row of m) for (let j = 0; j < w; j++) row.push(rnd(0, 3) ? 1 : 0);
  let best = 0;
  for (let a = 0; a < m.length; a++) for (let b = a; b < m.length; b++) for (let c = 0; c < w; c++) for (let d = c; d < w; d++)
    if (m.slice(a, b + 1).every((row) => row.slice(c, d + 1).every((x) => x === 1))) best = Math.max(best, (b - a + 1) * (d - c + 1));
  return [{ m }, best];
});
compare('stock-span', () => {
  const arr = list(rnd(1, 10), 1, 20);
  return [{ arr }, csv(arr.map((x, i) => { let j = i; while (j >= 0 && arr[j] <= x) j--; return i - j; }))];
});

// sliding window and two pointers: every window is checked directly
const windows = <T,>(a: T[]) => a.flatMap((_, i) => a.slice(i).map((_, j) => a.slice(i, i + j + 1)));
const longestWin = <T,>(a: T[], ok: (w: T[]) => boolean) => Math.max(0, ...windows(a).filter(ok).map((w) => w.length));
const kinds = <T,>(w: T[]) => new Set(w).size;
compare('longest-unique', () => { const s = str(rnd(1, 14), 'abcd'); return [{ s }, longestWin([...s], (w) => kinds(w) === w.length)]; });
compare('max-ones-iii', () => { const arr = list(rnd(1, 12), 0, 1); const k = rnd(0, 4); return [{ arr, k }, longestWin(arr, (w) => w.filter((x) => x === 0).length <= k)]; });
compare('fruit-baskets', () => { const arr = list(rnd(1, 12), 0, 3); return [{ arr }, longestWin(arr, (w) => kinds(w) <= 2)]; });
compare('char-replacement', () => { const s = str(rnd(1, 14), 'ABC'); const k = rnd(0, 4); return [{ s, k }, longestWin([...s], (w) => w.length - Math.max(...counts(w.join('')).values()) <= k)]; });
compare('binary-sum-prefix', () => { const arr = list(rnd(1, 10), 0, 1); const k = rnd(0, 4); return [{ arr, k }, windows(arr).filter((w) => add(w) === k).length]; });
compare('binary-sum-window', () => { const arr = list(rnd(1, 10), 0, 1); const k = rnd(0, 4); return [{ arr, k }, windows(arr).filter((w) => add(w) === k).length]; });
compare('nice-subarrays', () => { const arr = list(rnd(1, 10), 1, 20); const k = rnd(1, 4); return [{ arr, k }, windows(arr).filter((w) => w.filter((x) => x % 2).length === k).length]; });
compare('all-three-chars', () => { const s = str(rnd(1, 14), 'abc'); return [{ s }, windows([...s]).filter((w) => kinds(w) === 3).length]; });
const cardBest = (arr: number[], k: number) => Math.max(...Array.from({ length: k + 1 }, (_, i) => add(arr.slice(0, i)) + add(arr.slice(arr.length - (k - i)))));
compare('card-points', () => { const arr = list(rnd(1, 10), 0, 99); const k = rnd(1, arr.length); return [{ arr, k }, cardBest(arr, k)]; });
compare('card-points-prefix', () => { const arr = list(rnd(1, 8), 0, 99); const k = rnd(1, arr.length); return [{ arr, k }, cardBest(arr, k)]; });
compare('k-unique-substring', () => { const s = str(rnd(1, 14), 'abcd'); const k = rnd(1, 4); const got = longestWin([...s], (w) => kinds(w) === k); return [{ s, k }, got || -1]; });
compare('k-different-window', () => { const arr = list(rnd(1, 8), 1, 4); const k = rnd(1, 4); return [{ arr, k }, windows(arr).filter((w) => kinds(w) === k).length]; });
const shortest = (s: string, ok: (w: string) => boolean) => {
  let best = '';
  for (let len = 1; len <= s.length && !best; len++) for (let i = 0; i + len <= s.length && !best; i++) if (ok(s.slice(i, i + len))) best = s.slice(i, i + len);
  return best;
};
const isSub = (t: string, w: string) => { let j = 0; for (const c of w) if (c === t[j]) j++; return j === t.length; };
compare('min-window-substring', () => {
  const s = str(rnd(1, 14), 'abcA');
  const t = str(rnd(1, 4), 'abcA');
  return [{ s, t }, shortest(s, (w) => [...counts(t)].every(([c, n]) => (counts(w).get(c) ?? 0) >= n))];
});
compare('min-window-subsequence', () => { const s = str(rnd(1, 12), 'abc'); const t = str(rnd(1, 3), 'abc'); return [{ s, t }, shortest(s, (w) => isSub(t, w))]; });

// greedy: each answer is checked by trying every choice
compare('jump-game', () => {
  const arr = list(rnd(1, 12), 0, 3);
  const ok = new Set([arr.length - 1]);
  for (let i = arr.length - 2; i >= 0; i--) for (let d = 1; d <= arr[i]; d++) if (ok.has(i + d)) ok.add(i);
  return [{ arr }, ok.has(0)];
});
compare('assign-cookies', () => {
  const g = list(rnd(1, 7), 1, 9);
  const s = list(rnd(1, 7), 1, 9);
  const memo = new Map<string, number>();
  const f = (i: number, used: number): number => {
    if (i === g.length) return 0;
    const key = `${i},${used}`;
    if (!memo.has(key)) memo.set(key, Math.max(f(i + 1, used), ...s.map((c, j) => (!(used & (1 << j)) && c >= g[i] ? 1 + f(i + 1, used | (1 << j)) : 0))));
    return memo.get(key)!;
  };
  return [{ g, s }, f(0, 0)];
});
let exact = 0;
compare('fractional-knapsack', () => {
  const val = list(rnd(1, 6), 1, 99);
  const wt = val.map(() => rnd(1, 20));
  const cap = rnd(0, 60);
  const units = val.flatMap((v, i) => Array(wt[i]).fill(v / wt[i])).sort((a, b) => b - a);
  exact = add(units.slice(0, cap));
  return [{ val, wt, cap }, 'close'];
}, (x) => (Math.abs(Number(x) - exact) < 0.006 ? 'close' : x));
compare('min-coins-recursive', () => {
  const arr = distinct(rnd(1, 3), 1, 9);
  const amt = rnd(0, 12);
  const best = [0];
  for (let t = 1; t <= amt; t++) best[t] = Math.min(Infinity, ...arr.filter((c) => c <= t).map((c) => best[t - c] + 1));
  return [{ arr, amt }, best[amt] === Infinity ? -1 : best[amt]];
});
compare('lemonade-change', () => {
  const arr = list(rnd(1, 10), 0, 2).map((i) => [5, 10, 20][i]);
  const can = (i: number, c5: number, c10: number): boolean => {
    if (i === arr.length) return true;
    if (arr[i] === 5) return can(i + 1, c5 + 1, c10);
    if (arr[i] === 10) return c5 > 0 && can(i + 1, c5 - 1, c10 + 1);
    return (c5 > 0 && c10 > 0 && can(i + 1, c5 - 1, c10 - 1)) || (c5 >= 3 && can(i + 1, c5 - 3, c10));
  };
  return [{ arr }, can(0, 0, 0)];
});
compare('star-parentheses', () => {
  const s = str(rnd(1, 9), '()*');
  const fill = (x: string): boolean => {
    const at = x.indexOf('*');
    if (at < 0) { let d = 0; for (const c of x) if ((d += c === '(' ? 1 : -1) < 0) return false; return d === 0; }
    return ['(', ')', ''].some((r) => fill(x.slice(0, at) + r + x.slice(at + 1)));
  };
  return [{ s }, fill(s)];
});
const subsets = (n: number) => Array.from({ length: 1 << n }, (_, m) => Array.from({ length: n }, (_, i) => i).filter((i) => m & (1 << i)));
compare('activity-selection', () => {
  const s = list(rnd(1, 8), 0, 20);
  const f = s.map((x) => x + rnd(0, 6));
  const fine = (ids: number[]) => ids.sort((a, b) => s[a] - s[b]).every((id, j) => j === 0 || f[ids[j - 1]] < s[id]);
  return [{ s, f }, Math.max(...subsets(s.length).filter(fine).map((x) => x.length))];
});
compare('jump-game-ii', () => {
  const arr = list(rnd(1, 12), 0, 4);
  const dist = [0];
  for (let i = 0; i < arr.length; i++) if (dist[i] !== undefined) for (let d = 1; d <= arr[i] && i + d < arr.length; d++) dist[i + d] ??= dist[i] + 1;
  return dist[arr.length - 1] === undefined ? null : [{ arr }, dist[arr.length - 1]];
});
compare('min-platforms', () => {
  const arr = list(rnd(1, 8), 0, 30);
  const dep = arr.map((x) => x + rnd(0, 10));
  return [{ arr, dep }, Math.max(...arr.map((t) => arr.filter((a, i) => a <= t && dep[i] >= t).length))];
});
compare('job-sequencing', () => {
  const dead = list(rnd(1, 7), 1, 4);
  const prof = list(dead.length, 1, 99);
  const ok = (ids: number[]) => ids.map((i) => dead[i]).sort((a, b) => a - b).every((d, j) => d >= j + 1);
  const fine = subsets(dead.length).filter(ok);
  return [{ dead, prof }, `${Math.max(...fine.map((x) => x.length))}, ${Math.max(...fine.map((x) => add(x.map((i) => prof[i]))))}`];
});
compare('candy', () => {
  const arr = list(rnd(1, 10), 0, 4);
  const up = (i: number, step: number) => { let k = 1; while (arr[i + step] !== undefined && arr[i] > arr[i + step]) (k++, (i += step)); return k; };
  return [{ arr }, add(arr.map((_, i) => Math.max(up(i, -1), up(i, 1))))];
});
compare('task-scheduler', () => {
  const s = str(rnd(1, 12), 'ABCD');
  const n = rnd(0, 4);
  const left = counts(s);
  const ready = new Map<string, number>();
  let time = 0;
  while ([...left.values()].some((c) => c > 0)) {
    const pick = [...left].filter(([c, k]) => k > 0 && (ready.get(c) ?? 0) <= time).sort((x, y) => y[1] - x[1])[0];
    if (pick) { left.set(pick[0], pick[1] - 1); ready.set(pick[0], time + n + 1); }
    time++;
  }
  return [{ s, n }, time];
});
compare('lru-cache-greedy', () => { const cap = rnd(1, 4); const ops = opsText(); return [{ cap, ops }, runCache(cap, ops, false)]; });
const ivs = (m: number[][]) => m.map((p) => `[${p[0]}, ${p[1]}]`).join(' ');
compare('insert-interval', () => {
  const m: number[][] = [];
  for (let at = rnd(0, 3); at <= 26 && m.length < 6; ) { const b = at + rnd(0, 3); m.push([at, b]); at = b + rnd(1, 4); }
  const a = rnd(0, 28);
  const b = a + rnd(0, 6);
  const all = [...m, [a, b]].sort((x, y) => x[0] - y[0]);
  const res: number[][] = [];
  for (const p of all) if (res.length && p[0] <= res.at(-1)![1]) res.at(-1)![1] = Math.max(res.at(-1)![1], p[1]); else res.push([...p]);
  return [{ m, a, b }, ivs(res)];
});
compare('remove-overlaps', () => {
  const m = Array.from({ length: rnd(1, 7) }, () => { const a = rnd(0, 12); return [a, a + rnd(1, 5)]; });
  const fine = (ids: number[]) => ids.sort((x, y) => m[x][0] - m[y][0]).every((id, j) => j === 0 || m[ids[j - 1]][1] <= m[id][0]);
  return [{ m }, m.length - Math.max(...subsets(m.length).filter(fine).map((x) => x.length))];
});

// recursion: counted, colored, solved and evaluated by brute force
compare('distinct-subsequences-ii', () => {
  const s = str(rnd(1, 9), 'abc');
  const seen = new Set<string>();
  for (let m = 1; m < 1 << s.length; m++) seen.add([...s].filter((_, i) => m & (1 << i)).join(''));
  return [{ s }, seen.size];
});
compare('m-coloring', () => {
  const V = rnd(1, 6);
  const edges = combos(Array.from({ length: V }, (_, i) => i), 2).filter(() => rnd(0, 2) === 0).slice(0, 10);
  const m = rnd(1, 4);
  let ok = false;
  for (let code = 0; code < m ** V && !ok; code++) {
    const col = Array.from({ length: V }, (_, i) => Math.floor(code / m ** i) % m);
    ok = edges.every(([a, b]) => col[a] !== col[b]);
  }
  return [{ V, edges, m }, ok];
});
const GRID = [[5, 3, 4, 6, 7, 8, 9, 1, 2], [6, 7, 2, 1, 9, 5, 3, 4, 8], [1, 9, 8, 3, 4, 2, 5, 6, 7], [8, 5, 9, 7, 6, 1, 4, 2, 3], [4, 2, 6, 8, 5, 3, 7, 9, 1], [7, 1, 3, 9, 2, 4, 8, 5, 6], [9, 6, 1, 5, 3, 7, 2, 8, 4], [2, 8, 7, 4, 1, 9, 6, 3, 5], [3, 4, 5, 2, 8, 6, 1, 7, 9]];
let clues: number[][] = [];
const solvedFrom = (x: unknown) => {
  if (typeof x !== 'string') return x;
  const g = x.split(' ').map((l) => [...l].map(Number));
  const groups = Array.from({ length: 9 }, (_, k) => [g[k], g.map((l) => l[k]), Array.from({ length: 9 }, (_, t) => g[3 * Math.floor(k / 3) + Math.floor(t / 3)][3 * (k % 3) + (t % 3)])]).flat();
  const full = groups.every((a) => new Set(a).size === 9 && !a.includes(0));
  return full && clues.every((l, i) => l.every((v, j) => !v || g[i][j] === v)) ? 'valid' : x;
};
compare('sudoku-solver', () => {
  // relabel the digits and swap rows inside a band, then clear some cells
  const perm = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const rows = [0, 3, 6].flatMap((b) => shuffle([b, b + 1, b + 2]));
  const g = rows.map((i) => GRID[i].map((v) => perm[v - 1]));
  for (let k = rnd(1, 40); k > 0; k--) g[rnd(0, 8)][rnd(0, 8)] = 0;
  clues = g;
  return [{ m: g }, 'valid'];
}, solvedFrom);
compare('expression-add-operators', () => {
  const num = str(rnd(1, 5), '0123');
  const target = rnd(-5, 12);
  const found: string[] = [];
  const go = (i: number, text: string) => {
    if (i === num.length) {
      if (text.split(/[-+*]/).some((p) => p.length > 1 && p[0] === '0')) return;
      if (eval(text.replace(/\b0+(\d)/g, '$1')) === target) found.push(text);
      return;
    }
    for (const op of ['', '+', '-', '*']) go(i + 1, text + op + num[i]);
  };
  go(1, num[0]);
  return [{ num, target }, found.length ? [...found].sort().join(', ') : 'none'];
}, (x) => (x === 'none' ? x : String(x).split(', ').sort().join(', ')));

// recursion module
const groups = (x: unknown) => (String(x) === 'none' ? 'none' : (String(x).match(/\[[^\]]*\]/g) ?? []).sort().join(' '));
const sortCsv = (x: unknown) => String(x).split(', ').sort().join(', ');
compare('count-good-numbers', () => { const n = rnd(1, 60); const M = 1000000007n; return [{ n }, Number((5n ** BigInt(Math.ceil(n / 2)) % M) * (4n ** BigInt(Math.floor(n / 2)) % M) % M)]; });
compare('sort-stack', () => { const arr = list(rnd(1, 5), -9, 9); return [{ arr }, csv(asc(arr))]; });
compare('reverse-stack', () => { const arr = list(rnd(1, 5), -9, 9); return [{ arr }, csv([...arr].reverse())]; });
compare('binary-strings-no-11', () => { const n = rnd(1, 4); const all = Array.from({ length: 2 ** n }, (_, m) => m.toString(2).padStart(n, '0')).filter((s) => !s.includes('11')); return [{ n }, all.sort().join(', ')]; }, sortCsv);
const subsetsOf = <T,>(a: T[]) => Array.from({ length: 2 ** a.length }, (_, m) => a.filter((_, i) => m & (1 << i)));
compare('subseq-sum-condition', () => { const arr = list(rnd(1, 8), 1, 20); const target = rnd(1, 40); return [{ arr, target }, subsetsOf(arr).filter((s) => s.length && Math.min(...s) + Math.max(...s) <= target).length]; });
compare('subseq-sum-k', () => { const arr = list(rnd(1, 4), 1, 9); const k = rnd(0, 25); return [{ arr, k }, subsetsOf(arr).some((s) => add(s) === k)]; });
const combosOut = (all: number[][]) => { const seen = [...new Set(all.map((c) => `[${asc(c).join(', ')}]`))].sort(); return seen.length ? seen.join(' ') : 'none'; };
compare('combination-sum', () => {
  const arr = distinct(rnd(1, 4), 2, 9);
  const k = rnd(1, 12);
  const found: number[][] = [];
  const go = (i: number, left: number, cur: number[]) => { if (!left) return void found.push(cur); if (i === arr.length) return; for (let c = 0; c * arr[i] <= left; c++) go(i + 1, left - c * arr[i], [...cur, ...Array(c).fill(arr[i])]); };
  go(0, k, []);
  return [{ arr, k }, combosOut(found)];
}, groups);
compare('combination-sum-ii', () => { const arr = list(rnd(1, 7), 1, 6); const k = rnd(1, 15); return [{ arr, k }, combosOut(subsetsOf(arr).filter((s) => s.length && add(s) === k))]; }, groups);
compare('subsets-ii', () => { const arr = list(rnd(1, 4), 0, 3); return [{ arr }, combosOut(subsetsOf(arr))]; }, groups);
compare('combination-sum-iii', () => { const k = rnd(1, 3); const n = rnd(1, 30); return [{ k, n }, combosOut(subsetsOf([1, 2, 3, 4, 5, 6, 7, 8, 9]).filter((s) => s.length === k && add(s) === n))]; }, groups);
compare('phone-letters', () => {
  const digits = str(rnd(1, 3), '23456789');
  const keys: Record<string, string> = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
  const all = [...digits].reduce<string[]>((acc, d) => acc.flatMap((p) => [...keys[d]].map((c) => p + c)), ['']);
  return [{ digits }, all.join(', ')];
}, sortCsv);
compare('palindrome-partitioning', () => {
  const s = str(rnd(1, 6), 'ab');
  const parts = Array.from({ length: 2 ** (s.length - 1) }, (_, m) => {
    const pieces: string[] = []; let cur = s[0];
    for (let i = 1; i < s.length; i++) if (m & (1 << (i - 1))) { pieces.push(cur); cur = s[i]; } else cur += s[i];
    return [...pieces, cur];
  }).filter((p) => p.every(isPal)).map((p) => p.join('|'));
  return [{ s }, parts.sort().join(', ')];
}, sortCsv);
compare('word-search', () => {
  const h = rnd(1, 3); const w = rnd(1, 4);
  const g = Array.from({ length: h }, () => str(w, 'ABC'));
  const word = str(rnd(1, 5), 'ABC');
  const can = (i: number, j: number, k: number, used: Set<string>): boolean => {
    if (i < 0 || j < 0 || i >= h || j >= w || used.has(`${i},${j}`) || g[i][j] !== word[k]) return false;
    if (k === word.length - 1) return true;
    const u = new Set(used).add(`${i},${j}`);
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => can(i + a, j + b, k + 1, u));
  };
  return [{ board: g.join('; '), word }, g.some((l, i) => [...l].some((_, j) => can(i, j, 0, new Set())))];
});
compare('rat-in-maze', () => {
  const h = rnd(1, 4); const w = rnd(1, 4);
  const m = Array.from({ length: h }, () => Array.from({ length: w }, () => (rnd(0, 3) ? 1 : 0)));
  m[h - 1][w - 1] = 1;
  const res: string[] = [];
  const go = (i: number, j: number, path: string, seen: Set<string>) => {
    if (i === h - 1 && j === w - 1) return void res.push(path);
    for (const [c, a, b] of [['D', 1, 0], ['U', -1, 0], ['L', 0, -1], ['R', 0, 1]] as const) {
      const [x, y] = [i + a, j + b];
      if (x < 0 || y < 0 || x >= h || y >= w || !m[x][y] || seen.has(`${x},${y}`)) continue;
      go(x, y, path + c, new Set(seen).add(`${x},${y}`));
    }
  };
  if (m[0][0]) go(0, 0, '', new Set(['0,0']));
  return [{ m }, res.length ? res.map((p) => p || '(empty)').sort().join(', ') : 'none'];
});
compare('word-break-backtracking', () => {
  const dict = [...new Set(Array.from({ length: rnd(1, 4) }, () => str(rnd(1, 3), 'ab')))];
  const s = str(rnd(1, 10), 'ab');
  const can = (x: string): boolean => x === '' || dict.some((w) => x.startsWith(w) && can(x.slice(w.length)));
  return [{ s, dict: dict.join(' ') }, can(s)];
});
compare('subset-sums', () => { const arr = list(rnd(1, 4), 0, 9); return [{ arr }, subsetsOf(arr).map(add).sort((a, b) => a - b).join(', ')]; }, (x) => String(x).split(', ').map(Number).sort((a, b) => a - b).join(', '));
compare('parentheses', () => {
  const n = rnd(1, 4);
  const all = Array.from({ length: 2 ** (2 * n) }, (_, m) => Array.from({ length: 2 * n }, (_, i) => (m & (1 << i) ? '(' : ')')).join('')).filter((s) => { let d = 0; for (const c of s) if ((d += c === '(' ? 1 : -1) < 0) return false; return d === 0; });
  return [{ n }, all.sort().join(', ')];
}, sortCsv);
compare('n-queens', () => {
  const n = rnd(1, 6);
  const perms = (a: number[]): number[][] => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])) : [[]]);
  return [{ n }, perms([...Array(n).keys()]).filter((p) => p.every((c, i) => p.every((d, j) => i === j || Math.abs(c - d) !== Math.abs(i - j)))).length];
});

// binary trees: random shapes, then plain recursive definitions
const randTree = (max = 9, lo = 0, hi = 30, uniq = true) => {
  const shape = bst(max).level;
  const k = shape.filter((v) => v !== null).length;
  const pool = uniq ? distinct(k, lo, hi) : list(k, lo, hi);
  let j = 0;
  const level = shape.map((v) => (v === null ? null : pool[j++]));
  return { level, root: parse(level)! };
};
const pre = (n: Node | null): number[] => (n ? [n.v, ...pre(n.l), ...pre(n.r)] : []);
const post = (n: Node | null): number[] => (n ? [...post(n.l), ...post(n.r), n.v] : []);
const height = (n: Node | null): number => (n ? 1 + Math.max(height(n.l), height(n.r)) : 0);
const nodesOf = (n: Node | null): Node[] => (n ? [n, ...nodesOf(n.l), ...nodesOf(n.r)] : []);
const byLevel = (root: Node) => { const out: Node[][] = []; let q = [root]; while (q.length) { out.push(q); q = q.flatMap((n) => [n.l, n.r].filter((c): c is Node => !!c)); } return out; };
const parentOf = (root: Node) => { const m = new Map<Node, Node>(); for (const n of nodesOf(root)) for (const c of [n.l, n.r]) if (c) m.set(c, n); return m; };
const distFrom = (root: Node, start: Node) => {
  const par = parentOf(root); const d = new Map([[start, 0]]); const q = [start];
  while (q.length) { const n = q.shift()!; for (const c of [n.l, n.r, par.get(n) ?? null]) if (c && !d.has(c)) { d.set(c, d.get(n)! + 1); q.push(c); } }
  return d;
};
const mirror = (n: Node | null): Node | null => (n ? { v: n.v, l: mirror(n.r), r: mirror(n.l) } : null);
compare('preorder', () => { const t = randTree(); return [{ level: t.level }, csv(pre(t.root))]; });
compare('inorder', () => { const t = randTree(); return [{ level: t.level }, csv(values(t.root))]; });
compare('postorder', () => { const t = randTree(); return [{ level: t.level }, csv(post(t.root))]; });
compare('level-order', () => { const t = randTree(); return [{ level: t.level }, byLevel(t.root).map((l) => `[${l.map((n) => n.v).join(', ')}]`).join(' ')]; });
compare('tree-representation', () => { const t = randTree(); return [{ level: t.level }, pre(t.root).map((v) => { const n = nodesOf(t.root).find((x) => x.v === v)!; return `${v}: ${n.l?.v ?? '-'}, ${n.r?.v ?? '-'}`; }).join('; ')]; });
compare('iterative-preorder', () => { const t = randTree(); return [{ level: t.level }, csv(pre(t.root))]; });
compare('iterative-inorder', () => { const t = randTree(); return [{ level: t.level }, csv(values(t.root))]; });
compare('iterative-postorder', () => { const t = randTree(); return [{ level: t.level }, csv(post(t.root))]; });
compare('morris-inorder', () => { const t = randTree(); return [{ level: t.level }, csv(values(t.root))]; });
compare('morris-preorder', () => { const t = randTree(); return [{ level: t.level }, csv(pre(t.root))]; });
compare('max-depth', () => { const t = randTree(); return [{ level: t.level }, height(t.root)]; });
compare('balanced-tree', () => { const t = randTree(); return [{ level: t.level }, nodesOf(t.root).every((n) => Math.abs(height(n.l) - height(n.r)) <= 1)]; });
compare('tree-diameter', () => { const t = randTree(); const d = distFrom(t.root, t.root); const far = [...d].sort((a, b) => b[1] - a[1])[0][0]; return [{ level: t.level }, Math.max(...distFrom(t.root, far).values())]; });
compare('max-path-sum', () => {
  const t = randTree(9, -9, 9, false);
  const ns = nodesOf(t.root); const par = parentOf(t.root);
  const up = (n: Node) => { const a = [n]; while (par.has(a.at(-1)!)) a.push(par.get(a.at(-1)!)!); return a; };
  let best = -Infinity;
  for (const u of ns) for (const v of ns) {
    const au = up(u); const av = up(v); const meet = au.find((x) => av.includes(x))!;
    best = Math.max(best, add(au.slice(0, au.indexOf(meet)).map((x) => x.v)) + add(av.slice(0, av.indexOf(meet)).map((x) => x.v)) + meet.v);
  }
  return [{ level: t.level }, best];
});
compare('same-tree', () => {
  const a = randTree(6, 0, 3, false);
  let other = [...a.level];
  if (rnd(0, 1)) other = rnd(0, 1) && other.length > 1 ? other.slice(0, -1) : other.map((v) => (v !== null && rnd(0, 3) === 0 ? (v + 1) % 4 : v));
  while (other.at(-1) === null) other.pop();
  return [{ level: a.level, other }, text(a.level) === text(other)];
});
compare('zigzag-level-order', () => { const t = randTree(); return [{ level: t.level }, byLevel(t.root).map((l, i) => { const v = l.map((n) => n.v); return `[${(i % 2 ? v.reverse() : v).join(', ')}]`; }).join(' ')]; });
compare('boundary-traversal', () => {
  const t = randTree(); const root = t.root;
  const leaf = (n: Node) => !n.l && !n.r;
  if (leaf(root)) return [{ level: t.level }, String(root.v)];
  const left: number[] = []; for (let c = root.l; c; c = c.l ?? c.r) if (!leaf(c)) left.push(c.v);
  const right: number[] = []; for (let c = root.r; c; c = c.r ?? c.l) if (!leaf(c)) right.push(c.v);
  const leaves = pre(root).filter((v) => { const n = nodesOf(root).find((x) => x.v === v)!; return leaf(n); });
  return [{ level: t.level }, csv([root.v, ...left, ...leaves, ...right.reverse()])];
});
const columns = (root: Node) => { const out: [number, number, Node][] = []; const go = (n: Node | null, r: number, c: number) => { if (!n) return; out.push([c, r, n]); go(n.l, r + 1, c - 1); go(n.r, r + 1, c + 1); }; go(root, 0, 0); return out; };
const bfsCols = (root: Node) => { const out: [Node, number][] = []; const q: [Node, number][] = [[root, 0]]; while (q.length) { const [n, c] = q.shift()!; out.push([n, c]); if (n.l) q.push([n.l, c - 1]); if (n.r) q.push([n.r, c + 1]); } return out; };
compare('top-view', () => { const t = randTree(); const m = new Map<number, number>(); for (const [n, c] of bfsCols(t.root)) if (!m.has(c)) m.set(c, n.v); return [{ level: t.level }, csv([...m].sort((a, b) => a[0] - b[0]).map((x) => x[1]))]; });
compare('bottom-view', () => { const t = randTree(); const m = new Map<number, number>(); for (const [n, c] of bfsCols(t.root)) m.set(c, n.v); return [{ level: t.level }, csv([...m].sort((a, b) => a[0] - b[0]).map((x) => x[1]))]; });
compare('vertical-order', () => {
  const t = randTree(9, 0, 9, false);
  const cs = columns(t.root);
  const keys = [...new Set(cs.map((x) => x[0]))].sort((a, b) => a - b);
  return [{ level: t.level }, keys.map((k) => `[${cs.filter((x) => x[0] === k).sort((a, b) => a[1] - b[1] || a[2].v - b[2].v).map((x) => x[2].v).join(', ')}]`).join(' ')];
});
compare('right-side-view', () => { const t = randTree(); return [{ level: t.level }, csv(byLevel(t.root).map((l) => l.at(-1)!.v))]; });
compare('symmetric-tree', () => {
  if (rnd(0, 1)) { const t = randTree(9, 0, 3, false); return [{ level: t.level }, text(levels(t.root)) === text(levels(mirror(t.root)))]; }
  const half = randTree(4, 0, 3, false).root;
  const root: Node = { v: rnd(0, 3), l: half, r: mirror(half) };
  return [{ level: levels(root) }, true];
});
compare('tree-paths', () => { const t = randTree(); const out: string[] = []; const go = (n: Node, p: string) => { if (!n.l && !n.r) out.push(p); if (n.l) go(n.l, `${p}->${n.l.v}`); if (n.r) go(n.r, `${p}->${n.r.v}`); }; go(t.root, String(t.root.v)); return [{ level: t.level }, out.join(', ')]; });
compare('tree-lca', () => {
  const t = randTree(); const ns = nodesOf(t.root); const par = parentOf(t.root);
  const [a, b] = [ns[rnd(0, ns.length - 1)], ns[rnd(0, ns.length - 1)]];
  const up = (n: Node) => { const x = [n]; while (par.has(x.at(-1)!)) x.push(par.get(x.at(-1)!)!); return x; };
  return [{ level: t.level, p: a.v, q: b.v }, up(a).find((x) => up(b).includes(x))!.v];
});
compare('max-width', () => {
  const t = randTree(); let best = 0; let q: [Node, number][] = [[t.root, 0]];
  while (q.length) { best = Math.max(best, q.at(-1)![1] - q[0][1] + 1); q = q.flatMap(([n, i]) => [[n.l, 2 * i + 1], [n.r, 2 * i + 2]].filter((x): x is [Node, number] => !!x[0])); }
  return [{ level: t.level }, best];
});
compare('children-sum', () => {
  const t = randTree(9, 0, 9, false);
  if (rnd(0, 1)) { const fix = (n: Node | null): number => { if (!n) return 0; if (!n.l && !n.r) return n.v; n.v = fix(n.l) + fix(n.r); return n.v; }; fix(t.root); }
  const level = levels(t.root);
  if (level.some((v) => v !== null && v > 99)) return null;
  return [{ level }, nodesOf(t.root).every((n) => (!n.l && !n.r) || (n.l?.v ?? 0) + (n.r?.v ?? 0) === n.v)];
});
compare('distance-k', () => { const t = randTree(); const ns = nodesOf(t.root); const s = ns[rnd(0, ns.length - 1)]; const k = rnd(0, 4); const hits = [...distFrom(t.root, s)].filter(([, d]) => d === k).map(([n]) => n.v); return [{ level: t.level, target: s.v, k }, hits.length ? hits.sort((a, b) => a - b).join(', ') : 'none']; }, (x) => (x === 'none' ? x : String(x).split(', ').map(Number).sort((a, b) => a - b).join(', ')));
compare('burn-tree', () => { const t = randTree(); const ns = nodesOf(t.root); const s = ns[rnd(0, ns.length - 1)]; return [{ level: t.level, target: s.v }, Math.max(...distFrom(t.root, s).values())]; });
compare('count-complete-nodes', () => { const n = rnd(1, 15); return [{ level: Array.from({ length: n }, (_, i) => i + 1) }, n]; });
compare('build-pre-in', () => { const t = randTree(8); return [{ order: pre(t.root), inorder: values(t.root) }, text(t.level)]; });
compare('build-in-post', () => { const t = randTree(8); return [{ order: post(t.root), inorder: values(t.root) }, text(t.level)]; });
compare('serialize-tree', () => { const t = randTree(); let s = ''; const q: (Node | null)[] = [t.root]; while (q.length) { const n = q.shift()!; s += n ? `${n.v},` : 'null,'; if (n) q.push(n.l, n.r); } return [{ level: t.level }, s]; });
compare('flatten-tree', () => { const t = randTree(); return [{ level: t.level }, csv(pre(t.root))]; });

// heaps
const isHeap = (a: number[], ok: (p: number, c: number) => boolean) => a.every((x, i) => !i || ok(a[(i - 1) >> 1], x));
const numbers = (s: string) => s.split(', ').map(Number);
compare('priority-queue', () => {
  // the same slots as the C++ heap, so that change and remove hit the same values
  const h: number[] = [];
  const got: number[] = [];
  const swap = (i: number, j: number) => ([h[i], h[j]] = [h[j], h[i]]);
  const up = (i: number): void => { const p = (i - 1) >> 1; if (i > 0 && h[p] < h[i]) (swap(i, p), up(p)); };
  const down = (i: number): void => { const c = [2 * i + 1, 2 * i + 2].filter((x) => x < h.length).sort((x, y) => h[y] - h[x] || x - y)[0]; if (c !== undefined && h[c] > h[i]) (swap(i, c), down(c)); };
  const ops = Array.from({ length: rnd(1, 12) }, () => {
    const [kind, i, x] = [h.length ? rnd(0, 6) : rnd(0, 3), rnd(0, Math.max(0, h.length - 1)), rnd(0, 30)];
    if (kind < 3) return (h.push(x), up(h.length - 1), `push ${x}`);
    if (kind === 3) return (got.push(h[0] ?? -1), 'top');
    if (kind === 4) { got.push(h[0]); const last = h.pop()!; if (h.length) ((h[0] = last), down(0)); return 'pop'; }
    if (kind === 5) { const old = h[i]; h[i] = x; (x > old ? up : down)(i); return `change ${i} ${x}`; }
    const last = h.pop()!;
    if (i < h.length) ((h[i] = last), up(i), down(i));
    return `remove ${i}`;
  });
  return [{ ops: ops.join(', ') }, csv(got) || 'none'];
});
compare('binary-heap', () => { const a = list(rnd(1, 8), 0, 20); const x = rnd(0, 20); const up = asc([...a, x]); const min = rnd(0, 1); return [{ arr: a, type: min ? 'min' : 'max', x }, csv(min ? up : up.reverse())]; });
compare('is-min-heap', arr(() => { const a = list(rnd(1, 8), 0, 9); return rnd(0, 1) ? asc(a) : a; }, (a) => isHeap(a, (p, c) => p <= c)));
compare('min-to-max-heap', arr(() => asc(list(rnd(1, 10), 0, 20)), (a) => (got: string) => isHeap(numbers(got), (p, c) => p >= c) && csv(asc(numbers(got))) === csv(a)));
compare('kth-smallest', () => { const a = list(rnd(1, 10), 0, 20); const k = rnd(1, a.length); return [{ arr: a, k }, asc(a)[k - 1]]; });
compare('sort-k-sorted', () => { const a = asc(list(rnd(1, 10), 0, 20)); const k = rnd(0, 4); const b: number[] = []; for (let i = 0; i < a.length; i += k + 1) b.push(...shuffle(a.slice(i, i + k + 1))); const args = { arr: b, k }; return vizById('sort-k-sorted').check!(args) ? null : [args, csv(a)]; });
compare('merge-k-lists', () => { const ls = Array.from({ length: rnd(1, 4) }, () => asc(list(rnd(0, 5), 0, 20))); if (!ls.flat().length) return null; return [{ lists: ls.map(csv).join('; ') }, csv(asc(ls.flat()))]; });
compare('replace-by-rank', arr(() => list(rnd(1, 9), 0, 9), (a) => { const s = asc([...new Set(a)]); return csv(a.map((x) => s.indexOf(x) + 1)); }));
compare('task-scheduler-heap', () => { const t = list(rnd(1, 12), 0, 3).map((x) => 'ABCD'[x]).join(''); const n = rnd(0, 5); const f = [...new Set(t)].map((c) => t.split(c).length - 1); const m = Math.max(...f); return [{ tasks: t, n }, Math.max(t.length, (m - 1) * (n + 1) + f.filter((x) => x === m).length)]; });
compare('hand-of-straights', () => {
  const k = rnd(1, 3);
  const hand = rnd(0, 1) ? shuffle(Array.from({ length: rnd(1, 3) }, () => rnd(0, 4)).flatMap((s) => Array.from({ length: k }, (_, i) => s + i))) : list(rnd(1, 9), 0, 5);
  let left = asc(hand);
  let ok = !(hand.length % k);
  while (ok && left.length) for (let v = left[0], i = 0; i < k; i++, v++) { const p = left.indexOf(v); if (p < 0) ok = false; else left = left.filter((_, q) => q !== p); }
  return [{ hand, k }, ok];
});
compare('design-twitter', () => {
  const all: [number, number][] = []; const follows = new Set<string>(); const feeds: string[] = []; let id = 1;
  const ops = Array.from({ length: rnd(1, 14) }, () => {
    const [kind, u, v] = [rnd(0, 5), rnd(1, 3), rnd(1, 3)];
    if (kind < 2) return (all.push([u, id]), `post ${u} ${id++}`);
    if (kind === 2) return (follows.add(`${u}>${v}`), `follow ${u} ${v}`);
    if (kind === 3) return (follows.delete(`${u}>${v}`), `unfollow ${u} ${v}`);
    feeds.push(`[${csv(all.filter(([w]) => w === u || follows.has(`${u}>${w}`)).map((x) => x[1]).reverse().slice(0, 10))}]`);
    return `feed ${u}`;
  });
  return [{ ops: ops.join(', ') }, feeds.join(' ') || 'none'];
});
compare('connect-ropes', arr(() => list(rnd(1, 6), 1, 20), (a) => { const go = (x: number[]): number => (x.length < 2 ? 0 : Math.min(...x.flatMap((p, i) => x.slice(i + 1).map((q, j) => p + q + (x.length > 5 && p + q > asc(x)[0] + asc(x)[1] ? 1e9 : go([p + q, ...x.filter((_, z) => z !== i && z !== i + 1 + j)])))))); return go(a); }));
compare('kth-largest-stream', () => { const k = rnd(1, 4); const a = list(rnd(k - 1, 6), 0, 20); const adds = list(rnd(1, 6), 0, 20); return [{ k, arr: a, adds }, csv(adds.map((_, i) => asc([...a, ...adds.slice(0, i + 1)]).at(-k)!))]; });
compare('max-sum-combinations', () => { const n = rnd(1, 4); const [a, b] = [list(n, 0, 9), list(n, 0, 9)]; const k = rnd(1, n * n); return [{ a, b, k }, csv(asc(a.flatMap((x) => b.map((y) => x + y))).reverse().slice(0, k))]; });
compare('median-stream', arr(() => list(rnd(1, 9), 0, 20), (a) => csv(a.map((_, i) => { const s = asc(a.slice(0, i + 1)); return (s[i >> 1] + s[(i + 1) >> 1]) / 2; }))));
compare('top-k-frequent', () => { const a = list(rnd(1, 12), 0, 5); const f = [...new Set(a)].map((x) => [a.filter((y) => y === x).length, x]).sort((x, y) => y[0] - x[0] || y[1] - x[1]); const args = { arr: a, k: rnd(1, f.length) }; return vizById('top-k-frequent').check!(args) ? null : [args, csv(f.slice(0, args.k).map((x) => x[1]))]; });

// graphs: a random graph, and distances found by relaxing every pair through every vertex
type Edges = number[][];
const graph = (n: number, m: number, { directed = false, w = null as [number, number] | null, dag = false, from = 0 } = {}): Edges => {
  const all = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => [i + from, j + from])).flat().filter(([a, b]) => (directed && !dag ? a !== b : a < b));
  return shuffle(all.map((_, i) => i)).slice(0, m).map((i) => (directed || rnd(0, 1) ? all[i] : [all[i][1], all[i][0]])).map((e) => (w ? [...e, rnd(...w)] : e));
};
const dists = (n: number, edges: Edges, directed = false) => {
  const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (const [a, b, w = 1] of edges) { d[a][b] = Math.min(d[a][b], w); if (!directed) d[b][a] = Math.min(d[b][a], w); }
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
  return d;
};
const parts = (n: number, edges: Edges) => { const d = dists(n, edges); return [...new Set(Array.from({ length: n }, (_, i) => d[i].flatMap((x, j) => (x < Infinity ? [j] : [])).join(' ')))]; };
const cyclic = (n: number, edges: Edges) => { const d = dists(n, edges, true); return edges.some(([a, b]) => d[b][a] < Infinity); };
const show = (x: number) => (x === Infinity ? '∞' : x);
const sets = (s: string) => s.slice(1, -1).split('] [').map((x) => numbers(x).sort((a, b) => a - b).join(' ')).sort().join('|');
const plain = () => { const n = rnd(1, 6); return { n, edges: graph(n, rnd(0, 8)) }; };
const arrows = () => { const n = rnd(1, 6); return { n, edges: graph(n, rnd(0, 7), { directed: true }) }; };
const inOrder = (order: number[], n: number, edges: Edges) => order.length === n && new Set(order).size === n && edges.every(([a, b]) => order.indexOf(a) < order.indexOf(b));

compare('graph-representation', () => { const g = plain(); return [g, Array.from({ length: g.n }, (_, i) => `${i}: ${g.edges.filter((e) => e.includes(i)).map((e) => e[0] + e[1] - i).join(' ') || '–'}`).join(', ')]; });
compare('provinces', () => { const { n, edges } = plain(); const m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(i === j || edges.some((e) => e.includes(i) && e.includes(j))))); return [{ m }, parts(n, edges).length]; });
compare('connected-components', () => { const g = plain(); return [g, parts(g.n, g.edges).sort().join('|')]; }, sets);
for (const id of ['undirected-cycle-dfs', 'undirected-cycle-bfs']) compare(id, () => { const g = plain(); return [g, g.edges.length > g.n - parts(g.n, g.edges).length]; });
compare('bipartite', () => { const g = plain(); return [g, Array.from({ length: 1 << g.n }, (_, m) => m).some((m) => g.edges.every(([a, b]) => ((m >> a) ^ (m >> b)) & 1))]; });
const dists2 = (g: { n: number; edges: Edges }, s: number) => dists(g.n, g.edges)[s];
compare('bfs', () => { const g = plain(); const d = dists2(g, 0); return [g, (got: string) => { const o = numbers(got); return csv(asc(o)) === csv(d.flatMap((x, i) => (x < Infinity ? [i] : []))) && o.every((v, i) => !i || d[o[i - 1]] <= d[v]); }]; });
compare('dfs', () => { const g = plain(); const order: number[] = []; const go = (u: number) => { order.push(u); for (const e of g.edges) if (e.includes(u) && !order.includes(e[0] + e[1] - u)) go(e[0] + e[1] - u); }; go(0); return [g, csv(order)]; });
const wordSet = () => { const all = ['a', 'b', 'c'].flatMap((x) => ['a', 'b', 'c'].flatMap((y) => ['a', 'b'].map((z) => x + y + z))); const w = shuffle(all.map((_, i) => i)).map((i) => all[i]); return { from: w[0], to: w[1], dict: w.slice(rnd(0, 6) ? 1 : 2, rnd(4, 9)) }; };
const apart = (a: string, b: string) => [...a].filter((c, i) => c !== b[i]).length === 1;
const ladders = ({ from, to, dict }: ReturnType<typeof wordSet>) => {
  let paths = [[from]];
  for (const seen = new Set([from]); dict.includes(to) && paths.length; ) {
    const hit = paths.filter((p) => p.at(-1) === to);
    if (hit.length) return hit;
    paths = paths.flatMap((p) => dict.filter((w) => !seen.has(w) && apart(w, p.at(-1)!)).map((w) => [...p, w]));
    paths.forEach((p) => seen.add(p.at(-1)!));
  }
  return [];
};
compare('word-ladder', () => { const x = wordSet(); return [{ ...x, dict: x.dict.join(' ') }, ladders(x)[0]?.length ?? 0]; });
compare('word-ladder-ii', () => { const x = wordSet(); return [{ ...x, dict: x.dict.join(' ') }, ladders(x).map((p) => p.join(' → ')).sort().join(', ') || 'none']; }, (s) => s.split(', ').sort().join(', '));

/** Everything connected to a start cell, found by growing the set until it stops. */
const spread = (m: number[][], start: string[], ok: (v: number, i: number, j: number) => boolean) => {
  const on = new Set(start);
  for (let size = -1; size !== on.size; ) { size = on.size; m.forEach((x, i) => x.forEach((v, j) => { if (ok(v, i, j) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => on.has(`${i + a},${j + b}`))) on.add(`${i},${j}`); })); }
  return on;
};
const cellsOf = (m: number[][]) => m.flatMap((x, i) => x.map((v, j) => ({ v, i, j, k: `${i},${j}`, edge: !i || !j || i === m.length - 1 || j === x.length - 1 })));
const bits = (n = rnd(1, 5), m = rnd(1, 5)) => matrix(n, m, 0, 2).map((x) => x.map((v) => Number(v > 0)));
const slashed = (m: unknown[][], by = ' ') => m.map((x) => x.join(by)).join(' / ');
const islandsOf = (m: number[][]) => { const left = new Set(cellsOf(m).filter((c) => c.v).map((c) => c.k)); const all: string[][] = []; for (const k of left) { const on = [...spread(m, [k], (v) => !!v)]; on.forEach((x) => left.delete(x)); all.push(on); } return all; };
compare('flood-fill', () => { const m = matrix(rnd(1, 5), rnd(1, 5), 0, 1); const [sr, sc, color] = [rnd(0, m.length - 1), rnd(0, m[0].length - 1), rnd(0, 3)]; const on = spread(m, [`${sr},${sc}`], (v) => v === m[sr][sc]); return [{ m, sr, sc, color }, slashed(m.map((x, i) => x.map((v, j) => (on.has(`${i},${j}`) ? color : v))))]; });
compare('zero-one-matrix', () => { const m = bits(); const zero = cellsOf(m).filter((c) => !c.v); return zero.length ? [{ m }, slashed(m.map((x, i) => x.map((_, j) => Math.min(...zero.map((z) => Math.abs(z.i - i) + Math.abs(z.j - j))))))] : null; });
const outside = (m: number[][]) => spread(m, cellsOf(m).filter((c) => c.v && c.edge).map((c) => c.k), (v) => !!v);
compare('surrounded-regions', () => { const m = bits(); const on = outside(m); return [{ board: m.map((x) => x.map((v) => 'XO'[v]).join('')).join('; ') }, slashed(m.map((x, i) => x.map((_, j) => (on.has(`${i},${j}`) ? 'O' : 'X'))), '')]; });
compare('enclaves', () => { const m = bits(); return [{ m }, cellsOf(m).filter((c) => c.v).length - outside(m).size]; });
const shape = (k: string[]) => { const p = k.map((x) => x.split(',').map(Number)); const [a, b] = [0, 1].map((z) => Math.min(...p.map((x) => x[z]))); return p.map(([x, y]) => `${x - a},${y - b}`).sort().join(' '); };
const turn = (k: string[]) => k.map((x) => { const [a, b] = x.split(',').map(Number); return `${b},${-a}`; });
const flip = (k: string[]) => k.map((x) => { const [a, b] = x.split(',').map(Number); return `${a},${-b}`; });
compare('distinct-islands', () => { const m = matrix(rnd(1, 5), rnd(1, 6), 0, 1); return [{ m }, new Set(islandsOf(m).map(shape)).size]; });
compare('distinct-islands-ii', () => { const m = matrix(rnd(1, 5), rnd(1, 6), 0, 1); return [{ m }, new Set(islandsOf(m).map((k) => { const all: string[] = []; for (let i = 0; i < 4; i++) { all.push(shape(k), shape(flip(k))); k = turn(k); } return all.sort()[0]; })).size]; });
compare('rotting-oranges', () => { const m = matrix(rnd(1, 4), rnd(1, 5), 0, 2); let on = new Set(cellsOf(m).filter((c) => c.v === 2).map((c) => c.k)); const goal = cellsOf(m).filter((c) => c.v).length; let t = 0; while (on.size < goal) { const next = new Set(on); for (const c of cellsOf(m)) if (c.v === 1 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => on.has(`${c.i + a},${c.j + b}`))) next.add(c.k); if (next.size === on.size) return [{ m }, -1]; on = next; t++; } return [{ m }, t]; });

// directed graphs
for (const id of ['topological-sort', 'topological-sort-dfs']) compare(id, () => { const n = rnd(1, 6); const p = shuffle(Array.from({ length: n }, (_, i) => i)); const edges = graph(n, rnd(0, 7), { directed: true, dag: true }).map(([a, b]) => [p[a], p[b]]); return [{ n, edges }, (got: string) => inOrder(numbers(got), n, edges)]; });
for (const id of ['directed-cycle-dfs', 'directed-cycle-bfs']) compare(id, () => { const g = arrows(); return [g, cyclic(g.n, g.edges)]; });
compare('course-schedule', () => { const g = arrows(); return [g, !cyclic(g.n, g.edges)]; });
compare('course-schedule-ii', () => { const g = arrows(); const bad = cyclic(g.n, g.edges); return [g, (got: string) => (got === 'none' ? bad : !bad && inOrder(numbers(got), g.n, g.edges.map(([a, b]) => [b, a])))]; });
compare('eventual-safe-states', () => { const g = arrows(); const d = dists(g.n, g.edges, true); const loop = g.edges.filter(([a, b]) => d[b][a] < Infinity).map((e) => e[0]); return [g, csv(d.flatMap((x, i) => (loop.some((v) => x[v] < Infinity) ? [] : [i]))) || 'none']; });
compare('alien-dictionary', () => {
  const alphabet = shuffle([0, 1, 2, 3]).map((i) => 'abcd'[i]).join('');
  const key = (w: string, by: string) => [...w].map((c) => by.indexOf(c)).join('');
  let ws = [...new Set(Array.from({ length: rnd(1, 5) }, () => list(rnd(1, 3), 0, 3).map((i) => 'abcd'[i]).join('')))];
  if (rnd(0, 3)) ws = ws.sort((a, b) => (key(a, alphabet) < key(b, alphabet) ? -1 : 1));
  const used = [...new Set(ws.join(''))];
  const every = (x: string[]): string[] => (x.length < 2 ? [x.join('')] : x.flatMap((c) => every(x.filter((y) => y !== c)).map((r) => c + r)));
  const fits = every(used).filter((o) => ws.every((w, i) => !i || key(ws[i - 1], o) <= key(w, o)));
  return [{ dict: ws.join(' ') }, (got: string) => (fits.length ? fits.includes(got) : got === 'none')];
});

// shortest paths
compare('shortest-path-bfs', () => { const g = plain(); const [src, dest] = [rnd(0, g.n - 1), rnd(0, g.n - 1)]; const d = dists(g.n, g.edges)[src][dest]; return [{ ...g, src, dest }, d === Infinity ? -1 : d]; });
compare('shortest-path-dag', () => { const n = rnd(1, 6); const edges = graph(n, rnd(0, 8), { directed: true, dag: true, w: [1, 9] }); return [{ n, edges }, csv(dists(n, edges, true)[0].map((x) => (x === Infinity ? -1 : x)))]; });
compare('dijkstra', () => { const n = rnd(1, 6); const edges = graph(n, rnd(0, 9), { w: [1, 9] }); const src = rnd(0, n - 1); return [{ n, edges, src }, csv(dists(n, edges)[src].map(show))]; });
compare('network-delay', () => { const n = rnd(1, 6); const edges = graph(n, rnd(0, 10), { directed: true, w: [1, 9], from: 1 }); const k = rnd(1, n); const m = Math.max(...dists(n, edges.map(([a, b, w]) => [a - 1, b - 1, w]), true)[k - 1]); return [{ n, edges, k }, m === Infinity ? -1 : m]; });
compare('cheapest-flights', () => { const n = rnd(2, 5); const edges = graph(n, rnd(0, 9), { directed: true, w: [1, 20] }); const [src, dst] = distinct(2, 0, n - 1); const k = rnd(0, 4); const go = (u: number, left: number): number => (u === dst ? 0 : left ? Math.min(Infinity, ...edges.filter((e) => e[0] === u).map((e) => e[2] + go(e[1], left - 1))) : Infinity); const c = go(src, k + 1); return [{ n, edges, src, dst, k }, c === Infinity ? -1 : c]; });
compare('count-shortest-paths', () => { const n = rnd(1, 6); const edges = graph(n, rnd(0, 9), { w: [1, 3] }); const best = dists(n, edges)[0][n - 1]; const go = (u: number, left: number): number => (u === n - 1 && !left ? 1 : 0) + (left > 0 ? add(edges.filter((e) => (e[0] === u || e[1] === u) && e[2] <= left).map((e) => go(e[0] + e[1] - u, left - e[2]))) : 0); return [{ n, edges }, best === Infinity ? 0 : go(0, best)]; });
compare('min-multiplications', () => { const a = distinct(rnd(1, 3), 2, 40); const start = rnd(1, 50); let end = start; const steps = rnd(0, 4); for (let i = 0; i < steps; i++) end = (end * a[rnd(0, a.length - 1)]) % 100000; const args = { arr: a, start, end }; if (vizById('min-multiplications').check!(args)) return null; let on = new Set([start]); let t = 0; while (!on.has(end)) { on = new Set([...on].flatMap((x) => a.map((y) => (x * y) % 100000))); t++; } return [args, t]; });
compare('bellman-ford', () => {
  const n = rnd(1, 5); const edges = graph(n, rnd(0, 8), { directed: true, w: [-3, 9] }); const src = rnd(0, n - 1);
  const walk = (k: number) => { let d = Array(n).fill(Infinity); d[src] = 0; for (let i = 0; i < k; i++) d = d.map((x, v) => Math.min(x, ...edges.filter((e) => e[1] === v).map((e) => d[e[0]] + e[2]))); return d; };
  const d = walk(n);
  return [{ n, edges, src }, csv(d) === csv(walk(3 * n)) ? csv(d.map(show)) : '-1'];
});
compare('floyd-warshall', () => { const n = rnd(1, 5); const m = matrix(n, n, 0, 9).map((x, i) => x.map((v, j) => (i === j ? 0 : v))); const edges = m.flatMap((x, i) => x.flatMap((w, j) => (w ? [[i, j, w]] : []))); let d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity))); for (let r = 0; r < n; r++) d = d.map((x) => x.map((v, j) => Math.min(v, ...edges.filter((e) => e[1] === j).map((e) => x[e[0]] + e[2])))); return [{ m }, slashed(d.map((x) => x.map(show)))]; });
compare('fewest-neighbours-city', () => { const n = rnd(1, 6); const edges = graph(n, rnd(0, 9), { w: [1, 9] }); const limit = rnd(0, 12); const c = dists(n, edges).map((x) => x.filter((v) => v <= limit).length); return [{ n, edges, limit }, c.lastIndexOf(Math.min(...c))]; });
compare('binary-matrix-path', () => { const n = rnd(1, 5); const m = matrix(n, n, 0, 3).map((x) => x.map((v) => Number(v > 2))); const open = cellsOf(m).filter((c) => !c.v); const id = (i: number, j: number) => open.findIndex((c) => c.i === i && c.j === j); const edges = open.flatMap((a, i) => open.flatMap((b, j) => (i < j && Math.abs(a.i - b.i) < 2 && Math.abs(a.j - b.j) < 2 ? [[i, j]] : []))); const [s, t] = [id(0, 0), id(n - 1, n - 1)]; const d = s < 0 || t < 0 ? Infinity : dists(open.length, edges)[s][t]; return [{ m }, d === Infinity ? -1 : d + 1]; });
compare('min-effort-path', () => { const m = matrix(rnd(1, 4), rnd(1, 4), 0, 12); const end = `${m.length - 1},${m[0].length - 1}`; for (let e = 0; ; e++) { const on = new Set(['0,0']); for (let size = 0; size !== on.size; ) { size = on.size; for (const c of cellsOf(m)) for (const o of cellsOf(m)) if (on.has(o.k) && Math.abs(c.i - o.i) + Math.abs(c.j - o.j) === 1 && Math.abs(c.v - o.v) <= e) on.add(c.k); } if (on.has(end)) return [{ m }, e]; } });

// trees and disjoint sets
for (const id of ['prim', 'kruskal']) compare(id, () => { const n = rnd(2, 5); const edges = graph(n, rnd(n - 1, 9), { w: [1, 9] }); if (parts(n, edges).length > 1) return null; return [{ n, edges }, Math.min(...combos(edges.map((_, i) => i), n - 1).filter((c) => parts(n, c.map((i) => edges[i])).length === 1).map((c) => add(c.map((i) => edges[i][2]))))]; });
for (const id of ['disjoint-set', 'disjoint-set-size']) compare(id, () => { const pairs = list(2 * rnd(1, 8), 1, 5); return [{ pairs }, parts(5, pairs.flatMap((x, i) => (i % 2 ? [] : [[x - 1, pairs[i + 1] - 1]]))).map((p) => p.split(' ').map((x) => Number(x) + 1).join(' ')).sort().join(' | ')]; });
compare('connect-network', () => { const g = plain(); return [g, g.edges.length < g.n - 1 ? -1 : parts(g.n, g.edges).length - 1]; });
compare('stones-removed', () => { const k = distinct(rnd(1, 9), 0, 24); const pts = k.map((x) => [Math.floor(x / 5), x % 5]); return [{ pts }, pts.length - parts(pts.length, pts.flatMap((p, i) => pts.flatMap((q, j) => (i < j && (p[0] === q[0] || p[1] === q[1]) ? [[i, j]] : [])))).length]; });
compare('accounts-merge', () => { const acc = Array.from({ length: rnd(1, 6) }, () => distinct(rnd(1, 3), 0, 9).map((x) => `e${x}`)); const p = parts(acc.length, acc.flatMap((a, i) => acc.flatMap((b, j) => (i < j && a.some((x) => b.includes(x)) ? [[i, j]] : [])))); return [{ list: acc.map((a) => `Ann: ${a.join(' ')}`).join('; ') }, p.map((g) => `Ann: ${[...new Set(g.split(' ').flatMap((i) => acc[+i]))].sort().join(' ')}`).sort().join('; ')]; }, (s) => s.split('; ').sort().join('; '));
compare('islands-ii', () => { const [m, n] = [rnd(1, 4), rnd(1, 4)]; const pts = Array.from({ length: rnd(1, 9) }, () => [rnd(0, m - 1), rnd(0, n - 1)]); const g = matrix(m, n, 0, 0); return [{ m, n, pts }, csv(pts.map(([a, b]) => { g[a][b] = 1; return islandsOf(g).length; }))]; });
compare('large-island', () => { const n = rnd(1, 4); const m = matrix(n, n, 0, 1); const big = (g: number[][]) => Math.max(0, ...islandsOf(g).map((x) => x.length)); return [{ m }, Math.max(big(m), ...cellsOf(m).filter((c) => !c.v).map((c) => big(m.map((x, i) => x.map((v, j) => (i === c.i && j === c.j ? 1 : v))))))]; });
compare('swim-rising-water', () => { const n = rnd(1, 4); const h = distinct(n * n, 0, n * n - 1); const m = Array.from({ length: n }, (_, i) => h.slice(i * n, i * n + n)); let t = m[0][0]; while (!spread(m, ['0,0'], (v) => v <= t).has(`${n - 1},${n - 1}`) || t < m[n - 1][n - 1]) t++; return [{ m }, t]; });
compare('bridges', () => { const g = plain(); const p = parts(g.n, g.edges).length; return [g, g.edges.filter((e) => parts(g.n, g.edges.filter((x) => x !== e)).length > p).map((e) => asc(e).join('-')).sort().join(' ') || 'none']; }, (s) => s.split(' ').sort().join(' '));
compare('articulation-points', () => { const g = plain(); const p = parts(g.n, g.edges).length; return [g, csv(Array.from({ length: g.n }, (_, i) => i).filter((v) => parts(g.n, g.edges.filter((e) => !e.includes(v))).length - 1 > p - (g.edges.some((e) => e.includes(v)) ? 0 : 1))) || '-1']; });
compare('kosaraju', () => { const g = arrows(); const d = dists(g.n, g.edges, true); return [g, [...new Set(d.map((x, i) => x.flatMap((v, j) => (v < Infinity && d[j][i] < Infinity ? [j] : [])).join(' ')))].sort().join('|')]; }, sets);

// dynamic programming on grids: plain recursion over every path
const tens = (n: number, m: number) => matrix(n, m, 0, 20);
const hop = (a: number[], k: number) => { const go = (i: number): number => (i ? Math.min(...Array.from({ length: Math.min(i, k) }, (_, j) => go(i - j - 1) + Math.abs(a[i] - a[i - j - 1]))) : 0); return go(a.length - 1); };
compare('frog-jump', arr(() => list(rnd(2, 8), 0, 20), (a) => hop(a, 2)));
compare('frog-jump-k', () => { const a = list(rnd(2, 8), 0, 20); const k = rnd(1, 5); return [{ arr: a, k }, hop(a, k)]; });
compare('ninja-training', () => { const m = tens(rnd(1, 5), 3); const go = (d: number, last: number): number => (d === m.length ? 0 : Math.max(...[0, 1, 2].filter((a) => a !== last).map((a) => m[d][a] + go(d + 1, a)))); return [{ m }, go(0, 3)]; });
const routes = (m: number[][], i = 0, j = 0): number[] => (m[i]?.[j] === undefined ? [] : i === m.length - 1 && j === m[0].length - 1 ? [m[i][j]] : [...routes(m, i + 1, j), ...routes(m, i, j + 1)].map((s) => s + m[i][j]));
compare('unique-paths', () => { const [rows, cols] = [rnd(1, 6), rnd(1, 6)]; return [{ rows, cols }, routes(matrix(rows, cols, 0, 0)).length]; });
compare('unique-paths-ii', () => { const m = matrix(rnd(1, 5), rnd(1, 5), 0, 3).map((x) => x.map((v) => Number(v > 2))); return [{ m }, routes(m).filter((s) => !s).length]; });
compare('min-path-sum', () => { const m = tens(rnd(1, 5), rnd(1, 5)); return [{ m }, Math.min(...routes(m))]; });
compare('triangle', () => { const t = Array.from({ length: rnd(1, 6) }, (_, i) => list(i + 1, -9, 9)); const go = (i: number, j: number): number => (t[i] ? t[i][j] + Math.min(go(i + 1, j), go(i + 1, j + 1)) : 0); return [{ t: t.map((x) => x.join(' ')).join('; ') }, go(0, 0)]; });
compare('falling-path-sum', () => { const n = rnd(1, 5); const m = matrix(n, n, -9, 9); const go = (i: number, j: number): number => (i === n ? 0 : m[i][j] === undefined ? Infinity : m[i][j] + Math.min(...[-1, 0, 1].map((d) => go(i + 1, j + d)))); return [{ m }, Math.min(...m[0].map((_, j) => (n === 1 ? m[0][j] : go(0, j))))]; });
compare('ninja-friends', () => { const m = tens(rnd(1, 4), rnd(2, 4)); const c = m[0].length; const go = (i: number, a: number, b: number): number => (a < 0 || b < 0 || a >= c || b >= c ? -Infinity : i === m.length ? 0 : (a === b ? m[i][a] : m[i][a] + m[i][b]) + Math.max(...[-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => go(i + 1, a + x, b + y))))); return [{ m }, go(0, 0, c - 1)]; });
const boxes = (m: number[][]) => cellsOf(m).flatMap((a) => cellsOf(m).filter((b) => b.i >= a.i && b.j >= a.j && m.slice(a.i, b.i + 1).every((x) => x.slice(a.j, b.j + 1).every(Boolean))).map((b) => [b.i - a.i + 1, b.j - a.j + 1]));
compare('maximal-rectangle-dp', () => { const m = bits(); return [{ m }, Math.max(0, ...boxes(m).map(([x, y]) => x * y))]; });
compare('count-squares', () => { const m = bits(); return [{ m }, boxes(m).filter(([x, y]) => x === y).length]; });

// subsets and knapsacks: every choice
const chosen = (a: number[]) => Array.from({ length: 1 << a.length }, (_, m) => a.map((_, i) => i).filter((i) => (m >> i) & 1));
const sums = (a: number[]) => chosen(a).map((s) => add(s.map((i) => a[i])));
compare('dp-subset-sum', () => { const a = list(rnd(1, 6), 1, 12); const k = rnd(0, 12); return [{ arr: a, k }, sums(a).includes(k)]; });
compare('dp-partition-equal', arr(() => list(rnd(1, 5), 1, 5), (a) => sums(a).includes(add(a) / 2)));
compare('dp-min-difference', arr(() => list(rnd(1, 5), 0, 5), (a) => Math.min(...sums(a).map((s) => Math.abs(add(a) - 2 * s)))));
compare('dp-min-difference-ii', arr(() => list(2 * rnd(1, 3), -20, 20), (a) => Math.min(...chosen(a).filter((s) => 2 * s.length === a.length).map((s) => Math.abs(add(a) - 2 * add(s.map((i) => a[i])))))));
compare('dp-count-subsets', () => { const a = list(rnd(1, 6), 0, 8); const k = rnd(0, 12); return [{ arr: a, k }, sums(a).filter((s) => s === k).length]; });
compare('dp-count-partitions', () => { const a = list(rnd(1, 6), 0, 4); const d = rnd(0, 8); return [{ arr: a, d }, sums(a).filter((s) => add(a) - 2 * s === d).length]; });
compare('dp-target-sum', () => { const a = list(rnd(1, 6), 0, 4); const target = rnd(-2, 8); return [{ arr: a, target }, sums(a).filter((s) => add(a) - 2 * s === target).length]; });
const items = () => { const n = rnd(1, 5); return { wt: list(n, 1, 6), val: list(n, 0, 20), W: rnd(1, 12) }; };
compare('dp-knapsack', () => { const x = items(); return [x, Math.max(...chosen(x.wt).filter((s) => add(s.map((i) => x.wt[i])) <= x.W).map((s) => add(s.map((i) => x.val[i]))))]; });
const fill = (wt: number[], val: number[], W: number): number => Math.max(0, ...wt.flatMap((w, i) => (w <= W ? [val[i] + fill(wt, val, W - w)] : [])));
compare('dp-unbounded-knapsack', () => { const x = items(); if (x.W > 9) return null; return [x, fill(x.wt, x.val, x.W)]; });
compare('dp-rod-cutting', arr(() => list(rnd(1, 7), 0, 20), (a) => fill(a.map((_, i) => i + 1), a, a.length)));
const change = (c: number[], left: number): number[][] => (!left ? [[]] : c.flatMap((x, i) => (x <= left ? change(c.slice(i), left - x).map((r) => [x, ...r]) : [])));
compare('dp-coin-change', () => { const a = distinct(rnd(1, 4), 1, 7); const amount = rnd(0, 12); const w = change(a, amount).map((x) => x.length); return [{ arr: a, amount }, w.length ? Math.min(...w) : -1]; });
compare('dp-coin-change-ii', () => { const a = distinct(rnd(1, 4), 1, 7); const amount = rnd(0, 12); return [{ arr: a, amount }, change(a, amount).length]; });

// strings
const word = (n: number, abc = 'abc') => list(n, 0, abc.length - 1).map((i) => abc[i]).join('');
const picks = (s: string) => chosen([...s].map(Number)).map((x) => x.map((i) => s[i]).join(''));
const common = (a: string, b: string) => { const in2 = new Set(picks(b)); return Math.max(...picks(a).filter((x) => in2.has(x)).map((x) => x.length)); };
const within = (x: string, s: string) => { let i = 0; for (const c of s) if (c === x[i]) i++; return i === x.length; };
const two = () => ({ a: word(rnd(1, 6)), b: word(rnd(1, 6)) });
compare('dp-lcs', () => { const x = two(); return [x, common(x.a, x.b)]; });
compare('dp-print-lcs', () => { const x = two(); return [x, (got: string) => { const s = got === 'empty' ? '' : got; return within(s, x.a) && within(s, x.b) && s.length === common(x.a, x.b); }]; });
compare('dp-common-substring', () => { const x = two(); return [x, Math.max(0, ...subs([...x.a].map((_, i) => i)).map((i) => i.map((k) => x.a[k]).join('')).filter((s) => x.b.includes(s)).map((s) => s.length))]; });
const mirrored = (s: string) => Math.max(...picks(s).filter((x) => x === [...x].reverse().join('')).map((x) => x.length));
compare('dp-lps', () => { const s = word(rnd(1, 7)); return [{ s }, mirrored(s)]; });
compare('dp-palindrome-insertions', () => { const s = word(rnd(1, 7)); return [{ s }, s.length - mirrored(s)]; });
compare('dp-min-delete-insert', () => { const x = two(); return [x, x.a.length + x.b.length - 2 * common(x.a, x.b)]; });
compare('dp-supersequence', () => { const x = two(); return [x, (got: string) => within(x.a, got) && within(x.b, got) && got.length === x.a.length + x.b.length - common(x.a, x.b)]; });
compare('dp-distinct-subsequences', () => { const s = word(rnd(1, 7), 'ab'); const t = word(rnd(1, 3), 'ab'); return [{ s, t }, picks(s).filter((x) => x === t).length]; });
const edits = (a: string, b: string): number => (!a || !b ? a.length + b.length : Math.min(edits(a.slice(1), b) + 1, edits(a, b.slice(1)) + 1, edits(a.slice(1), b.slice(1)) + Number(a[0] !== b[0])));
compare('dp-edit-distance', () => { const x = { a: word(rnd(1, 5)), b: word(rnd(1, 5)) }; return [x, edits(x.a, x.b)]; });
compare('dp-wildcard', () => { const s = word(rnd(1, 5), 'ab'); const p = word(rnd(1, 5), 'ab?**'); return [{ s, p }, new RegExp(`^${p.replace(/\*/g, '.*').replace(/\?/g, '.')}$`).test(s)]; });

// stocks: every possible choice on every day
const trade = (p: number[], left: number, { rest = 0, fee = 0 } = {}) => {
  const go = (d: number, held: boolean, k: number): number => (d >= p.length ? 0 : Math.max(go(d + 1, held, k), held ? p[d] - fee + go(d + 1 + rest, false, k - 1) : k ? go(d + 1, true, k) - p[d] : -Infinity));
  return go(0, false, left);
};
const week = () => list(rnd(1, 8), 0, 20);
for (const [id, k, more] of [['dp-stock', 1, {}], ['dp-stock-ii', 9, {}], ['dp-stock-iii', 2, {}], ['dp-stock-cooldown', 9, { rest: 1 }]] as const) compare(id, arr(week, (a) => trade(a, k, more)));
compare('dp-stock-iv', () => { const a = week(); const k = rnd(1, 4); return [{ arr: a, k }, trade(a, k)]; });
compare('dp-stock-fee', () => { const a = week(); const fee = rnd(0, 6); return [{ arr: a, fee }, trade(a, 9, { fee })]; });

// increasing subsequences: every subsequence
const rows8 = () => list(rnd(1, 8), 0, 9);
const seqs = (a: number[]) => chosen(a).slice(1).map((s) => s.map((i) => a[i]));
const rises = (s: number[]) => s.every((x, i) => !i || s[i - 1] < x);
const most = (a: number[][]) => Math.max(...a.map((s) => s.length));
for (const id of ['dp-lis', 'dp-lis-binary-search']) compare(id, arr(rows8, (a) => most(seqs(a).filter(rises))));
compare('dp-print-lis', arr(rows8, (a) => (got: string) => rises(numbers(got)) && seqs(a).some((s) => csv(s) === got) && numbers(got).length === most(seqs(a).filter(rises))));
compare('dp-count-lis', arr(rows8, (a) => { const s = seqs(a).filter(rises); return s.filter((x) => x.length === most(s)).length; }));
compare('dp-bitonic', arr(rows8, (a) => most(seqs(a).filter((s) => { const p = s.indexOf(Math.max(...s)); return rises(s.slice(0, p + 1)) && rises(s.slice(p).reverse()); }))));
const divides = (s: number[]) => s.every((x) => s.every((y) => x % y === 0 || y % x === 0));
compare('dp-divisible-subset', arr(() => distinct(rnd(1, 7), 1, 24), (a) => (got: string) => { const g = numbers(got); return divides(g) && g.every((x) => a.includes(x)) && new Set(g).size === g.length && g.length === most(seqs(a).filter(divides)); }));
compare('dp-string-chain', () => { const w = [...new Set(Array.from({ length: rnd(1, 8) }, () => word(rnd(1, 4), 'ab')))]; const go = (x: string): number => 1 + Math.max(0, ...w.filter((y) => y.length === x.length + 1 && within(x, y)).map(go)); return [{ list: w.join(' ') }, Math.max(...w.map(go))]; });

// partitions
const orders = <X,>(a: X[]): X[][] => (a.length < 2 ? [a] : a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
compare('dp-matrix-chain', arr(() => list(rnd(2, 6), 1, 9), (a) => { const go = (x: number[]): number => (x.length < 3 ? 0 : Math.min(...x.slice(1, -1).map((_, i) => x[i] * x[i + 1] * x[i + 2] + go(x.filter((_, j) => j !== i + 1))))); return go(a); }));
compare('dp-cut-stick', () => { const n = rnd(5, 20); const cuts = distinct(rnd(1, 4), 1, n - 1); return [{ n, cuts }, Math.min(...orders(cuts).map((o) => { const at = [0, n]; return add(o.map((c) => { const cost = Math.min(...at.filter((x) => x > c)) - Math.max(...at.filter((x) => x < c)); at.push(c); return cost; })); }))]; });
compare('dp-burst-balloons', arr(() => list(rnd(1, 5), 0, 9), (a) => { const go = (x: number[]): number => Math.max(0, ...x.map((v, i) => v * (x[i - 1] ?? 1) * (x[i + 1] ?? 1) + go(x.filter((_, j) => j !== i)))); return go(a); }));
compare('dp-boolean-ways', () => { let s = 'TF'[rnd(0, 1)]; for (let i = rnd(0, 4); i > 0; i--) s += '&|^'[rnd(0, 2)] + 'TF'[rnd(0, 1)]; const all = (x: string): boolean[] => (x.length === 1 ? [x === 'T'] : [...x].flatMap((op, i) => (i % 2 ? all(x.slice(0, i)).flatMap((l) => all(x.slice(i + 1)).map((r) => (op === '&' ? l && r : op === '|' ? l || r : l !== r))) : []))); return [{ s }, all(s).filter(Boolean).length]; });
compare('dp-parse-boolean', () => { const make = (d: number): [string, boolean] => { const k = d ? rnd(0, 4) : rnd(0, 1); if (k < 2) return ['tf'[k], !k]; const x = Array.from({ length: k === 2 ? 1 : rnd(1, 3) }, () => make(d - 1)); const v = x.map((y) => y[1]); return [`${'!&|'[k - 2]}(${x.map((y) => y[0]).join(',')})`, k === 2 ? !v[0] : k === 3 ? v.every(Boolean) : v.some(Boolean)]; }; const [s, v] = make(2); return s.length > 24 ? null : [{ s }, v]; });
const splits = <X,>(a: X[]): X[][][] => Array.from({ length: 1 << (a.length - 1) }, (_, m) => { const p: X[][] = [[a[0]]]; a.slice(1).forEach((x, i) => ((m >> i) & 1 ? p.push([x]) : p.at(-1)!.push(x))); return p; });
compare('dp-palindrome-cuts', () => { const s = word(rnd(1, 7), 'ab'); return [{ s }, Math.min(...splits([...s]).filter((p) => p.every((x) => x.join('') === [...x].reverse().join(''))).map((p) => p.length)) - 1]; });
compare('dp-partition-max-sum', () => { const a = list(rnd(1, 8), 0, 20); const k = rnd(1, a.length); return [{ arr: a, k }, Math.max(...splits(a).filter((p) => p.every((x) => x.length <= k)).map((p) => add(p.map((x) => x.length * Math.max(...x)))))]; });

// tries: a plain list of words or numbers
compare('trie', () => { const has: string[] = []; const got: boolean[] = []; const ops = Array.from({ length: rnd(1, 10) }, () => { const w = word(rnd(1, 3), 'ab'); const k = rnd(0, 3); if (k < 2) return (has.push(w), `insert ${w}`); got.push(k === 2 ? has.includes(w) : has.some((x) => x.startsWith(w))); return `${k === 2 ? 'search' : 'starts'} ${w}`; }); return [{ ops: ops.join(', ') }, csv(got) || 'none']; });
compare('trie-ii', () => { let has: string[] = []; const got: number[] = []; const ops = Array.from({ length: rnd(1, 10) }, () => { const w = word(rnd(1, 3), 'ab'); const k = rnd(0, 4); if (k < 2) return (has.push(w), `insert ${w}`); if (k === 2) { const i = has.indexOf(w); has = has.filter((_, j) => j !== i); return `erase ${w}`; } got.push(has.filter((x) => (k === 3 ? x === w : x.startsWith(w))).length); return `${k === 3 ? 'count' : 'prefix'} ${w}`; }); return [{ ops: ops.join(', ') }, csv(got) || 'none']; });
compare('trie-all-prefixes', () => { const w = Array.from({ length: rnd(1, 8) }, () => word(rnd(1, 4), 'ab')); return [{ list: w.join(' ') }, w.filter((x) => [...x].every((_, i) => w.includes(x.slice(0, i + 1)))).sort((a, b) => b.length - a.length || (a < b ? -1 : 1))[0] ?? 'None']; });
compare('trie-distinct-substrings', () => { const s = word(rnd(1, 6), 'ab'); return [{ s }, new Set([...s].flatMap((_, i) => [...s].map((_, j) => s.slice(i, j + 1)))).size + (s.length === 1 ? 1 : 0)]; });
compare('trie-max-xor', arr(() => list(rnd(1, 7), 0, 31), (a) => Math.max(...a.flatMap((x) => a.map((y) => x ^ y)))));
compare('trie-xor-queries', () => { const a = list(rnd(1, 7), 0, 31); const qs = Array.from({ length: rnd(1, 5) }, () => list(2, 0, 31)); return [{ arr: a, qs }, csv(qs.map(([x, m]) => Math.max(-1, ...a.filter((y) => y <= m).map((y) => x ^ y))))]; });

// advanced topics
const calls = (n: number, one: () => string) => Array.from({ length: n }, one).join(', ');
const between = (n: number) => asc([rnd(0, n - 1), rnd(0, n - 1)]);
for (const [id, ask, best] of [['fenwick-sum', 'sum', add], ['segment-min', 'min', (a: number[]) => Math.min(...a)]] as [string, string, (a: number[]) => number][])
  compare(id, () => { const arr = list(rnd(1, 8), -20, 20); const now = [...arr]; const got: number[] = []; const ops = calls(rnd(1, 6), () => { if (rnd(0, 2)) { const [l, r] = between(now.length); got.push(best(now.slice(l, r + 1))); return `${ask} ${l} ${r}`; } const i = rnd(0, now.length - 1); now[i] = rnd(-20, 20); return `set ${i} ${now[i]}`; }); return [{ arr, ops }, csv(got) || 'none']; });
compare('segment-lazy', () => { const n = rnd(1, 8); const now = Array(n).fill(0); const got: number[] = []; const ops = calls(rnd(1, 7), () => { const [l, r] = between(n); if (rnd(0, 1)) { got.push(add(now.slice(l, r + 1))); return `sum ${l} ${r}`; } const v = rnd(-9, 9); for (let i = l; i <= r; i++) now[i] += v; return `add ${l} ${r} ${v}`; }); return [{ n, ops }, csv(got) || 'none']; });
compare('count-smaller-after', arr(() => list(rnd(1, 8), -5, 5), (a) => csv(a.map((x, i) => a.slice(i + 1).filter((y) => y < x).length))));
compare('lis-limited', () => { const a = list(rnd(1, 8), 1, 7); const k = rnd(1, 7); const all = Array.from({ length: 1 << a.length }, (_, m) => a.filter((_, i) => (m >> i) & 1)); return [{ arr: a, k }, Math.max(...all.filter((c) => c.every((x, i) => !i || (x > c[i - 1] && x - c[i - 1] <= k))).map((c) => c.length))]; });
const pieces = (s: string, L: number) => Array.from({ length: Math.max(0, s.length - L + 1) }, (_, i) => s.slice(i, i + L));
compare('dna-repeats', () => { const s = word(rnd(1, 16), 'ACGT'.slice(0, rnd(2, 4))); const L = rnd(1, 6); const w = pieces(s, L); return [{ s, L }, [...new Set(w.filter((x, i) => w.indexOf(x) !== i))].sort().join(' ') || 'none']; }, (x: string) => x.split(' ').sort().join(' '));
compare('longest-repeat', () => { const s = word(rnd(1, 11), 'abc'); const twice = Array.from({ length: s.length }, (_, L) => pieces(s, L + 1)).map((w) => w.filter((x, i) => w.indexOf(x) !== i)).filter((w) => w.length); return [{ s }, (x: string) => (twice.length ? twice.at(-1)!.includes(x) : x === 'none')]; });
compare('power-tower', () => { const [a, b, c] = [rnd(0, 12), rnd(0, 5), rnd(0, 5)]; return [{ a, b, c }, Number(BigInt(a) ** BigInt(b ** c) % 1000000007n)]; });
test('power-tower: a huge exponent', () => assert.equal(vizById('power-tower').build({ a: 123456789, b: 987654321, c: 555555555 }).at(-1)!.vars!.ans, 199757174));
compare('binomial', () => { const n = rnd(1, 12); const a = rnd(0, n); const b = rnd(0, 12); let c = 0; for (let m = 0; m < 1 << a; m++) if (pop(m) === b) c++; return [{ n, a, b }, c]; });
/** The shape of the tree that inserting in this order gives. */
const bstOf = (a: number[]): string => (a.length ? `${a[0]}(${bstOf(a.filter((x) => x < a[0]))},${bstOf(a.filter((x) => x > a[0]))})` : '');
const ordersOf = (a: number[]): number[][] => (a.length ? a.flatMap((x, i) => ordersOf(a.filter((_, j) => j !== i)).map((p) => [x, ...p])) : [[]]);
compare('same-bst', () => { const n = rnd(1, 6); const a = distinct(n, 1, n); return [{ arr: a }, ordersOf(a).filter((o) => bstOf(o) === bstOf(a)).length - 1]; });
const family = () => [-1, ...Array.from({ length: rnd(1, 9) }, (_, i) => rnd(Math.max(0, i - 2), i))];
const above = (par: number[], v: number): number[] => (v < 0 ? [] : [v, ...above(par, par[v])]);
compare('kth-ancestor', () => { const par = family(); const node = rnd(0, par.length - 1); const k = rnd(0, 11); return [{ par, node, k }, above(par, node)[k] ?? -1]; });
compare('lca-lifting', () => { const par = family(); const [a, b] = list(2, 0, par.length - 1); return [{ par, a, b }, above(par, a).find((x) => above(par, b).includes(x))]; });
compare('tree-distance', () => { const par = family().slice(0, 9); const n = par.length; const names = [0, ...distinct(n - 1, 1, n - 1)]; const edges = shuffle(par.map((_, i) => i).slice(1)).map((i) => (rnd(0, 1) ? [names[i], names[par[i]]] : [names[par[i]], names[i]])); const [a, b] = list(2, 0, n - 1); const [x, y] = [above(par, a), above(par, b)]; return [{ n, edges, a: names[a], b: names[b] }, x.filter((v) => !y.includes(v)).length + y.filter((v) => !x.includes(v)).length]; });

// problems that came with the SDE sheet
compare('find-duplicate', () => { const n = rnd(1, 8); const d = rnd(1, n); const rest = distinct(n, 1, n).map((x) => (rnd(0, 3) ? x : d)); return [{ arr: shuffle([d, ...rest]) }, d]; });
compare('merge-two-lists', () => { const [a, b] = [asc(list(rnd(0, 6), 0, 20)), asc(list(rnd(0, 6), 0, 20))]; return [{ a, b }, csv(asc([...a, ...b])) || 'empty']; });
const arrangements = (a: number[]): number[][] => (a.length ? a.flatMap((x, i) => arrangements(a.filter((_, j) => j !== i)).map((p) => [x, ...p])) : [[]]);
compare('permutations', () => { const a = distinct(rnd(1, 4), -9, 9); return [{ arr: a }, arrangements(a).map((p) => `[${csv(p)}]`).sort().join(' ')]; }, (s: string) => s.split('] [').map((x) => `[${x.replace(/[[\]]/g, '')}]`).sort().join(' '));
compare('kth-permutation', () => { const n = rnd(1, 5); const all = arrangements(Array.from({ length: n }, (_, i) => i + 1)); const k = rnd(1, all.length); return [{ n, k }, all[k - 1].join('')]; });
compare('max-of-mins', arr(() => list(rnd(1, 9), 1, 12), (a) => csv(a.map((_, w) => Math.max(...subs(a).filter((s) => s.length === w + 1).map((s) => Math.min(...s)))))));
compare('celebrity', () => { const n = rnd(1, 6); const m = matrix(n, n, 0, 1); if (rnd(0, 2)) { const c = rnd(0, n - 1); m.forEach((x, i) => { x[c] = 1; m[c][i] = 0; }); } return [{ m }, m.findIndex((x, c) => m.every((y, i) => i === c || (!x[i] && y[c])))]; });
compare('str-compare-versions', () => {
  const make = () => Array.from({ length: rnd(1, 4) }, () => rnd(0, 2) * (rnd(0, 2) ? 1 : 10));
  const a = make(); const b = rnd(0, 2) ? make() : [...a, ...Array(rnd(0, 1)).fill(0)];
  const key = (v: number[]) => Array.from({ length: 5 }, (_, i) => String(v[i] ?? 0).padStart(3, '0')).join('');
  const write = (v: number[]) => v.map((x) => '0'.repeat(rnd(0, 1)) + x).join('.');
  return [{ a: write(a), b: write(b) }, key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0];
});
const fewLetters = (n: number, k = 2) => list(n, 0, k - 1).map((x) => 'abc'[x]).join('');
compare('str-z-function', () => { const s = fewLetters(rnd(1, 14)); return [{ s }, csv([...s].map((_, i) => { let z = 0; for (let l = 1; i && i + l <= s.length; l++) if (s.startsWith(s.slice(i, i + l))) z = l; return z; }))]; });
compare('str-rabin-karp', () => { const s = fewLetters(rnd(1, 12)); const p = fewLetters(rnd(1, 3)); return [{ s, p }, csv([...s].flatMap((_, i) => (s.startsWith(p, i) ? [i] : []))) || 'none']; });
compare('distinct-in-window', () => { const a = list(rnd(1, 10), 0, 4); const k = rnd(1, a.length); return [{ arr: a, k }, csv(a.slice(k - 1).map((_, i) => new Set(a.slice(i, i + k)).size))]; });
compare('merge-k-arrays', () => { const rows = Array.from({ length: rnd(1, 4) }, () => asc(list(rnd(0, 5), 0, 20))); return rows.flat().length ? [{ rows: rows.map(csv).join('; ') }, csv(asc(rows.flat()))] : null; });

compare('three-traversals', () => { const t = randTree(); return [{ level: t.level }, [pre(t.root), values(t.root), post(t.root)].map(csv).join(' | ')]; });
compare('left-side-view', () => { const t = randTree(); return [{ level: t.level }, csv(byLevel(t.root).map((l) => l[0].v))]; });
compare('next-right-pointers', () => { const h = rnd(1, 4); const level = list(2 ** h - 1, 0, 30); return [{ level }, Array.from({ length: h }, (_, d) => level.slice(2 ** d - 1, 2 ** (d + 1) - 1).join(' → ')).join('; ')]; });
compare('tree-to-dll', () => { const t = randTree(); return [{ level: t.level }, csv(values(t.root))]; });
compare('sorted-array-to-bst', () => {
  const a = asc(distinct(rnd(1, 11), -30, 30));
  const height = (n: Node | null): number => (n ? 1 + Math.max(height(n.l), height(n.r)) : 0);
  const even = (n: Node | null): boolean => !n || (Math.abs(height(n.l) - height(n.r)) < 2 && even(n.l) && even(n.r));
  return [{ arr: a }, (got: string) => { const root = parse(got.split(', ').map((x) => (x === 'null' ? null : Number(x)))); return csv(values(root)) === csv(a) && even(root); }];
});
compare('bst-kth-largest', () => { const t = bst(); const k = rnd(1, 12); return [{ level: t.level, k }, t.vals.at(-k) ?? -1]; });
compare('bst-pred-succ', () => { const t = bst(); const key = rnd(0, 32); return [{ level: t.level, key }, `${t.vals.findLast((v) => v < key) ?? -1}, ${t.vals.find((v) => v > key) ?? -1}`]; });
compare('clone-graph', () => {
  const n = rnd(1, 6); const edges = graph(n, rnd(0, 9), { from: 1 });
  if (parts(n, edges.map(([a, b]) => [a - 1, b - 1])).length > 1) return null;
  return [{ n, edges }, Array.from({ length: n }, (_, i) => `${i + 1}: ${edges.filter((e) => e.includes(i + 1)).map(([a, b]) => a + b - i - 1).join(' ') || '–'}`).join(', ')];
});
compare('number-of-islands', () => {
  const m = matrix(rnd(1, 5), rnd(1, 5), 0, 1); const w = m[0].length;
  const land = m.flat().flatMap((v, i) => (v ? [i] : []));
  const edges = land.flatMap((a) => land.filter((b) => (b === a + 1 && b % w) || b === a + w).map((b) => [land.indexOf(a), land.indexOf(b)]));
  return [{ m }, parts(land.length, edges).length];
});
compare('bipartite-bfs', () => { const g = plain(); return [g, Array.from({ length: 1 << g.n }, (_, m) => m).some((m) => g.edges.every(([a, b]) => ((m >> a) ^ (m >> b)) & 1))]; });
/** Every way to choose some of the items, in order. */
const choices = <T,>(a: T[]): T[][] => a.reduce<T[][]>((s, x) => [...s, ...s.map((t) => [...t, x])], [[]]);
compare('dp-max-sum-is', arr(() => list(rnd(1, 8), 1, 20), (a) => Math.max(...choices(a).filter(rising).map(add))));
compare('dp-egg-drop', () => {
  const [k, n] = [rnd(1, 4), rnd(1, 30)];
  const t = Array.from({ length: k + 1 }, (_, e) => Array.from({ length: n + 1 }, (_, f) => (e === 1 ? f : 0)));
  for (let e = 2; e <= k; e++) for (let f = 1; f <= n; f++) t[e][f] = 1 + Math.min(...Array.from({ length: f }, (_, x) => Math.max(t[e - 1][x], t[e][f - x - 1])));
  return [{ k, n }, t[k][n]];
});
compare('dp-job-scheduling', () => {
  const n = rnd(1, 7); const s = list(n, 1, 15); const e = s.map((x) => x + rnd(1, 5)); const p = list(n, 1, 50);
  const apart2 = (c: number[]) => c.every((i, a) => c.every((j, b) => a >= b || e[i] <= s[j] || e[j] <= s[i]));
  return [{ s, e, p }, Math.max(...choices(Array.from({ length: n }, (_, i) => i)).filter(apart2).map((c) => add(c.map((i) => p[i]))))];
});

test('impossible input is turned down with a message', () => {
  const bad: [string, Args][] = [
    ['union', { a: [2, 1], b: [1] }], ['missing-number', { arr: [1, 1] }], ['single-number', { arr: [1, 1, 2, 2] }], ['rearrange-signs', { arr: [1, 2] }],
    ['rotate-matrix', { m: [[1, 2]] }], ['merge-intervals', { m: [[5, 2]] }], ['missing-repeating', { arr: [1, 2, 3] }], ['divide', { a: 4, b: 0 }],
    ['max-xor-range', { l: 5, r: 2 }], ['two-odd', { arr: [1, 1] }], ['fast-pow', { x: 0, n: -1 }], ['bst-lca', { level: [2, 1, 3], p: 1, q: 9 }],
    ['bst-from-preorder', { arr: [5, 8, 3] }], ['bst-recover', { level: [1, 2, 3, 4, 5] }], ['bst-ceil', { level: [1, 2, 3], x: 1 }],
    ['bs-floor', { arr: [3, 1], x: 2 }], ['rotated-search', { arr: [3, 1, 2, 0] }], ['bs-single', { arr: [1, 1, 2, 2] }], ['bs-peak', { arr: [1, 1] }],
    ['bs-matrix', { m: [[5, 6], [1, 2]] }], ['bs-matrix-median', { m: [[1, 2], [3, 4]] }], ['bs-koko', { arr: [3, 4, 5], h: 2 }],
    ['bs-cows', { arr: [1, 2], k: 3 }], ['bs-median-two', { a: [], b: [] }], ['bs-kth-two', { a: [1], b: [2], k: 3 }],
    ['str-remove-outer', { s: ')(' }], ['str-max-depth', { s: '(()' }], ['str-lcp', { arr: 'a b c d e f' }],
    ['word-break', { s: 'a', dict: 'a b c d e f g' }], ['lru-cache', { cap: 1, ops: Array(15).fill('get 1').join(', ') }],
    ['ll-delete-node', { vals: [1, 2], pos: 1 }], ['cycle-detection', { vals: [1], pos: 1 }], ['ll-remove-nth', { vals: [1], k: 2 }], ['ll-add-one', { vals: [0, 1] }],
    ['ll-add-two', { a: [1, 0], b: [1] }], ['dll-insert', { vals: [1], p: 1, x: 1 }], ['dll-delete', { vals: [1], k: 2 }], ['dll-pair-sum', { vals: [2, 1], target: 3 }],
    ['dll-remove-dups', { vals: [2, 1] }], ['ll-flatten', { cols: '3, 1' }], ['ll-copy-random', { vals: [1], rand: [1] }],
    ['stack-from-queue', { ops: Array(15).fill('pop').join(', ') }], ['infix-to-postfix', { s: 'a+' }], ['infix-to-prefix', { s: '(a+b' }], ['prefix-to-infix', { s: '+a' }],
    ['postfix-to-prefix', { s: 'ab' }], ['count-greater-right', { arr: [1, 2], inds: [2] }], ['asteroid-collision', { arr: [1, 0] }], ['remove-k-digits', { num: '12', k: 3 }],
    ['card-points', { arr: [1, 2], k: 3 }], ['fractional-knapsack', { val: [1, 2], wt: [1], cap: 3 }], ['lemonade-change', { arr: [5, 15] }], ['activity-selection', { s: [5], f: [2] }],
    ['jump-game-ii', { arr: [1, 0, 2] }], ['min-platforms', { arr: [900], dep: [800] }], ['job-sequencing', { dead: [1, 2], prof: [5] }], ['lru-cache-greedy', { cap: 1, ops: Array(15).fill('get 1').join(', ') }],
    ['insert-interval', { m: [[1, 5], [3, 7]], a: 1, b: 2 }], ['remove-overlaps', { m: [[3, 3]] }],
    ['combination-sum', { arr: [2, 2], k: 4 }], ['word-search', { board: 'AB; C', word: 'A' }], ['rat-in-maze', { m: [[1, 0]] }], ['tree-lca', { level: [1, 2], p: 1, q: 9 }],
    ['distance-k', { level: [1, 1], target: 1, k: 1 }], ['burn-tree', { level: [1, 2], target: 5 }], ['count-complete-nodes', { level: [1, null, 2] }],
    ['build-pre-in', { order: [1, 2], inorder: [1, 3] }], ['build-in-post', { order: [1, 2, 3], inorder: [2, 3, 1] }],
    ['m-coloring', { V: 2, edges: [[0, 2]], m: 1 }], ['sudoku-solver', { m: [[5, 5, 0, 0, 0, 0, 0, 0, 0], ...Array(8).fill(Array(9).fill(0))] }],
    ['sort-k-sorted', { arr: [3, 2, 1], k: 1 }], ['kth-smallest', { arr: [1], k: 2 }], ['min-to-max-heap', { arr: [3, 1] }], ['merge-k-lists', { lists: '2, 1' }], ['kth-largest-stream', { k: 3, arr: [1], adds: [1] }],
    ['max-sum-combinations', { a: [1, 2], b: [1], k: 1 }], ['top-k-frequent', { arr: [1, 2], k: 1 }], ['priority-queue', { ops: Array(15).fill('pop').join(', ') }], ['design-twitter', { ops: Array(15).fill('feed 1').join(', ') }],
    ['bfs', { n: 2, edges: [[0, 2]] }], ['dijkstra', { n: 2, edges: [[0, 1, 1]], src: 2 }], ['topological-sort', { n: 2, edges: [[0, 1], [1, 0]] }], ['prim', { n: 3, edges: [[0, 1, 1]] }], ['floyd-warshall', { m: [[1]] }],
    ['provinces', { m: [[1, 1], [0, 1]] }], ['bipartite', { n: 2, edges: [[0, 1], [1, 0]] }], ['word-ladder', { from: 'ab', to: 'abc', dict: 'abc' }], ['flood-fill', { m: [[1]], sr: 1, sc: 0, color: 1 }], ['zero-one-matrix', { m: [[1]] }],
    ['surrounded-regions', { board: 'XX; X' }], ['alien-dictionary', { dict: 'a b c d e f g h' }], ['shortest-path-dag', { n: 2, edges: [[0, 1, 1], [1, 0, 1]] }], ['cheapest-flights', { n: 2, edges: [], src: 0, dst: 0, k: 1 }],
    ['network-delay', { n: 2, edges: [[0, 1, 1]], k: 1 }], ['min-multiplications', { arr: [2, 3, 7], start: 1, end: 0 }], ['bellman-ford', { n: 2, edges: [[-1, 0, 1]], src: 0 }], ['binary-matrix-path', { m: [[0, 0]] }],
    ['stones-removed', { pts: [[0, 0], [0, 0]] }], ['accounts-merge', { list: 'Ann:' }], ['islands-ii', { m: 1, n: 1, pts: [[1, 1]] }], ['large-island', { m: [[1, 0]] }], ['swim-rising-water', { m: [[1]] }],
    ['frog-jump', { arr: [1] }], ['triangle', { t: '1; 2' }], ['falling-path-sum', { m: [[1, 2]] }], ['dp-partition-equal', { arr: [20, 20] }], ['dp-min-difference-ii', { arr: [1] }], ['dp-knapsack', { wt: [1], val: [1, 2], W: 1 }],
    ['dp-target-sum', { arr: [20, 20], target: 0 }], ['dp-divisible-subset', { arr: [2, 2] }], ['dp-string-chain', { list: 'a a' }], ['dp-cut-stick', { n: 3, cuts: [3] }], ['dp-parse-boolean', { s: '&(t' }], ['dp-partition-max-sum', { arr: [1], k: 2 }],
    ['find-duplicate', { arr: [1, 2, 3] }], ['find-duplicate', { arr: [1, 1, 2, 2] }], ['merge-two-lists', { a: [2, 1], b: [] }], ['merge-k-arrays', { rows: '3, 1' }], ['permutations', { arr: [1, 1] }], ['kth-permutation', { n: 3, k: 7 }],
    ['celebrity', { m: [[0, 1]] }], ['distinct-in-window', { arr: [1], k: 2 }], ['next-right-pointers', { level: [1, 2] }], ['sorted-array-to-bst', { arr: [1, 1] }], ['bst-kth-largest', { level: [1, 2], k: 1 }], ['bst-pred-succ', { level: [1, -3], key: 1 }],
    ['clone-graph', { n: 3, edges: [[1, 2]] }], ['bipartite-bfs', { n: 2, edges: [[0, 2]] }], ['dp-egg-drop', { k: 1, n: 90 }], ['dp-job-scheduling', { s: [3], e: [3], p: [1] }],
    ['fenwick-sum', { arr: [1, 2], ops: 'sum 0 2' }], ['fenwick-sum', { arr: [1, 2], ops: 'sum 1 0' }], ['segment-min', { arr: [1], ops: 'set 1 5' }], ['segment-lazy', { n: 3, ops: 'add 0 3 1' }], ['segment-lazy', { n: 3, ops: 'add 0 1 500' }],
    ['binomial', { n: 3, a: 4, b: 1 }], ['same-bst', { arr: [1, 3] }], ['kth-ancestor', { par: [0, 0], node: 0, k: 1 }], ['kth-ancestor', { par: [-1, 0], node: 2, k: 1 }], ['lca-lifting', { par: [-1, 2, 0], a: 0, b: 1 }], ['tree-distance', { n: 3, edges: [[0, 1]], a: 0, b: 1 }],
    ['trie', { ops: Array(11).fill('search a').join(', ') }], ['trie-all-prefixes', { list: 'a b c d e f g h i' }],
  ];
  for (const [id, args] of bad) assert.equal(typeof vizById(id).check!(args), 'string', id);
  const m = vizById('set-zeros').inputs[0];
  assert.deepEqual(parseInput(m, '1, 2; 3, 4').value, [[1, 2], [3, 4]]);
  for (const s of ['1, 2; 3', '1, x', '', '1;2;3;4;5;6']) assert.equal(typeof parseInput(m, s).error, 'string', s);
});
