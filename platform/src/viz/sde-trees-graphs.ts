// Problems that came with the SDE sheet: binary trees, search trees, graphs and dynamic programming.
import { type Args, type BinNode, type Example, flat, type Input, out, plural, span, type Tones, treeFrom, type Val, type View, type Viz } from './core.ts';
import { adjacency, blank, csv, drawer, edgeRule, edgesInput, ek, ex, grid, gridInput, line, map, nInput, paint, queue, stack, Steps, tint, upTo, xy } from './shared.ts';
import { bstInput, isBst } from './trees.ts';

type Maybe = BinNode | null;
const tree = (value: string, over: Partial<Input> = {}): Input => ({ key: 'level', label: 'Tree, level by level', kind: 'tree', value, min: 1, max: 15, ...over });
const int = (key: string, label: string, value: string, max: number, min = 1): Input => ({ key, label, kind: 'int', value, min, max });
const ints = (key: string, label: string, value: string, over: Partial<Input> = {}): Input => ({ key, label, kind: 'ints', value, min: 1, max: 8, ...over });
const inorder = (n: Maybe): BinNode[] => (n ? [...inorder(n.l), n, ...inorder(n.r)] : []);
const treeEx = (keys: string[], ...rows: string[][]): Example[] => ex(['level', ...keys], ...rows);

// ---------- binary trees ----------

const threeInOne = ({ level }: Args) => {
  const r = new Steps();
  const { root, nodes } = treeFrom(level);
  const lists: number[][] = [[], [], []];
  const names = ['preorder', 'inorder', 'postorder'];
  const st: { n: BinNode; visit: number }[] = [{ n: root, visit: 1 }];
  const done: Tones = {};
  const view = (id?: number): View[] => [{ k: 'tree', nodes, tones: { ...paint(st.map((e) => e.n.id), 'mark'), ...done, ...(id === undefined ? {} : { [id]: 'active' }) } }, stack('st: node, visit', st.map((e) => `${e.n.v}, ${e.visit}`)), ...names.map((x, i) => out(x, lists[i]))];
  r.add('if (root) st.push({root, 1});', 'Every node is looked at three times. The number next to it on the stack says which time comes next.', view());
  while (st.length) {
    const top = st.at(-1)!;
    const { n, visit } = top;
    lists[visit - 1].push(n.v);
    const child = visit === 1 ? n.l : visit === 2 ? n.r : null;
    const side = visit === 1 ? 'left' : 'right';
    if (visit === 3) {
      st.pop();
      done[n.id] = 'done';
    } else {
      top.visit++;
      if (child) st.push({ n: child, visit: 1 });
    }
    r.add(`${names[visit - 1]}.push_back(node->val);`, `Visit ${visit} of ${n.v}: add it to ${names[visit - 1]}. ${visit === 3 ? 'Both sides are finished, so pop it.' : child ? `Then go to its ${side} child, ${child.v}.` : `It has no ${side} child.`}`, view(n.id), { node: n.v, visit });
  }
  return r.end('return {preorder, inorder, postorder};', 'The stack is empty and all three orders are complete.', view(), lists.map((l) => csv(l)).join(' | '));
};

const leftView = ({ level }: Args) => {
  const r = new Steps();
  const { root, nodes } = treeFrom(level);
  const res: number[] = [];
  const path: BinNode[] = [];
  const seen: Tones = {};
  const view = (t: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...paint(path.map((n) => n.id), 'mark'), ...seen, ...t } }, out('result, by depth', res)];
  r.add('dfs(root, 0, result);', 'Always go left before right. Then the first node reached at each depth is the one you can see.', view());
  const go = (n: BinNode, depth: number) => {
    path.push(n);
    const fresh = res.length === depth;
    if (fresh) res.push(n.v);
    seen[n.id] = fresh ? 'done' : 'dim';
    r.add('if ((int)result.size() == depth)', fresh ? `${n.v} is the first node at depth ${depth}. Record it.` : `Depth ${depth} already shows ${res[depth]}, so ${n.v} is hidden behind it.`, view({ [n.id]: 'active' }), { node: n.v, depth });
    if (n.l) go(n.l, depth + 1);
    if (n.r) go(n.r, depth + 1);
    path.pop();
  };
  go(root, 0);
  return r.end('return result;', `From the left you see ${csv(res)}.`, view(), csv(res));
};

const nextPointers = ({ level }: Args) => {
  const r = new Steps();
  const { root, nodes } = treeFrom(level);
  const next = new Map<BinNode, BinNode>();
  const walk = (n: Maybe) => {
    const v: BinNode[] = [];
    for (let c = n; c; c = next.get(c) ?? null) v.push(c);
    return v;
  };
  const links = () => map('next', [...next].map(([a, b]) => [a.v, b.v]), [...next.keys()].at(-1)?.v);
  const view = (t: Tones = {}, ptr = {}): View[] => [{ k: 'tree', nodes, tones: t, ptr }, { ...links(), empty: 'no pointer set yet' } as View];
  r.add('for (Node* level = root;', `The root ${root.v} has nobody to its right. Its level is finished.`, view({ [root.id]: 'done' }, { level: root.id }));
  const rows: string[] = [String(root.v)];
  for (let lv = root; lv.l; lv = lv.l) {
    for (const cur of walk(lv)) {
      const ptr = { level: lv.id, cur: cur.id };
      next.set(cur.l!, cur.r!);
      r.add('cur->left->next = cur->right;', `The children of ${cur.v} are neighbours: ${cur.l!.v} → ${cur.r!.v}.`, view({ [cur.id]: 'active', [cur.l!.id]: 'change', [cur.r!.id]: 'change' }, ptr), { cur: cur.v });
      const nb = next.get(cur);
      if (nb) next.set(cur.r!, nb.l!);
      r.add('if (cur->next)', nb ? `${cur.v} knows its neighbour ${nb.v} from the level above. Bridge the gap: ${cur.r!.v} → ${nb.l!.v}.` : `${cur.v} is the last on its level, so there is no gap to bridge.`, view({ [cur.id]: 'active', ...(nb ? { [nb.id]: 'compare', [cur.r!.id]: 'change', [nb.l!.id]: 'change' } : {}) }, ptr), { cur: cur.v });
    }
    rows.push(walk(lv.l).map((n) => n.v).join(' → '));
    r.add('for (Node* level = root;', `The next level is connected: ${rows.at(-1)}. It takes the place of a queue for the level below.`, view(paint(walk(lv.l).map((n) => n.id), 'done'), { level: lv.l.id }));
  }
  return r.end('return root;', 'There is no level below, so every pointer is set.', view(paint(nodes.map((n) => n.id), 'done')), rows.join('; '));
};
const perfect = ({ level }: Args) => (!level.includes(null) && [1, 3, 7, 15].includes(level.length) ? null : 'Tree: it must be perfect, so enter 1, 3, 7 or 15 values without gaps.');

const treeToList = ({ level }: Args) => {
  const r = new Steps();
  const { root, nodes } = treeFrom(level);
  const list: BinNode[] = [];
  const view = (t: Tones = {}, last?: Tones[string]): View[] => {
    const n = list.length;
    return [
      { k: 'tree', nodes, label: 'the tree as it was', tones: { ...paint(list.map((x) => x.id), 'done'), ...t } },
      n ? { k: 'list', label: 'the list so far', vals: list.map((x) => x.v), next: upTo(n).map((i) => (i + 1 < n ? i + 1 : null)), prev: upTo(n).map((i) => (i ? i - 1 : null)), ptr: { head: 0, prev: n - 1 }, tones: last ? { [n - 1]: last } : {} } : out('the list so far', []),
    ];
  };
  r.add('Node* prev = nullptr;', 'Inorder visits the nodes in the order of the list. So link each node to the one visited just before.', view());
  const go = (n: Maybe) => {
    if (!n) return;
    if (n.l) r.add('convert(node->left, prev, head);', `${n.v} has a left subtree, and that comes first. Go to ${n.l.v}.`, view({ [n.id]: 'mark', [n.l.id]: 'active' }), { node: n.v });
    go(n.l);
    const prev = list.at(-1);
    list.push(n);
    r.add(prev ? 'node->left = prev;' : 'head = node;', prev ? `Visit ${n.v}. Link it with ${prev.v} in both directions.` : `Visit ${n.v}. There is no node before it, so it is the head.`, view({ [n.id]: 'active' }, 'change'), { node: n.v });
    if (n.r) r.add('convert(node->right, prev, head);', `Then the right subtree of ${n.v}, starting at ${n.r.v}.`, view({ [n.id]: 'mark', [n.r.id]: 'active' }), { node: n.v });
    go(n.r);
  };
  go(root);
  return r.end('return head;', `Every node is linked. Return the head, ${list[0].v}.`, view(), csv(list.map((n) => n.v)));
};

// ---------- binary search trees ----------

const sortedToBst = ({ arr }: Args) => {
  const r = new Steps();
  let root: Maybe = null;
  let made = 0;
  const view = (lo: number, hi: number, mid = -1, id?: number): View[] => [{ ...line('nums', arr, { ...span(0, arr.length - 1, 'dim'), ...span(lo, hi, 'compare'), ...(mid >= 0 ? { [mid]: 'active' } : {}) }, mid >= 0 ? { mid } : {}), range: lo <= hi ? [lo, hi] : undefined } as View, { k: 'tree', nodes: flat(root), tones: id === undefined ? {} : { [id]: 'change' } }];
  r.add('return build(nums, 0, nums.size() - 1);', 'The middle of the range becomes the root. Smaller values go to its left, larger ones to its right.', [view(0, arr.length - 1)[0]]);
  const go = (lo: number, hi: number, hang: (n: BinNode) => void, where: string) => {
    if (lo > hi) return;
    const mid = lo + Math.floor((hi - lo) / 2);
    const node: BinNode = { id: made++, v: arr[mid], l: null, r: null };
    hang(node);
    r.add('TreeNode* node = new TreeNode(nums[mid]);', `Range ${lo} to ${hi}: the middle is index ${mid}, so ${node.v} is ${where}.`, view(lo, hi, mid, node.id), { lo, hi, mid });
    go(lo, mid - 1, (n) => (node.l = n), `the left child of ${node.v}`);
    go(mid + 1, hi, (n) => (node.r = n), `the right child of ${node.v}`);
    if (lo === hi) r.add('if (lo > hi) return nullptr;', `Nothing is left on either side of ${node.v}. It is a leaf.`, view(lo, hi, mid), { lo, hi });
  };
  go(0, arr.length - 1, (n) => (root = n), 'the root');
  const all = flat(root);
  const text: Val[] = [];
  for (const q: Maybe[] = [root]; q.length; ) {
    const n = q.shift()!;
    text.push(n ? n.v : 'null');
    if (n) q.push(n.l, n.r);
  }
  while (text.at(-1) === 'null') text.pop();
  return r.end('return node;', `All ${plural(all.length, 'value')} are placed, and the tree is balanced.`, [{ k: 'tree', nodes: all, tones: paint(all.map((n) => n.id), 'done') }], csv(text));
};
const strictlyUp = ({ arr }: Args) => (arr.every((x: number, i: number) => !i || arr[i - 1] < x) ? null : 'Array: values must be in increasing order without repeats.');

const kthLargest = ({ level, k: want }: Args) => {
  const r = new Steps();
  const { root, nodes } = treeFrom(level);
  const st: BinNode[] = [];
  const order: number[] = [];
  const done: Tones = {};
  let k = want;
  const view = (t: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...paint(st.map((n) => n.id), 'mark'), ...done, ...t } }, stack('st', st.map((n) => n.v)), out('visited, largest first', order)];
  r.add('TreeNode* node = root;', `Visit the values from the largest down and stop at number ${k}.`, view(), { k });
  let n: Maybe = root;
  while (n || st.length) {
    while (n) {
      st.push(n);
      r.add('st.push(node);', `Push ${n.v}. ${n.r ? `Larger values are on its right, at ${n.r.v}.` : 'It has no right child, so nothing larger is left here.'}`, view({ [n.id]: 'active' }), { k });
      n = n.r;
    }
    const cur: BinNode = st.pop()!;
    order.push(cur.v);
    done[cur.id] = 'dim';
    k--;
    if (k === 0) return r.end('if (--k == 0) return node->val;', `Pop ${cur.v}. k is 0, so this is the answer. Smaller values are never visited.`, view({ [cur.id]: 'done' }), cur.v, { k });
    r.add('if (--k == 0) return node->val;', `Pop ${cur.v}, the largest one left. ${k} more to go.`, view({ [cur.id]: 'active' }), { k });
    n = cur.l;
    if (n) r.add('node = node->left;', `The next smaller values are in the left subtree of ${cur.v}. Go to ${n.v}.`, view({ [n.id]: 'active' }), { k });
  }
  return r.end('return -1;', `The tree has only ${plural(order.length, 'node')}, so the answer is -1.`, view(), -1);
};

const neighbours = ({ level, key }: Args) => {
  const r = new Steps();
  const { root, nodes } = treeFrom(level);
  let [pred, succ] = [-1, -1];
  const held: { pred?: number; succ?: number } = {};
  const path: number[] = [];
  const view = (t: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...paint(path, 'dim'), ...t, ...(held.pred !== undefined ? { [held.pred]: 'mark' } : {}), ...(held.succ !== undefined ? { [held.succ]: 'mark' } : {}) }, ptr: Object.fromEntries(Object.entries(held)) }];
  r.add('int pred = -1, succ = -1;', `Find the values just below and just above ${key}. -1 means there is none.`, view(), { pred, succ });
  const walk = (up: boolean) => {
    path.length = 0;
    for (let n: Maybe = root; n; ) {
      const good: boolean = up ? n.v > key : n.v < key;
      const to: Maybe = good === up ? n.l : n.r;
      if (good) [succ, pred, held[up ? 'succ' : 'pred']] = [up ? n.v : succ, up ? pred : n.v, n.id];
      const at = up ? (good ? 'succ = node->data;' : 'node = node->right;') : good ? 'pred = cur->data;' : 'cur = cur->left;';
      const word = up ? 'larger' : 'smaller';
      r.add(at, `${n.v} is ${good ? '' : 'not '}${word} than ${key}. ${good ? `Save it. A closer one can only be on its ${up ? 'left' : 'right'}` : `Go ${up ? 'right' : 'left'}`}${to ? `, at ${to.v}.` : ', where nothing is left.'}`, view({ [n.id]: 'active' }), { pred, succ });
      path.push(n.id);
      n = to;
    }
  };
  walk(true);
  walk(false);
  path.length = 0;
  return r.end('return {pred, succ};', `Predecessor: ${pred < 0 ? 'none (-1)' : pred}. Successor: ${succ < 0 ? 'none (-1)' : succ}.`, view(), `${pred}, ${succ}`);
};
const positiveBst = (args: Args) => isBst(args) ?? (args.level.some((v: number | null) => v !== null && v < 0) ? 'Tree: use values from 0, because -1 stands for "none".' : null);

// ---------- graphs ----------

const cloneGraph = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges, { from: 1 });
  const adj = adjacency(n + 1, edges);
  const copy = new Map<number, number[]>();
  const calls: number[] = [];
  const view = (t: Tones = {}, e: Tones = {}, hot?: number): View[] => [pic({ ...paint(copy.keys(), 'done'), ...paint(calls, 'mark'), ...t }, e), stack('call stack', calls.map((c) => `dfs(${c})`)), { ...map('copies and their neighbours', [...copy].map(([k, v]) => [`${k}'`, v.map((x) => `${x}'`).join(' ') || '–']), hot === undefined ? undefined : `${hot}'`), empty: 'empty' } as View];
  r.add('unordered_map<Node*, Node*> copies;', "Start at node 1. The map keeps the copy of every node met so far. 1' stands for the copy of 1.", view());
  const dfs = (u: number) => {
    copy.set(u, []);
    calls.push(u);
    r.add('copies[node] = copy;', `Create ${u}' and store it before looking at the neighbours, because they may lead back to ${u}.`, view({ [u]: 'active' }, {}, u), { node: u });
    for (const { v } of adj[u]) {
      const has = copy.has(v);
      const e: Tones = { [ek(u, v)]: 'active' };
      r.add(has ? 'if (copies.count(node)) return copies[node];' : 'for (Node* next : node->neighbors)', has ? `Neighbour ${v} of ${u} already has a copy. Use ${v}'.` : `Neighbour ${v} of ${u} has no copy yet. Clone it first.`, view({ [u]: 'active', [v]: 'compare' }, e), { node: u });
      if (!has) dfs(v);
      copy.get(u)!.push(v);
      r.add('for (Node* next : node->neighbors)', `Add ${v}' to the neighbours of ${u}'.`, view({ [u]: 'active' }, e, u), { node: u });
    }
    calls.pop();
  };
  dfs(1);
  return r.end('return dfs(node, copies);', `${plural(copy.size, 'node')} copied. Return 1'.`, view(), [...copy].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}: ${v.join(' ') || '–'}`).join(', '));
};
const connected = ({ n, edges }: Args) => {
  const wrong = edgeRule(n, edges, { from: 1 });
  if (wrong) return wrong;
  const adj = adjacency(n + 1, edges);
  const seen = new Set([1]);
  for (const u of seen) for (const { v } of adj[u]) seen.add(v);
  return seen.size === n ? null : 'Edges: every node must be reachable from node 1.';
};

const islands = ({ m }: Args) => {
  const r = new Steps();
  const g: number[][] = m.map((x: number[]) => [...x]);
  const owner: Tones = {};
  let count = 0;
  const calls: string[] = [];
  const view = (t: Tones = {}): View[] => [grid('grid', g, { ...tint(g, (v) => v === 1 && 'mark'), ...owner, ...t }, upTo(g.length), upTo(g[0].length)), stack('call stack', calls.map((c) => `sink(${c})`))];
  r.add('int islands = 0;', 'Scan the grid. Land that is still 1 has not been counted yet.', view(), { islands: 0 });
  const sink = (i: number, j: number) => {
    g[i][j] = 0;
    owner[xy(i, j)] = 'dim';
    calls.push(xy(i, j));
    r.add("grid[r][c] = '0';", `Sink (${i}, ${j}), so that it is not counted again. Then try up, down, left and right.`, view({ [xy(i, j)]: 'active' }), { islands: count, r: i, c: j });
    for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (g[a]?.[b] === 1) sink(a, b);
    calls.pop();
  };
  g.forEach((x, i) => x.forEach((_, j) => {
    if (g[i][j] !== 1) return;
    count++;
    r.add('++islands;', `(${i}, ${j}) is land that no earlier search reached. It starts island ${count}.`, view({ [xy(i, j)]: 'change' }), { islands: count, r: i, c: j });
    sink(i, j);
  }));
  r.add('for (int r = 0; r < (int)grid.size(); ++r)', 'The scan has reached the end, and no land is left.', view(), { islands: count });
  return r.end('return islands;', `The search started ${count === 1 ? 'once' : `${count} times`}, so there ${count === 1 ? 'is 1 island' : `are ${count} islands`}.`, [grid('the grid before', m, tint(m, (v) => v === 1 && 'done'), upTo(m.length), upTo(m[0].length))], count);
};

const bipartite = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const adj = adjacency(n, edges);
  const colour: number[] = Array(n).fill(-1);
  const q: number[] = [];
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...Object.fromEntries(colour.flatMap((c, i) => (c < 0 ? [] : [[i, c ? 'compare' : 'done']]))), ...t }, e, Object.fromEntries(colour.flatMap((c, i) => (c < 0 ? [] : [[i, c]])))), queue('q', q), line('colour', colour)];
  r.add('vector<int> colour(n, -1);', 'No vertex has a colour yet. Neighbours will always get opposite colours, 0 and 1.', view());
  for (let s = 0; s < n; s++) {
    if (colour[s] !== -1) continue;
    colour[s] = 0;
    q.push(s);
    r.add('colour[start] = 0;', `${s} has no colour, so it starts a component with colour 0.`, view({ [s]: 'active' }), { start: s });
    while (q.length) {
      const u = q.shift()!;
      r.add('int u = q.front();', `Take ${u} from the queue. Its neighbours need colour ${1 - colour[u]}.`, view({ [u]: 'active' }), { u });
      for (const { v } of adj[u]) {
        const e: Tones = { [ek(u, v)]: 'active' };
        if (colour[v] === -1) {
          colour[v] = 1 - colour[u];
          q.push(v);
          r.add('colour[v] = 1 - colour[u];', `${v} has no colour yet. Give it ${colour[v]} and queue it.`, view({ [u]: 'active' }, e), { u, v });
        } else if (colour[v] === colour[u]) {
          return r.end('return false;', `${u} and ${v} are neighbours, but both have colour ${colour[u]}. The colours were forced, so the graph is not bipartite.`, view({ [u]: 'change', [v]: 'change' }, { [ek(u, v)]: 'change' }), false, { u, v });
        } else r.add('} else if (colour[v] == colour[u]) {', `${v} has colour ${colour[v]}, the opposite of ${u}. Fine.`, view({ [u]: 'active' }, e), { u, v });
      }
    }
  }
  return r.end('return true;', 'Every edge joins two different colours, so the graph is bipartite.', view(), true);
};

// ---------- dynamic programming ----------

const maxSumIS = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const sum: number[] = [...arr];
  const from: number[] = Array(n).fill(-1);
  const view = (a: Tones = {}, s: Tones = {}, ptr = {}): View[] => [line('nums', arr, a, ptr), line('sum: best sum that ends here', sum, s)];
  r.add('vector<int> sum(nums);', 'Every number alone is an increasing subsequence, and its sum is the number itself.', view());
  for (let i = 1; i < n; i++)
    for (let j = 0; j < i; j++) {
      const old = sum[i];
      const fits = arr[j] < arr[i];
      if (fits && sum[j] + arr[i] > old) [sum[i], from[i]] = [sum[j] + arr[i], j];
      const better = sum[i] > old;
      r.add('if (nums[j] < nums[i]) sum[i] = max', fits ? `${arr[i]} can follow ${arr[j]}: ${sum[j]} + ${arr[i]} = ${sum[j] + arr[i]}. ${better ? `Better than ${old}.` : `Not better than ${old}.`}` : `${arr[j]} is not smaller than ${arr[i]}, so ${arr[i]} cannot follow it.`, view({ [i]: 'active', [j]: 'compare' }, { [j]: 'compare', [i]: better ? 'change' : 'active' }, { j, i }), { i, j });
    }
  const top = Math.max(...sum);
  const path: number[] = [];
  for (let i = sum.indexOf(top); i >= 0; i = from[i]) path.unshift(i);
  return r.end('return *max_element(sum.begin(), sum.end());', `The largest sum is ${top}: ${path.map((i) => arr[i]).join(' + ')}.`, view(paint(path, 'done'), { [path.at(-1)!]: 'done' }), top);
};

const eggDrop = ({ k, n }: Args) => {
  const r = new Steps();
  const reach: number[] = Array(k + 1).fill(0);
  const table: Val[][] = [[...reach]];
  let m = 0;
  const view = (t: Tones = {}): View[] => [line('reach, by number of eggs', reach, t), grid('one row for each move', table, table.length > 1 ? Object.fromEntries(upTo(k + 1).map((j) => [xy(table.length - 1, j), 'active'])) : {}, upTo(table.length), upTo(k + 1))];
  r.add('vector<int> reach(k + 1, 0);', `reach[j] is how many floors can be decided with j eggs. Without a move that is 0. The goal is ${n} with ${plural(k, 'egg')}.`, view(), { m });
  while (reach[k] < n) {
    m++;
    table.push(blank(1, k + 1)[0]);
    table[m][0] = 0;
    r.add('++m;', `reach[${k}] = ${reach[k]} is less than ${n}, so allow one more move: ${m}.`, view(), { m });
    for (let j = k; j >= 1; j--) {
      const [above, below] = [reach[j], reach[j - 1]];
      reach[j] = above + below + 1;
      table[m][j] = reach[j];
      r.add('for (int j = k; j >= 1; --j)', `${plural(j, 'egg')}: ${below} floors below if it breaks, ${above} above if it survives, and the floor itself. ${above} + ${below} + 1 = ${reach[j]}.`, view({ [j]: 'change', [j - 1]: 'compare' }), { m, j });
    }
  }
  return r.end('return m;', `${plural(m, 'move')} with ${plural(k, 'egg')} decide ${plural(reach[k], 'floor')}, which covers ${n}. The answer is ${m}.`, view({ [k]: 'done' }), m);
};
const fewMoves = ({ k, n }: Args) => (k === 1 && n > 40 ? 'With one egg, use at most 40 floors.' : null);

const jobs = ({ s, e, p }: Args) => {
  const r = new Steps();
  const all: number[][] = s.map((x: number, i: number) => [x, e[i], p[i]]).sort((a: number[], b: number[]) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const n = all.length;
  const dp: Val[] = [...Array(n).fill(''), 0];
  const next = all.map((j) => { const i = all.findIndex((o) => o[0] >= j[1]); return i < 0 ? n : i; });
  const view = (t: Tones = {}, d: Tones = {}): View[] => [{ k: 'spans', label: 'jobs, by start time', items: all.map((j) => [j[0], j[1]]), max: Math.max(...e), tones: t }, line('profit', all.map((j) => j[2]), t), line('dp: best profit from this job on', dp, d)];
  r.add('vector<int> dp(n + 1, 0);', 'The jobs are sorted by start time. Work from the back: after the last job there is nothing to earn, so dp ends in 0.', view());
  for (let i = n - 1; i >= 0; i--) {
    r.add('int next = firstFrom(jobs, jobs[i][1]);', `Job ${i} runs from ${all[i][0]} to ${all[i][1]}. ${next[i] < n ? `The first job that starts at ${all[i][1]} or later is job ${next[i]}.` : `No job starts at ${all[i][1]} or later.`}`, view({ [i]: 'active', ...(next[i] < n ? { [next[i]]: 'compare' } : {}) }, { [next[i]]: 'compare' }), { i, next: next[i] });
    const skip = Number(dp[i + 1]);
    const take = all[i][2] + Number(dp[next[i]]);
    dp[i] = Math.max(skip, take);
    r.add('dp[i] = max(dp[i + 1], jobs[i][2] + dp[next]);', `Skip it: ${skip}. Take it: ${all[i][2]} + ${dp[next[i]]} = ${take}. ${take > skip ? 'Taking it is better.' : 'Taking it brings no more.'}`, view({ [i]: 'active' }, { [i]: 'change', [i + 1]: 'compare', [next[i]]: 'compare' }), { i, next: next[i], skip, take });
  }
  const chosen: number[] = [];
  for (let i = 0; i < n; ) {
    if (Number(dp[i]) > Number(dp[i + 1])) (chosen.push(i), (i = next[i]));
    else i++;
  }
  return r.end('return dp[0];', `The best profit is ${dp[0]}, from ${chosen.map((i) => `${all[i][0]}–${all[i][1]} (${all[i][2]})`).join(' and ')}.`, view(paint(chosen, 'done'), { 0: 'done' }), Number(dp[0]));
};
const jobRule = ({ s, e, p }: Args) => {
  if (s.length !== e.length || s.length !== p.length) return 'Start, end and profit need the same number of values.';
  return s.every((x: number, i: number) => x < e[i]) ? null : 'Every job has to end after it starts.';
};

const T = 'Module 13-Binary Trees/';
const B = 'Module 14-Binary Search Trees/02-Medium/';
const GR = 'Module 15-Graphs/02-BFS & DFS Traversals/';
const D = 'Module 16-Dynamic Programming/';
const BT = 'Binary trees';
const BS = 'Binary search trees';
const SEVEN = '50, 30, 70, 20, 40, 60, 80';
const time = { range: [1, 20] as [number, number], max: 7 };

export default [
  { id: 'three-traversals', title: 'Three traversals in one', group: BT, blurb: 'Three visits to every node', file: T + '01-Traversals/11-preorder_inorder_postorder_in_one_traversal.cpp', fns: ['vector<vector<int>> allTraversals'], build: threeInOne, inputs: [tree('1, 2, 3, 4, 5', { max: 12 })],
    examples: treeEx([], ['Only left children', '1, 2, null, 3'], ['Only right children', '1, null, 2, null, 3'], ['One node', '7'], ['Full tree', '1, 2, 3, 4, 5, 6, 7']) },
  { id: 'left-side-view', title: 'Left side view', group: BT, blurb: 'The first node at each depth', file: T + '02-Medium/13-binary_tree_left_side_view.cpp', fns: ['void dfs', 'vector<int> leftSideView'], build: leftView, inputs: [tree('1, 2, 3, null, 5, null, 4')],
    examples: treeEx([], ['A deep right side', '1, 2, 3, null, null, 4, 5, 6'], ['Only right children', '1, null, 2, null, 3'], ['One node', '7'], ['Full tree', '1, 2, 3, 4, 5, 6, 7']) },
  { id: 'next-right-pointers', title: 'Next right pointers', group: BT, blurb: 'Each level connects the one below', file: T + '02-Medium/14-populating_next_right_pointers.cpp', fns: ['Node* connect'], build: nextPointers, check: perfect, inputs: [tree('1, 2, 3, 4, 5, 6, 7')],
    examples: treeEx([], ['Three nodes', '1, 2, 3'], ['One node', '1'], ['Four levels', '1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15'], ['Other values', '9, 4, 7, 1, 3, 5, 2']) },
  { id: 'tree-to-dll', title: 'Binary tree to doubly linked list', group: BT, blurb: 'Link each node to the one before', file: T + '03-Hard/12-binary_tree_to_doubly_linked_list.cpp', fns: ['void convert', 'Node* treeToList'], build: treeToList, inputs: [tree('10, 12, 15, 25, 30, 36', { max: 9 })],
    examples: treeEx([], ['Three nodes', '1, 3, 2'], ['Only left children', '3, 2, null, 1'], ['Only right children', '1, null, 2, null, 3'], ['One node', '5']) },
  { id: 'sorted-array-to-bst', title: 'Sorted array to BST', group: BS, blurb: 'The middle is the root', file: B + '14-sorted_array_to_bst.cpp', fns: ['TreeNode* build', 'TreeNode* sortedArrayToBST'], build: sortedToBst, check: strictlyUp, inputs: [ints('arr', 'nums', '-10, -3, 0, 5, 9', { max: 11 })],
    examples: ex(['arr'], ['Two values', '1, 3'], ['Seven values', '1, 2, 3, 4, 5, 6, 7'], ['One value', '4'], ['Even length', '2, 4, 6, 8, 10, 12']) },
  { id: 'bst-kth-largest', title: 'Kth largest', group: BS, blurb: 'Inorder from the right', file: B + '15-kth_largest_in_bst.cpp', fns: ['int kthLargest'], build: kthLargest, check: isBst, inputs: [{ ...bstInput, value: '5, 3, 6, 2, 4, null, null, 1' }, int('k', 'k', '3', 15)],
    examples: treeEx(['k'], ['The largest', SEVEN, '1'], ['The smallest', SEVEN, '7'], ['k is too large', '4, 2, 9', '5'], ['Only left children', '9, 7, null, 5', '2']) },
  { id: 'bst-pred-succ', title: 'Predecessor and successor', group: BS, blurb: 'Remember the last good value', file: B + '16-predecessor_and_successor_in_bst.cpp', fns: ['pair<int, int> predecessorSuccessor'], build: neighbours, check: positiveBst, inputs: [{ ...bstInput, value: SEVEN }, int('key', 'key', '65', 99, 0)],
    examples: treeEx(['key'], ['Key in the tree', SEVEN, '50'], ['No predecessor', SEVEN, '20'], ['No successor', SEVEN, '80'], ['Larger than everything', SEVEN, '99'], ['One node', '5', '5']) },
  { id: 'clone-graph', title: 'Clone a graph', group: 'Graphs', blurb: 'A map from each node to its copy', file: GR + '14-clone_graph.cpp', fns: ['Node* dfs', 'Node* cloneGraph'], build: cloneGraph, check: connected, inputs: [nInput('4', 6), edgesInput('1, 2; 2, 3; 3, 4; 4, 1', { max: 9 })],
    examples: ex(['n', 'edges'], ['Triangle', '3', '1, 2; 2, 3; 3, 1'], ['One node', '1', ''], ['A line', '4', '1, 2; 2, 3; 3, 4'], ['A star', '5', '1, 2; 1, 3; 1, 4; 1, 5']) },
  { id: 'number-of-islands', title: 'Number of islands', group: 'Grids', blurb: 'Count the searches that start', file: GR + '15-number_of_islands.cpp', fns: ['void sink', 'int numIslands'], build: islands, inputs: [gridInput('m', 'Grid', '1, 1, 0; 0, 1, 0; 1, 0, 1', [0, 1], { max: 6 })],
    examples: ex(['m'], ['A ring', '1, 1, 1; 1, 0, 1; 1, 1, 1'], ['Only water', '0, 0; 0, 0'], ['Corners do not touch', '1, 0, 1; 0, 1, 0; 1, 0, 1'], ['One long island', '1, 1, 1, 1; 0, 0, 0, 1; 1, 1, 1, 1']) },
  { id: 'bipartite-bfs', title: 'Is the graph bipartite? (BFS)', group: 'Graphs', blurb: 'Colours alternate by level', file: GR + '16-is_graph_bipartite_bfs.cpp', fns: ['bool isBipartite'], build: bipartite, check: ({ n, edges }: Args) => edgeRule(n, edges), inputs: [nInput('4'), edgesInput('0, 1; 1, 2; 2, 3; 3, 0')],
    examples: ex(['n', 'edges'], ['Triangle', '3', '0, 1; 1, 2; 2, 0'], ['Two components', '4', '0, 1; 2, 3'], ['Odd cycle of five', '5', '0, 1; 1, 2; 2, 3; 3, 4; 4, 0'], ['No edges', '3', '']) },
  { id: 'dp-max-sum-is', title: 'Maximum sum increasing subsequence', group: 'Dynamic programming: increasing subsequences', blurb: 'LIS with sums instead of lengths', file: D + '06-DP on LIS/08-maximum_sum_increasing_subsequence.cpp', fns: ['int maxSumIS'], build: maxSumIS, inputs: [ints('arr', 'nums', '1, 99, 2, 3, 98, 4, 5', { range: [1, 99] })],
    examples: ex(['arr'], ['A run at the end', '4, 1, 2, 3'], ['Falling', '10, 5, 4, 3'], ['One value', '7'], ['All equal', '6, 6, 6']) },
  { id: 'dp-egg-drop', title: 'Super egg drop', group: 'Dynamic programming: partitions', blurb: 'How many floors can m moves cover?', file: D + '07-MCM and Partition DP/07-super_egg_drop.cpp', fns: ['int superEggDrop'], build: eggDrop, check: fewMoves, inputs: [int('k', 'Eggs (k)', '2', 5), int('n', 'Floors (n)', '6', 100)],
    examples: ex(['k', 'n'], ['One egg', '1', '4'], ['Three eggs', '3', '14'], ['A hundred floors', '2', '100'], ['One floor', '3', '1']) },
  { id: 'dp-job-scheduling', title: 'Maximum profit in job scheduling', group: 'Dynamic programming', blurb: 'Take it or skip it, then jump ahead', file: D + '01-1D DP/06-maximum_profit_in_job_scheduling.cpp', fns: ['int jobScheduling(', 'int firstFrom'], build: jobs, check: jobRule,
    inputs: [ints('s', 'Start', '1, 2, 3, 3', time), ints('e', 'End', '3, 4, 5, 6', time), ints('p', 'Profit', '50, 10, 40, 70', { range: [1, 99], max: 7 })],
    examples: ex(['s', 'e', 'p'], ['All overlap', '1, 1, 1', '2, 3, 4', '5, 6, 4'], ['One long job wins', '1, 2, 4', '9, 4, 8', '90, 30, 40'], ['Back to back', '1, 3, 5', '3, 5, 7', '10, 20, 30'], ['One job', '2', '5', '8']) },
] satisfies Viz[];
