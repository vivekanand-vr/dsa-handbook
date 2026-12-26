// Dynamic programming on subsequences: every number, coin or item is either skipped or taken.
import { type Args, plural, type Tones, type Val, type View, type Viz } from './core.ts';
import { blank, csv, ex, grid, inf, line, map, Steps, tint, upTo, xy } from './shared.ts';

const D = 'Module 16-Dynamic Programming/03-DP on Subsequences/';
const G = 'Dynamic programming: subsets and knapsacks';
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/**
 * One table for all of these problems. Row i may use the first i items, column t is the target.
 * bool: can it be done · count: in how many ways · max, min: how well.
 */
type Plan = {
  kind: 'bool' | 'count' | 'max' | 'min';
  /** how much of the target each item uses */
  use: number[];
  /** what it is worth, for max */
  worth?: number[];
  target: number;
  /** an item may be taken again, so taking it stays in the same row */
  again?: boolean;
  /** first column the C++ loop fills; column 0 is set beforehand if this is 1 */
  first?: 0 | 1;
  /** the first row already holds item 0 */
  short?: boolean;
  item: string;
  at: { start: string; skip: string; take: string };
  start: string;
  label: string;
};
const show = (v: number | boolean): Val => (v === true ? 'T' : v === false ? 'F' : inf(v));

const table = (r: Steps, p: Plan) => {
  const { kind, use, worth, target, item } = p;
  const shift = p.short ? 0 : 1;
  const n = use.length;
  const R = n + shift;
  const first = p.first ?? 0;
  const none = { bool: false, count: 0, max: 0, min: Infinity }[kind];
  const zero = { bool: true, count: 1, max: 0, min: 0 }[kind];
  const val: (number | boolean | null)[][] = upTo(R).map((i) => upTo(target + 1).map((t) => (t === 0 && (first || !i) ? zero : i ? null : p.short && t === use[0] ? true : none)));
  const heads: Val[] = [...(p.short ? [] : ['none']), ...use.map((x) => (p.short ? x : `+${x}`))];
  const view = (i = -1, t: Tones = {}): View[] => [
    line(worth ? `${item}s: how much they take` : `${item}s`, use, { ...(i > 0 ? Object.fromEntries(upTo(i).map((k) => [k, 'dim'])) : {}), ...(i >= 0 ? { [i]: 'active' } : {}) } as Tones),
    ...(worth ? [line('what they are worth', worth, i >= 0 ? { [i]: 'active' } : {})] : []),
    grid(p.label, val.map((x) => x.map((v) => (v === null ? '' : show(v)))), { ...(kind === 'bool' ? tint(val.map((x) => x.map((v) => (v === true ? 1 : 0))), (v) => !!v && 'mark') : {}), ...t }, heads, upTo(target + 1)),
  ];
  r.add(p.at.start, p.start, view());
  for (let i = 1; i < R; i++) {
    const k = i - shift;
    const x = use[k];
    for (let t = first; t <= target; t++) {
      const skip = val[i - 1][t] as number | boolean;
      const from = p.again ? i : i - 1;
      const fits = x <= t;
      const rest = fits ? (val[from][t - x] as number | boolean) : null;
      let v: number | boolean = skip;
      let why: string;
      const w = worth?.[k] ?? 1;
      const plain = `Without ${x}${kind === 'count' ? '' : ':'} `;
      if (rest === null) {
        v = skip;
        why = `${x} is more than ${t}, so it cannot be used. Copy ${show(skip)} from above.`;
      } else if (kind === 'bool') {
        v = (skip as boolean) || (rest as boolean);
        why = skip ? `${t} can already be made without ${x}.` : rest ? `Take ${x}: the rest, ${t - x}, can be made. So ${t} can be made too.` : `${t} cannot be made without ${x}, and neither can the rest ${t - x}. No.`;
      } else if (kind === 'count') {
        v = (skip as number) + (rest as number);
        why = `${plain}there ${skip === 1 ? 'is 1 way' : `are ${skip} ways`}. With it, ${t - x} is left: ${plural(rest as number, 'way')}. Together ${v}.`;
      } else {
        const take = (rest as number) + w;
        v = kind === 'max' ? Math.max(skip as number, take) : Math.min(skip as number, take);
        why = `${plain}${show(skip)}. With it: ${w} + ${show(rest)} = ${show(take)}. The ${kind === 'max' ? 'larger' : 'smaller'} is ${show(v)}.`;
      }
      val[i][t] = v;
      r.add(rest === null ? p.at.skip : p.at.take, `Target ${t}: ${why}`, view(k, { [xy(i - 1, t)]: 'compare', ...(rest === null ? {} : { [xy(from, t - x)]: 'compare' }), [xy(i, t)]: 'change' }), { [item]: x, target: t });
    }
  }
  /** Which items reach the value in (row, t), read backwards. */
  const taken = (t: number) => {
    const got: number[] = [];
    const path: Tones = {};
    let i = R - 1;
    while (t > 0 || i > 0) {
      path[xy(i, t)] = 'done';
      if (i > 0 && val[i - 1][t] === val[i][t]) i--;
      else if (i < shift || (p.short && !i && t !== use[0]) || t === 0) break;
      else {
        got.push(i - shift);
        t -= use[i - shift];
        if (!p.again) i--;
        if (i < 0) break;
      }
    }
    return { got: got.reverse(), path };
  };
  const last = val[R - 1] as (number | boolean)[];
  return { last, view, taken, answer: last[target], corner: { [xy(R - 1, target)]: 'done' } as Tones, bottom: R - 1 };
};
const plus = (a: number[]) => a.join(' + ');

const TAB = 'dp[i][t] = dp[i - 1][t] || (arr[i] <= t && dp[i - 1][t - arr[i]]);';
const subsetSum = ({ arr, k }: Args) => {
  const r = new Steps();
  const t = table(r, { kind: 'bool', use: arr, target: k, first: 1, short: true, item: 'number', label: 'dp: can the numbers so far make this sum?', at: { start: 'if (arr[0] <= k) dp[0][arr[0]] = true;', skip: TAB, take: TAB }, start: `The sum 0 needs no numbers, so column 0 is true. With only ${arr[0]}, the sum ${arr[0]} is possible as well.` });
  const pick = t.answer ? t.taken(k).got.map((i) => arr[i]) : [];
  return r.end('return dp[n - 1][k];', t.answer ? (pick.length ? `${plus(pick)} = ${k}: true.` : 'The empty subset has sum 0: true.') : `No subset has sum ${k}: false.`, t.view(-1, t.corner), t.answer as boolean);
};

const partition = ({ arr }: Args) => {
  const r = new Steps();
  const total = sum(arr);
  if (total % 2) return r.add('int n = nums.size()', `The numbers add up to ${total}. Each half would need ${total} / 2.`, [line('nums', arr)], { total }), r.end('if (total % 2) return false;', `${total} is odd, so two equal halves are impossible: false.`, [line('nums', arr)], false, { total });
  const line1 = '|| (nums[i - 1] <= t && dp[i - 1][t - nums[i - 1]]);';
  const t = table(r, { kind: 'bool', use: arr, target: total / 2, first: 1, item: 'number', label: 'dp: can the first numbers make this sum?', at: { start: 'dp[i][0] = true;', skip: line1, take: line1 }, start: `The total is ${total}. If one part adds up to ${total / 2}, the rest does too. So look for a subset with sum ${total / 2}.` });
  const got = t.answer ? t.taken(total / 2).got : [];
  return r.end('return dp[n][target];', t.answer ? `${plus(got.map((i) => arr[i])) || '0'} = ${total / 2}, and the other numbers make ${total / 2} too: true.` : `No subset has sum ${total / 2}: false.`, [line('nums', arr, Object.fromEntries(got.map((i) => [i, 'done']))), ...t.view(-1, t.corner).slice(1)], t.answer as boolean, { total });
};

const minDiff = ({ arr }: Args) => {
  const r = new Steps();
  const total = sum(arr);
  const half = Math.floor(total / 2);
  const at = 'dp[i][t] = dp[i - 1][t] || (arr[i - 1] <= t && dp[i - 1][t - arr[i - 1]]);';
  const t = table(r, { kind: 'bool', use: arr, target: half, item: 'number', label: 'dp: can the first numbers make this sum?', at: { start: 'dp[0][0] = true;', skip: at, take: at }, start: `The total is ${total}. The smaller part has at most half of it, ${half}. The closer it gets to that, the smaller the difference.` });
  let s = half;
  while (!t.last[s]) {
    r.add('while (!dp[n][s]) s--;', `A part with sum ${s} is not possible. Try one less.`, t.view(-1, { [xy(t.bottom, s)]: 'compare' }), { total, s });
    s--;
  }
  const got = t.taken(s).got;
  return r.end('return total - 2 * s;', `The best possible sum is ${s}. The other part has ${total - s}, so the difference is ${total - 2 * s}.`, [line('arr', arr, Object.fromEntries(got.map((i) => [i, 'done']))), ...t.view(-1, { [xy(t.bottom, s)]: 'done' }).slice(1)], total - 2 * s, { total, s });
};

const meetInMiddle = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length / 2;
  const total = sum(arr);
  const L: number[][] = upTo(n + 1).map(() => []);
  const R: number[][] = upTo(n + 1).map(() => []);
  const lists = (a?: number, b?: number): View[] => [map('L: sums from the left half, by how many were taken', L.map((x, i) => [i, x.join(' ') || '–']), a), map('R: the same for the right half', R.map((x, i) => [i, x.join(' ') || '–']), b)];
  const nums = (m: number): View => line('nums', arr, Object.fromEntries(upTo(2 * n).flatMap((i) => ((m >> (i % n)) & 1 ? [[i, i < n ? 'active' : 'compare']] : []))) as Tones);
  r.add('vector<vector<int>> L(n + 1), R(n + 1);', `Split ${2 * n} numbers into two halves of ${n}. Each half has only ${2 ** n} subsets, few enough to list.`, [nums(0), ...lists()], { total });
  for (let mask = 0; mask < 1 << n; mask++) {
    const on = upTo(n).filter((i) => (mask >> i) & 1);
    const [a, b] = [sum(on.map((i) => arr[i])), sum(on.map((i) => arr[n + i]))];
    L[on.length].push(a);
    R[on.length].push(b);
    r.add('L[taken].push_back(left);', `Take ${on.length ? `position${on.length > 1 ? 's' : ''} ${csv(on)}` : 'nothing'} in each half: the sums are ${a} on the left and ${b} on the right.`, [nums(mask), ...lists(on.length, on.length)], { total, mask });
  }
  for (const x of R) x.sort((p, q) => p - q);
  r.add('for (auto& list : R) sort(list.begin(), list.end());', 'Sort the lists of the right half, so that a binary search can find the best partner.', lists(), { total });
  let top = Infinity;
  for (let k = 0; k <= n; k++) {
    const list = R[n - k];
    for (const a of L[k]) {
      const it = list.findIndex((b) => 2 * (a + b) >= total);
      const pos = it < 0 ? list.length : it;
      const tries = [pos, pos - 1].filter((i) => i >= 0 && i < list.length);
      const diffs = tries.map((i) => Math.abs(total - 2 * (a + list[i])));
      const old = top;
      top = Math.min(top, ...diffs);
      r.add('if (it != list.begin()) best = min(best, abs(total - 2 * (a + *prev(it))));', `${k} from the left with sum ${a}, ${n - k} from the right. The partners closest to half the total are ${tries.map((i) => list[i]).join(' and ')}: difference ${diffs.join(' and ')}. ${top < old ? 'That is the best so far.' : `Not better than ${top}.`}`, [lists(k)[0], line(`R[${n - k}]`, list, Object.fromEntries(tries.map((i) => [i, 'compare'])) as Tones)], { total, k, a, best: top });
    }
  }
  return r.end('return best;', `The smallest difference between two parts of ${plural(n, 'number')} each is ${top}.`, lists(), top, { total });
};

const COUNT = { start: 'dp[0][0] = 1;', skip: 'dp[i][t] = dp[i - 1][t];', take: 'dp[i][t] = (dp[i][t] + dp[i - 1][t - arr[i - 1]]) % MOD;' };
const countSubsets = ({ arr, k }: Args) => {
  const r = new Steps();
  const t = table(r, { kind: 'count', use: arr, target: k, item: 'number', label: 'dp: subsets of the first numbers with this sum', at: COUNT, start: 'With no numbers there is one subset, the empty one, and its sum is 0.' });
  return r.end('return dp[n][k];', `${plural(t.answer as number, 'subset')} ${t.answer === 1 ? 'has' : 'have'} sum ${k}.`, t.view(-1, t.corner), t.answer as number);
};

const partitionDiff = ({ arr, d }: Args) => {
  const r = new Steps();
  const total = sum(arr);
  const nums = [line('arr', arr)];
  r.add('int total = accumulate(arr.begin(), arr.end(), 0);', `Two parts with sums s1 and s2: s1 + s2 = ${total} and s1 - s2 = ${d}. So s2 must be (${total} - ${d}) / 2.`, nums, { total, d });
  if (total < d || (total - d) % 2) return r.end('if (target < 0) return 0;', total < d ? `The difference cannot be larger than the total ${total}: 0 ways.` : `${total} - ${d} is odd, so s2 would not be a whole number: 0 ways.`, nums, 0, { total, d });
  const target = (total - d) / 2;
  const t = table(r, { kind: 'count', use: arr, target, item: 'number', label: 'dp: subsets of the first numbers with this sum', at: COUNT, start: `Now count the subsets with sum ${target}. The empty subset has sum 0.` });
  return r.end('return dp[n][target];', `${plural(t.answer as number, 'subset')} with sum ${target}, so there ${t.answer === 1 ? 'is 1 way' : `are ${t.answer} ways`} to split.`, t.view(-1, t.corner), t.answer as number, { total, d });
};

const targetSum = ({ arr, target }: Args) => {
  const r = new Steps();
  const total = sum(arr);
  const nums = [line('nums', arr)];
  r.add('int total = accumulate(nums.begin(), nums.end(), 0);', `Give each number a plus or a minus. If the minus numbers add up to m, the result is ${total} - 2m. It must be ${target}.`, nums, { total, target });
  if (Math.abs(target) > total || (total - target) % 2) return r.end('if (m < 0) return 0;', Math.abs(target) > total ? `${target} is out of reach: the results go from ${-total} to ${total}. 0 ways.` : `${total} - ${target < 0 ? `(${target})` : target} is odd, so m would not be a whole number: 0 ways.`, nums, 0, { total, target });
  const m = (total - target) / 2;
  const at = 'dp[i][t] = dp[i - 1][t] + (nums[i - 1] <= t ? dp[i - 1][t - nums[i - 1]] : 0);';
  const t = table(r, { kind: 'count', use: arr, target: m, item: 'number', label: 'dp: choices of minus numbers with this sum', at: { start: 'dp[0][0] = 1;', skip: at, take: at }, start: `So m = ${m}. Count the subsets with sum ${m}: those numbers get the minus.` });
  return r.end('return dp[n][m];', `There ${t.answer === 1 ? 'is 1 way' : `are ${t.answer} ways`} to reach ${target}.`, t.view(-1, t.corner), t.answer as number, { total, target });
};

const knapsack = (again: boolean) => ({ wt, val, W }: Args) => {
  const r = new Steps();
  const t = table(r, { kind: 'max', use: wt, worth: val, target: W, again, item: 'item', label: 'dp: best value for each capacity', at: { start: 'vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));', skip: 'dp[i][w] = dp[i - 1][w];', take: again ? 'dp[i][w] = max(dp[i][w], val[i - 1] + dp[i][w - wt[i - 1]]);' : 'dp[i][w] = max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]]);' }, start: again ? 'Every item may be taken as often as you like. So after taking one, stay in the same row.' : 'Every item can be taken once. So after taking one, look at the row above, where it is not used yet.' });
  const { got, path } = t.taken(W);
  return r.end('return dp[n][W];', got.length ? `The best value is ${t.answer}: take the item${got.length > 1 ? 's' : ''} of weight ${got.map((i) => wt[i]).join(', ')}.` : `Nothing fits into capacity ${W}: value 0.`, t.view(-1, path), t.answer as number);
};
const pairRule = ({ wt, val }: Args) => (wt.length === val.length ? null : 'Weights and values: use the same number of each.');

const coinMin = ({ arr, amount }: Args) => {
  const r = new Steps();
  const t = table(r, { kind: 'min', use: arr, target: amount, again: true, first: 1, item: 'coin', label: 'dp: fewest coins for each amount', at: { start: 'dp[i][0] = 0;', skip: 'dp[i][t] = dp[i - 1][t];', take: 'dp[i][t] = min(dp[i][t], 1 + dp[i][t - coins[i - 1]]);' }, start: 'Amount 0 needs no coins. Without any kind of coin, every other amount is impossible: ∞.' });
  if (t.answer === Infinity) return r.end('return dp[n][amount] >= INF ? -1 : dp[n][amount];', `These coins cannot make ${amount}: -1.`, t.view(-1, t.corner), -1);
  const { got, path } = t.taken(amount);
  return r.end('return dp[n][amount] >= INF ? -1 : dp[n][amount];', got.length ? `${plus(got.map((i) => arr[i]))} = ${amount}: ${plural(got.length, 'coin')}.` : 'Amount 0 needs 0 coins.', t.view(-1, path), t.answer as number);
};
const coinWays = ({ arr, amount }: Args) => {
  const r = new Steps();
  const at = 'dp[i][t] = dp[i - 1][t] + (coins[i - 1] <= t ? dp[i][t - coins[i - 1]] : 0);';
  const t = table(r, { kind: 'count', use: arr, target: amount, again: true, first: 1, item: 'coin', label: 'dp: ways to make each amount', at: { start: 'dp[i][0] = 1;', skip: at, take: at }, start: 'There is one way to make amount 0: use no coins. A coin may be used again, so after taking it stay in the same row.' });
  return r.end('return dp[n][amount];', `There ${t.answer === 1 ? 'is 1 way' : `are ${t.answer} ways`} to make ${amount}. The order of the coins does not count.`, t.view(-1, t.corner), t.answer as number);
};

const rod = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const t = table(r, { kind: 'max', use: upTo(n, 1), worth: arr, target: n, again: true, first: 1, item: 'length', label: 'dp: best price for each rod', at: { start: 'vector<vector<int>> dp(n + 1, vector<int>(n + 1, 0));', skip: 'dp[len][rod] = dp[len - 1][rod];', take: 'dp[len][rod] = max(dp[len][rod], price[len - 1] + dp[len][rod - len]);' }, start: `A rod of length ${n} can be cut into pieces. Each length can be cut more than once, so this is a knapsack with unlimited items.` });
  const { got, path } = t.taken(n);
  return r.end('return dp[n][n];', got.length ? `The best price is ${t.answer}, for ${got.length > 1 ? `pieces of length ${got.map((i) => i + 1).join(', ')}` : 'the whole rod'}.` : 'Every price is 0, so the rod is worth 0.', t.view(-1, path), t.answer as number);
};

const nums = (value: string, more = {}) => ({ key: 'arr', label: 'Numbers', kind: 'ints' as const, value, min: 1, max: 6, range: [0, 20] as [number, number], ...more });
const int = (key: string, label: string, value: string, max: number, min = 0) => ({ key, label, kind: 'int' as const, value, min, max });
const small = (max: number) => ({ arr }: Args) => (sum(arr) <= max ? null : `Numbers: the total may be at most ${max}, so the table fits on the page.`);
const pos = { range: [1, 20] as [number, number] };
const sack = (w: string, v: string, W: string) => [{ ...nums(w, pos), key: 'wt', label: 'Weights' }, { ...nums(v, { range: [0, 99] }), key: 'val', label: 'Values' }, int('W', 'Capacity (W)', W, 12, 1)];
export default [
  { id: 'dp-subset-sum', title: 'Subset sum equal to target', group: G, blurb: 'Skip it or take it, sum by sum', file: D + '01-subset_sum_equal_to_target.cpp', fns: ['bool subsetSumTab'], build: subsetSum, inputs: [nums('1, 2, 3, 4', pos), int('k', 'Target (k)', '7', 12)], examples: ex(['arr', 'k'], ['Out of reach', '2, 3, 1', '9'], ['Only even numbers', '2, 4, 6', '7'], ['Target 0', '3, 5', '0'], ['One number', '5', '5']) },
  { id: 'dp-partition-equal', title: 'Partition into equal sums', group: G, blurb: 'Look for half of the total', file: D + '02-partition_equal_subset_sum.cpp', fns: ['bool canPartitionTab'], build: partition, check: small(26), inputs: [nums('1, 5, 11, 5', pos)], examples: ex(['arr'], ['Odd total', '1, 2, 4'], ['Even total, no split', '1, 2, 5'], ['Two equal numbers', '4, 4'], ['One number', '6']) },
  { id: 'dp-min-difference', title: 'Minimum subset sum difference', group: G, blurb: 'Get as close to half as possible', file: D + '03-min_subset_sum_difference.cpp', fns: ['int minDifferenceTab'], build: minDiff, check: small(27), inputs: [nums('1, 6, 11, 5')], examples: ex(['arr'], ['A perfect split', '3, 1, 2'], ['One number', '7'], ['One large number', '1, 2, 15'], ['With a zero', '0, 4, 6']) },
  { id: 'dp-min-difference-ii', title: 'Minimum difference, two equal halves', group: G, blurb: 'List both halves, then match them', file: D + '03-min_subset_sum_difference_II.cpp', fns: ['int minimumDifference'], build: meetInMiddle, check: ({ arr }) => (arr.length % 2 ? 'Numbers: enter an even number of values.' : null), inputs: [nums('3, 9, 7, 3', { min: 2, range: [-50, 50] })], examples: ex(['arr'], ['Two numbers', '-36, 36'], ['Negative values', '2, -1, 0, 4, -2, -9'], ['A perfect split', '1, 4, 2, 3'], ['All equal', '5, 5, 5, 5']) },
  { id: 'dp-count-subsets', title: 'Count subsets with sum k', group: G, blurb: 'Ways without plus ways with', file: D + '04-count_subsets_with_sum_k.cpp', fns: ['int perfectSumTab'], build: countSubsets, inputs: [nums('5, 2, 3, 10, 6, 8'), int('k', 'Sum (k)', '10', 12)], examples: ex(['arr', 'k'], ['Zeros double the ways', '0, 0, 1', '1'], ['Sum 0', '2, 3', '0'], ['No subset', '5, 7', '4'], ['Equal numbers', '1, 1, 1, 1', '2']) },
  { id: 'dp-count-partitions', title: 'Count partitions with a given difference', group: G, blurb: 'The difference fixes one sum', file: D + '05-count_partitions_with_given_difference.cpp', fns: ['int targetSum', 'int countPartitionsTab'], build: partitionDiff, check: small(26), inputs: [nums('5, 2, 6, 4'), int('d', 'Difference (d)', '3', 30)], examples: ex(['arr', 'd'], ['Odd', '1, 2, 3', '1'], ['Too large', '1, 1', '9'], ['Equal parts', '1, 1, 1, 1', '0'], ['With zeros', '0, 0, 2', '2']) },
  { id: 'dp-knapsack', title: '0/1 knapsack', group: G, blurb: 'Each item once, best value', file: D + '06-knapsack_01.cpp', fns: ['int knapsackTab'], build: knapsack(false), check: pairRule, inputs: sack('1, 2, 4, 5', '5, 4, 8, 6', '5'), examples: ex(['wt', 'val', 'W'], ['Nothing fits', '6, 7', '9, 9', '4'], ['Everything fits', '1, 2, 3', '4, 5, 6', '8'], ['One big against two small', '5, 3, 3', '10, 6, 6', '6'], ['One item', '3', '7', '5']) },
  { id: 'dp-coin-change', title: 'Coin change', group: G, blurb: 'Fewest coins for each amount', file: D + '07-coin_change.cpp', fns: ['int coinChangeTab'], build: coinMin, inputs: [nums('1, 2, 5', { ...pos, label: 'Coins', max: 5 }), int('amount', 'Amount', '11', 12)], examples: ex(['arr', 'amount'], ['Impossible', '2, 4', '7'], ['Amount 0', '1, 3', '0'], ['The largest coin is a trap', '1, 3, 4', '6'], ['One coin', '3', '9']) },
  { id: 'dp-target-sum', title: 'Target sum', group: G, blurb: 'Choose who gets the minus', file: D + '08-target_sum.cpp', fns: ['int minusSum', 'int findTargetSumTab'], build: targetSum, check: ({ arr, target }) => ((sum(arr) - target) / 2 <= 13 ? null : 'Numbers and target: (total - target) / 2 may be at most 13, so the table fits on the page.'), inputs: [nums('1, 1, 1, 1, 1'), int('target', 'Target', '3', 40, -40)], examples: ex(['arr', 'target'], ['Out of reach', '1, 2', '9'], ['Odd', '1, 2, 3', '1'], ['A negative target', '2, 1, 3', '-2'], ['Zeros count twice', '0, 0, 1', '1']) },
  { id: 'dp-coin-change-ii', title: 'Coin change II', group: G, blurb: 'Count combinations, not orders', file: D + '09-coin_change_II.cpp', fns: ['int changeTab'], build: coinWays, inputs: [nums('1, 2, 5', { ...pos, label: 'Coins', max: 5 }), int('amount', 'Amount', '5', 12)], examples: ex(['arr', 'amount'], ['No way', '2', '3'], ['Amount 0', '7', '0'], ['Coin 1 fits everything', '1, 3, 4', '6'], ['One coin', '4', '8']) },
  { id: 'dp-unbounded-knapsack', title: 'Unbounded knapsack', group: G, blurb: 'The same item again: same row', file: D + '10-unbounded_knapsack.cpp', fns: ['int unboundedTab'], build: knapsack(true), check: pairRule, inputs: sack('2, 4, 6', '5, 11, 13', '10'), examples: ex(['wt', 'val', 'W'], ['Nothing fits', '6, 7', '9, 9', '4'], ['One item many times', '2', '3', '9'], ['The small one wins', '1, 5', '3, 10', '7'], ['A mix', '3, 4', '5, 7', '11']) },
  { id: 'dp-rod-cutting', title: 'Rod cutting', group: G, blurb: 'A knapsack of lengths', file: D + '11-rod_cutting.cpp', fns: ['int cutRodTab'], build: rod, inputs: [{ ...nums('1, 5, 8, 9, 10, 17', { max: 8, range: [0, 99] }), label: 'Price of length 1, 2, 3 …' }], examples: ex(['arr'], ['Cut into ones', '5, 6, 7, 8'], ['Do not cut', '1, 2, 3, 20'], ['Length 1', '4'], ['Two and three', '1, 6, 10, 11, 12']) },
] satisfies Viz[];
