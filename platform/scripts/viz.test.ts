// Runs every visualization on its default input, checks each frame points at a real line of the
// repo's C++, and compares results with independent answers on random input.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Args, type Frame, lineOf, parseInput, pickFunctions, type View, type Viz } from '../src/viz/core.ts';
import { VIZ, vizById } from '../src/viz/index.ts';
import { pageCode } from './page-code.ts';

const defaults = (v: Viz): Args =>
  Object.fromEntries(v.inputs.map((i) => {
    const { value, error } = parseInput(i, i.value);
    assert.equal(error, undefined, `${v.id}: default input`);
    return [i.key, value];
  }));
const codeOf = (v: Viz) => pickFunctions(pageCode(v.file), v.fns);
const lines = (f: Frame[], v: Viz) => {
  const code = codeOf(v);
  for (const x of f) assert.ok(lineOf(code, x.at) >= 0, `${v.id}: no code line matches "${x.at}"`);
};

for (const v of VIZ) {
  test(`${v.id}: frames match the C++ source`, () => {
    const args = defaults(v);
    assert.equal(v.check?.(args) ?? null, null);
    const frames = v.build(args);
    assert.ok(frames.length > 3 && frames.length < 600, `${frames.length} frames`);
    lines(frames, v);
    for (const f of frames) for (const w of f.views) if (w.k === 'array') assert.equal(new Set(w.cells.map((c) => c.id)).size, w.cells.length, 'cell ids are unique');
  });
}

let seed = 7;
const rnd = (lo: number, hi: number) => lo + ((seed = (seed * 48271) % 2147483647) % (hi - lo + 1));
const list = (n: number, lo: number, hi: number) => Array.from({ length: n }, () => rnd(lo, hi));
const last = (f: Frame[]) => f.at(-1)!;
const arr = (f: Frame, i = 0) => (f.views.filter((v) => v.k === 'array')[i] as Extract<View, { k: 'array' }>).cells.map((c) => c.v);
const many = (id: string, go: (v: Viz) => void) =>
  test(`${id}: correct on random input`, () => {
    for (let i = 0; i < 150; i++) go(vizById(id));
  });

for (const id of ['bubble-sort', 'selection-sort', 'insertion-sort', 'merge-sort', 'quick-sort']) {
  many(id, (v) => {
    const a = list(rnd(2, 10), 1, 20);
    const f = v.build({ arr: a });
    assert.deepEqual(arr(last(f)), [...a].sort((x, y) => x - y));
    lines(f, v);
  });
}
many('kadane', (v) => {
  const a = list(rnd(1, 12), -9, 9);
  let best = -Infinity;
  for (let i = 0; i < a.length; i++) for (let j = i, s = 0; j < a.length; j++) best = Math.max(best, (s += a[j]));
  const f = last(v.build({ arr: a }));
  assert.equal(f.vars!.res, best);
  const r = (f.views[0] as any).range;
  assert.equal(a.slice(r[0], r[1] + 1).reduce((x, y) => x + y, 0), best);
});
many('move-zeros', (v) => {
  const a = list(rnd(1, 12), 0, 3);
  assert.deepEqual(arr(last(v.build({ arr: a }))), [...a.filter(Boolean), ...a.filter((x) => !x)]);
});
many('two-sum', (v) => {
  const a = list(rnd(2, 10), 0, 9);
  const k = rnd(0, 18);
  const has = a.some((x, i) => a.some((y, j) => i < j && x + y === k));
  const f = v.build({ arr: a, k });
  assert.equal(last(f).at.startsWith('return { mp'), has);
  lines(f, v);
});
many('binary-search', (v) => {
  const a = [...new Set(list(rnd(1, 12), 0, 30))].sort((x, y) => x - y);
  const target = rnd(0, 30);
  const f = v.build({ arr: a, target });
  assert.equal(last(f).vars!.mid ?? -1, a.indexOf(target));
  lines(f, v);
});
many('rotated-search', (v) => {
  const s = [...new Set(list(rnd(1, 12), 0, 30))].sort((x, y) => x - y);
  const p = rnd(0, s.length - 1);
  const a = [...s.slice(p), ...s.slice(0, p)];
  const x = rnd(0, 30);
  assert.equal(v.check!({ arr: a }), null);
  const f = v.build({ arr: a, x });
  assert.equal(last(f).vars?.mid ?? -1, a.indexOf(x));
  lines(f, v);
});
many('longest-unique', (v) => {
  const s = list(rnd(1, 14), 0, 4).map((x) => 'abcde'[x]).join('');
  let best = 0;
  for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) if (new Set(s.slice(i, j + 1)).size === j - i + 1) best = Math.max(best, j - i + 1);
  assert.equal(last(v.build({ s })).vars!.c, best);
});
many('lps', (v) => {
  const s = list(rnd(2, 14), 0, 1).map((x) => 'ab'[x]).join('');
  const f = last(v.build({ s }));
  const want = [...s].map((_, i) => {
    for (let l = i; l > 0; l--) if (s.slice(0, l) === s.slice(i + 1 - l, i + 1)) return l;
    return 0;
  });
  assert.deepEqual(arr(f, 1), want);
});
many('jump-game', (v) => {
  const a = list(rnd(1, 12), 0, 3);
  let far = 0;
  a.forEach((x, i) => i <= far && (far = Math.max(far, i + x)));
  assert.equal(last(v.build({ arr: a })).vars!.t === 0, far >= a.length - 1);
});
many('next-greater', (v) => {
  const a = list(rnd(1, 10), 0, 9);
  assert.deepEqual(arr(last(v.build({ arr: a })), 1), a.map((x, i) => a.slice(i + 1).find((y) => y > x) ?? -1));
});
many('window-max', (v) => {
  const a = list(rnd(1, 12), -9, 9);
  const k = rnd(1, a.length);
  assert.deepEqual(arr(last(v.build({ arr: a, k }))), Array.from({ length: a.length - k + 1 }, (_, i) => Math.max(...a.slice(i, i + k))));
});
many('balanced-brackets', (v) => {
  const s = list(rnd(1, 8), 0, 3).map((x) => '()[]'[x]).join('');
  let t = s;
  for (let p = ''; p !== t; ) t = (p = t).replace(/\(\)|\[\]/g, '');
  const f = v.build({ s });
  assert.equal(/: true\.$/.test(last(f).note), t === '', s);
  lines(f, v);
});
many('set-bits', (v) => {
  const n = rnd(0, 1023);
  assert.equal(last(v.build({ n })).vars!.count, n.toString(2).replace(/0/g, '').length);
});
many('heap', (v) => {
  const a = list(rnd(1, 12), 0, 30);
  const k = rnd(1, a.length);
  const top = (last(v.build({ arr: a, k })).views[1] as any).nodes[0].v;
  assert.equal(top, [...a].sort((x, y) => y - x)[k - 1]);
});
many('dijkstra', (v) => {
  const src = rnd(0, 5);
  const g = last(v.build({ src })).views[0] as Extract<View, { k: 'graph' }>;
  const d = Array(6).fill(Infinity);
  d[src] = 0;
  for (let i = 0; i < 6; i++) for (const { a, b, w } of g.edges) (d[b] = Math.min(d[b], d[a] + w!)), (d[a] = Math.min(d[a], d[b] + w!));
  assert.deepEqual(Object.values(g.badges!), d);
});
test('prim and kruskal find the minimum spanning tree', () => {
  for (const id of ['prim', 'kruskal']) {
    const f = last(vizById(id).build({}));
    const { nodes, edges } = f.views[0] as Extract<View, { k: 'graph' }>;
    let best = Infinity;
    for (let m = 0; m < 1 << edges.length; m++) {
      const pick = edges.filter((_, i) => m & (1 << i));
      if (pick.length !== nodes.length - 1) continue;
      const seen = new Set([0]);
      for (let k = 0; k < nodes.length; k++) for (const { a, b } of pick) if (seen.has(a) || seen.has(b)) seen.add(a).add(b);
      if (seen.size === nodes.length) best = Math.min(best, pick.reduce((s, e) => s + e.w!, 0));
    }
    assert.equal(f.vars!.sum, best, id);
  }
});
many('disjoint-set', (v) => {
  const pairs = list(2 * rnd(1, 8), 1, 5);
  const group = [0, 1, 2, 3, 4, 5];
  for (let i = 0; i < pairs.length; i += 2) {
    const [x, y] = [group[pairs[i]], group[pairs[i + 1]]];
    group.forEach((g, j) => g === y && (group[j] = x));
  }
  const f = v.build({ pairs });
  lines(f, v);
  const parent = [0, ...(arr(last(f)) as number[])];
  const root = (x: number): number => (parent[x] === x ? x : root(parent[x]));
  for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) assert.equal(root(a) === root(b), group[a] === group[b], pairs.join());
});
test('climbing-stairs: correct for every allowed n', () => {
  const v = vizById('climbing-stairs');
  [1, 2, 3, 5, 8, 13, 21, 34, 55].forEach((want, i) => {
    const f = v.build({ n: i + 1 });
    assert.equal(last(f).vars!.ans, want);
    lines(f, v);
  });
});
for (const [id, circle] of [['house-robber', false], ['house-robber-circle', true]] as const) {
  many(id, (v) => {
    const a = list(rnd(1, 9), 0, 12);
    const n = a.length;
    let best = 0;
    for (let m = 0; m < 1 << n; m++) {
      if (m & (m << 1) || (circle && n > 1 && m & 1 && m >> (n - 1))) continue;
      best = Math.max(best, a.reduce((s, x, i) => s + (m & (1 << i) ? x : 0), 0));
    }
    const f = v.build({ arr: a });
    assert.equal(last(f).vars!.ans, best, a.join());
    lines(f, v);
    // the houses highlighted at the end must be a legal way to reach that sum
    const on = Object.entries((last(f).views[0] as any).tones).filter((e) => e[1] === 'done').map((e) => Number(e[0])).sort((x, y) => x - y);
    assert.equal(on.reduce((s, i) => s + a[i], 0), best, a.join());
    assert.ok(on.every((x, i) => !i || x - on[i - 1] > 1) && !(circle && n > 1 && on.includes(0) && on.includes(n - 1)), a.join());
  });
}
test('n-queens and sieve reach the known answers', () => {
  for (const [n, c] of [[1, 1], [2, 0], [3, 0], [4, 2], [5, 10], [6, 4]]) assert.equal(last(vizById('n-queens').build({ n })).vars!.found, c);
  for (const [n, c] of [[10, 4], [50, 15], [100, 25]]) assert.equal(last(vizById('sieve').build({ n })).vars!.count, c);
});
test('traversals produce the known orders', () => {
  const level = [1, 2, 3, 4, 5, null, 6];
  const want = { preorder: [1, 2, 4, 5, 3, 6], inorder: [4, 2, 5, 1, 3, 6], postorder: [4, 5, 2, 6, 3, 1] };
  for (const [id, o] of Object.entries(want)) assert.deepEqual(arr(last(vizById(id).build({ level }))), o);
});
test('edge cases stay inside the code', () => {
  for (const vals of [[1], [1, 2], [1, 2, 3]]) for (const id of ['reverse-list', 'middle-of-list']) lines(vizById(id).build({ vals }), vizById(id));
  for (const [vals, pos] of [[[1], -1], [[1], 0], [[1, 2], -1], [[1, 2], 0], [[1, 2, 3], 1]] as const) {
    const f = vizById('cycle-detection').build({ vals, pos });
    lines(f, vizById('cycle-detection'));
    if (vals.length > 1) assert.equal(/true\.$/.test(last(f).note), pos >= 0);
  }
  for (const val of [5, 50, 99]) lines(vizById('bst-search').build({ level: [50, 30, 70], val }), vizById('bst-search'));
});
