// Tries: words that share a beginning share the nodes for it. Numbers work the same way, bit by bit.
import { type Args, binary, ones, out, plural, type Tones, type TreeNode, type Val, type View, type Viz, width } from './core.ts';
import { csv, ex, line, map, paint, quote, Steps, upTo, words } from './shared.ts';

const T = 'Module 17-Tries/01-Theory/';
const P = 'Module 17-Tries/02-Problems/';
const G = 'Tries';

/** A trie that draws itself. All frames share one node list, so the tree keeps its layout while it grows. */
class Trie {
  nodes: TreeNode[] = [{ id: 0, v: '•', parent: null }];
  kids: Record<string, number>[] = [{}];
  end: number[] = [0];
  pass: number[] = [0];
  has(cur: number, c: Val) {
    return this.kids[cur][c];
  }
  add(cur: number, c: Val) {
    const id = this.nodes.length;
    this.nodes.push({ id, v: c, parent: cur });
    this.kids.push({});
    this.end.push(0);
    this.pass.push(0);
    return (this.kids[cur][c] = id);
  }
  view(label: string, tones: Tones = {}, badge?: (i: number) => Val | undefined): View {
    const n = this.nodes.length;
    const badges = badge && Object.fromEntries(upTo(n).flatMap((i): [number, Val][] => (badge(i) === undefined ? [] : [[i, badge(i)!]])));
    return { k: 'tree', label, nodes: this.nodes, shown: n, tones, badges };
  }
}
/** The nodes from the root to a node. */
const pathTo = (t: Trie, id: number) => {
  const p: number[] = [];
  for (let i: Val | null = id; i !== null; i = t.nodes[i as number].parent) p.unshift(i as number);
  return p;
};
const trail = (t: Trie, cur: number, tone: Tones[string] = 'active'): Tones => ({ ...paint(pathTo(t, cur), 'mark'), [cur]: tone });

const opsOf = (s: string) => s.split(',').map((o) => o.trim().split(/\s+/)).filter((o) => o[0]);
const ENDS = 'the trie (end = a word stops here)';
/** Follows or creates the letters of a word, one frame per letter. `step` moves on to the child, `create` makes a missing one. */
const insert = (r: Steps, t: Trie, w: string, step: string, view: (tones: Tones) => View[], visit: ((cur: number) => void) | undefined, create: string) => {
  let cur = 0;
  for (const c of w) {
    const old = t.has(cur, c);
    cur = old ?? t.add(cur, c);
    visit?.(cur);
    const fresh = old === undefined;
    r.add(fresh ? create : step, `insert(${w}): ${fresh ? `there is no child ${c} yet. Create it and go there.` : `the child ${c} is there already. Follow it.`}`, view(trail(t, cur, fresh ? 'change' : 'active')), { word: w, c });
  }
  return cur;
};
/** Follows a word without creating anything. Returns the last node, or -1. */
const walk = (r: Steps, t: Trie, call: string, w: string, view: (tones: Tones) => View[], lines: { miss: string; step: string }) => {
  let cur = 0;
  for (const c of w) {
    const next = t.has(cur, c);
    if (next === undefined) {
      r.add(lines.miss, `${call}: there is no child ${c} here, so nothing stored begins like this.`, view(trail(t, cur, 'compare')), { c });
      return -1;
    }
    cur = next;
    r.add(lines.step, `${call}: follow ${c}.`, view(trail(t, cur)), { c });
  }
  return cur;
};
const ends = (t: Trie, tones: Tones): Tones => ({ ...paint(upTo(t.nodes.length).filter((i) => t.end[i]), 'done'), ...tones });

const basic = ({ ops }: Args) => {
  const r = new Steps();
  const t = new Trie();
  const got: string[] = [];
  const view = (x: Tones = {}): View[] => [t.view(ENDS, ends(t, x), (i) => (t.end[i] ? 'end' : undefined)), out('returned', got)];
  r.add('Trie() { root = new TrieNode(); }', 'Only the root exists. It has 26 empty links, one per letter. Each node below it stands for one letter, and a path from the root spells a word.', view());
  for (const [op, w] of opsOf(ops)) {
    if (op === 'insert') {
      const cur = insert(r, t, w, 'node = node->getKey(c);', view, undefined, 'node->putKey(c, new TrieNode());');
      t.end[cur] = 1;
      r.add('node->setEnd();', `insert(${w}): mark this node. Without the mark, ${quote(w)} would only be the beginning of something.`, view(trail(t, cur, 'change')), { word: w });
      continue;
    }
    const call = `${op === 'search' ? 'search' : 'startsWith'}(${w})`;
    const nth = op === 'search' ? '' : '@2';
    const cur = walk(r, t, call, w, view, { miss: `return false;${nth}`, step: `node = node->getKey(c);${op === 'search' ? '@2' : '@3'}` });
    const ok = cur >= 0 && (op === 'starts' || !!t.end[cur]);
    got.push(String(ok));
    r.add(cur < 0 ? `return false;${nth}` : op === 'starts' ? 'return true;' : 'return node->isEnd();', cur < 0 ? `${call}: the path breaks off, so false.` : op === 'starts' ? `${call}: the whole path exists, so true.` : ok ? `${call}: the path exists and a word stops here, so true.` : `${call}: the path exists, but no word stops here, so false.`, view(cur < 0 ? {} : trail(t, cur, ok ? 'done' : 'compare')), { returned: ok });
  }
  return r.end('class Trie {', got.length ? `All calls are done. They returned ${csv(got)}.` : 'All words are stored. Nothing was asked.', view(), got.length ? csv(got) : 'none');
};

const counting = ({ ops }: Args) => {
  const r = new Steps();
  const t = new Trie();
  const got: number[] = [];
  const view = (x: Tones = {}): View[] => [t.view('the trie (passing through / ending here)', ends(t, x), (i) => (i ? `${t.pass[i]} / ${t.end[i]}` : undefined)), out('returned', got)];
  r.add('Trie() { root = new TrieNode(); }', 'Each node counts the words that pass through it (cntPrefix) and the words that end there (cntEndWith).', view());
  for (const [op, w] of opsOf(ops)) {
    if (op === 'insert') {
      const cur = insert(r, t, w, 'node->increasePrefix();', view, (i) => t.pass[i]++, 'node->putKey(c, new TrieNode());');
      t.end[cur]++;
      r.add('node->increaseEnd();', `insert(${w}): one more word ends here, ${t.end[cur]} now.`, view(trail(t, cur, 'change')), { word: w });
    } else if (op === 'erase') {
      const cur = walk(r, t, `erase(${w}) checks countWordsEqualTo(${w})`, w, view, { miss: 'return 0;', step: 'node = node->getKey(c);@2' });
      if (cur < 0 || !t.end[cur]) {
        r.add('if (countWordsEqualTo(word) == 0) return;', `erase(${w}): this word is not stored. Change nothing, or the counts of other words would be wrong.`, view(cur < 0 ? {} : trail(t, cur, 'compare')), { word: w });
        continue;
      }
      const p = pathTo(t, cur).slice(1);
      for (const i of p) t.pass[i]--;
      r.add('node->reducePrefix();', `erase(${w}): it is stored, so one word less passes through each node on the path.`, view(paint(p, 'change')), { word: w });
      t.end[cur]--;
      r.add('node->deleteEnd();', `erase(${w}): and one word less ends here, ${t.end[cur]} now.`, view(trail(t, cur, 'change')), { word: w });
    } else {
      const call = op === 'count' ? `countWordsEqualTo(${w})` : `countWordsStartingWith(${w})`;
      const cur = walk(r, t, call, w, view, op === 'count' ? { miss: 'return 0;', step: 'node = node->getKey(c);@2' } : { miss: 'return 0;@2', step: 'node = node->getKey(c);@3' });
      const v = cur < 0 ? 0 : op === 'count' ? t.end[cur] : t.pass[cur];
      got.push(v);
      r.add(cur < 0 ? (op === 'count' ? 'return 0;' : 'return 0;@2') : op === 'count' ? 'return node->getEnd();' : 'return node->getPrefix();', `${call}: ${cur < 0 ? 'the path breaks off, so 0' : `${v === 1 ? '1 word' : `${v} words`} ${op === 'count' ? 'end' : 'pass'}${v === 1 ? 's' : ''} ${op === 'count' ? 'here' : 'through this node'}`}.`, view(cur < 0 ? {} : trail(t, cur, 'done')), { returned: v });
    }
  }
  return r.end('class Trie {', got.length ? `All calls are done. They returned ${csv(got)}.` : 'All calls are done. Nothing was asked.', view(), got.length ? csv(got) : 'none');
};

const complete = ({ list }: Args) => {
  const r = new Steps();
  const t = new Trie();
  const ws = words(list);
  let best = '';
  const view = (x: Tones = {}, i = -1): View[] => [line('words', ws, i < 0 ? {} : { [i]: 'active' }), t.view(ENDS, ends(t, x), (n) => (t.end[n] ? 'end' : undefined))];
  r.add('Trie trie;', 'Find the longest word whose beginnings are all in the list too. First store every word.', view());
  ws.forEach((w, i) => {
    const cur = insert(r, t, w, 'node = node->getKey(c);', (x) => view(x, i), undefined, 'node->putKey(c, new TrieNode());');
    t.end[cur] = 1;
    r.add('node->setEnd();', `insert(${w}): a word ends here.`, view(trail(t, cur, 'change'), i), { word: w });
  });
  ws.forEach((w, i) => {
    if (!(w.length > best.length || (w.length === best.length && w < best))) {
      r.add('bool better = w.size() > best.size()', `${quote(w)} would not beat ${quote(best)}: it is ${w.length < best.length ? 'shorter' : 'not earlier in the alphabet'}.`, view({}, i), { word: w, best });
      return;
    }
    let cur = 0;
    for (const [k, c] of [...w].entries()) {
      cur = t.has(cur, c)!;
      if (t.end[cur]) continue;
      r.add('if (!node->isEnd()) return false;', `${quote(w)}: its beginning ${quote(w.slice(0, k + 1))} is not in the list.`, view(trail(t, cur, 'compare'), i), { word: w, best });
      return;
    }
    best = w;
    r.add('if (better && trie.allPrefixesExist(w)) best = w;', `${quote(w)}: every node on its path is marked, so all its beginnings are words. The best so far.`, view(trail(t, cur, 'change'), i), { word: w, best });
  });
  if (!best) return r.end('return best.empty() ? "None" : best;', 'No word has all its beginnings in the list: None.', view(), 'None');
  let cur = 0;
  for (const c of best) cur = t.has(cur, c)!;
  return r.end('return best.empty() ? "None" : best;', `The longest one is ${quote(best)}.`, view(paint(pathTo(t, cur), 'mark'), ws.indexOf(best)), best);
};
const fewWords = ({ list }: Args) => (words(list).length > 8 ? 'Words: use at most 8.' : words(list).some((w) => w.length > 7) ? 'Words: use at most 7 letters in a word.' : null);

const substrings = ({ s }: Args) => {
  const r = new Steps();
  const t = new Trie();
  const n = s.length;
  const view = (i: number, j: number, x: Tones = {}): View[] => [line('s', [...s], i < 0 ? {} : { ...paint(upTo(Math.max(0, j - i), i), 'mark'), [j]: 'active' }), t.view('the trie of all substrings', x)];
  r.add('TrieNode* root = new TrieNode();', 'Every substring is the beginning of a suffix. So put all suffixes into a trie: each node is one distinct substring.', view(-1, -1), { nodes: 1 });
  for (let i = 0; i < n; i++) {
    let cur = 0;
    for (let j = i; j < n; j++) {
      const old = t.has(cur, s[j]);
      cur = old ?? t.add(cur, s[j]);
      r.add(old === undefined ? 'count++;' : 'node = node->getKey(s[j]);', old === undefined ? `${quote(s.slice(i, j + 1))} is new: add a node. There are ${t.nodes.length} now.` : `${quote(s.slice(i, j + 1))} was seen before: follow the node that is there.`, view(i, j, trail(t, cur, old === undefined ? 'change' : 'active')), { i, j, nodes: t.nodes.length });
    }
  }
  const all = t.nodes.length;
  return r.end('return count + 1;', `${all - 1} nodes were created below the root, one for each distinct non-empty substring. Add 1 for the empty one, which the root stands for: ${all}.`, view(-1, -1, paint(upTo(all), 'done')), all);
};

// ---------- numbers ----------

const BITS = 'the trie of bits, highest bit first';
/** Puts a number into the trie, one frame for the whole path. */
const store = (r: Steps, t: Trie, x: number, w: number, view: (x: Tones) => View[]) => {
  let cur = 0;
  let made = 0;
  for (let i = w - 1; i >= 0; i--) {
    const b = (x >> i) & 1;
    if (t.has(cur, b) === undefined) made++;
    cur = t.has(cur, b) ?? t.add(cur, b);
  }
  r.add(made ? 'node->putKey(b, new TrieNode());' : 'node = node->getKey(b);', `insert(${x}): follow its bits ${x.toString(2).padStart(w, '0')}. ${made ? `${plural(made, 'node')} had to be created.` : 'The whole path exists already.'}`, view(trail(t, cur, 'change')), { x });
};
/** Looks for the best partner of x, one frame per bit. */
const search = (r: Steps, t: Trie, x: number, w: number, view: (x: Tones, more: View[]) => View[]) => {
  let [cur, best] = [0, 0];
  for (let i = w - 1; i >= 0; i--) {
    const b = (x >> i) & 1;
    const other = t.has(cur, 1 - b);
    if (other !== undefined) best |= 1 << i;
    cur = other ?? t.has(cur, b)!;
    r.add(other !== undefined ? 'best |= 1 << i;' : 'node = node->getKey(b);@2', other !== undefined ? `Bit ${i} of ${x} is ${b}, and there is a child ${1 - b}. Go there: this bit of the XOR is 1, so best = ${best}.` : `Bit ${i} of ${x} is ${b}, but there is no child ${1 - b}. Follow ${b}: this bit of the XOR is 0.`, view(trail(t, cur, other !== undefined ? 'change' : 'compare'), [binary(`x = ${x}`, x, w, { [w - 1 - i]: 'active' }), binary('best', best, w, ones(best, w, 'done'))]), { x, i, best });
  }
  return best;
};
const TOP = (w: number) => `The code looks at 31 bits. Here all numbers fit into ${w}, and the bits above are 0 for every one of them, so they are left out.`;

const maxXor = ({ arr }: Args) => {
  const r = new Steps();
  const t = new Trie();
  const w = width(...arr);
  let best = 0;
  const view = (x: Tones = {}, i = -1, more: View[] = []): View[] => [line('nums', arr, i < 0 ? {} : { [i]: 'active' }), t.view(BITS, x), ...more];
  r.add('BitTrie trie;', TOP(w), view(), { best });
  arr.forEach((x: number, i: number) => store(r, t, x, w, (y) => view(y, i)));
  arr.forEach((x: number, i: number) => {
    const v = search(r, t, x, w, (y, more) => view(y, i, more));
    const old = best;
    best = Math.max(best, v);
    r.add('for (int x : nums) best = max(best, trie.maxXor(x));', `The best partner of ${x} is ${x ^ v}: ${x} XOR ${x ^ v} = ${v}. ${v > old ? 'The largest so far.' : `Not more than ${old}.`}`, view({}, i), { x, best });
  });
  const i = (arr as number[]).findIndex((x) => arr.includes(x ^ best));
  return r.end('return best;@2', `The largest XOR is ${best}, from ${arr[i]} and ${arr[i] ^ best}.`, [line('nums', arr, { [i]: 'done', [arr.lastIndexOf(arr[i] ^ best)]: 'done' })], best);
};

const xorQueries = ({ arr, qs }: Args) => {
  const r = new Steps();
  const t = new Trie();
  const nums = [...arr].sort((a: number, b: number) => a - b) as number[];
  const w = width(...nums, ...qs.map((q: number[]) => q[0]));
  const order = upTo(qs.length).sort((a, b) => qs[a][1] - qs[b][1]);
  const ans: Val[] = qs.map(() => '');
  let next = 0;
  const view = (x: Tones = {}, q = -1, more: View[] = []): View[] => [line('nums, sorted', nums, paint(upTo(next), 'done')), map('queries (number: x, limit m → answer)', qs.map(([a, m]: number[], i: number) => [i, `${a}, ${m} → ${ans[i] === '' ? '?' : ans[i]}`]), q < 0 ? undefined : q), t.view(BITS, x), ...more];
  r.add('sort(order.begin(), order.end()', `Answer the queries in order of their limit m. Then the trie only ever grows, and holds exactly the numbers that are allowed. ${TOP(w)}`, view());
  for (const q of order) {
    const [x, m] = qs[q];
    r.add('int x = queries[q][0], m = queries[q][1];', `Query ${q}: the best XOR of ${x} with a number of at most ${m}.`, view({}, q), { q, x, m });
    while (next < nums.length && nums[next] <= m) {
      next++;
      store(r, t, nums[next - 1], w, (y) => view(y, q));
    }
    if (!next) {
      ans[q] = -1;
      r.add('if (next > 0) ans[q] = trie.maxXor(x);', `No number is ${m} or less, so the trie is empty: the answer stays -1.`, view({}, q), { q, x, m });
      continue;
    }
    const v = search(r, t, x, w, (y, more) => view(y, q, more));
    ans[q] = v;
    r.add('if (next > 0) ans[q] = trie.maxXor(x);', `The best partner of ${x} is ${x ^ v}. Query ${q} gives ${v}.`, view({}, q), { q, x, m });
  }
  return r.end('return ans;', `The answers in the order of the queries: ${csv(ans)}.`, view(), csv(ans));
};

const calls = (names: string, value: string, hint: string) => ({ key: 'ops', label: 'Operations', kind: 'text' as const, value, max: 160, pattern: new RegExp(`^(${names}) [a-z]{1,6}(\\s*,\\s*(${names}) [a-z]{1,6})*$`), hint });
const fewOps = ({ ops }: Args) => (opsOf(ops).length > 10 ? 'Operations: use at most 10.' : null);
const nums = (value: string) => ({ key: 'arr', label: 'Numbers', kind: 'ints' as const, value, min: 1, max: 7, range: [0, 63] as [number, number] });
export default [
  { id: 'trie', title: 'Implement a trie', group: G, blurb: 'Words with a shared beginning share a path', file: T + '01-implement_trie.cpp', fns: ['class TrieNode', 'class Trie {'], build: basic, check: fewOps, inputs: [calls('insert|search|starts', 'insert apple, search apple, search app, starts app, insert app, search app', 'use insert, search or starts with a word, separated by commas')], examples: ex(['ops'], ['Empty trie', 'search a, starts b'], ['Branches', 'insert car, insert cat, insert dog, starts ca, search ca'], ['The same word twice', 'insert bee, insert bee, search bee'], ['Too long', 'insert to, search top, starts top']) },
  { id: 'trie-ii', title: 'Implement a trie II', group: G, blurb: 'Count words on every node, and erase', file: P + '01-implement_trie_II.cpp', fns: ['class TrieNode', 'class Trie {'], build: counting, check: fewOps, inputs: [calls('insert|count|prefix|erase', 'insert app, insert app, insert apple, count app, prefix app, erase app, count app, prefix app', 'use insert, count, prefix or erase with a word, separated by commas')], examples: ex(['ops'], ['Erase a word that is not there', 'insert apple, erase app, prefix app'], ['Empty trie', 'count a, prefix a'], ['Erase the last copy', 'insert sun, erase sun, count sun, prefix s'], ['Two branches', 'insert tea, insert ten, insert to, prefix te, prefix t, count te']) },
  { id: 'trie-all-prefixes', title: 'Longest word with all prefixes', group: G, blurb: 'Every node on the path must be a word', file: P + '02-longest_string_with_all_prefixes.cpp', fns: ['class TrieNode', 'class Trie {', 'string completeString'], build: complete, check: fewWords, inputs: [{ key: 'list', label: 'Words', kind: 'text', value: 'n ni nin ninj ninja ninga', max: 60, pattern: /^[a-z]+([\s,]+[a-z]+)*$/, hint: 'words in small letters, separated by spaces' }], examples: ex(['list'], ['None', 'ab bc'], ['A tie', 'a b ab bc'], ['A gap', 'g go good'], ['One letter', 'x']) },
  { id: 'trie-distinct-substrings', title: 'Number of distinct substrings', group: G, blurb: 'One node for each substring', file: P + '03-number_of_distinct_substrings.cpp', fns: ['class TrieNode', 'int countDistinctSubstrings'], build: substrings, inputs: [{ key: 's', label: 's', kind: 'text', value: 'abab', max: 6, pattern: /^[a-z]+$/, hint: 'use small letters only' }], examples: ex(['s'], ['All equal', 'aaaa'], ['All different', 'abcd'], ['One letter', 'z'], ['A repeated middle', 'banana']) },
  { id: 'trie-max-xor', title: 'Maximum XOR of two numbers', group: G, blurb: 'Take the opposite bit if it exists', file: P + '04-maximum_xor_of_two_numbers.cpp', fns: ['class TrieNode', 'class BitTrie', 'int findMaximumXOR'], build: maxXor, inputs: [nums('3, 10, 5, 25, 2, 8')], examples: ex(['arr'], ['One number', '7'], ['Equal numbers', '4, 4, 4'], ['Two numbers', '8, 1'], ['Neighbours', '12, 13, 14, 15']) },
  { id: 'trie-xor-queries', title: 'Maximum XOR with an element from an array', group: G, blurb: 'Sort the queries, let the trie grow', file: P + '05-maximum_xor_with_element_from_array.cpp', fns: ['class TrieNode', 'class BitTrie', 'vector<int> maximizeXor'], build: xorQueries, inputs: [nums('0, 1, 2, 3, 4'), { key: 'qs', label: 'Queries (x, limit m)', kind: 'rows', value: '3, 1; 1, 3; 5, 6', min: 1, max: 5, cols: [2, 2], range: [0, 63] }], examples: ex(['arr', 'qs'], ['Nothing allowed', '5, 9', '3, 4; 7, 2'], ['Limits out of order', '5, 2, 4, 6', '12, 4; 8, 1; 6, 3'], ['One of each', '10', '5, 10'], ['Equal numbers', '7, 7, 7', '7, 7; 0, 9']) },
] satisfies Viz[];
