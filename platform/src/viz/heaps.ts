// Heaps: the structure itself, and the problems that keep the best value on top.
import { type Args, cells, out, plural, type Rec, row, span, type Tones, type Val, type View, type Viz } from './core.ts';
import { csv, ex, Heap, line, map, queue, Steps } from './shared.ts';

const L = 'Module 11-Heaps/01-Learning/';
const M = 'Module 11-Heaps/02-Medium/';
const H = 'Module 11-Heaps/03-Hard/';
const G = 'Heaps';
const small = (a: number, b: number) => a < b;
const large = (a: number, b: number) => a > b;

// ---------- the structure ----------

/** Both pictures of a heap: the tree, and the array it is stored in. */
const both = (h: Heap<number>, t: Tones = {}): View[] => [{ ...h.view(t), label: 'the tree' } as View, { k: 'array', label: h.label, cells: h.a.map((e) => ({ id: e.id, v: e.x })), tones: t, empty: 'empty' }];

type Words = { up: string; upStop: string; down: string; stop: string; sign: string };
/** Move the value in slot i towards the root, one frame per swap. */
const climb = (r: Rec, h: Heap<number>, i: number, w: Words) => {
  while (i > 0 && h.above(h.a[i].x, h.a[(i - 1) >> 1].x)) {
    const p = (i - 1) >> 1;
    const [x, y] = [h.a[i].x, h.a[p].x];
    h.swap(i, p);
    r.add(w.up, `${x} is ${w.sign} than its parent ${y}, so the two trade places. ${x} is now in slot ${p}.`, both(h, { [p]: 'change', [i]: 'compare' }), { i: p });
    i = p;
  }
  r.add(w.upStop, i ? `The parent ${h.a[(i - 1) >> 1].x} may stay above ${h.a[i].x}: in place.` : `${h.a[0].x} is at the root, so it cannot go higher.`, both(h, { [i]: 'done', ...(i ? { [(i - 1) >> 1]: 'compare' } : {}) }), { i });
};
/** Move the value in slot i away from the root, one frame per swap. */
const sink = (r: Rec, h: Heap<number>, i: number, w: Words) => {
  for (;;) {
    const b = h.best(i);
    const kids = Object.fromEntries([2 * i + 1, 2 * i + 2].filter((c) => c < h.size).map((c) => [c, 'compare'])) as Tones;
    if (b === i) {
      r.add(w.stop, Object.keys(kids).length ? `No child is ${w.sign} than ${h.a[i].x}: in place.` : `${h.a[i].x} has no children: in place.`, both(h, { ...kids, [i]: 'done' }), { i });
      return;
    }
    const [x, y] = [h.a[i].x, h.a[b].x];
    h.swap(i, b);
    r.add(w.down, `The child ${y} is ${w.sign} than ${x}${Object.keys(kids).length > 1 ? ' and wins against its sibling' : ''}. Swap them: ${x} sinks to slot ${b}.`, both(h, { [b]: 'change', [i]: 'compare' }), { i: b });
    i = b;
  }
};

const opsOf = (s: string) => s.split(',').map((o) => o.trim().split(/\s+/)).filter((o) => o[0]);
const PQ: Words = { up: 'swap(heap[i], heap[(i - 1) / 2])', upStop: 'while (i > 0 && heap', down: 'swap(heap[i], heap[largest])', stop: 'if (largest == i) return;', sign: 'larger' };
const priorityQueue = ({ ops }: Args) => {
  const r = new Steps();
  const h = new Heap<number>('heap', large);
  const got: number[] = [];
  r.add('vector<int> heap;', 'An empty max heap. The children of slot i sit in slots 2i + 1 and 2i + 2, so a plain array is enough.', both(h));
  for (const [op, a, b] of opsOf(ops)) {
    const x = Number(a);
    if (op === 'push') {
      h.a.push({ id: h.made++, x });
      r.add('heap.push_back(x);', `push(${x}): put it in the first free slot, ${h.size - 1}. The shape stays right, the order may not.`, both(h, { [h.size - 1]: 'change' }));
      climb(r, h, h.size - 1, PQ);
    } else if (op === 'top') {
      const v = h.size ? h.top : -1;
      got.push(v);
      r.add('int top()', h.size ? `top() is ${v}: the largest value is always in slot 0.` : 'top() on an empty heap gives -1.', both(h, { 0: 'mark' }), { returned: v });
    } else if (op === 'pop') {
      if (!h.size) {
        got.push(-1);
        r.add('if (heap.empty()) return -1;', 'pop() on an empty heap gives -1.', both(h), { returned: -1 });
        continue;
      }
      const v = h.top;
      got.push(v);
      r.add('int best = heap[0];', `pop(): the answer is ${v}, at the root.`, both(h, { 0: 'active' }), { returned: v });
      const last = h.a.pop()!;
      if (!h.size) {
        r.add('heap.pop_back();', 'That was the only value. The heap is empty.', both(h));
        continue;
      }
      h.a[0] = last;
      r.add('heap[0] = heap.back();', `Move the last value, ${last.x}, into the root and drop the last slot.`, both(h, { 0: 'change' }));
      sink(r, h, 0, PQ);
    } else {
      const i = x;
      if (i >= h.size) {
        r.add('void print()', `There is no slot ${i} now, so this ${op} is left out.`, both(h));
        continue;
      }
      const old = h.a[i].x;
      if (op === 'change') {
        const to = Number(b);
        h.a[i].x = to;
        r.add('heap[i] = x;', `changePriority(${i}, ${to}): ${old} becomes ${to}, so it may have to move ${to > old ? 'up' : 'down'}.`, both(h, { [i]: 'change' }), { i });
        if (to > old) climb(r, h, i, PQ);
        else sink(r, h, i, PQ);
      } else {
        const last = h.a.pop()!;
        if (i === h.size) {
          r.add('if (i == (int)heap.size()) return;', `remove(${i}): ${old} was in the last slot, so nothing has to move.`, both(h));
          continue;
        }
        h.a[i] = last;
        r.add('heap[i] = heap.back();', `remove(${i}): the last value, ${last.x}, takes the place of ${old}. It may be too large or too small for that slot.`, both(h, { [i]: 'change' }), { i });
        climb(r, h, i, PQ);
        sink(r, h, i, PQ);
      }
    }
  }
  return r.end('void print()', `Done. ${got.length ? `The calls returned ${csv(got)}` : 'Nothing was returned'}, and the heap holds ${h.size} value${h.size === 1 ? '' : 's'}.`, both(h), got.length ? csv(got) : 'none', { size: h.size });
};
const OP = '(push \\d{1,2}|pop|top|remove \\d{1,2}|change \\d{1,2} \\d{1,2})';

const BH: Words = { up: 'swap(a[i], a[(i - 1) / 2]);', upStop: 'while (i > 0 && above', down: 'swap(a[i], a[best]);', stop: 'if (best == i) return;', sign: '' };
const binaryHeap = ({ arr, type, x }: Args) => {
  const r = new Steps();
  const min = type === 'min';
  const h = new Heap<number>('a', min ? small : large);
  const w = { ...BH, sign: min ? 'smaller' : 'larger' };
  h.a = (arr as number[]).map((v, i) => ({ id: i, x: v }));
  h.made = arr.length;
  r.add('BinaryHeap(const vector<int>& nums, bool isMin)', `Read the array as a tree. It is not a ${type} heap yet.`, both(h));
  for (let i = (arr.length >> 1) - 1; i >= 0; i--) {
    r.add('for (int i = (int)a.size() / 2 - 1; i >= 0; --i) heapify(i);', `Slots after ${(arr.length >> 1) - 1} are leaves. Everything below slot ${i} is a heap already, so only ${h.a[i].x} can be out of place.`, both(h, { [i]: 'active' }), { i });
    sink(r, h, i, w);
  }
  h.a.push({ id: h.made++, x });
  r.add('a.push_back(x);', `insert(${x}): add it in the first free slot.`, both(h, { [h.size - 1]: 'change' }));
  climb(r, h, h.size - 1, w);
  const got: number[] = [];
  while (h.size) {
    got.push(h.top);
    const last = h.a.pop()!;
    if (h.size) h.a[0] = last;
    r.add('a[0] = a.back();', h.size ? `extract(): ${got.at(-1)} leaves from the root and ${last.x} takes its place.` : `extract(): ${last.x} was the last value.`, both(h, { 0: 'change' }), { root: got.at(-1)! });
    if (h.size) sink(r, h, 0, w);
  }
  return r.end('return root;', `Taking everything out gives the values in ${min ? 'ascending' : 'descending'} order: ${csv(got)}.`, [out('extracted', got, span(0, got.length - 1, 'done'))], csv(got));
};

const treeOf = (a: number[], t: Tones): View[] => {
  const h = new Heap<number>('nums', small);
  h.a = a.map((x, id) => ({ id, x }));
  return both(h, t);
};
const checkMinHeap = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const inner = n >> 1;
  r.add('int n = nums.size();', inner ? `Slots 0 to ${inner - 1} have children. Each must be no larger than its children.` : 'A single value has no children to compare.', treeOf(arr, {}), { n });
  for (let i = 0; i < inner; i++) {
    for (const [c, at, side] of [[2 * i + 1, 'if (nums[2 * i + 1] < nums[i]) return false;', 'left'], [2 * i + 2, 'if (2 * i + 2 < n && nums[2 * i + 2] < nums[i]) return false;', 'right']] as const) {
      if (c >= n) {
        r.add(at, `Slot ${i} has no right child: slot ${c} is past the end.`, treeOf(arr, { ...span(0, i - 1, 'done'), [i]: 'active' }), { i });
        continue;
      }
      if (arr[c] < arr[i]) return r.end(at, `The ${side} child ${arr[c]} is smaller than its parent ${arr[i]}. This is not a min heap: false.`, treeOf(arr, { [i]: 'active', [c]: 'change' }), false, { i });
      r.add(at, `Slot ${i}: the ${side} child ${arr[c]} is not smaller than ${arr[i]}. Fine.`, treeOf(arr, { ...span(0, i - 1, 'done'), [i]: 'active', [c]: 'compare' }), { i });
    }
  }
  return r.end('return true;', 'Every parent is no larger than its children: true.', treeOf(arr, span(0, n - 1, 'done')), true);
};

const MM: Words = { up: '', upStop: '', down: 'swap(nums[i], nums[largest]);', stop: 'if (largest == i) return;', sign: 'larger' };
const minToMax = ({ arr }: Args) => {
  const r = new Steps();
  const h = new Heap<number>('nums', large);
  h.a = (arr as number[]).map((x, id) => ({ id, x }));
  r.add('void minToMaxHeap', 'The order inside the min heap does not help. Treat it as any array and build a max heap from the bottom up.', both(h));
  for (let i = (arr.length >> 1) - 1; i >= 0; i--) {
    r.add('for (int i = (int)nums.size() / 2 - 1; i >= 0; --i)', `Both subtrees below slot ${i} are max heaps. Let ${h.a[i].x} sink to where it belongs.`, both(h, { [i]: 'active' }), { i });
    sink(r, h, i, MM);
  }
  const res = h.a.map((e) => e.x);
  return r.end('void minToMaxHeap', `Every parent is now no smaller than its children: ${csv(res)}.`, both(h, span(0, h.size - 1, 'done')), csv(res));
};
const isMin = ({ arr }: Args) => ((arr as number[]).every((x, i) => !i || arr[(i - 1) >> 1] <= x) ? null : 'Min heap: a value is smaller than its parent. Slot i has its children in slots 2i + 1 and 2i + 2.');

// ---------- k best ----------

const used = (i: number, tone: Tones[string] = 'active'): Tones => ({ ...span(0, i - 1, 'dim'), [i]: tone });
const kthSmallest = ({ arr, k }: Args) => {
  const r = new Steps();
  const h = new Heap<number>('maxHeap', large);
  const nums = (i: number): View => row(arr, used(i), { x: i }, undefined, 'nums');
  r.add('priority_queue<int> maxHeap;', `Keep only the ${k} smallest values seen so far, with the largest of them on top.`, [nums(-1), h.view()], { k });
  arr.forEach((x: number, i: number) => {
    const id = h.push(x);
    r.add('maxHeap.push(x);', `Push ${x}. The heap holds ${h.size} of at most ${k}.`, [nums(i), h.view({}, id)], { k, size: h.size });
    if (h.size > k) {
      r.add('if ((int)maxHeap.size() > k)', `One value too many. The top, ${h.top}, has ${k} smaller or equal values, so it cannot be the answer.`, [nums(i), h.view({ 0: 'active' })], { k, size: h.size });
      const gone = h.pop();
      r.add('maxHeap.pop();', `Remove ${gone}.`, [nums(i), h.view()], { k, size: h.size });
    }
  });
  return r.end('return maxHeap.top();', `The heap holds the ${k} smallest values. The largest of them, ${h.top}, is number ${k} from the bottom.`, [nums(arr.length), h.view({ 0: 'done' })], h.top, { k });
};
const kInArray = ({ arr, k }: Args) => (k <= arr.length ? null : 'k: must not be larger than the array.');

const sortKSorted = ({ arr, k }: Args) => {
  const r = new Steps();
  const a = [...arr] as number[];
  const h = new Heap<number>('minHeap', small);
  let w = 0;
  const view = (i: number, t: Tones = {}, ht: Tones = {}): View[] => [row(a, { ...span(0, w - 1, 'done'), ...t }, { i, write: w }, undefined, 'nums'), h.view(ht)];
  r.add('int write = 0;', `Every value is at most ${k} place${k === 1 ? '' : 's'} from where it belongs, so the smallest one left is always among the next ${k + 1}.`, view(-1), { k, write: w });
  const place = (i: number, push: string, why: string) => {
    a[w] = h.pop();
    w++;
    r.add(push, `${why} ${a[w - 1]} is final: write it to slot ${w - 1}.`, view(i, { [w - 1]: 'change' }), { k, write: w });
  };
  for (let i = 0; i < a.length; i++) {
    h.push(a[i]);
    r.add('minHeap.push(nums[i]);', `Push ${a[i]}.`, view(i, { [i]: 'active' }), { k, i, write: w });
    if (h.size > k) place(i, 'nums[write++] = minHeap.top();', `${k + 1} candidate${k ? 's are' : ' is'} in the heap.`);
  }
  while (h.size) place(a.length, 'nums[write++] = minHeap.top();@2', 'No more input: empty the heap in order.');
  return r.end('while (!minHeap.empty())', `Sorted: ${csv(a)}.`, view(a.length), csv(a));
};
const isKSorted = ({ arr, k }: Args) => {
  const order = (arr as number[]).map((v, i) => [v, i]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const far = order.findIndex(([, i], j) => Math.abs(i - j) > k);
  return far < 0 ? null : `Array: ${order[far][0]} is more than k = ${k} places from its sorted position.`;
};

const mergeLists = ({ lists }: Args) => {
  const r = new Steps();
  const ls = (lists as string).split(';').map((l) => l.split(/[\s,]+/).filter(Boolean).map(Number));
  const h = new Heap<[number, number, number]>('minHeap (front of each list)', (a, b) => a[0] < b[0], (x) => x[0]);
  const res: number[] = [];
  const at = ls.map(() => 0);
  const view = (id?: number, t: Tones = {}): View[] => [
    ...ls.map((l, i): View => ({ k: 'array', label: `list ${i}`, cells: cells(l), tones: { ...span(0, at[i] - 1, 'dim'), ...(h.a.some((e) => e.x[1] === i) ? { [at[i]]: 'mark' } : {}) }, index: false, empty: 'empty' })),
    h.view(t, id),
    out('merged', res, res.length ? { [res.length - 1]: 'change' } : {}),
  ];
  ls.forEach((l, i) => l.length && h.push([l[0], i, 0]));
  r.add('if (head) minHeap.push(head);', `Only the front of a list can be the next smallest value, so the heap holds one node per list: ${h.size}.`, view());
  while (h.size) {
    const [v, l, i] = h.pop();
    res.push(v);
    at[l] = i + 1;
    r.add('tail = node;', `${v} from list ${l} is the smallest front. Append it to the result.`, view());
    if (i + 1 < ls[l].length) {
      const id = h.push([ls[l][i + 1], l, i + 1]);
      r.add('if (node->next) minHeap.push(node->next);', `List ${l} now starts with ${ls[l][i + 1]}. Push it.`, view(id));
    } else r.add('if (node->next) minHeap.push(node->next);', `List ${l} is used up, so nothing is pushed.`, view());
  }
  return r.end('return dummy.next;', res.length ? `All lists are merged: ${csv(res)}.` : 'Every list was empty, so the result is empty.', view(), res.length ? csv(res) : 'empty');
};
const sortedLists = ({ lists }: Args) => {
  const ls = (lists as string).split(';').map((l) => l.split(/[\s,]+/).filter(Boolean).map(Number));
  if (ls.length > 4) return 'Lists: use at most 4 lists.';
  if (ls.some((l) => l.length > 6)) return 'Lists: use at most 6 values in a list.';
  return ls.every((l) => l.every((x, i) => !i || l[i - 1] <= x)) ? null : 'Lists: every list must be sorted.';
};

const rankReplace = ({ arr }: Args) => {
  const r = new Steps();
  const h = new Heap<[number, number]>('minHeap (value @ index)', (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), (x) => `${x[0]}@${x[1]}`);
  const ans: Val[] = arr.map(() => '');
  const view = (i: number, t: Tones = {}): View[] => [line('nums', arr, i < 0 ? {} : { [i]: 'active' }), h.view(t), line('ans', ans, i < 0 ? {} : { [i]: 'change' })];
  arr.forEach((x: number, i: number) => h.push([x, i]));
  r.add('minHeap.push({nums[i], i});', 'Put every value into a min heap together with its index, so the values come out in order.', view(-1));
  let rank = 0;
  let prev = 0;
  while (h.size) {
    const [v, i] = h.pop();
    const fresh = !rank || v !== prev;
    if (fresh) rank++;
    ans[i] = rank;
    r.add(fresh ? 'if (rank == 0 || val != prev) rank++;' : 'ans[i] = rank;', fresh ? `${v} is a new value, so the rank goes up to ${rank}. It belongs at index ${i}.` : `${v} equals the value before it, so index ${i} gets the same rank ${rank}.`, view(i), { val: v, i, rank });
    prev = v;
  }
  return r.end('return ans;', `Every value is replaced by its rank: ${csv(ans)}.`, [line('nums', arr), line('ans', ans, span(0, arr.length - 1, 'done'))], csv(ans));
};

const scheduler = ({ tasks, n }: Args) => {
  const r = new Steps();
  const count = new Map<string, number>();
  for (const c of tasks as string) count.set(c, (count.get(c) ?? 0) + 1);
  const h = new Heap<[number, string]>('ready (copies left)', (a, b) => a[0] > b[0] || (a[0] === b[0] && a[1] < b[1]), (x) => `${x[1]}:${x[0]}`);
  for (const [c, f] of [...count].sort()) h.push([f, c]);
  const cool: [number, string, number][] = [];
  const done: Val[] = [];
  const view = (t: Tones = {}, id?: number): View[] => [h.view(t, id), queue('cooling (task:copies, ready at)', cool.map((x) => `${x[1]}:${x[0]} @${x[2]}`)), out('timeline', done, done.length ? { [done.length - 1]: 'change' } : {})];
  r.add('if (f) ready.push(f);', `Count the tasks. After a task runs, the same task must wait ${n} interval${n === 1 ? '' : 's'}.`, view(), { n, time: 0 });
  let time = 0;
  while (h.size || cool.length) {
    if (cool.length && cool[0][2] === time) {
      const [f, c] = cool.shift()!;
      const id = h.push([f, c]);
      r.add('ready.push(cooling.front().first);', `Time ${time}: ${c} has waited long enough and is ready again.`, view({}, id), { n, time });
    }
    if (h.size) {
      const [f, c] = h.pop();
      done.push(c);
      if (f > 1) cool.push([f - 1, c, time + n + 1]);
      r.add(f > 1 ? 'if (left) cooling.push({left, time + n + 1});' : 'int left = ready.top() - 1;', `Time ${time}: run ${c}, the ready task with the most copies left. ${f > 1 ? `${f - 1} left, ready again at time ${time + n + 1}.` : 'That was its last copy.'}`, view(), { n, time });
    } else {
      done.push('idle');
      r.add('time++;', `Time ${time}: every remaining task is cooling down, so the CPU is idle.`, view(), { n, time });
    }
    time++;
  }
  return r.end('return time;', `All tasks are done after ${plural(time, 'interval')}, ${done.filter((x) => x === 'idle').length} of them idle.`, view(), time, { n });
};

const straights = ({ hand, k }: Args) => {
  const r = new Steps();
  const count = new Map<number, number>();
  for (const x of hand as number[]) count.set(x, (count.get(x) ?? 0) + 1);
  const h = new Heap<number>('minHeap (distinct cards)', small);
  const groups: string[] = [];
  const view = (hot?: number, t: Tones = {}): View[] => [h.view(t), map('count', [...count].sort((a, b) => a[0] - b[0]), hot), out('groups', groups)];
  if (hand.length % k) return r.add('bool isNStraightHand', `Split ${hand.length} cards into groups of ${k}.`, [line('hand', hand)]), r.end('if (hand.size() % groupSize != 0) return false;', `${hand.length} cards cannot be split into groups of ${k}: false.`, [line('hand', hand)], false);
  for (const x of count.keys()) h.push(x);
  r.add('for (auto& [x, c] : count) minHeap.push(x);', `Count each card. The smallest card left can only be the start of a group of ${k}.`, view());
  while (h.size) {
    const x = h.pop();
    const c = count.get(x)!;
    if (!c) {
      r.add('if (c == 0) continue;', `All ${x}s are already used by groups that started lower.`, view(x), { x, c });
      continue;
    }
    r.add('int c = count[x];', `${x} is the smallest card left, ${c} time${c > 1 ? 's' : ''}. So ${c} group${c > 1 ? 's' : ''} must run from ${x} to ${x + k - 1}.`, view(x), { x, c });
    for (let v = x; v < x + k; v++) {
      const have = count.get(v) ?? 0;
      if (have < c) return r.end('if (it == count.end() || it->second < c) return false;', `The groups need ${c} of card ${v}, but only ${have} ${have === 1 ? 'is' : 'are'} left: false.`, view(v), false, { x, c, v });
      count.set(v, have - c);
      r.add('it->second -= c;', `Take ${c} of card ${v}. ${have - c} left.`, view(v), { x, c, v });
    }
    for (let i = 0; i < c; i++) groups.push(Array.from({ length: k }, (_, j) => x + j).join(' '));
  }
  return r.end('return true;', 'Every card found its group: true.', view(), true);
};

// ---------- hard ----------

const twitter = ({ ops }: Args) => {
  const r = new Steps();
  const tweets = new Map<number, [number, number][]>();
  const fol = new Map<number, Set<number>>();
  let time = 0;
  const feeds: string[] = [];
  const base = (hot?: number): View[] => [
    map('tweets (user: ids, oldest first)', [...tweets].map(([u, l]) => [u, l.map((x) => x[1]).join(' ')]), hot),
    map('following', [...fol].filter((x) => x[1].size).map(([u, s]) => [u, [...s].join(' ')])),
  ];
  r.add('class Twitter', 'Each user has a list of tweets and a set of users to follow. A clock numbers the tweets.', base());
  for (const [op, a, b] of opsOf(ops)) {
    const [u, x] = [Number(a), Number(b)];
    if (op === 'post') {
      tweets.set(u, [...(tweets.get(u) ?? []), [time++, x]]);
      r.add('void postTweet', `User ${u} posts tweet ${x} at time ${time - 1}.`, base(u), { time });
    } else if (op === 'follow') {
      fol.set(u, new Set([...(fol.get(u) ?? []), x]));
      r.add('void follow', `User ${u} follows user ${x}.`, base(), { time });
    } else if (op === 'unfollow') {
      fol.get(u)?.delete(x);
      r.add('void unfollow', `User ${u} no longer follows user ${x}.`, base(), { time });
    } else {
      const h = new Heap<[number, number, number]>('newest (time: user)', (p, q) => p[0] > q[0], (e) => `t${e[0]}: u${e[1]}`);
      const src = new Set([...(fol.get(u) ?? []), u]);
      for (const s of src) if (tweets.get(s)?.length) h.push([tweets.get(s)!.at(-1)![0], s, tweets.get(s)!.length - 1]);
      const feed: number[] = [];
      const view = (hot?: number): View[] => [...base(hot), h.view({ 0: 'mark' }), out(`feed of user ${u}`, feed, feed.length ? { [feed.length - 1]: 'change' } : {})];
      r.add('if (!list.empty()) newest.push(', `Feed of user ${u}: look at user${src.size > 1 ? 's' : ''} ${[...src].sort().join(', ')}. Only the newest tweet of each can come first.`, view(), { time });
      while (h.size && feed.length < 10) {
        const [t, s, i] = h.pop();
        feed.push(tweets.get(s)![i][1]);
        if (i) h.push([tweets.get(s)![i - 1][0], s, i - 1]);
        r.add('feed.push_back(tweets[u][i].second);', `The newest is tweet ${feed.at(-1)} of user ${s}, from time ${t}. ${i ? 'Their next older tweet takes its place in the heap.' : 'They have no older tweet.'}`, view(s), { time });
      }
      feeds.push(`[${csv(feed)}]`);
      r.add('return feed;', feed.length ? `The feed is ${csv(feed)}.` : 'Nobody in this feed has posted, so it is empty.', view(), { time });
    }
  }
  return r.end('class Twitter', feeds.length ? `All calls are done. The feeds were ${feeds.join(', then ')}.` : 'All calls are done. No feed was asked for.', base(), feeds.length ? feeds.join(' ') : 'none', { time });
};

const ropes = ({ arr }: Args) => {
  const r = new Steps();
  const h = new Heap<number>('minHeap', small);
  arr.forEach((x: number) => h.push(x));
  const paid: number[] = [];
  let cost = 0;
  const view = (t: Tones = {}, id?: number): View[] => [h.view(t, id), out('paid', paid, paid.length ? { [paid.length - 1]: 'change' } : {})];
  r.add('minHeap(ropes.begin(), ropes.end());', 'A rope joined early is paid for again in every later join, so the shortest ropes must go first.', view(), { cost });
  while (h.size > 1) {
    const a = h.pop();
    r.add('long long a = minHeap.top();', `The shortest rope has length ${a}.`, view({ 0: 'compare' }), { a, cost });
    const b = h.pop();
    cost += a + b;
    paid.push(a + b);
    const id = h.push(a + b);
    r.add('minHeap.push(a + b);', `The next shortest is ${b}. Joining costs ${a} + ${b} = ${a + b}, and the new rope goes back in. Total: ${cost}.`, view({}, id), { a, b, cost });
  }
  return r.end('return cost;', paid.length ? `One rope is left. Total cost: ${paid.join(' + ')} = ${cost}.` : 'There is only one rope, so nothing has to be joined: 0.', view({ 0: 'done' }), cost);
};

const kthStream = ({ k, arr, adds }: Args) => {
  const r = new Steps();
  const h = new Heap<number>('minHeap', small);
  const got: number[] = [];
  const view = (t: Tones = {}, id?: number): View[] => [line('nums', arr), line('added later', adds, used(got.length, got.length < adds.length ? 'active' : 'dim')), h.view(t, id), out('returned', got)];
  r.add('KthLargest(int k, vector<int>& nums)', `Keep the ${k} largest values. The smallest of them, on top, is the answer after every call.`, view(), { k });
  const add = (x: number, call: boolean) => {
    const id = h.push(x);
    r.add('minHeap.push(val);', `${call ? `add(${x})` : `From the start array: ${x}`}. Push it.`, view({}, id), { k, size: h.size });
    if (h.size > k) {
      const gone = h.pop();
      r.add('if ((int)minHeap.size() > k) minHeap.pop();', `${h.size + 1} values are too many. Drop the smallest, ${gone}.`, view(), { k, size: h.size });
    }
  };
  for (const x of arr) add(x, false);
  for (const x of adds) {
    add(x, true);
    const v = h.top;
    r.add('return minHeap.top();', `Number ${k} from the top is ${v}.`, view({ 0: 'done' }), { k, returned: v });
    got.push(v);
  }
  return r.end('return minHeap.top();', `The calls returned ${csv(got)}.`, view({ 0: 'done' }), csv(got), { k });
};
const streamRule = ({ k, arr }: Args) => (arr.length >= k - 1 ? null : `Start array: needs at least k - 1 = ${k - 1} values, or the first call has no answer.`);

const sumCombos = ({ a, b, k }: Args) => {
  const r = new Steps();
  const [A, B] = [a, b].map((x: number[]) => [...x].sort((p, q) => q - p));
  const n = A.length;
  const h = new Heap<[number, number, number]>('maxHeap (sum: i, j)', (p, q) => p[0] > q[0] || (p[0] === q[0] && (p[1] > q[1] || (p[1] === q[1] && p[2] > q[2]))), (e) => `${e[0]}: ${e[1]},${e[2]}`);
  const seen = new Set<string>();
  const res: number[] = [];
  const taken: Tones = {};
  const sums = A.map((x) => B.map((y) => x + y));
  const view = (t: Tones = {}): View[] => [{ k: 'grid', label: 'A[i] + B[j], both sorted from large to small', rows: sums, rowHead: A, colHead: B, tones: { ...Object.fromEntries([...seen].map((s) => [s, 'mark'])), ...taken, ...t } }, h.view({ 0: 'active' }), out('ans', res)];
  seen.add('0,0');
  h.push([sums[0][0], 0, 0]);
  r.add('maxHeap.push({A[0] + B[0], 0, 0});', `The largest sum is the top left cell, ${sums[0][0]}. Sums only shrink to the right and downwards.`, view(), { k });
  while (res.length < k && h.size) {
    const [s, i, j] = h.pop();
    res.push(s);
    taken[`${i},${j}`] = 'done';
    r.add('ans.push_back(sum);', `${s} at (${i}, ${j}) is the largest candidate: answer number ${res.length}.`, view({ [`${i},${j}`]: 'active' }), { k, sum: s, i, j });
    const fresh: Tones = {};
    for (const [x, y] of [[i + 1, j], [i, j + 1]]) {
      if (x >= n || y >= n || seen.has(`${x},${y}`)) continue;
      seen.add(`${x},${y}`);
      fresh[`${x},${y}`] = 'change';
      h.push([sums[x][y], x, y]);
    }
    const c = Object.keys(fresh).length;
    r.add('if (j + 1 < n && seen.insert({i, j + 1}).second)', c ? `The next best after it can only be just below or just right of it: push ${c} new cell${c > 1 ? 's' : ''}.` : 'The cells below and to the right are outside or already seen.', view(fresh), { k, sum: s, i, j });
  }
  return r.end('return ans;', `The ${k} largest sums are ${csv(res)}.`, view(), csv(res), { k });
};
const combosRule = ({ a, b, k }: Args) => (a.length !== b.length ? 'A and B: use the same number of values.' : k > a.length ** 2 ? `k: there are only ${a.length ** 2} pairs.` : null);

const medianStream = ({ arr }: Args) => {
  const r = new Steps();
  const lo = new Heap<number>('low: smaller half, largest on top', large);
  const hi = new Heap<number>('high: larger half, smallest on top', small);
  const got: number[] = [];
  const view = (i: number, a?: number, b?: number, t: Tones = {}, u: Tones = {}): View[] => [row(arr, used(i), {}, undefined, 'stream'), lo.view(t, a), hi.view(u, b), out('medians', got)];
  r.add('priority_queue<int> low;', 'Split the numbers into two halves of equal size. The median is then on top of the heaps.', view(-1));
  arr.forEach((x: number, i: number) => {
    const first = lo.push(x);
    r.add('low.push(num);', `Add ${x} to the smaller half first.`, view(i, first));
    const up = lo.pop();
    const id = hi.push(up);
    r.add('high.push(low.top());', `Pass the largest of the smaller half, ${up}, on to the larger half. Now no value in low is above one in high.`, view(i, undefined, id));
    if (hi.size > lo.size) {
      const down = hi.pop();
      const back = lo.push(down);
      r.add('low.push(high.top());', `high has become the bigger heap. Move its smallest value, ${down}, back to low.`, view(i, back));
    }
    const m = lo.size > hi.size ? lo.top : (lo.top + hi.top) / 2;
    got.push(m);
    r.add(lo.size > hi.size ? 'if (low.size() > high.size()) return low.top();' : 'return ((double)low.top() + high.top()) / 2;', lo.size > hi.size ? `low has one value more, so its top is the median: ${m}.` : `Both halves are equal in size. The median is (${lo.top} + ${hi.top}) / 2 = ${m}.`, view(i, undefined, undefined, { 0: 'done' }, lo.size > hi.size ? {} : { 0: 'done' }), { median: m });
  });
  return r.end('double findMedian()', `The medians after each number were ${csv(got)}.`, view(arr.length), csv(got));
};

const topK = ({ arr, k }: Args) => {
  const r = new Steps();
  const count = new Map<number, number>();
  for (const x of arr as number[]) count.set(x, (count.get(x) ?? 0) + 1);
  const h = new Heap<[number, number]>('minHeap (count× value)', (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), (e) => `${e[0]}× ${e[1]}`);
  const res: number[] = [];
  const view = (hot?: number, t: Tones = {}, id?: number): View[] => [line('nums', arr, hot === undefined ? {} : Object.fromEntries((arr as number[]).flatMap((x, i) => (x === hot ? [[i, 'active']] : [])))), map('count', [...count], hot), h.view(t, id), out('ans', res)];
  r.add('for (int x : nums) count[x]++;', `Count how often each value occurs. Then keep the ${k} most frequent in a heap, the rarest of them on top.`, view(), { k });
  for (const [x, c] of count) {
    const id = h.push([c, x]);
    r.add('minHeap.push({c, x});', `${x} occurs ${c} time${c > 1 ? 's' : ''}. Push it.`, view(x, {}, id), { k, x, c });
    if (h.size > k) {
      const [gc, gx] = h.pop();
      r.add('if ((int)minHeap.size() > k) minHeap.pop();', `${k + 1} values are too many. Drop the rarest, ${gx} (${gc}×).`, view(gx), { k, x, c });
    }
  }
  while (h.size) {
    const [c, x] = h.pop();
    res.push(x);
    r.add('ans.push_back(minHeap.top().second);', `Take ${x} out, seen ${c} time${c > 1 ? 's' : ''}. The rarest comes first.`, view(x), { k });
  }
  res.reverse();
  return r.end('reverse(ans.begin(), ans.end());', `Reverse the list, so the most frequent value comes first: ${csv(res)}.`, view(), csv(res), { k });
};
const kDistinct = ({ arr, k }: Args) => {
  const c = new Map<number, number>();
  for (const x of arr as number[]) c.set(x, (c.get(x) ?? 0) + 1);
  if (k > c.size) return `k: there are only ${c.size} different values.`;
  const s = [...c.values()].sort((a, b) => b - a);
  return s[k - 1] === s[k] ? `k: the ${k} most frequent values are not unique, because of a tie.` : null;
};

const ints = (key: string, label: string, value: string, more = {}) => ({ key, label, kind: 'ints' as const, value, min: 1, max: 10, range: [0, 99] as [number, number], ...more });
const int = (key: string, label: string, value: string, max: number, min = 1) => ({ key, label, kind: 'int' as const, value, min, max });
export default [
  { id: 'priority-queue', title: 'Priority queue', group: G, blurb: 'Sift up after a push, sink after a pop', file: L + '01-priority_queue_using_binary_heap.cpp', fns: ['class PriorityQueue'], build: priorityQueue, check: ({ ops }) => (opsOf(ops).length > 14 ? 'Operations: use at most 14.' : null),
    inputs: [{ key: 'ops', label: 'Operations', kind: 'text', value: 'push 5, push 9, push 7, push 12, top, pop, change 2 20, remove 1, pop', max: 160, pattern: new RegExp(`^${OP}(\\s*,\\s*${OP})*$`), hint: 'use push x, pop, top, remove i and change i x, separated by commas' }],
    examples: ex(['ops'], ['Rising values', 'push 1, push 2, push 3, push 4, push 5, pop, pop'], ['Empty heap', 'pop, push 4, top, pop, top'], ['Lower a priority', 'push 9, push 8, push 7, push 3, change 0 1, top'], ['Remove the last slot', 'push 6, push 4, push 5, remove 2, remove 0, top']) },
  { id: 'binary-heap', title: 'Min heap and max heap', group: G, blurb: 'Heapify from the last parent back', file: L + '02-min_heap_and_max_heap_implementation.cpp', fns: ['class BinaryHeap'], build: binaryHeap,
    inputs: [ints('arr', 'Array', '7, 3, 9, 1, 8, 2', { max: 8 }), { key: 'type', label: 'Type (min or max)', kind: 'text', value: 'min', max: 3, pattern: /^(min|max)$/, hint: 'type min or max' }, int('x', 'Insert', '4', 99, 0)],
    examples: ex(['arr', 'type', 'x'], ['Max heap', '7, 3, 9, 1, 8, 2', 'max', '4'], ['New smallest', '5, 6, 7, 8', 'min', '1'], ['One value', '5', 'max', '5'], ['Already sorted', '1, 2, 3, 4, 5, 6, 7', 'max', '8']) },
  { id: 'is-min-heap', title: 'Check for a min heap', group: G, blurb: 'Compare each parent with its children', file: L + '03-check_array_represents_min_heap.cpp', fns: ['bool isMinHeap'], build: checkMinHeap,
    inputs: [ints('arr', 'Array', '10, 20, 30, 21, 23')], examples: ex(['arr'], ['Child too small', '10, 20, 30, 25, 15'], ['Equal values', '4, 4, 4, 4'], ['One value', '7'], ['No right child', '1, 5, 2, 9, 6, 1']) },
  { id: 'min-to-max-heap', title: 'Min heap to max heap', group: G, blurb: 'Rebuild from the bottom up', file: L + '04-convert_min_heap_to_max_heap.cpp', fns: ['void maxHeapify', 'void minToMaxHeap'], build: minToMax, check: isMin,
    inputs: [ints('arr', 'Min heap', '1, 2, 3, 4, 5, 6, 7')], examples: ex(['arr'], ['With gaps', '3, 5, 9, 6, 8, 20, 10, 12, 18, 9'], ['Two values', '1, 2'], ['All equal', '4, 4, 4'], ['One value', '9']) },
  { id: 'kth-smallest', title: 'Kth smallest number', group: G, blurb: 'A max heap of the k smallest', file: M + '02-kth_smallest_number_in_array.cpp', fns: ['int findKthSmallest'], build: kthSmallest, check: kInArray,
    inputs: [ints('arr', 'Array', '7, 10, 4, 3, 20, 15'), int('k', 'k', '3', 10)], examples: ex(['arr', 'k'], ['The minimum', '7, 10, 4, 3, 20, 15', '1'], ['The maximum', '5, 2, 9, 1', '4'], ['Duplicates', '4, 1, 4, 2, 2, 4', '3'], ['One value', '8', '1']) },
  { id: 'sort-k-sorted', title: 'Sort a k-sorted array', group: G, blurb: 'The next value is among k + 1', file: M + '03-sort_k_sorted_array.cpp', fns: ['void sortKSorted'], build: sortKSorted, check: isKSorted,
    inputs: [ints('arr', 'Array', '6, 5, 3, 2, 8, 10, 9'), int('k', 'k', '3', 9, 0)], examples: ex(['arr', 'k'], ['Already sorted, k = 0', '1, 2, 3, 4', '0'], ['Neighbours swapped', '2, 1, 4, 3, 6, 5', '1'], ['k covers everything', '5, 4, 3, 2, 1', '4'], ['Duplicates', '2, 2, 1, 3, 3', '2']) },
  { id: 'merge-k-lists', title: 'Merge k sorted lists', group: G, blurb: 'A heap of the list fronts', file: M + '04-merge_k_sorted_lists.cpp', fns: ['ListNode* mergeKLists'], build: mergeLists, check: sortedLists,
    inputs: [{ key: 'lists', label: 'Lists', kind: 'text', value: '1, 4, 5; 1, 3, 4; 2, 6', max: 80, pattern: /^[\d\s,;]+$/, hint: 'numbers separated by commas, lists by semicolons' }], examples: ex(['lists'], ['An empty list', '2, 5; ; 1, 9'], ['One list', '3, 6, 8'], ['No overlap', '7, 8; 1, 2; 4, 5'], ['Four lists', '1, 10; 2, 9; 3, 8; 4, 7']) },
  { id: 'replace-by-rank', title: 'Replace elements by rank', group: G, blurb: 'Take values out in order', file: M + '05-replace_elements_by_rank.cpp', fns: ['vector<int> replaceWithRank'], build: rankReplace,
    inputs: [ints('arr', 'Array', '20, 15, 26, 2, 98, 6')], examples: ex(['arr'], ['Duplicates', '2, 2, 1, 6'], ['All equal', '5, 5, 5'], ['One value', '42'], ['Descending', '9, 7, 5, 3, 1']) },
  { id: 'task-scheduler-heap', title: 'Task scheduler', group: G, blurb: 'Most copies first, then cool down', file: M + '06-task_scheduler.cpp', fns: ['int leastInterval'], build: scheduler,
    inputs: [{ key: 'tasks', label: 'Tasks', kind: 'text', value: 'AAABBB', max: 14, pattern: /^[A-Z]+$/, hint: 'use capital letters only' }, int('n', 'Cooldown (n)', '2', 6, 0)], examples: ex(['tasks', 'n'], ['No cooldown', 'AAABBB', '0'], ['No idle time', 'AAABBCCD', '2'], ['Mostly idle', 'AAA', '4'], ['One task', 'A', '3']) },
  { id: 'hand-of-straights', title: 'Hand of straights', group: G, blurb: 'The smallest card must start a group', file: M + '07-hand_of_straights.cpp', fns: ['bool isNStraightHand'], build: straights,
    inputs: [ints('hand', 'Hand', '1, 2, 3, 6, 2, 3, 4, 7, 8', { max: 12 }), int('k', 'Group size', '3', 12)], examples: ex(['hand', 'k'], ['Wrong number of cards', '1, 2, 3, 4, 5', '4'], ['A gap', '1, 2, 4, 5, 6, 7', '3'], ['Equal groups', '3, 4, 3, 4, 3, 4', '2'], ['Groups of one', '9, 1, 5', '1']) },
  { id: 'design-twitter', title: 'Design Twitter', group: G, blurb: 'Merge the newest tweets of each user', file: H + '01-design_twitter.cpp', fns: ['class Twitter'], build: twitter, check: ({ ops }) => (opsOf(ops).length > 14 ? 'Operations: use at most 14.' : null),
    inputs: [{ key: 'ops', label: 'Operations', kind: 'text', value: 'post 1 5, feed 1, follow 1 2, post 2 6, post 1 7, feed 1, unfollow 1 2, feed 1', max: 200, pattern: /^((post|follow|unfollow) \d \d{1,2}|feed \d)(\s*,\s*((post|follow|unfollow) \d \d{1,2}|feed \d))*$/, hint: 'use post u id, follow u v, unfollow u v and feed u, separated by commas' }],
    examples: ex(['ops'], ['Nothing posted', 'follow 1 2, feed 1'], ['Taking turns', 'follow 3 1, follow 3 2, post 1 11, post 2 21, post 1 12, post 2 22, feed 3'], ['Follow after the posts', 'post 2 8, post 2 9, feed 1, follow 1 2, feed 1'], ['Only ten tweets', 'post 1 1, post 1 2, post 1 3, post 1 4, post 1 5, post 1 6, post 1 7, post 1 8, post 1 9, post 1 10, post 1 11, feed 1']) },
  { id: 'connect-ropes', title: 'Connect n ropes', group: G, blurb: 'Always join the two shortest', file: H + '02-connect_n_ropes_with_min_cost.cpp', fns: ['long long minCost'], build: ropes,
    inputs: [ints('arr', 'Rope lengths', '4, 3, 2, 6', { range: [1, 99] })], examples: ex(['arr'], ['Equal ropes', '2, 2, 2, 2'], ['One rope', '9'], ['One long rope', '1, 1, 1, 50'], ['Six ropes', '4, 2, 7, 6, 9, 1']) },
  { id: 'kth-largest-stream', title: 'Kth largest in a stream', group: G, blurb: 'The answer is always on top', file: H + '03-kth_largest_element_in_a_stream.cpp', fns: ['class KthLargest'], build: kthStream, check: streamRule,
    inputs: [int('k', 'k', '3', 6), ints('arr', 'Start array', '4, 5, 8, 2', { min: 0, max: 8 }), ints('adds', 'Added later', '3, 5, 10, 9, 4', { max: 8 })], examples: ex(['k', 'arr', 'adds'], ['The maximum', '1', '', '3, 1, 7, 5'], ['One value short', '3', '6, 2', '4, 9, 1'], ['Too small to matter', '2', '50, 60', '1, 2, 3'], ['Duplicates', '2', '5, 5', '5, 6, 6']) },
  { id: 'max-sum-combinations', title: 'Maximum sum combinations', group: G, blurb: 'Walk outwards from the best pair', file: H + '04-maximum_sum_combinations.cpp', fns: ['vector<int> maxCombinations'], build: sumCombos, check: combosRule,
    inputs: [ints('a', 'A', '1, 4, 2, 3', { max: 5 }), ints('b', 'B', '2, 5, 1, 6', { max: 5 }), int('k', 'k', '4', 12)], examples: ex(['a', 'b', 'k'], ['Two by two', '3, 2', '1, 4', '2'], ['Equal sums', '5, 5, 5', '1, 1, 1', '4'], ['Every pair', '1, 9', '2, 7', '4'], ['One pair', '6', '8', '1']) },
  { id: 'median-stream', title: 'Median of a data stream', group: G, blurb: 'Two heaps that share the numbers', file: H + '05-find_median_from_data_stream.cpp', fns: ['class MedianFinder'], build: medianStream,
    inputs: [ints('arr', 'Stream', '5, 15, 1, 3, 8')], examples: ex(['arr'], ['Rising', '1, 2, 3, 4, 5, 6'], ['Falling', '9, 7, 5, 3'], ['One number', '4'], ['Duplicates', '2, 2, 7, 2']) },
  { id: 'top-k-frequent', title: 'Top k frequent elements', group: G, blurb: 'Count, then keep the k most frequent', file: H + '06-top_k_frequent_elements.cpp', fns: ['vector<int> topKFrequent'], build: topK, check: kDistinct,
    inputs: [ints('arr', 'Array', '1, 1, 1, 2, 2, 3', { max: 12 }), int('k', 'k', '2', 8)], examples: ex(['arr', 'k'], ['Only the most frequent', '4, 4, 7, 7, 7, 9', '1'], ['Every value', '5, 6, 6, 8, 8, 8', '3'], ['One value', '3', '1'], ['Rare ones are pushed out', '9, 8, 7, 7, 6, 6, 6', '2']) },
] satisfies Viz[];
