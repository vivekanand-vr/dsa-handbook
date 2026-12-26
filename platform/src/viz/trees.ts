import { type Args, type BinNode, cells, type Example, out, Rec, treeFrom, type TreeNode, type Tones, type Val, type View, type Viz } from './core.ts';
import { ex } from './shared.ts';

const T = 'Module 13-Binary Trees/01-Traversals/';
const B = 'Module 14-Binary Search Trees/';
const treeInput = { key: 'level', label: 'Tree, level by level', kind: 'tree' as const, value: '1, 2, 3, 4, 5, null, 6, null, null, 7', min: 1, max: 20 };
export const bstInput = { key: 'level', label: 'BST, level by level', kind: 'tree' as const, value: '50, 30, 70, 20, 40, 60, 80', min: 1, max: 20 };

const dfs = (kind: 'pre' | 'in' | 'post') => ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const result: Val[] = [];
  const done: Tones = {};
  const path: BinNode[] = [];
  const view = (extra: Tones = {}): View[] => [
    { k: 'tree', nodes, tones: { ...Object.fromEntries(path.map((p) => [p.id, 'mark'])), ...done, ...extra } },
    { k: 'stack', label: 'call stack', items: path.map((p) => `collect(${p.v})`) },
    out('result', result),
  ];
  const order = { pre: 'the node first, then left, then right', in: 'left, then the node, then right', post: 'left, then right, then the node' }[kind];
  r.add('void collect', `The rule for every node: ${order}.`, view());
  const visit = (n: BinNode) => {
    result.push(n.v);
    done[n.id] = 'done';
    r.add('result.push_back', { pre: `Record ${n.v} before going into its subtrees.`, in: `The left side of ${n.v} is finished. Record ${n.v}.`, post: `Both sides of ${n.v} are finished. Record ${n.v}.` }[kind], view({ [n.id]: 'change' }));
  };
  const go = (n: BinNode) => {
    path.push(n);
    r.add('void collect', `Enter node ${n.v}.`, view({ [n.id]: 'active' }));
    if (kind === 'pre') visit(n);
    const side = (c: BinNode | null, name: 'left' | 'right') => {
      if (c) {
        r.add(`collect(node->${name}, result)`, `Go ${name} from ${n.v} to ${c.v}.`, view({ [n.id]: 'active', [c.id]: 'compare' }));
        go(c);
      }
    };
    side(n.l, 'left');
    if (kind === 'in') visit(n);
    side(n.r, 'right');
    if (kind === 'post') visit(n);
    path.pop();
  };
  go(root);
  r.add('void collect', `The first call returns. Result: ${result.join(', ')}.`, view(), { ans: result.join(', ') });
  return r.frames;
};

const levelOrder = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const q = [root];
  const done: Tones = {};
  const res: string[] = [];
  const view = (extra: Tones = {}, cur: Val[] = []): View[] => [
    { k: 'tree', nodes, tones: { ...Object.fromEntries(q.map((x) => [x.id, 'mark'])), ...done, ...extra } },
    { k: 'queue', label: 'q', items: q.map((x) => x.v), ends: ['front', 'back'] },
    out('level', cur),
    out('result', res),
  ];
  r.add('q.push(root)', 'Start with the root in the queue.', view());
  while (q.length) {
    const size = q.length;
    const cur: Val[] = [];
    r.add('int levelSize = q.size()', `The queue holds exactly this level: ${size} node${size > 1 ? 's' : ''}.`, view(), { levelSize: size });
    for (let i = 0; i < size; i++) {
      const n = q.shift()!;
      cur.push(n.v);
      done[n.id] = 'done';
      r.add('level.push_back(node->val)', `Take ${n.v} from the front and add it to this level.`, view({ [n.id]: 'active' }, cur), { levelSize: size, i });
      for (const [c, side] of [[n.l, 'left'], [n.r, 'right']] as const) {
        if (!c) continue;
        q.push(c);
        r.add(`if (node->${side}) q.push`, `Queue its ${side} child, ${c.v}, for the next level.`, view({ [n.id]: 'active', [c.id]: 'change' }, cur), { levelSize: size, i });
      }
    }
    res.push(`[${cur.join(', ')}]`);
    r.add('result.push_back(level)', `Level ${res.length} is complete.`, view());
  }
  r.add('return result', 'The queue is empty: every level has been read from left to right.', view(), { ans: res.join(' ') });
  return r.frames;
};

const bstSearch = ({ level, val }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  let c: BinNode | null = root;
  const seen: Tones = {};
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...seen, ...extra }, ptr: { curr: c?.id ?? null } }];
  r.add('TreeNode* curr = root', `Start at the root and look for ${val}.`, view({ [root.id]: 'active' }), { val });
  while (c && c.v !== val) {
    const left: boolean = val < c.v;
    const from: BinNode = c;
    r.add('while (curr != nullptr && curr->val != val)', `${val} ${left ? '<' : '>'} ${c.v}, so it can only be in the ${left ? 'left' : 'right'} subtree.`, view({ [c.id]: 'active' }), { val });
    const skip = left ? c.r : c.l;
    const fade = (n: BinNode | null) => {
      if (!n) return;
      seen[n.id] = 'dim';
      fade(n.l);
      fade(n.r);
    };
    fade(skip);
    seen[c.id] = 'mark';
    c = left ? c.l : c.r;
    r.add('curr = (val < curr->val)', c ? `Move to ${c.v}. The whole other side of ${from.v} is out of play.` : `${from.v} has no ${left ? 'left' : 'right'} child. The path falls off the tree.`, view(c ? { [c.id]: 'active' } : {}), { val });
  }
  r.add('return curr', c ? `Found ${val}.` : `curr is nullptr: ${val} is not in the tree.`, view(c ? { [c.id]: 'done' } : {}), { val });
  return r.frames;
};

const bstInsert = ({ level, val }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const old = nodes.length;
  const path: BinNode[] = [];
  let shown = old;
  const view = (extra: Tones = {}): View[] => [
    { k: 'tree', nodes, shown, tones: { ...Object.fromEntries(path.map((p) => [p.id, 'mark'])), ...extra } },
    { k: 'stack', label: 'call stack', items: path.map((p) => `insert(${p.v})`) },
  ];
  r.add('TreeNode* insertIntoBST', `Insert ${val}. Walk down as if searching for it.`, view(), { val });
  const go = (n: BinNode) => {
    path.push(n);
    const left = val < n.v;
    const c = left ? n.l : n.r;
    r.add('if (val < root->val)', `${val} ${left ? '<' : '≥'} ${n.v}: go ${left ? 'left' : 'right'}.`, view({ [n.id]: 'active' }), { val });
    if (c) go(c);
    else {
      nodes.push({ id: old, v: val, parent: n.id, side: left ? 'l' : 'r' });
      r.add('if (!root) return new TreeNode(val)', `${n.v} has no ${left ? 'left' : 'right'} child. This empty spot is where ${val} belongs.`, view({ [n.id]: 'active' }), { val });
      shown = old + 1;
      r.add(left ? 'root->left = insertIntoBST' : 'root->right = insertIntoBST', `Link the new node ${val} under ${n.v}.`, view({ [n.id]: 'active', [old]: 'change' }), { val });
    }
    path.pop();
  };
  go(root);
  r.add('return root', 'Each call hands its own node back, so every other link stays as it was.', view({ [old]: 'done' }), { val });
  return r.frames;
};

const heap = ({ arr, k }: Args) => {
  const r = new Rec();
  const h: { id: number; v: number }[] = [];
  const tree = (): TreeNode[] => h.map((x, i) => ({ id: x.id, v: x.v, slot: i, parent: i ? h[(i - 1) >> 1].id : null }));
  const view = (i: number, tones: Tones = {}): View[] => [{ k: 'array', label: 'nums', cells: cells(arr), tones: { ...Object.fromEntries(arr.map((_: number, q: number) => [q, 'dim']).slice(0, Math.max(0, i))), ...(i >= 0 && i < arr.length ? { [i]: 'active' } : {}) } }, { k: 'tree', label: 'minHeap', nodes: tree(), tones }];
  r.add('priority_queue<int', `Keep only the ${k} largest values seen so far, with the smallest of them on top.`, view(-1), { k, size: 0 });
  arr.forEach((x: number, i: number) => {
    h.push({ id: i, v: x });
    let p = h.length - 1;
    r.add('minHeap.push(x)', `Push ${x} into the next free spot.`, view(i, { [i]: 'change' }), { k, size: h.length });
    while (p && h[(p - 1) >> 1].v > h[p].v) {
      const up = (p - 1) >> 1;
      const parent = h[up];
      [h[p], h[up]] = [h[up], h[p]];
      p = up;
      r.add('minHeap.push(x)', `${x} is smaller than its parent ${parent.v}, so they trade places.`, view(i, { [i]: 'change', [parent.id]: 'compare' }), { k, size: h.length });
    }
    if (h.length > k) {
      const top = h[0];
      r.add('if ((int)minHeap.size() > k)', `Now there are ${h.length} values. The top, ${top.v}, cannot be among the ${k} largest.`, view(i, { [top.id]: 'active' }), { k, size: h.length });
      const last = h.pop()!;
      h[0] = last;
      p = 0;
      r.add('minHeap.pop()', `Remove ${top.v} and move the last value, ${last.v}, to the top.`, view(i, { [last.id]: 'change' }), { k, size: h.length });
      for (;;) {
        const kids = [2 * p + 1, 2 * p + 2].filter((c) => c < h.length);
        const c = kids.sort((a, b) => h[a].v - h[b].v)[0];
        if (c === undefined || h[c].v >= h[p].v) break;
        const kid = h[c];
        [h[p], h[c]] = [h[c], h[p]];
        p = c;
        r.add('minHeap.pop()', `${last.v} is larger than its smallest child ${kid.v}, so it sinks one level.`, view(i, { [last.id]: 'change', [kid.id]: 'compare' }), { k, size: h.length });
      }
    }
  });
  r.add('return minHeap.top()', `The heap holds the ${k} largest values. The smallest of those, ${h[0].v}, is number ${k} from the top.`, view(arr.length, { [h[0].id]: 'done' }), { k, size: h.length, ans: h[0].v });
  return r.frames;
};

const subsetSums = ({ arr }: Args) => {
  const r = new Rec();
  const nodes: TreeNode[] = [];
  const done: Tones = {};
  const res: number[] = [];
  const badges: Record<string, Val> = {};
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes, shown: nodes.length, tones: { ...done, ...extra } }, out('res', res)];
  const go = (sum: number, ind: number, parent: number | null) => {
    const id = nodes.length;
    nodes.push({ id, v: sum, parent });
    badges[id] = ind;
    const leaf = ind === arr.length;
    if (leaf) {
      res.push(sum);
      done[id] = 'done';
      r.add('res.push_back(sum)', `No values are left to decide on. Record the sum ${sum}.`, view({ [id]: 'change' }), { ind, sum });
      return;
    }
    r.add('int n = arr.size()', `Sum so far is ${sum}. Decide on arr[${ind}] = ${arr[ind]}.`, view({ [id]: 'active' }), { ind, sum });
    r.add('solve(arr, sum + arr[ind], ind + 1, res)', `Take ${arr[ind]}: the sum becomes ${sum + arr[ind]}.`, view({ [id]: 'active' }), { ind, sum });
    go(sum + arr[ind], ind + 1, id);
    r.add('solve(arr, sum, ind + 1, res)', `Back at sum ${sum}. Now skip ${arr[ind]}: the sum stays ${sum}.`, view({ [id]: 'active' }), { ind, sum });
    go(sum, ind + 1, id);
    done[id] = 'mark';
  };
  go(0, 0, null);
  r.add('void solve', `All ${res.length} leaves are recorded: one sum for every subset.`, view(), { ans: res.join(', ') });
  return r.frames;
};

const parens = ({ n }: Args) => {
  const r = new Rec();
  const nodes: TreeNode[] = [];
  const done: Tones = {};
  const ans: string[] = [];
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes, shown: nodes.length, tones: { ...done, ...extra } }, out('ans', ans)];
  const go = (open: number, close: number, cur: string, parent: number | null) => {
    const id = nodes.length;
    nodes.push({ id, v: cur || 'start', parent });
    if (cur.length === 2 * n) {
      ans.push(cur);
      done[id] = 'done';
      r.add('ans.push_back(curr)', `${cur} has ${n} pair${n > 1 ? 's' : ''}. Record it.`, view({ [id]: 'change' }), { open, close });
      return;
    }
    if (open < n) {
      r.add("curr.push_back('(')", `${open} of ${n} opened, so '(' is allowed.`, view({ [id]: 'active' }), { open, close });
      go(open + 1, close, cur + '(', id);
    }
    if (close < open) {
      r.add("curr.push_back(')')", `${open} open, ${close} closed, so ')' is allowed.`, view({ [id]: 'active' }), { open, close });
      go(open, close + 1, cur + ')', id);
    }
    done[id] = 'mark';
  };
  go(0, 0, '', null);
  r.add('void solve', `Every branch is explored: ${ans.length} valid string${ans.length > 1 ? 's' : ''}. No invalid one was ever built.`, view(), { ans: ans.join(', ') });
  return r.frames;
};

export const isBst = ({ level }: Args) => {
  const ok = (n: BinNode | null, lo: number, hi: number): boolean => !n || (n.v >= lo && n.v < hi && ok(n.l, lo, n.v) && ok(n.r, n.v, hi));
  return ok(treeFrom(level).root, -Infinity, Infinity) ? null : 'BST: smaller values must be on the left of each node and larger ones on the right.';
};

const bstEg = (...list: string[][]): Example[] => list.map(([label, val, level]) => ({ label, set: { val, ...(level && { level }) } as Record<string, string> }));

export default [
  { id: 'preorder', title: 'Preorder traversal', group: 'Trees', blurb: 'Node, left, right', file: T + '02-preorder_traversal.cpp', fns: ['void collect'], build: dfs('pre'), inputs: [treeInput], examples: [{ label: 'Full tree', set: { level: '1, 2, 3, 4, 5, 6, 7' } }, { label: 'Only left children', set: { level: '1, 2, null, 3, null, 4' } }, { label: 'One node', set: { level: '7' } }] },
  { id: 'inorder', title: 'Inorder traversal', group: 'Trees', blurb: 'Left, node, right', file: T + '03-inorder_traversal.cpp', fns: ['void collect'], build: dfs('in'), inputs: [treeInput], examples: [{ label: 'Full tree', set: { level: '1, 2, 3, 4, 5, 6, 7' } }, { label: 'Only left children', set: { level: '1, 2, null, 3, null, 4' } }, { label: 'One node', set: { level: '7' } }] },
  { id: 'postorder', title: 'Postorder traversal', group: 'Trees', blurb: 'Left, right, node', file: T + '04-postorder_traversal.cpp', fns: ['void collect'], build: dfs('post'), inputs: [treeInput], examples: [{ label: 'Full tree', set: { level: '1, 2, 3, 4, 5, 6, 7' } }, { label: 'Only left children', set: { level: '1, 2, null, 3, null, 4' } }, { label: 'One node', set: { level: '7' } }] },
  { id: 'level-order', title: 'Level order traversal', group: 'Trees', blurb: 'One level at a time with a queue', file: T + '08-level_order_traversal.cpp', fns: ['vector<vector<int>> levelOrder'], build: levelOrder, inputs: [treeInput], examples: [{ label: 'Full tree', set: { level: '1, 2, 3, 4, 5, 6, 7' } }, { label: 'Only left children', set: { level: '1, 2, null, 3, null, 4' } }, { label: 'One node', set: { level: '7' } }] },
  { id: 'bst-search', title: 'Search a BST', group: 'Binary search trees', blurb: 'Drop one subtree per step', file: B + '01-Concepts/01-search_in_a_bst.cpp', fns: ['TreeNode* searchBST'], build: bstSearch, check: isBst, inputs: [bstInput, { key: 'val', label: 'Value to find', kind: 'int', value: '60', min: -99, max: 99 }], examples: bstEg(['Not in the tree', '65'], ['The root', '50'], ['A leaf on the left', '20'], ['Smaller than everything', '5'], ['One long path', '4', '1, null, 2, null, 3, null, 4, null, 5']) },
  { id: 'bst-insert', title: 'Insert into a BST', group: 'Binary search trees', blurb: 'Walk down to the empty spot', file: B + '02-Medium/03-insert_into_bst.cpp', fns: ['TreeNode* insertIntoBST'], build: bstInsert, check: isBst, inputs: [bstInput, { key: 'val', label: 'Value to insert', kind: 'int', value: '65', min: -99, max: 99 }], examples: bstEg(['New smallest', '5'], ['New largest', '95'], ['Equal value goes right', '40'], ['Into the middle', '45'], ['One long path', '6', '1, null, 2, null, 3, null, 4, null, 5'], ['Next to a single node', '3', '8']) },
  { id: 'heap', title: 'Heap of the K largest', group: 'Heaps', blurb: 'Push, sift up, pop, sink down', file: 'Module 11-Heaps/02-Medium/01-kth_largest_number_in_array.cpp', fns: ['int findKthLargest'], build: heap, check: ({ arr, k }) => (k <= arr.length ? null : 'k: must not be larger than the array.'), inputs: [{ key: 'arr', label: 'Array', kind: 'ints', value: '3, 9, 1, 7, 5, 8, 2, 6', min: 1, max: 12 }, { key: 'k', label: 'k', kind: 'int', value: '4', min: 1, max: 12 }], examples: ex(['arr', 'k'], ['The maximum', '4, 9, 2, 7', '1'], ['The minimum', '4, 9, 2, 7', '4'], ['Duplicates', '5, 5, 3, 5, 1', '2'], ['One value', '8', '1']) },
  { id: 'subset-sums', title: 'Take or skip', group: 'Recursion', blurb: 'The recursion tree of all subset sums', file: 'Module 07-Recursion/02-Subsequences Pattern/07-subset_sum.cpp', fns: ['void solve'], build: subsetSums, inputs: [{ key: 'arr', label: 'Array', kind: 'ints', value: '5, 2, 1', min: 1, max: 4 }], examples: [{ label: 'Two values', set: { arr: '3, 4' } }, { label: 'Repeats', set: { arr: '1, 1, 2' } }, { label: 'One value', set: { arr: '9' } }] },
  { id: 'parentheses', title: 'Generate parentheses', group: 'Recursion', blurb: 'Only ever build valid prefixes', file: 'Module 07-Recursion/02-Subsequences Pattern/02-generate_all_valid_parenthesis.cpp', fns: ['void solve'], build: parens, inputs: [{ key: 'n', label: 'Pairs', kind: 'int', value: '3', min: 1, max: 4 }], examples: [{ label: 'One pair', set: { n: '1' } }, { label: 'Two pairs', set: { n: '2' } }, { label: 'Four pairs', set: { n: '4' } }] },
] satisfies Viz[];
