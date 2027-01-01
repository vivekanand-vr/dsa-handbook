// Advanced topics: Fenwick and segment trees, string hashing, modular arithmetic, binary lifting.
import { type Args, binary, type BinNode, flat, out, plural, row, type Tones, type TreeNode, type Val, type View, type Viz } from './core.ts';
import { blank, csv, edgeRule, edgesInput, ex, grid, line, map, nInput, paint, queue, quote, Steps, upTo } from './shared.ts';

const F = 'Module 18-Advanced Topics/';
const G = 'Advanced topics';
const low = (i: number) => i & -i;

/** "sum 1 4, set 2 7" -> [["sum", 1, 4], ["set", 2, 7]] */
type Op = [string, ...number[]];
const opsOf = (s: string) => s.split(',').map((o) => o.trim().split(/\s+/)).filter((o) => o[0]).map(([name, ...v]) => [name, ...v.map(Number)] as Op);
const opsInput = (value: string, pattern: RegExp, hint: string) => ({ key: 'ops', label: 'Operations', kind: 'text' as const, value, max: 120, pattern, hint });
const rangeRule = (ops: string, n: number, points: string) => {
  for (const [name, a, b, v] of opsOf(ops)) {
    if (a >= n || (name !== points && b >= n)) return `Operations: positions go from 0 to ${n - 1}.`;
    if (name !== points && a > b) return `Operations: in "${name} ${a} ${b}" the first position is larger than the second.`;
    if (Math.abs(name === points ? b : (v ?? 0)) > 99) return 'Operations: use values from -99 to 99.';
  }
  return opsOf(ops).length > 8 ? 'Operations: use at most 8.' : null;
};

// ---------- Fenwick trees ----------

/** One row per block: the dots show the positions it covers, the last column its sum. */
const blocks = (label: string, tree: number[], tones: Record<number, Tones[string]> = {}): View => {
  const n = tree.length - 1;
  const t: Tones = {};
  const rows = upTo(n, 1).map((i) => upTo(n, 1).map((p): Val => (p > i - low(i) && p <= i ? '●' : '')).concat(tree[i]));
  for (const [i, tone] of Object.entries(tones)) for (let p = +i - low(+i) + 1; p <= +i; p++) t[`${+i - 1},${p - 1}`] = tone;
  for (const [i, tone] of Object.entries(tones)) t[`${+i - 1},${n}`] = tone;
  return grid(label, rows, t, upTo(n, 1).map((i) => `tree[${i}]`), [...upTo(n, 1), 'sum']);
};
const BLOCKS = 'the blocks of the tree, by position';

const fenwick = ({ arr, ops }: Args) => {
  const r = new Steps();
  const nums = [...arr] as number[];
  const n = nums.length;
  const tree = Array(n + 1).fill(0);
  const got: number[] = [];
  const view = (t: Record<number, Tones[string]> = {}, c: Tones = {}): View[] => [line('nums', nums, c), blocks(BLOCKS, tree, t), out('returned', got)];
  r.add('tree.assign(nums.size() + 1, 0);', 'Positions in the tree count from 1. Block i ends at position i and is as long as the lowest set bit of i.', view());
  nums.forEach((x, i) => {
    const hit: number[] = [];
    for (let p = i + 1; p <= n; p += low(p)) (tree[p] += x), hit.push(p);
    r.add('add(i + 1, nums[i]);', `Add ${x} at position ${i + 1}. It belongs to ${hit.length === 1 ? 'block' : 'the blocks'} ${csv(hit)}.`, view(paint(hit, 'change'), { [i]: 'active' }), { i });
  });
  const prefix = (i: number, call: string) => {
    let sum = 0;
    const used: number[] = [];
    if (!i) r.add('while (i > 0) {', `${call}: prefix(0) is the sum of nothing, 0.`, view(), { i, sum });
    while (i > 0) {
      sum += tree[i];
      used.push(i);
      const next = i - low(i);
      r.add('sum += tree[i];', `${call}: take block ${i}, which is ${tree[i]}. The sum is ${sum}. ${next ? `The block starts after position ${next}, so go on there: ${i} - ${low(i)} = ${next}.` : 'It starts at position 1, so this prefix is complete.'}`, view({ ...paint(used, 'done'), [i]: 'active' }), { i, sum });
      i = next;
    }
    return sum;
  };
  for (const [op, a, b] of opsOf(ops)) {
    if (op === 'sum') {
      const call = `sumRange(${a}, ${b})`;
      const hi = prefix(b + 1, `${call}, prefix(${b + 1})`);
      const lo = prefix(a, `${call}, prefix(${a})`);
      got.push(hi - lo);
      r.add('return prefix(right + 1) - prefix(left);', `${call} = ${hi} - ${lo} = ${hi - lo}.`, view({}, paint(upTo(b - a + 1, a), 'done')), { left: a, right: b });
      continue;
    }
    const delta = b - nums[a];
    const before = nums[a];
    nums[a] = b;
    r.add('int delta = val - nums[index];', `update(${a}, ${b}): the value changes from ${before} to ${b}, so the change is ${delta}.`, view({}, { [a]: 'change' }), { index: a, delta });
    for (let p = a + 1; p <= n; p += low(p)) {
      tree[p] += delta;
      const next = p + low(p);
      r.add('tree[i] += delta;', `Block ${p} contains position ${a + 1}: it becomes ${tree[p]}. Next: ${p} + ${low(p)} = ${next}${next > n ? ', past the end. Done.' : '.'}`, view({ [p]: 'change' }, { [a]: 'change' }), { i: p, delta });
    }
  }
  return r.end('class NumArray {', got.length ? `All operations are done. The sums were ${csv(got)}.` : 'All operations are done. No sum was asked for.', view(), got.length ? csv(got) : 'none');
};

const countSmaller = ({ arr }: Args) => {
  const r = new Steps();
  const a = arr as number[];
  const sorted = [...new Set(a)].sort((x, y) => x - y);
  const m = sorted.length;
  const tree = Array(m + 1).fill(0);
  const ans: Val[] = a.map(() => '');
  const view = (i = -1, t: Record<number, Tones[string]> = {}): View[] => [line('nums', a, { ...paint(upTo(a.length - i - 1, i + 1), i < 0 ? 'done' : 'mark'), ...(i >= 0 && { [i]: 'active' }) }), line('answer', ans, i >= 0 ? { [i]: 'active' } : {}), line('values by rank', sorted, {}, undefined, upTo(m, 1)), blocks('how many were seen, by rank', tree, t)];
  r.add('sorted.erase(unique(', `Only the order of the values matters. Each one gets a rank from 1 to ${m}, and the tree counts ranks.`, [line('nums', a), line('values by rank', sorted, {}, undefined, upTo(m, 1)), blocks('how many were seen, by rank', tree)]);
  for (let i = a.length - 1; i >= 0; i--) {
    const rank = sorted.indexOf(a[i]) + 1;
    r.add('int rank = lower_bound', `${a[i]} has rank ${rank}. ${i < a.length - 1 ? `Count the seen values with a rank from 1 to ${rank - 1}.` : 'Nothing is to its right yet.'}`, view(i), { i, rank });
    let smaller = 0;
    for (let p = rank - 1; p > 0; p -= low(p)) {
      smaller += tree[p];
      r.add('smaller += tree[p];', `Block ${p} holds ${tree[p]} of the seen values. Together ${smaller}.`, view(i, { [p]: 'active' }), { i, p, smaller });
    }
    ans[i] = smaller;
    const hit: number[] = [];
    for (let p = rank; p <= m; p += low(p)) tree[p]++, hit.push(p);
    r.add('tree[p]++;', `The answer for ${a[i]} is ${smaller}. Now ${a[i]} counts as seen: add 1 to ${hit.length === 1 ? 'block' : 'the blocks'} ${csv(hit)}.`, view(i, paint(hit, 'change')), { i, rank, smaller });
  }
  return r.end('return answer;', `Each answer is the number of smaller elements to the right: ${csv(ans)}.`, view(), csv(ans));
};

// ---------- segment trees ----------

type Seg = { id: number; lo: number; hi: number; parent: number | null };
const segments = (lo: number, hi: number, id = 1, parent: number | null = null): Seg[] => {
  const mid = (lo + hi) >> 1;
  return [{ id, lo, hi, parent }, ...(lo === hi ? [] : [...segments(lo, mid, 2 * id, id), ...segments(mid + 1, hi, 2 * id + 1, id)])];
};
const name = (s: Seg) => (s.lo === s.hi ? `[${s.lo}]` : `[${s.lo}..${s.hi}]`);
const segView = (label: string, segs: Seg[], show: (id: number) => Val, tones: Tones): View => ({
  k: 'tree', label, tones, nodes: segs.map((s): TreeNode => ({ id: s.id, v: show(s.id), parent: s.parent })),
  badges: Object.fromEntries(segs.map((s) => [s.id, s.lo === s.hi ? s.lo : `${s.lo}..${s.hi}`])),
});

const rangeMin = ({ arr, ops }: Args) => {
  const r = new Steps();
  const a = [...arr] as number[];
  const n = a.length;
  const segs = segments(0, n - 1);
  const at = new Map(segs.map((s) => [s.id, s]));
  const tree: Record<number, number> = {};
  const got: number[] = [];
  const view = (t: Tones = {}, c: Tones = {}): View[] => [line('arr', a, c), segView('the minimum of each segment (positions below)', segs, (i) => tree[i] ?? '·', t), out('returned', got)];
  r.add('tree.resize(4 * n);', `The root stands for positions 0 to ${n - 1}. Every node splits its segment in the middle.`, view());
  const build = (id: number) => {
    const s = at.get(id)!;
    if (s.lo === s.hi) {
      tree[id] = a[s.lo];
      r.add('tree[node] = arr[lo];', `${name(s)} is a single element: ${tree[id]}.`, view({ [id]: 'change' }, { [s.lo]: 'active' }), { node: id });
      return;
    }
    build(2 * id);
    build(2 * id + 1);
    tree[id] = Math.min(tree[2 * id], tree[2 * id + 1]);
    r.add('tree[node] = min(tree[2 * node], tree[2 * node + 1]);', `${name(s)}: the smaller one of ${tree[2 * id]} and ${tree[2 * id + 1]} is ${tree[id]}.`, view({ [id]: 'change', [2 * id]: 'compare', [2 * id + 1]: 'compare' }), { node: id });
  };
  build(1);
  for (const [op, x, y] of opsOf(ops)) {
    if (op === 'set') {
      const path: number[] = [];
      for (let id = 1; ; ) {
        path.push(id);
        const s = at.get(id)!;
        if (s.lo === s.hi) break;
        id = x <= (s.lo + s.hi) >> 1 ? 2 * id : 2 * id + 1;
      }
      r.add('if (k <= mid) {', `update(${x}, ${y}): go down to position ${x}. Only the segments on this way contain it.`, view(paint(path, 'mark'), { [x]: 'active' }), { k: x, u: y });
      for (const id of path.toReversed()) {
        const leaf = id === path.at(-1);
        if (leaf) a[x] = y;
        tree[id] = leaf ? y : Math.min(tree[2 * id], tree[2 * id + 1]);
        r.add(leaf ? 'tree[node] = u;' : 'tree[node] = min(tree[2 * node], tree[2 * node + 1]);@2', leaf ? `The leaf ${name(at.get(id)!)} becomes ${y}.` : `Back in ${name(at.get(id)!)}: the smaller child is now ${tree[id]}.`, view({ ...paint(path, 'mark'), [id]: 'change' }, { [x]: 'change' }), { node: id });
      }
      continue;
    }
    const seen: Tones = {};
    const call = `query(${x}, ${y})`;
    const range = paint(upTo(y - x + 1, x), 'mark');
    const ask = (id: number): number => {
      const s = at.get(id)!;
      if (y < s.lo || s.hi < x) {
        seen[id] = 'dim';
        r.add('if (b < lo || hi < a) return INT_MAX;', `${call}: ${name(s)} is completely outside. It answers infinity, which never wins.`, view({ ...seen, [id]: 'compare' }, range), { node: id });
        return Infinity;
      }
      if (x <= s.lo && s.hi <= y) {
        seen[id] = 'done';
        r.add('if (a <= lo && hi <= b) return tree[node];', `${call}: ${name(s)} is completely inside. Take its minimum, ${tree[id]}, without going deeper.`, view(seen, range), { node: id });
        return tree[id];
      }
      seen[id] = 'mark';
      r.add('int left = query(2 * node', `${call}: ${name(s)} is partly inside. Ask both halves.`, view({ ...seen, [id]: 'active' }, range), { node: id });
      const v = Math.min(ask(2 * id), ask(2 * id + 1));
      r.add('return min(left, right);', `${call}: back in ${name(s)}, the smaller answer is ${v}.`, view({ ...seen, [id]: 'active' }, range), { node: id });
      return v;
    };
    const v = ask(1);
    got.push(v);
    r.add('int query(int a, int b) { return', `${call} = ${v}. ${plural(Object.values(seen).filter((t) => t === 'done').length, 'segment')} covered the whole range.`, view(seen, range));
  }
  return r.end('class SegmentTree {', got.length ? `All operations are done. The minima were ${csv(got)}.` : 'All operations are done. Nothing was asked.', view(), got.length ? csv(got) : 'none');
};

const lazySum = ({ n, ops }: Args) => {
  const r = new Steps();
  const segs = segments(0, n - 1);
  const at = new Map(segs.map((s) => [s.id, s]));
  const tree: Record<number, number> = Object.fromEntries(segs.map((s) => [s.id, 0]));
  const lazy: Record<number, number> = { ...tree };
  const got: number[] = [];
  const view = (t: Tones = {}): View[] => [segView('sum of each segment | waiting note (positions below)', segs, (i) => (lazy[i] ? `${tree[i]} | ${lazy[i]}` : tree[i]), t), out('returned', got)];
  const apply = (id: number, v: number) => {
    const s = at.get(id)!;
    tree[id] += v * (s.hi - s.lo + 1);
    lazy[id] += v;
  };
  const seen: Tones = {};
  const push = (id: number) => {
    if (!lazy[id]) return;
    const v = lazy[id];
    apply(2 * id, v);
    apply(2 * id + 1, v);
    lazy[id] = 0;
    r.add('lazy[node] = 0;', `${name(at.get(id)!)} has a waiting note of ${v}, and we have to go deeper. Deliver it to both children first.`, view({ ...seen, [id]: 'active', [2 * id]: 'change', [2 * id + 1]: 'change' }), { node: id });
  };
  r.add('lazy.assign(4 * n, 0);', `All ${n} elements are 0. Each node has a sum and a note: an amount that its children have not been told about yet.`, view());
  for (const [op, p, q, v] of opsOf(ops)) {
    for (const k of Object.keys(seen)) delete seen[k];
    if (op === 'add') {
      const call = `add(${p}, ${q}, ${v})`;
      const go = (id: number) => {
        const s = at.get(id)!;
        if (q < s.lo || s.hi < p) {
          seen[id] = 'dim';
          r.add('if (q < lo || hi < p) return;', `${call}: ${name(s)} is outside. Nothing to do.`, view({ ...seen, [id]: 'compare' }), { node: id });
          return;
        }
        if (p <= s.lo && s.hi <= q) {
          apply(id, v);
          seen[id] = 'done';
          const len = s.hi - s.lo + 1;
          r.add('apply(node, lo, hi, v);', `${call}: ${name(s)} is completely inside. Its sum changes by ${v} × ${len} = ${v * len}. ${len > 1 ? 'Stop here and leave a note for the children.' : 'It is a single element.'}`, view({ ...seen, [id]: 'change' }), { node: id });
          return;
        }
        seen[id] = 'mark';
        r.add('if (p <= lo && hi <= q) {', `${call}: ${name(s)} is partly inside, so both children are needed.`, view({ ...seen, [id]: 'active' }), { node: id });
        push(id);
        go(2 * id);
        go(2 * id + 1);
        tree[id] = tree[2 * id] + tree[2 * id + 1];
        r.add('tree[node] = tree[2 * node] + tree[2 * node + 1];', `${name(s)}: ${tree[2 * id]} + ${tree[2 * id + 1]} = ${tree[id]}.`, view({ ...seen, [id]: 'change' }), { node: id });
      };
      go(1);
      continue;
    }
    const call = `sum(${p}, ${q})`;
    const ask = (id: number): number => {
      const s = at.get(id)!;
      if (q < s.lo || s.hi < p) {
        seen[id] = 'dim';
        r.add('if (q < lo || hi < p) return 0;', `${call}: ${name(s)} is outside and adds 0.`, view({ ...seen, [id]: 'compare' }), { node: id });
        return 0;
      }
      if (p <= s.lo && s.hi <= q) {
        seen[id] = 'done';
        r.add('if (p <= lo && hi <= q) return tree[node];', `${call}: ${name(s)} is completely inside. Take its sum, ${tree[id]}.`, view(seen), { node: id });
        return tree[id];
      }
      seen[id] = 'mark';
      r.add('if (p <= lo && hi <= q) return tree[node];', `${call}: ${name(s)} is partly inside, so both children are needed.`, view({ ...seen, [id]: 'active' }), { node: id });
      push(id);
      const x = ask(2 * id) + ask(2 * id + 1);
      r.add('return sum(2 * node, lo, mid', `${call}: together ${name(s)} gives ${x}.`, view({ ...seen, [id]: 'active' }), { node: id });
      return x;
    };
    got.push(ask(1));
    r.add('long long sum(int p, int q) { return', `${call} = ${got.at(-1)}.`, view(seen));
  }
  return r.end('class LazySegmentTree {', got.length ? `All operations are done. The sums were ${csv(got)}. Notes that are still waiting do no harm.` : 'All operations are done. No sum was asked for.', view(), got.length ? csv(got) : 'none');
};

const lisLimit = ({ arr, k }: Args) => {
  const r = new Steps();
  const a = arr as number[];
  let size = 1;
  while (size <= Math.max(...a)) size *= 2;
  const tree = Array(2 * size).fill(0);
  const segs = segments(0, size - 1);
  let answer = 0;
  const view = (i: number, t: Tones = {}): View[] => [line('nums', a, i < 0 ? {} : { ...paint(upTo(i), 'dim'), [i]: 'active' }), segView('the best length for each range of last values (values below)', segs, (id) => tree[id], t)];
  r.add('vector<int> tree(2 * size, 0);', `The leaf of value v will hold the longest subsequence that ends with v. There are ${size} leaves, for the values 0 to ${size - 1}.`, view(-1), { size });
  a.forEach((x, i) => {
    let longest = 0;
    let l = Math.max(0, x - k) + size;
    let e = x + size;
    const from = l - size;
    const range = paint(upTo(e - l, l), 'mark');
    r.add('int l = max(0, x - k) + size', `${x} can follow a value from ${from} to ${x - 1}. Find the best length among these leaves.`, view(i, range), { x, longest });
    const used: number[] = [];
    while (l < e) {
      if (l % 2) {
        longest = Math.max(longest, tree[l]);
        used.push(l);
        r.add('if (l % 2 == 1) longest', `The left border is a right child, so its parent would reach too far. Take this node: ${tree[l]}. The best so far is ${longest}.`, view(i, { ...range, ...paint(used, 'done'), [l]: 'active' }), { x, longest });
        l++;
      }
      if (e % 2) {
        e--;
        longest = Math.max(longest, tree[e]);
        used.push(e);
        r.add('if (r % 2 == 1) longest', `On the right border a left child stands alone inside the range. Take it: ${tree[e]}. The best so far is ${longest}.`, view(i, { ...range, ...paint(used, 'done'), [e]: 'active' }), { x, longest });
      }
      l >>= 1;
      e >>= 1;
      if (l < e) r.add('l /= 2;', 'The rest of the range is covered by whole parents. Go up one level.', view(i, { ...paint(used, 'done'), ...paint(upTo(e - l, l), 'mark') }), { x, longest });
    }
    longest++;
    const path: number[] = [];
    for (let p = x + size; p >= 1; p >>= 1) (tree[p] = Math.max(tree[p], longest)), path.push(p);
    answer = Math.max(answer, longest);
    r.add('tree[i] = max(tree[i], longest);', `With ${x} at the end the length is ${longest}. Store it at leaf ${x} and in the nodes above it, wherever it is larger.`, view(i, paint(path, 'change')), { x, longest, answer });
  });
  return r.end('return answer;', `The longest valid subsequence has ${plural(answer, 'element')}.`, view(-1), answer);
};

// ---------- string hashing ----------

const dna = ({ s, L }: Args) => {
  const r = new Steps();
  const mask = 2 ** (2 * L) - 1;
  const seen = new Map<number, number>();
  const ans: string[] = [];
  let code = 0;
  const view = (i: number, tone: Tones[string] = 'active', hot?: string): View[] => [
    row([...s], i < 0 ? {} : { [i]: tone }, i < 0 ? {} : { i }, i < 0 ? undefined : [Math.max(0, i - L + 1), i], 's'),
    binary(`code (A = 00, C = 01, G = 10, T = 11), ${2 * L} bits`, code, 2 * L),
    map('windows seen (code: how often)', [...seen], hot === undefined ? undefined : Number(hot)), out('answer', ans),
  ];
  r.add('int mask = (1 << (2 * L)) - 1;', `Each letter takes 2 bits. The mask keeps the last ${2 * L} bits, which is a window of ${plural(L, 'letter')}.`, view(-1));
  for (let i = 0; i < s.length; i++) {
    code = ((code << 2) | 'ACGT'.indexOf(s[i])) & mask;
    r.add('code = ((code << 2) | digit) & mask;', `Shift by 2 bits, add ${s[i]}${i >= L ? `, and the mask cuts off ${s[i - L]}` : ''}. The code is ${code}.`, view(i), { i, code });
    if (i + 1 < L) {
      r.add('if (i + 1 < L) continue;', `Only ${plural(i + 1, 'letter')} so far. The first window is not complete.`, view(i, 'dim'), { i, code });
      continue;
    }
    seen.set(code, (seen.get(code) ?? 0) + 1);
    const times = seen.get(code)!;
    const w = s.slice(i - L + 1, i + 1);
    if (times === 2) ans.push(w);
    r.add(times === 2 ? 'answer.push_back(s.substr(i - L + 1, L));' : 'seen[code]++;', `The window ${quote(w)} was seen ${plural(times, 'time')}.${times === 2 ? ' Report it now.' : times > 2 ? ' It has been reported already.' : ''}`, view(i, times > 1 ? 'done' : 'active', String(code)), { i, code });
  }
  return r.end('return answer;', ans.length ? `These windows occur more than once: ${ans.join(', ')}.` : 'No window occurs twice.', view(-1), ans.length ? ans.join(' ') : 'none');
};

const longestRepeat = ({ s }: Args) => {
  const r = new Steps();
  const MOD = 1000000007;
  const at = (i: number) => s.charCodeAt(i);
  const n = s.length;
  let lo = 1;
  let hi = n - 1;
  let answer = '';
  const lengths = (len?: number) => line('possible lengths', upTo(n - 1, 1), Object.fromEntries(upTo(n - 1, 1).map((l) => [l - 1, l === len ? 'active' : l < lo || l > hi ? 'dim' : 'mark'])), undefined, upTo(n - 1, 1));
  const view = (len?: number, i?: number, seen?: Map<number, number[]>, hot?: number, tones: Tones = {}): View[] => [
    row([...s], tones, {}, i === undefined ? undefined : [i, i + len! - 1], 's'), ...(n > 1 ? [lengths(len)] : []), ...(seen ? [map('hash: where windows start', [...seen].map(([h, p]) => [h, p.join(' ')]), hot)] : []),
  ];
  r.add('int lo = 1, hi = (int)s.size() - 1;', 'If a length has a repeat, every shorter length has one too. So search for the longest length that still works.', view(), { lo, hi });
  while (lo <= hi) {
    const len = (lo + hi) >> 1;
    r.add('int len = (lo + hi) / 2;', `Is there a substring of ${plural(len, 'letter')} that occurs twice?`, view(len), { lo, hi, len });
    let hash = 0;
    let top = 1;
    for (let i = 0; i < len; i++) {
      hash = (hash * 131 + at(i)) % MOD;
      if (i) top = (top * 131) % MOD;
    }
    const seen = new Map([[hash, [0]]]);
    r.add('seen[hash].push_back(0);', `Hash the first window, ${quote(s.slice(0, len))}, letter by letter: ${hash}.`, view(len, 0, seen, hash), { len, hash });
    let found = -1;
    for (let i = 1; i + len <= n && found < 0; i++) {
      hash = (hash - ((at(i - 1) * top) % MOD) + MOD) % MOD;
      hash = (hash * 131 + at(i + len - 1)) % MOD;
      const w = quote(s.slice(i, i + len));
      r.add('hash = (hash * BASE + s[i + len - 1]) % MOD;', `Roll on: drop ${s[i - 1]} in front, append ${s[i + len - 1]}. The hash of ${w} is ${hash}.`, view(len, i, seen, hash), { len, i, hash });
      const same = (seen.get(hash) ?? []).find((j) => s.slice(j, j + len) === s.slice(i, i + len));
      if (same !== undefined) {
        found = i;
        r.add('if (s.compare(', `The same hash was seen at ${same}. Comparing the letters confirms it: ${w} occurs twice.`, view(len, i, seen, hash, paint(upTo(len, same), 'mark')), { len, i, hash });
      } else {
        seen.set(hash, [...(seen.get(hash) ?? []), i]);
        r.add('seen[hash].push_back(i);', `No earlier window equals ${w}. Remember where it starts.`, view(len, i, seen, hash), { len, i, hash });
      }
    }
    if (found >= 0) {
      answer = s.slice(found, found + len);
      lo = len + 1;
      r.add('answer = s.substr(start, len);', `Length ${len} works with ${quote(answer)}. Try longer ones.`, view(), { lo, hi });
    } else {
      hi = len - 1;
      r.add('hi = len - 1;', `All windows of length ${len} are different. Longer ones are too, so try shorter ones.`, view(), { lo, hi });
    }
  }
  const last = s.lastIndexOf(answer);
  return r.end('return answer;', answer ? `The longest repeated substring is ${quote(answer)}.` : 'No letter occurs twice, so the answer is empty.', [row([...s], answer ? { ...paint(upTo(answer.length, s.indexOf(answer)), 'mark'), ...paint(upTo(answer.length, last), 'done') } : {}, {}, undefined, 's')], answer || 'none');
};

// ---------- modular arithmetic ----------

const P = 1000000007;
const times = (a: number, b: number, m: number) => Number((BigInt(a) * BigInt(b)) % BigInt(m));
const powMod = (b: number, e: number, m: number) => {
  let x = 1 % m;
  for (b %= m; e > 0; e = Math.floor(e / 2), b = times(b, b, m)) if (e % 2) x = times(x, b, m);
  return x;
};

const tower = ({ a, b, c }: Args) => {
  const r = new Steps();
  const power = (base: number, exp: number, mod: number, call: string) => {
    const digits = [...exp.toString(2)];
    let result = 1;
    base %= mod;
    const view = (i: number, tone: Tones[string] = 'active'): View[] => [out(`exponent ${exp} in binary, read from the right`, digits, { ...paint(upTo(digits.length - i - 1, i + 1), 'done'), ...(i >= 0 && { [i]: tone }) }), map(call, [['base', base], ['result', result]], tone === 'active' ? 'result' : 'base')];
    r.add('long long result = 1;', `${call}: compute this power by squaring. The exponent has ${plural(digits.length, 'binary digit')}, so that many rounds are enough.`, view(digits.length), { exp, result });
    for (let i = digits.length - 1; i >= 0 && exp > 0; i--) {
      const odd = digits[i] === '1';
      if (odd) result = times(result, base, mod);
      r.add('if (exp % 2 == 1) result', odd ? `This digit is 1: multiply the result by the base. The result is ${result}.` : 'This digit is 0: the result stays.', view(i), { base, result });
      base = times(base, base, mod);
      r.add('base = base * base % mod;', `Square the base for the next digit: ${base}.`, view(i, 'change'), { base, result });
    }
    return result;
  };
  const start: View[] = [map('input', [['a', a], ['b', b], ['c', c]])];
  if (!a) {
    const v = !b && c > 0 ? 1 : 0;
    r.add('const long long p = 1000000007;', 'a is 0. The theorem for small exponents does not cover this case, so it is handled first.', start);
    return r.end('if (a == 0) return', v ? 'b^c is 0, and 0^0 counts as 1.' : 'The exponent b^c is positive, so the result is 0.', start, v);
  }
  r.add('const long long p = 1000000007;', `Wanted: ${a}^(${b}^${c}) modulo p = ${P}. By Fermat, a^(p - 1) leaves remainder 1, so only the exponent modulo p - 1 matters.`, start);
  const e = power(b, c, P - 1, `${b}^${c} mod (p - 1)`);
  r.add('long long e = power(b, c, p - 1);', `The reduced exponent is ${e}.`, [map('so far', [['a', a], ['e', e]], 'e')], { e });
  const v = power(a, e, P, `${a}^${e} mod p`);
  return r.end('return power(a, e, p);', `${a}^(${b}^${c}) leaves remainder ${v}.`, [map('result', [['a', a], ['e', e], ['a^e mod p', v]], 'a^e mod p')], v, { e });
};

const binomial = ({ n, a, b }: Args) => {
  const r = new Steps();
  const fact: Val[] = [1, ...Array(n).fill('')];
  const inv: Val[] = Array(n + 1).fill('');
  const view = (t: Tones = {}): View[] => [grid('tables modulo p = 1000000007', upTo(n + 1).map((i) => [fact[i], inv[i]]), t, upTo(n + 1).map((i) => `i = ${i}`), ['i!', '1 / i!'])];
  r.add('fact.assign(n + 1, 1);', 'Two tables are prepared: factorials, and the numbers to multiply by instead of dividing by a factorial.', view({ '0,0': 'change' }));
  for (let i = 1; i <= n; i++) {
    fact[i] = times(fact[i - 1] as number, i, P);
    r.add('fact[i] = fact[i - 1] * i % MOD;', `${i}! = ${fact[i - 1]} × ${i} = ${fact[i]}.`, view({ [`${i},0`]: 'change', [`${i - 1},0`]: 'compare' }), { i });
  }
  inv[n] = powMod(fact[n] as number, P - 2, P);
  r.add('inv[n] = power(fact[n], MOD - 2);', `By Fermat, x^(p - 2) is the inverse of x. One fast power gives 1 / ${n}! = ${inv[n]}. Check: ${fact[n]} × ${inv[n]} leaves remainder 1.`, view({ [`${n},1`]: 'change', [`${n},0`]: 'compare' }));
  for (let i = n; i >= 1; i--) {
    inv[i - 1] = times(inv[i] as number, i, P);
    r.add('inv[i - 1] = inv[i] * i % MOD;', `1 / ${i - 1}! is ${i} times 1 / ${i}!: ${inv[i - 1]}.`, view({ [`${i - 1},1`]: 'change', [`${i},1`]: 'compare' }), { i });
  }
  if (b > a) return r.end('if (b < 0 || b > a) return 0;', `${b} things cannot be chosen from ${a}: 0 ways.`, view(), 0, { a, b });
  const half = times(fact[a] as number, inv[b] as number, P);
  const v = times(half, inv[a - b] as number, P);
  return r.end('return fact[a] * inv[b] % MOD * inv[a - b] % MOD;', `C(${a}, ${b}) = ${a}! × 1/${b}! × 1/${a - b}! = ${v}.`, view({ [`${b},1`]: 'active', [`${a - b},1`]: 'active', [`${a},0`]: 'done' }), v, { a, b });
};

const sameBst = ({ arr }: Args) => {
  const r = new Steps();
  const nums = arr as number[];
  const n = nums.length;
  const C: Val[][] = blank(n + 1, n + 1);
  for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) C[i][j] = j === 0 || j === i ? 1 : (C[i - 1][j - 1] as number) + (C[i - 1][j] as number);
  const insert = (t: BinNode | null, v: number): BinNode => {
    if (!t) return { id: v, v, l: null, r: null };
    if (v < t.v) t.l = insert(t.l, v);
    else t.r = insert(t.r, v);
    return t;
  };
  let root: BinNode | null = null;
  for (const v of nums) root = insert(root, v);
  const nodes = flat(root);
  const count: Record<number, number> = {};
  const view = (t: Tones = {}, more: View[] = []): View[] => [line('nums', nums), { k: 'tree', label: 'the tree (below a node: orders of its subtree)', nodes, tones: t, badges: { ...count } }, ...more];
  r.add('C[i][j] = (C[i - 1][j - 1] + C[i - 1][j]) % MOD;', "Pascal's triangle: C[i][j] is the number of ways to choose j places out of i.", [line('nums', nums), grid('C', C, {}, upTo(n + 1), upTo(n + 1))]);
  const ways = (a: number[]): number => {
    if (a.length <= 2) {
      if (a.length) {
        count[a[0]] = 1;
        r.add('if (nums.size() <= 2) return 1;', `[${csv(a)}]: with ${plural(a.length, 'element')} only one order gives this subtree.`, view(paint(a, 'done')));
      }
      return 1;
    }
    const left = a.slice(1).filter((x) => x < a[0]);
    const right = a.slice(1).filter((x) => x > a[0]);
    const sides = [out('left', left), out('right', right)];
    r.add('if (nums[i] < nums[0]) left', `[${csv(a)}]: ${a[0]} is the root and stays first. ${plural(left.length, 'element')} go left, ${right.length} go right.`, view({ ...paint(left, 'compare'), ...paint(right, 'mark'), [a[0]]: 'active' }, sides));
    const mix = C[a.length - 1][left.length] as number;
    r.add('long long mix = ', `The two sides never influence each other. Choose ${left.length} of the ${a.length - 1} places for the left side: C(${a.length - 1}, ${left.length}) = ${mix}.`, view({ ...paint(left, 'compare'), ...paint(right, 'mark'), [a[0]]: 'active' }, sides), { mix });
    const x = ways(left);
    const y = ways(right);
    count[a[0]] = mix * x * y;
    r.add('return mix * a', `Root ${a[0]}: ${mix} × ${x} × ${y} = ${count[a[0]]} orders.`, view({ ...paint(a, 'mark'), [a[0]]: 'change' }), { mix, a: x, b: y });
    return count[a[0]];
  };
  const all = ways(nums);
  return r.end('return (ways(nums) - 1 + MOD) % MOD;', `${plural(all, 'order')} in total. One of them is the given one, so the answer is ${all - 1}.`, view(), all - 1);
};

// ---------- binary lifting ----------

const levelsOf = (n: number) => {
  let j = 1;
  while (1 << j < n) j++;
  return j;
};
const asTree = (par: number[], order = upTo(par.length)) => order.map((v): TreeNode => ({ id: v, v, parent: par[v] < 0 ? null : par[v] }));
const upGrid = (up: Val[][], t: Tones = {}) => grid('the node so many steps up', up, t, up.map((_, j) => `${1 << j} up`), up[0].map((_, v) => v));
const parents = (value: string) => ({ key: 'par', label: 'Parent of node 0, 1, 2 ...', kind: 'ints' as const, value, min: 2, max: 10, range: [-1, 8] as [number, number] });
const parentRule = ({ par }: Args) => (par[0] !== -1 ? 'Parents: node 0 is the root, so the first value is -1.' : par.some((p: number, i: number) => i && (p < 0 || p >= i)) ? 'Parents: every other node needs a parent with a smaller number.' : null);
const nodeRule = (n: number, ...v: number[]) => (v.some((x) => x >= n) ? `Nodes are numbered 0 to ${n - 1}.` : null);

const kthAncestor = ({ par, node: from, k }: Args) => {
  const r = new Steps();
  const n = par.length;
  const levels = levelsOf(n);
  const up: number[][] = Array.from({ length: levels }, () => Array(n).fill(-1));
  const shown: Val[][] = blank(levels, n);
  const nodes = asTree(par);
  const view = (t: Tones = {}, g: Tones = {}): View[] => [{ k: 'tree', nodes, tones: t }, upGrid(shown, g)];
  up[0] = [...par];
  shown[0] = [...par];
  r.add('up[0] = parent;', 'One step up is the parent itself. -1 means above the root.', view());
  for (let j = 1; j < levels; j++) for (let v = 0; v < n; v++) {
    const half = up[j - 1][v];
    if (half !== -1) up[j][v] = up[j - 1][half];
    shown[j][v] = up[j][v];
    r.add('if (half != -1) up[j][v] =', half === -1 ? `Node ${v}: ${1 << (j - 1)} up is already above the root, so ${1 << j} up is too.` : `Node ${v}: ${1 << (j - 1)} up is ${half}, and ${1 << (j - 1)} up from there is ${up[j][v]}. Together ${1 << j} steps.`, view({ [v]: 'active', ...(half >= 0 && { [half]: 'compare' }), ...(up[j][v] >= 0 && { [up[j][v]]: 'done' }) }, { [`${j},${v}`]: 'change', [`${j - 1},${v}`]: 'active', ...(half >= 0 && { [`${j - 1},${half}`]: 'compare' }) }), { j, v, half });
  }
  let node = from;
  const parts = upTo(8).filter((j) => (k >> j) & 1).map((j) => 1 << j);
  r.add('int getKthAncestor(int node, int k) {', k ? `From node ${from}, go ${k} up. ${k} = ${parts.join(' + ')}, so ${plural(parts.length, 'jump')} will do.` : `From node ${from}, go 0 up: no jump is needed.`, view({ [from]: 'active' }), { node, k });
  for (let j = 0; 1 << j <= k; j++) {
    if (!((k >> j) & 1)) {
      r.add('if (!(k >> j & 1)) continue;', `${1 << j} is not part of ${k}. Skip it.`, view({ [node]: 'active' }), { node, j });
      continue;
    }
    if (j >= levels) return r.end('if (j >= (int)up.size()) return -1;', `A jump of ${1 << j} is longer than any way in this tree. The answer is -1.`, view({ [node]: 'compare' }), -1, { node, j });
    const old = node;
    node = up[j][node];
    if (node < 0) return r.end('if (node == -1) return -1;', `${1 << j} up from ${old} is above the root. The answer is -1.`, view({ [old]: 'compare' }, { [`${j},${old}`]: 'active' }), -1, { j });
    r.add('node = up[j][node];', `Jump ${1 << j} up: from ${old} to ${node}.`, view({ [old]: 'mark', [node]: 'active' }, { [`${j},${old}`]: 'active' }), { node, j });
  }
  return r.end('return node;', `${k} up from ${from} is node ${node}.`, view({ [from]: 'mark', [node]: 'done' }), node);
};

/** The walk shared by LCA and distance. `lift` is the code line of the first phase. */
const meet = (r: Steps, up: number[][], depth: number[], a: number, b: number, lift: string, view: (t?: Tones, g?: Tones) => View[]) => {
  const levels = up.length;
  const both = (x: Tones = {}): Tones => ({ [a]: 'active', [b]: 'compare', ...x });
  if (depth[a] < depth[b]) [a, b] = [b, a];
  const diff = depth[a] - depth[b];
  r.add('if (depth[a] < depth[b]) swap(a, b);', `a = ${a} has depth ${depth[a]}, b = ${b} has depth ${depth[b]}. ${diff ? `First lift a by ${diff}.` : 'They are level already.'}`, view(both()), { a, b });
  const js = upTo(levels).filter((j) => (diff >> j) & 1);
  for (const j of lift.startsWith('if (diff') ? js : js.toReversed()) {
    const old = a;
    a = up[j][a];
    r.add(lift, `Jump ${1 << j} up: a goes from ${old} to ${a}.`, view({ [old]: 'mark', [b]: 'compare', [a]: 'active' }, { [`${j},${old}`]: 'active' }), { a, b });
  }
  if (a === b) {
    r.add('if (a == b) return a;', `Both are at ${a} now. One node was above the other, and ${a} is the answer.`, view({ [a]: 'done' }), { a, b });
    return a;
  }
  for (let j = levels - 1; j >= 0; j--) {
    const [x, y] = [up[j][a], up[j][b]];
    const cells: Tones = { [`${j},${a}`]: 'active', [`${j},${b}`]: 'compare' };
    if (x === y) {
      r.add('if (up[j][a] != up[j][b]) {', `${1 << j} up, both would be at ${x}. That may be too far, so do not jump.`, view(both({ [x]: 'mark' }), cells), { a, b, j });
      continue;
    }
    const t = both();
    [a, b] = [x, y];
    r.add('b = up[j][b];', `${1 << j} up they are still different: ${x} and ${y}. Jump with both.`, view({ ...Object.fromEntries(Object.keys(t).map((i) => [i, 'mark' as const])), ...both() }, cells), { a, b, j });
  }
  const top = up[0][a];
  r.add('return up[0][a];', `${a} and ${b} are directly below the meeting point. Their parent is ${top}.`, view(both({ [top]: 'done' })), { a, b });
  return top;
};

const company = ({ par, a, b }: Args) => {
  const r = new Steps();
  const n = par.length;
  const levels = levelsOf(n);
  const depth: number[] = Array(n).fill(0);
  const up: number[][] = Array.from({ length: levels }, () => Array(n).fill(0));
  const shown = blank(levels, n);
  shown.forEach((x) => (x[0] = 0));
  const nodes = asTree(par);
  const known = new Set([0]);
  const view = (t: Tones = {}, g: Tones = {}): View[] => [{ k: 'tree', label: 'employees (depth below)', nodes, tones: t, badges: Object.fromEntries([...known].map((v) => [v, depth[v]])) }, upGrid(shown, g)];
  r.add('depth.assign(n, 0);', 'The root has depth 0. It points to itself, so a jump past the top stays there.', view({ 0: 'active' }));
  for (let v = 1; v < n; v++) {
    depth[v] = depth[par[v]] + 1;
    known.add(v);
    up[0][v] = par[v];
    for (let j = 1; j < levels; j++) up[j][v] = up[j - 1][up[j - 1][v]];
    for (let j = 0; j < levels; j++) shown[j][v] = up[j][v];
    r.add('depth[v] = depth[boss[v]] + 1;', `Employee ${v}: the boss is ${par[v]}, the depth is ${depth[v]}. Each longer jump is two jumps of half the length.`, view({ [v]: 'active', [par[v]]: 'compare' }, paint(upTo(levels).map((j) => `${j},${v}`), 'change')), { v });
  }
  const top = meet(r, up, depth, a, b, 'if (diff >> j & 1) a = up[j][a];', view);
  return r.end('int lca(int a, int b) {', `The lowest common boss of ${a} and ${b} is ${top}.`, view({ [a]: 'active', [b]: 'compare', [top]: 'done' }), top);
};

const distance = ({ n, edges, a, b }: Args) => {
  const r = new Steps();
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [x, y] of edges) adj[x].push(y), adj[y].push(x);
  const levels = levelsOf(n);
  const par = Array(n).fill(-1);
  const depth = Array(n).fill(-1);
  const up: number[][] = Array.from({ length: levels }, () => Array(n).fill(0));
  const shown = blank(levels, n);
  shown.forEach((x) => (x[0] = 0));
  // the order of the search, worked out first so that the drawing keeps its layout
  const order = [0];
  for (const u of order) for (const v of adj[u]) if (v && par[v] < 0) (par[v] = u), order.push(v);
  const nodes = asTree(par, order);
  let found = 1;
  depth[0] = 0;
  const view = (t: Tones = {}, g: Tones = {}): View[] => [{ k: 'tree', label: 'the tree, hung up at node 0 (depth below)', nodes, shown: found, tones: t, badges: Object.fromEntries(order.slice(0, found).map((v) => [v, depth[v]])) }, upGrid(shown, g)];
  const q = [0];
  r.add('depth[0] = 0;', 'Hang the tree up at node 0. A search level by level finds the parent and the depth of every node.', [...view({ 0: 'active' }), queue('queue', q)]);
  while (q.length) {
    const u = q.shift()!;
    for (const v of adj[u]) {
      if (depth[v] !== -1) continue;
      depth[v] = depth[u] + 1;
      found++;
      up[0][v] = u;
      for (let j = 1; j < levels; j++) up[j][v] = up[j - 1][up[j - 1][v]];
      for (let j = 0; j < levels; j++) shown[j][v] = up[j][v];
      q.push(v);
      r.add('depth[v] = depth[u] + 1;', `${v} hangs below ${u} and has depth ${depth[v]}. Fill in its jumps.`, [...view({ [u]: 'compare', [v]: 'active' }, paint(upTo(levels).map((j) => `${j},${v}`), 'change')), queue('queue', q)], { u, v });
    }
  }
  const top = meet(r, up, depth, a, b, 'if (depth[a] - (1 << j) >= depth[b]) a = up[j][a];', view);
  const path = new Set<number>();
  for (const s of [a, b]) for (let v = s; v !== top; v = par[v]) path.add(v);
  const ans = depth[a] + depth[b] - 2 * depth[top];
  return r.end('return depth[a] + depth[b] - 2 * depth[top];', `The path climbs to ${top} and goes down again: ${depth[a]} + ${depth[b]} - 2 × ${depth[top]} = ${plural(ans, 'edge')}.`, view({ ...paint(path, 'mark'), [a]: 'active', [b]: 'active', [top]: 'done' }), ans);
};
const treeRule = ({ n, edges }: Args) => {
  const bad = edgeRule(n, edges);
  if (bad) return bad;
  const seen = new Set([0]);
  for (let i = 0; i < n; i++) for (const [x, y] of edges) if (seen.has(x) || seen.has(y)) seen.add(x).add(y);
  return edges.length !== n - 1 || seen.size !== n ? `Edges: a tree with ${n} nodes needs exactly ${n - 1} edges that connect all of them.` : null;
};

const ints = (key: string, label: string, value: string, max: number, range: [number, number]) => ({ key, label, kind: 'ints' as const, value, min: 1, max, range });
const int = (key: string, label: string, value: string, max: number, min = 0) => ({ key, label, kind: 'int' as const, value, min, max });
export default [
  { id: 'fenwick-sum', title: 'Range sum with updates', group: G, blurb: 'Blocks as long as the lowest set bit', file: F + '01-Fenwick Tree/01-range_sum_query_mutable.cpp', fns: ['class NumArray'], build: fenwick, check: ({ arr, ops }) => rangeRule(ops, arr.length, 'set'),
    inputs: [ints('arr', 'Numbers', '3, 2, 5, 1, 4, 6', 8, [-99, 99]), opsInput('sum 1 4, set 2 7, sum 1 4', /^(sum|set) \d+ -?\d+(\s*,\s*(sum|set) \d+ -?\d+)*$/, 'use "sum left right" or "set index value", separated by commas')],
    examples: ex(['arr', 'ops'], ['Eight numbers', '1, 2, 3, 4, 5, 6, 7, 8', 'sum 0 7, sum 2 6'], ['One number', '5', 'sum 0 0, set 0 9, sum 0 0'], ['Negative numbers', '-2, 7, -4, 3', 'sum 0 2, set 1 -1, sum 0 3'], ['Early change', '4, 4, 4, 4, 4, 4, 4, 4', 'set 0 0, sum 0 7']) },
  { id: 'count-smaller-after', title: 'Count of smaller numbers after self', group: G, blurb: 'A Fenwick tree over ranks', file: F + '01-Fenwick Tree/02-count_of_smaller_numbers_after_self.cpp', fns: ['vector<int> countSmaller'], build: countSmaller, inputs: [ints('arr', 'Numbers', '5, 2, 6, 1', 8, [-99, 99])],
    examples: ex(['arr'], ['Equal numbers', '-1, -1'], ['Falling', '5, 4, 3, 2, 1'], ['Rising', '1, 2, 3, 4'], ['Repeats', '7, 3, 5, 3, 4']) },
  { id: 'segment-min', title: 'Range minimum with updates', group: G, blurb: 'Every range from a few segments', file: F + '02-Segment Tree/01-dynamic_range_minimum_queries.cpp', fns: ['class SegmentTree'], build: rangeMin, check: ({ arr, ops }) => rangeRule(ops, arr.length, 'set'),
    inputs: [ints('arr', 'Numbers', '5, 2, 6, 3', 8, [-99, 99]), opsInput('min 1 3, set 1 7, min 1 3', /^(min|set) \d+ -?\d+(\s*,\s*(min|set) \d+ -?\d+)*$/, 'use "min left right" or "set position value", separated by commas')],
    examples: ex(['arr', 'ops'], ['Eight numbers', '3, 2, 4, 5, 1, 1, 5, 3', 'min 0 3, min 1 6'], ['Whole array', '4, 9, 7', 'min 0 2'], ['One number', '8', 'min 0 0, set 0 1, min 0 0'], ['The minimum moves', '1, 5, 6, 2, 7', 'min 0 4, set 0 9, min 0 4']) },
  { id: 'segment-lazy', title: 'Range add and range sum', group: G, blurb: 'Leave a note instead of going down', file: F + '02-Segment Tree/02-range_add_and_range_sum.cpp', fns: ['class LazySegmentTree'], build: lazySum, check: ({ n, ops }) => rangeRule(ops, n, ''),
    inputs: [int('n', 'Number of elements', '4', 8, 1), opsInput('add 0 3 5, add 0 1 2, sum 1 2', /^(add \d+ \d+ -?\d+|sum \d+ \d+)(\s*,\s*(add \d+ \d+ -?\d+|sum \d+ \d+))*$/, 'use "add first last value" or "sum first last", separated by commas')],
    examples: ex(['n', 'ops'], ['Eight elements', '8', 'add 1 3 26, add 3 7 80, sum 3 6'], ['Only the root', '8', 'add 0 7 3, sum 0 7'], ['One element', '1', 'add 0 0 4, sum 0 0'], ['Two notes add up', '4', 'add 0 3 1, add 0 3 2, sum 2 2']) },
  { id: 'lis-limited', title: 'Longest increasing subsequence II', group: G, blurb: 'Best length per last value, as a range maximum', file: F + '02-Segment Tree/03-longest_increasing_subsequence_II.cpp', fns: ['int lengthOfLIS'], build: lisLimit, inputs: [ints('arr', 'Numbers', '3, 1, 2, 5, 4', 8, [1, 7]), int('k', 'Largest step k', '2', 7, 1)],
    examples: ex(['arr', 'k'], ['Steps of one', '4, 2, 1, 3, 4, 5', '1'], ['Too far apart', '1, 5', '1'], ['Falling', '6, 4, 2', '3'], ['No real limit', '2, 1, 5, 3, 6, 4, 7', '7']) },
  { id: 'dna-repeats', title: 'Repeated DNA sequences', group: G, blurb: 'A window as one number', file: F + '03-String Hashing/01-repeated_dna_sequences.cpp', fns: ['vector<string> findRepeatedDnaSequences'], build: dna, inputs: [{ key: 's', label: 's', kind: 'text', value: 'ACGACGT', max: 16, pattern: /^[ACGT]+$/, hint: 'use the letters A, C, G and T only' }, int('L', 'Window length', '3', 6, 1)],
    examples: ex(['s', 'L'], ['Overlapping', 'AAAAAA', '3'], ['No repeat', 'ACGT', '2'], ['Shorter than the window', 'ACG', '4'], ['Two answers', 'AACCAACC', '2']) },
  { id: 'longest-repeat', title: 'Longest duplicate substring', group: G, blurb: 'Search the length, compare hashes', file: F + '03-String Hashing/02-longest_duplicate_substring.cpp', fns: ['int findRepeat', 'string longestDupSubstring'], build: longestRepeat, inputs: [{ key: 's', label: 's', kind: 'text', value: 'banana', max: 11, pattern: /^[a-z]+$/, hint: 'use small letters only' }],
    examples: ex(['s'], ['No repeat', 'abcd'], ['All equal', 'aaaaa'], ['Longer', 'mississippi'], ['One letter', 'z']) },
  { id: 'power-tower', title: 'Exponentiation II', group: G, blurb: 'Reduce the exponent modulo p - 1', file: F + '04-Modular Arithmetic/01-exponentiation_II.cpp', fns: ['long long power', 'long long towerPower'], build: tower, inputs: [int('a', 'a', '2', 1000000000), int('b', 'b', '3', 1000000000), int('c', 'c', '3', 1000000000)],
    examples: ex(['a', 'b', 'c'], ['A huge exponent', '3', '4', '50'], ['Zero to the zero', '0', '0', '5'], ['Exponent zero', '7', '0', '3'], ['Base zero', '0', '2', '3']) },
  { id: 'binomial', title: 'Binomial coefficients', group: G, blurb: 'Multiply by inverse factorials', file: F + '04-Modular Arithmetic/02-binomial_coefficients.cpp', fns: ['class Binomial'], build: binomial, check: ({ n, a }) => (a > n ? 'a cannot be larger than the size of the tables.' : null), inputs: [int('n', 'Size of the tables', '5', 12, 1), int('a', 'Choose from a', '5', 12), int('b', 'How many: b', '3', 12)],
    examples: ex(['n', 'a', 'b'], ['Choose nothing', '4', '4', '0'], ['More than there are', '4', '2', '3'], ['Larger', '10', '10', '4'], ['Tables larger than needed', '8', '4', '2']) },
  { id: 'same-bst', title: 'Reorder an array to get the same BST', group: G, blurb: 'Count how two orders can be mixed', file: F + '04-Modular Arithmetic/03-number_of_ways_to_reorder_array_to_get_same_bst.cpp', fns: ['long long ways', 'int numOfWays'], build: sameBst, check: ({ arr }) => ([...arr].sort((a: number, b: number) => a - b).some((x: number, i: number) => x !== i + 1) ? `Numbers: use each number from 1 to ${arr.length} once.` : null), inputs: [ints('arr', 'Numbers 1 to n', '3, 4, 5, 1, 2', 8, [1, 8])],
    examples: ex(['arr'], ['Small', '2, 1, 3'], ['A chain', '1, 2, 3'], ['Balanced', '4, 2, 6, 1, 3, 5, 7'], ['One number', '1']) },
  { id: 'kth-ancestor', title: 'Kth ancestor of a tree node', group: G, blurb: 'Jumps of 1, 2, 4, 8 steps', file: F + '05-Binary Lifting/01-kth_ancestor_of_a_tree_node.cpp', fns: ['class TreeAncestor'], build: kthAncestor, check: (x) => parentRule(x) ?? nodeRule(x.par.length, x.node), inputs: [parents('-1, 0, 1, 2, 3, 4, 2'), int('node', 'Node', '5', 9), int('k', 'Steps up', '5', 40)],
    examples: ex(['par', 'node', 'k'], ['Past the root', undefined, '6', '4'], ['No step', undefined, '3', '0'], ['Wide tree', '-1, 0, 0, 1, 1, 2, 2', '5', '2'], ['Far too many steps', '-1, 0, 0', '2', '20']) },
  { id: 'lca-lifting', title: 'Company queries II', group: G, blurb: 'Jump while the two still differ', file: F + '05-Binary Lifting/02-company_queries_II.cpp', fns: ['class Company'], build: company, check: (x) => parentRule(x) ?? nodeRule(x.par.length, x.a, x.b), inputs: [parents('-1, 0, 0, 1, 3, 4, 3'), int('a', 'a', '5', 9), int('b', 'b', '6', 9)],
    examples: ex(['par', 'a', 'b'], ['Only the root', undefined, '5', '2'], ['One above the other', undefined, '3', '5'], ['The same employee', undefined, '4', '4'], ['Deep branches', '-1, 0, 1, 2, 3, 0, 5, 6, 7', '4', '8']) },
  { id: 'tree-distance', title: 'Distance queries', group: G, blurb: 'Up to the meeting point and down', file: F + '05-Binary Lifting/03-distance_queries.cpp', fns: ['class TreeDistance'], build: distance, check: (x) => treeRule(x) ?? nodeRule(x.n, x.a, x.b), inputs: [nInput('6', 9, 'Nodes'), edgesInput('0, 1; 1, 2; 1, 3; 3, 4; 0, 5'), int('a', 'a', '2', 8), int('b', 'b', '4', 8)],
    examples: ex(['n', 'edges', 'a', 'b'], ['Over the root', undefined, undefined, '4', '5'], ['One above the other', undefined, undefined, '0', '4'], ['The same node', undefined, undefined, '3', '3'], ['A chain', '5', '0, 1; 1, 2; 2, 3; 3, 4', '0', '4']) },
] satisfies Viz[];
