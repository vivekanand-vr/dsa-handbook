// Longest increasing subsequence and its relatives: each element looks back at everything it can extend.
import { type Args, out, plural, type Tones, type View, type Viz } from './core.ts';
import { csv, ex, line, map, paint, quote, Steps, upTo, words } from './shared.ts';

const D = 'Module 16-Dynamic Programming/06-DP on LIS/';
const G = 'Dynamic programming: increasing subsequences';

const lis = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const len: number[] = Array(n).fill(1);
  const from: number[] = Array(n).fill(-1);
  const view = (a: Tones = {}, l: Tones = {}, ptr = {}): View[] => [line('nums', arr, a, ptr), line('len: longest one that ends here', len, l)];
  r.add('vector<int> len(nums.size(), 1);', 'Every number alone is an increasing subsequence of length 1.', view());
  for (let i = 1; i < n; i++)
    for (let j = 0; j < i; j++) {
      const fits = arr[j] < arr[i];
      const old = len[i];
      if (fits && len[j] + 1 > old) [len[i], from[i]] = [len[j] + 1, j];
      r.add('if (nums[j] < nums[i]) len[i] = max(len[i], len[j] + 1);', !fits ? `${arr[j]} is not smaller than ${arr[i]}, so ${arr[i]} cannot follow it.` : `${arr[i]} can follow ${arr[j]}: ${len[j]} + 1 = ${len[j] + 1}. ${len[i] > old ? `Longer than ${old}.` : `Not longer than ${old}.`}`, view({ [i]: 'active', [j]: 'compare' }, { [j]: 'compare', [i]: len[i] > old ? 'change' : 'active' }, { j, i }), { i, j });
    }
  const top = Math.max(...len);
  const path: number[] = [];
  for (let i = len.indexOf(top); i >= 0; i = from[i]) path.unshift(i);
  return r.end('return *max_element(len.begin(), len.end());', `The largest entry is ${top}, for example ${csv(path.map((i) => arr[i]))}.`, view(paint(path, 'done'), { [path.at(-1)!]: 'done' }), top);
};

const printLis = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const len: number[] = Array(n).fill(1);
  const nxt: number[] = Array(n).fill(-1);
  const ans: number[] = [];
  const view = (a: Tones = {}, l: Tones = {}, ptr = {}): View[] => [line('arr', arr, a, ptr), line('len: longest one that starts here', len, l), line('nxt: index of the next element', nxt, l), out('ans', ans)];
  r.add('vector<int> len(n, 1), nxt(n, -1);', 'Go from the back, so that each element knows how the best subsequence goes on. -1 means it ends here.', view());
  for (let i = n - 2; i >= 0; i--)
    for (let j = i + 1; j < n; j++) {
      const old = len[i];
      const better = arr[j] > arr[i] && len[j] + 1 > old;
      if (better) [len[i], nxt[i]] = [len[j] + 1, j];
      r.add(better ? 'nxt[i] = j;' : 'if (arr[j] > arr[i] && len[j] + 1 > len[i])', arr[j] <= arr[i] ? `${arr[j]} is not larger than ${arr[i]}, so it cannot come next.` : `${arr[j]} can come after ${arr[i]}: 1 + ${len[j]} = ${len[j] + 1}. ${better ? `Longer than ${old}, so go on at index ${j}.` : `Not longer than ${old}, so keep the earlier choice.`}`, view({ [i]: 'active', [j]: 'compare' }, { [j]: 'compare', [i]: better ? 'change' : 'active' }, { i, j }), { i, j });
    }
  let start = 0;
  for (let i = 0; i < n; i++) if (len[i] > len[start]) start = i;
  r.add('if (len[i] > len[start]) start = i;', `The longest one has length ${len[start]} and starts at index ${start}.`, view({ [start]: 'active' }, { [start]: 'active' }, { start }));
  const path: number[] = [];
  for (let i = start; i !== -1; i = nxt[i]) {
    path.push(i);
    ans.push(arr[i]);
    r.add('for (int i = start; i != -1; i = nxt[i])', `Take ${arr[i]}. ${nxt[i] < 0 ? 'It is the last one.' : `Next is index ${nxt[i]}.`}`, view({ ...paint(path, 'done'), [i]: 'active' }, { [i]: 'active' }, { i }), { i });
  }
  return r.end('return ans;', `The longest increasing subsequence is ${csv(ans)}.`, view(paint(path, 'done')), csv(ans));
};

const lisSearch = ({ arr }: Args) => {
  const r = new Steps();
  const tails: number[] = [];
  const view = (i: number, t: Tones = {}, ptr = {}): View[] => [line('nums', arr, { ...paint(upTo(Math.min(i, arr.length)), 'dim'), ...(i >= 0 && i < arr.length ? { [i]: 'active' } : {}) }), { ...line('tails: smallest end for each length', tails, t, ptr, upTo(tails.length, 1)), empty: 'empty' } as View];
  r.add('vector<int> tails;', 'For each length keep only the smallest number such a subsequence can end with. A small end is the easiest to extend.', view(-1));
  arr.forEach((x: number, i: number) => {
    const at = tails.findIndex((t) => t >= x);
    if (at < 0) {
      tails.push(x);
      r.add('if (it == tails.end()) tails.push_back(x);', tails.length === 1 ? `${x} starts the first subsequence.` : `${x} is larger than every end, so it makes the longest one longer: ${tails.length}.`, view(i, { [tails.length - 1]: 'change' }), { x, length: tails.length });
      return;
    }
    r.add('auto it = lower_bound(tails.begin(), tails.end(), x);', `Binary search: the first end that is not smaller than ${x} is ${tails[at]}.`, view(i, { [at]: 'compare' }, { it: at }), { x, length: tails.length });
    const old = tails[at];
    tails[at] = x;
    r.add('else *it = x;', old === x ? `${x} is there already. Nothing changes.` : `Length ${at + 1} can also end with ${x}, which is smaller than ${old}. The length does not grow.`, view(i, { [at]: 'change' }), { x, length: tails.length });
  });
  return r.end('return tails.size();', `The longest increasing subsequence has length ${tails.length}. The values in tails need not be such a subsequence.`, view(arr.length, paint(upTo(tails.length), 'done')), tails.length);
};

const divisible = ({ arr }: Args) => {
  const r = new Steps();
  const a = [...arr].sort((x: number, y: number) => x - y) as number[];
  const n = a.length;
  const len: number[] = Array(n).fill(1);
  const from = upTo(n);
  const ans: number[] = [];
  let last = 0;
  const view = (x: Tones = {}, l: Tones = {}, ptr = {}): View[] => [line('nums, sorted', a, x, ptr), line('len', len, l), line('from: index of the divisor before it', from, l)];
  r.add('sort(nums.begin(), nums.end());', 'After sorting it is enough that each number is divisible by the one before it in the chain. Then it is divisible by all of them.', view());
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      const old = len[i];
      const div = a[i] % a[j] === 0;
      const better = div && len[j] + 1 > old;
      if (better) [len[i], from[i]] = [len[j] + 1, j];
      r.add(better ? 'from[i] = j;' : 'if (nums[i] % nums[j] == 0 && len[j] + 1 > len[i])', !div ? `${a[i]} is not divisible by ${a[j]}.` : `${a[i]} is divisible by ${a[j]}: ${len[j]} + 1 = ${len[j] + 1}. ${better ? `Longer than ${old}.` : `Not longer than ${old}.`}`, view({ [i]: 'active', [j]: 'compare' }, { [j]: 'compare', [i]: better ? 'change' : 'active' }, { j, i }), { i, j, last });
    }
    if (len[i] > len[last]) last = i;
  }
  const path: number[] = [];
  for (let i = last; ; i = from[i]) {
    path.push(i);
    ans.unshift(a[i]);
    r.add(path.length > 1 ? 'ans.push_back(nums[last]);' : 'vector<int> ans = {nums[last]};', path.length > 1 ? `Follow from: ${a[i]} comes before it.` : `The longest chain has ${plural(len[i], 'number')} and ends with ${a[i]}.`, view({ ...paint(path, 'done'), [i]: 'active' }, { [i]: 'active' }), { last: i });
    if (from[i] === i) break;
  }
  return r.end('reverse(ans.begin(), ans.end());', `The largest divisible subset is ${csv(ans)}.`, view(paint(path, 'done')), csv(ans));
};
const differ = ({ arr }: Args) => (new Set(arr).size === arr.length ? null : 'Numbers: every value may be there only once.');

const chain = ({ list }: Args) => {
  const r = new Steps();
  const ws = words(list).sort((a, b) => a.length - b.length);
  const len = new Map<string, number>();
  const before = new Map<string, string>();
  let top = '';
  const view = (i: number, hot?: string): View[] => [line('words, shortest first', ws, { ...paint(upTo(Math.max(0, Math.min(i, ws.length))), 'dim'), ...(i >= 0 && i < ws.length ? { [i]: 'active' } : {}) }), map('chain: longest chain that ends with the word', [...len], hot)];
  r.add('sort(words.begin(), words.end()', 'In a chain, each word gets one more letter. So go through the words from short to long.', view(-1));
  ws.forEach((w, i) => {
    let best = 1;
    const cut = [...new Set([...w].map((_, k) => w.slice(0, k) + w.slice(k + 1)))];
    const hits = cut.filter((p) => len.has(p));
    for (const p of hits) {
      const l = len.get(p)! + 1;
      const better = l > best;
      if (better) (best = l, before.set(w, p));
      r.add('if (it != chain.end()) len = max(len, it->second + 1);', `Without one letter, ${quote(w)} is ${quote(p)}, which ends a chain of ${l - 1}. ${better ? `That makes ${l}.` : `Not longer than ${best}.`}`, view(i, p), { w, len: best });
    }
    len.set(w, best);
    if (!top || best > len.get(top)!) top = w;
    r.add('chain[w] = len;', `${hits.length ? '' : `No word comes out of ${quote(w)} by removing a letter. `}The longest chain that ends with ${quote(w)} has ${plural(best, 'word')}.`, view(i, w), { w, len: best, best: len.get(top)! });
  });
  const path = [top];
  while (before.has(path[0])) path.unshift(before.get(path[0])!);
  return r.end('return best;', `The longest chain has ${plural(path.length, 'word')}: ${path.join(' → ')}.`, view(ws.length, top), path.length);
};
const chainRule = ({ list }: Args) => {
  const w = words(list);
  return w.length > 8 ? 'Words: use at most 8.' : new Set(w).size < w.length ? 'Words: every word may be there only once.' : w.some((x) => x.length > 7) ? 'Words: use at most 7 letters in a word.' : null;
};

const bitonic = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const up: number[] = Array(n).fill(1);
  const down: number[] = Array(n).fill(1);
  const [pu, pd]: [number[], number[]] = [Array(n).fill(-1), Array(n).fill(-1)];
  let [best, peak] = [0, 0];
  const view = (a: Tones = {}, u: Tones = {}, d: Tones = {}): View[] => [line('arr', arr, a), line('up: longest rise that ends here', up, u), line('down: longest fall that starts here', down, d)];
  r.add('vector<int> up(n, 1), down(n, 1);', 'A bitonic subsequence rises to a peak and then falls. Work out both parts for every possible peak.', view());
  const pass = (i: number, js: number[], len: number[], prev: number[], isUp: boolean) => {
    for (const j of js) {
      const old = len[i];
      const fits = arr[j] < arr[i];
      if (fits && len[j] + 1 > old) [len[i], prev[i]] = [len[j] + 1, j];
      const t: Tones = { [j]: 'compare', [i]: len[i] > old ? 'change' : 'active' };
      r.add(isUp ? 'if (arr[j] < arr[i]) up[i] = max(up[i], up[j] + 1);' : 'if (arr[j] < arr[i]) down[i] = max(down[i], down[j] + 1);', !fits ? `${arr[j]} is not smaller than ${arr[i]}.` : `${arr[j]} is smaller than ${arr[i]} and ${isUp ? 'comes before' : 'comes after'} it: ${len[j]} + 1 = ${len[j] + 1}. ${len[i] > old ? `Longer than ${old}.` : `Not longer than ${old}.`}`, view({ [i]: 'active', [j]: 'compare' }, isUp ? t : {}, isUp ? {} : t), { i, j });
    }
  };
  for (let i = 0; i < n; i++) pass(i, upTo(i), up, pu, true);
  for (let i = n - 1; i >= 0; i--) {
    pass(i, upTo(n - 1 - i, i + 1).reverse(), down, pd, false);
    const v = up[i] + down[i] - 1;
    const better = v > best;
    if (better) [best, peak] = [v, i];
    r.add('best = max(best, up[i] + down[i] - 1);', `${arr[i]} as the peak: ${up[i]} + ${down[i]} - 1 = ${v}, because the peak is in both parts. ${better ? 'The best so far.' : `Not more than ${best}.`}`, view({ [i]: 'mark' }, { [i]: 'mark' }, { [i]: 'mark' }), { i, best });
  }
  const path = [peak];
  while (pu[path[0]] >= 0) path.unshift(pu[path[0]]);
  while (pd[path.at(-1)!] >= 0) path.push(pd[path.at(-1)!]);
  return r.end('return best;', `The longest one has length ${best}: ${csv(path.map((i) => arr[i]))}, with its peak at ${arr[peak]}.`, view({ ...paint(path, 'done'), [peak]: 'mark' }), best);
};

const countLis = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const len: number[] = Array(n).fill(1);
  const cnt: number[] = Array(n).fill(1);
  let [longest, total] = [0, 0];
  const view = (a: Tones = {}, l: Tones = {}, c: Tones = {}): View[] => [line('nums', arr, a), line('len: longest one that ends here', len, l), line('cnt: how many of that length', cnt, c)];
  r.add('vector<int> len(n, 1), cnt(n, 1);', 'Keep two values for each number: the length of the longest subsequence that ends there, and how many have that length.', view());
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      const a: Tones = { [i]: 'active', [j]: 'compare' };
      if (arr[j] >= arr[i]) {
        r.add('if (nums[j] >= nums[i]) continue;', `${arr[i]} cannot follow ${arr[j]}.`, view(a), { i, j, longest, total });
      } else if (len[j] + 1 > len[i]) {
        len[i] = len[j] + 1;
        cnt[i] = cnt[j];
        r.add('cnt[i] = cnt[j];', `Following ${arr[j]} gives length ${len[i]}, longer than before. Start counting again with the ${cnt[j]} of ${arr[j]}.`, view(a, { [i]: 'change', [j]: 'compare' }, { [i]: 'change', [j]: 'compare' }), { i, j, longest, total });
      } else if (len[j] + 1 === len[i]) {
        cnt[i] += cnt[j];
        r.add('cnt[i] += cnt[j];', `Following ${arr[j]} gives the same length ${len[i]}. Add its ${cnt[j]}: ${cnt[i]}.`, view(a, { [i]: 'compare', [j]: 'compare' }, { [i]: 'change', [j]: 'compare' }), { i, j, longest, total });
      } else r.add('} else if (len[j] + 1 == len[i]) {', `Following ${arr[j]} gives only length ${len[j] + 1}. Ignore it.`, view(a, { [i]: 'compare', [j]: 'compare' }), { i, j, longest, total });
    }
    const fresh = len[i] > longest;
    if (fresh) [longest, total] = [len[i], 0];
    if (len[i] === longest) total += cnt[i];
    r.add(fresh ? 'if (len[i] > longest) longest = len[i], total = 0;' : 'if (len[i] == longest) total += cnt[i];', fresh ? `${arr[i]} is done. Length ${longest} is a new record, so the total starts again at ${total}.` : len[i] === longest ? `${arr[i]} is done. It reaches the record length ${longest} too: the total is ${total}.` : `${arr[i]} is done. Its length ${len[i]} is below the record ${longest}.`, view({ [i]: 'mark' }, { [i]: 'mark' }, { [i]: 'mark' }), { i, longest, total });
  }
  const on = paint(upTo(n).filter((i) => len[i] === longest), 'done');
  return r.end('return total;', `The longest length is ${longest}. Adding up the counts there gives ${total}.`, view(on, on, on), total);
};

const nums = (value: string, more = {}) => ({ key: 'arr', label: 'Numbers', kind: 'ints' as const, value, min: 1, max: 8, range: [-99, 99] as [number, number], ...more });
const usual = ex(['arr'], ['Falling', '9, 7, 5, 3'], ['Rising', '1, 2, 3, 4, 5'], ['All equal', '7, 7, 7, 7'], ['One number', '4']);
export default [
  { id: 'dp-lis', title: 'Longest increasing subsequence', group: G, blurb: 'Which earlier number can it follow?', file: D + '01-longest_increasing_subsequence.cpp', fns: ['int lengthOfLIS'], build: lis, inputs: [nums('10, 9, 2, 5, 3, 7, 99, 18')], examples: usual },
  { id: 'dp-print-lis', title: 'Print the longest increasing subsequence', group: G, blurb: 'Remember who comes next', file: D + '02-print_longest_increasing_subsequence.cpp', fns: ['vector<int> longestIncreasingSubsequence'], build: printLis, inputs: [nums('5, 11, 1, 2, 9, 3, 10')], examples: usual },
  { id: 'dp-lis-binary-search', title: 'Longest increasing subsequence, binary search', group: G, blurb: 'The smallest end for each length', file: D + '03-longest_increasing_subsequence_binary_search.cpp', fns: ['int lengthOfLIS'], build: lisSearch, inputs: [nums('10, 9, 2, 5, 3, 7, 99, 18', { max: 12 })], examples: usual },
  { id: 'dp-divisible-subset', title: 'Largest divisible subset', group: G, blurb: 'Sort, then chain the divisors', file: D + '04-largest_divisible_subset.cpp', fns: ['vector<int> largestDivisibleSubset'], build: divisible, check: differ, inputs: [nums('1, 16, 7, 8, 4', { range: [1, 999] })], examples: ex(['arr'], ['Only primes', '7, 5, 3, 11'], ['Powers of two', '8, 1, 4, 2'], ['Two chains', '4, 9, 3, 18, 8, 2'], ['One number', '6']) },
  { id: 'dp-string-chain', title: 'Longest string chain', group: G, blurb: 'Remove a letter, look it up', file: D + '05-longest_string_chain.cpp', fns: ['int longestStrChain'], build: chain, check: chainRule, inputs: [{ key: 'list', label: 'Words', kind: 'text', value: 'a b ba bca bda bdca', max: 60, pattern: /^[a-z]+([\s,]+[a-z]+)*$/, hint: 'words in small letters, separated by spaces' }], examples: ex(['list'], ['No chain', 'cat dog bird'], ['Order must stay', 'ab ba abc'], ['One word', 'sun'], ['Two routes', 'xbc pcxbcf xb cxbc pcxbc']) },
  { id: 'dp-bitonic', title: 'Longest bitonic subsequence', group: G, blurb: 'Up to a peak, then down', file: D + '06-longest_bitonic_subsequence.cpp', fns: ['int longestBitonicSubsequence'], build: bitonic, inputs: [nums('1, 11, 2, 10, 4, 5, 2, 1')], examples: usual },
  { id: 'dp-count-lis', title: 'Number of longest increasing subsequences', group: G, blurb: 'Carry a count next to each length', file: D + '07-number_of_longest_increasing_subsequences.cpp', fns: ['int findNumberOfLIS'], build: countLis, inputs: [nums('1, 3, 5, 4, 7')], examples: usual },
] satisfies Viz[];
