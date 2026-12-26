import { type Args, cells, Rec, type Tones, type TreeNode, type View, type Viz } from './core.ts';
import { ex } from './shared.ts';

const D = 'Module 16-Dynamic Programming/01-1D DP/';
const row = (label: string, a: (number | string)[], tones: Tones = {}, ptr?: Record<string, number>, range?: [number, number]): View => ({ k: 'array', label, cells: cells(a), tones, ptr, range });

const stairs = ({ n }: Args) => {
  const r = new Rec();
  const dp: (number | string)[] = Array(n + 1).fill(-1);
  // filled while recursing; every frame shares it, so the tree keeps one layout while it grows
  const nodes: TreeNode[] = [];
  const tones: Tones = {};
  const view = (id: number, i?: number): View[] => [
    { k: 'tree', label: 'calls: each node is countWays(n)', nodes, shown: nodes.length, tones: { ...tones, [id]: 'active' } },
    row('dp', dp, i === undefined ? {} : { [i]: 'change' }),
  ];
  const go = (i: number, parent: number | null): number => {
    const id = nodes.length;
    nodes.push({ id, v: i, parent });
    if (i <= 2) {
      r.add('if (n <= 2) return n', `Step ${i} is a base case: ${i} way${i > 1 ? 's' : ''}.`, view(id), { n: i });
      tones[id] = 'done';
      return i;
    }
    if (dp[i] !== -1) {
      r.add('if (dp[n] != -1) return dp[n]', `dp[${i}] is already ${dp[i]}. Reuse it, so nothing below this call runs again.`, view(id, i), { n: i });
      tones[id] = 'mark';
      return dp[i] as number;
    }
    r.add('int countWays', `dp[${i}] is empty. The last move onto step ${i} came from step ${i - 1} or step ${i - 2}, so ask for both.`, view(id), { n: i });
    const a = go(i - 1, id);
    const b = go(i - 2, id);
    dp[i] = a + b;
    r.add('return dp[n] = countWays', `${a} + ${b} = ${a + b}. Store it in dp[${i}] before returning.`, view(id, i), { n: i });
    tones[id] = 'done';
    return a + b;
  };
  r.add('vector<int> dp(n + 1, -1)', 'dp remembers each answer. -1 means it is not computed yet.', [row('dp', dp)], { n });
  const ans = go(n, null);
  r.add('return countWays(n, dp)', `There ${ans === 1 ? 'is 1 way' : `are ${ans} ways`} to climb ${n} step${n > 1 ? 's' : ''}, found with ${nodes.length} call${nodes.length > 1 ? 's' : ''}.`, [{ k: 'tree', label: 'calls: each node is countWays(n)', nodes, shown: nodes.length, tones: { ...tones } }, row('dp', dp)], { n, ans });
  return r.frames;
};

/** Which houses make up dp[hi], reading the choices backwards. */
const chosen = (best: (i: number) => number, lo: number, hi: number) => {
  const out: Tones = {};
  for (let i = hi; i >= lo; ) {
    if (best(i) === best(i - 1) && i > lo) i--;
    else {
      out[i] = 'done';
      i -= 2;
    }
  }
  return out;
};

const robber = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const dp: (number | string)[] = Array(n).fill('');
  const views = (a: Tones, d: Tones, i?: number): View[] => [row('nums', arr, a, i === undefined ? undefined : { i }), row('dp: best sum up to here', dp, d)];
  dp[0] = arr[0];
  r.add('dp[0] = nums[0]', `With only the first element, the best sum is ${arr[0]}.`, views({ 0: 'active' }, { 0: 'change' }));
  for (let i = 1; i < n; i++) {
    const before = i >= 2 ? (dp[i - 2] as number) : 0;
    const pick = arr[i] + before;
    const skip = dp[i - 1] as number;
    r.add('int pick = nums[i]', `Pick ${arr[i]}: index ${i - 1} is then off limits, so add ${i >= 2 ? `dp[${i - 2}] = ${before}` : 'nothing'}. That gives ${pick}.`, views({ [i]: 'active', [i - 1]: 'dim' }, i >= 2 ? { [i - 2]: 'compare' } : {}, i), { i, pick });
    r.add('int skip = dp[i - 1]', `Skip ${arr[i]}: the best stays dp[${i - 1}] = ${skip}.`, views({ [i]: 'active' }, { [i - 1]: 'compare' }, i), { i, pick, skip });
    dp[i] = Math.max(pick, skip);
    r.add('dp[i] = max(pick, skip)', `max(${pick}, ${skip}) = ${dp[i]}, so ${pick > skip ? 'picking wins' : pick === skip ? 'both are equal' : 'skipping wins'}.`, views({ [i]: 'active' }, { [i]: 'change' }, i), { i, pick, skip });
  }
  r.add('return dp[n - 1]', `The best sum is ${dp[n - 1]}. The highlighted elements add up to it, and no two are neighbours.`, views(chosen((i) => (i < 0 ? 0 : (dp[i] as number)), 0, n - 1), { [n - 1]: 'done' }), { ans: dp[n - 1] });
  return r.frames;
};

const robberCircle = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  if (n === 1) {
    r.add('int n = nums.size()', 'There is only one house, so there is no circle to break.', [row('nums', arr)], { n });
    r.add('if (n == 1) return nums[0]', `A single house has no neighbours. Rob it: ${arr[0]}.`, [row('nums', arr, { 0: 'done' })], { ans: arr[0] });
    return r.frames;
  }
  r.add('int n = nums.size()', `The houses form a circle, so house 0 and house ${n - 1} are neighbours and cannot both be robbed.`, [row('nums', arr, { 0: 'compare', [n - 1]: 'compare' })], { n });
  const line = (lo: number, hi: number, at: string) => {
    const cur: (number | string)[] = Array(n).fill('');
    let prev2 = 0;
    let prev1 = 0;
    const out: Tones = { [lo ? 0 : n - 1]: 'dim' };
    const views = (a: Tones, d: Tones, ptr?: Record<string, number>): View[] => [row('nums', arr, { ...out, ...a }, ptr, [lo, hi]), row('cur at each house', cur, d)];
    r.add(at, `Leave out house ${lo ? 0 : n - 1}. Houses ${lo} to ${hi} are now an ordinary line.`, views({}, {}), { prev2, prev1 });
    for (let i = lo; i <= hi; i++) {
      const pick = arr[i] + prev2;
      const old = prev1;
      cur[i] = Math.max(pick, old);
      r.add('int cur = max(nums[i] + prev2, prev1)', `Rob house ${i}: ${arr[i]} + ${prev2} = ${pick}. Leave it: ${old}. The better one is ${cur[i]}.`, views({ [i]: 'active' }, { [i]: 'change' }, { i }), { i, prev2, prev1, cur: cur[i] });
      prev2 = prev1;
      prev1 = cur[i] as number;
      r.add('prev1 = cur', `Move on: prev2 = ${prev2}, prev1 = ${prev1}.`, views({ [i]: 'active' }, { ...(i > lo ? { [i - 1]: 'mark' } : {}), [i]: 'mark' }, { i }), { i, prev2, prev1 });
    }
    const picked = chosen((i) => (i < lo ? 0 : (cur[i] as number)), lo, hi);
    r.add('return prev1', `The best for houses ${lo} to ${hi} is ${prev1}.`, views(picked, { [hi]: 'done' }), { prev1 });
    return { best: prev1, picked };
  };
  const a = line(0, n - 2, 'return max(robLine(nums, 0, n - 2)');
  const b = line(1, n - 1, 'robLine(nums, 1, n - 1)');
  const win = a.best >= b.best ? a : b;
  r.add('return max(robLine(nums, 0, n - 2)', `max(${a.best}, ${b.best}) = ${win.best}. The highlighted houses add up to it.`, [row('nums', arr, win.picked)], { ans: win.best });
  return r.frames;
};

const frogRule = ({ arr }: Args) => (arr.length > 1 ? null : 'Heights: the frog needs at least two stones.');
/** Frog jump: k = 2 in the first problem, any k in the second. */
const frog = (two: boolean) => ({ arr, k = 2 }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const dp: (number | string)[] = Array(n).fill('');
  const from: number[] = Array(n).fill(-1);
  dp[0] = 0;
  const views = (a: Tones, d: Tones, i?: number): View[] => [{ ...row('heights', arr, a, i === undefined ? undefined : { i }), bars: true } as View, row('dp: cheapest way to each stone', dp, d)];
  r.add('dp[0] = 0', 'The frog starts on stone 0, which costs nothing. A jump costs the difference in height.', views({ 0: 'active' }, { 0: 'change' }));
  for (let i = 1; i < n; i++) {
    let best = Infinity;
    for (let j = 1; j <= k && i - j >= 0; j++) {
      const p = i - j;
      const step = Math.abs(arr[i] - arr[p]);
      const cost = (dp[p] as number) + step;
      const old = best;
      if (cost < best) [best, from[i]] = [cost, p];
      if (!two) dp[i] = best;
      const why = old === Infinity ? 'The first option.' : cost < old ? `Cheaper than ${old}.` : `Not cheaper than ${old}.`;
      r.add(two ? (j === 1 ? 'int one = dp[i - 1]' : 'if (i >= 2) two = dp[i - 2]') : 'dp[i] = min(dp[i], dp[i - j]', `Jump to stone ${i} from stone ${p}: ${dp[p]} + |${arr[i]} - ${arr[p]}| = ${cost}. ${why}`, views({ [i]: 'active', [p]: 'compare' }, { [p]: 'compare', ...(two ? {} : { [i]: 'change' }) }, i), { i, cost });
    }
    if (!two) continue;
    dp[i] = best;
    r.add('dp[i] = min(one, two)', `The cheapest way to stone ${i} costs ${best}, coming from stone ${from[i]}.`, views({ [i]: 'active', [from[i]]: 'mark' }, { [i]: 'change' }, i), { i });
  }
  const path: Tones = {};
  for (let i = n - 1; i >= 0; i = from[i]) path[i] = 'done';
  r.add('return dp[n - 1]', `The last stone costs ${dp[n - 1]}. The highlighted stones are the way there.`, views(path, { [n - 1]: 'done' }), { ans: dp[n - 1] });
  return r.frames;
};

const group = 'Dynamic programming';
const heights = (value: string) => ({ key: 'arr', label: 'Heights', kind: 'ints' as const, value, min: 1, max: 9, range: [0, 99] as [number, number] });
const HOUSES = ex(['arr'], ['One house', '5'], ['Two neighbours', '4, 9'], ['Skip two in a row', '9, 1, 1, 9, 1'], ['Equal houses', '3, 3, 3, 3']);
export default [
  { id: 'climbing-stairs', title: 'Climbing stairs', group, blurb: 'Memoization cuts off repeated calls', file: D + '01-climbing_stairs.cpp', fns: ['int countWays', 'int climbStairsMemo'], build: stairs, inputs: [{ key: 'n', label: 'Steps', kind: 'int', value: '6', min: 1, max: 9 }], examples: ex(['n'], ['One step', '1'], ['Two steps', '2'], ['The first real sum', '3'], ['Eight steps', '8']) },
  { id: 'frog-jump', title: 'Frog jump', group, blurb: 'One stone or two, whichever is cheaper', file: D + '02-frog_jump.cpp', fns: ['int minCostTab'], build: frog(true), check: frogRule, inputs: [heights('20, 30, 40, 20')], examples: ex(['arr'], ['Two stones', '10, 25'], ['Flat', '7, 7, 7, 7'], ['Skip the high stones', '10, 90, 12, 80, 14'], ['Longer', '30, 20, 50, 10, 40, 35, 60']) },
  { id: 'frog-jump-k', title: 'Frog jump with k distances', group, blurb: 'Try every jump up to length k', file: D + '03-frog_jump_k_distances.cpp', fns: ['int frogJumpTab'], build: frog(false), check: frogRule, inputs: [heights('10, 30, 40, 50, 20'), { key: 'k', label: 'k', kind: 'int', value: '3', min: 1, max: 8 }], examples: ex(['arr', 'k'], ['Only one step', '10, 30, 40, 50, 20', '1'], ['k covers everything', '15, 4, 1, 14, 15', '4'], ['Flat', '7, 7, 7', '2'], ['Two stones', '5, 1', '3']) },
  { id: 'house-robber', title: 'House robber', group, blurb: 'Pick it or skip it, one cell at a time', file: D + '04-house_robber.cpp', fns: ['int robTab('], build: robber, inputs: [{ key: 'arr', label: 'Money in each house', kind: 'ints', value: '2, 7, 9, 3, 1', min: 1, max: 10, range: [0, 99] }], examples: HOUSES },
  { id: 'house-robber-circle', title: 'House robber II', group, blurb: 'Break the circle into two lines', file: D + '05-house_robber_II.cpp', fns: ['int robLine(', 'int rob('], build: robberCircle, inputs: [{ key: 'arr', label: 'Money in each house', kind: 'ints', value: '2, 7, 9, 3, 1', min: 1, max: 10, range: [0, 99] }], examples: HOUSES },
] satisfies Viz[];
