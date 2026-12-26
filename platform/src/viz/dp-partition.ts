// Partition DP: try every place for the split, with both sides already solved.
import { type Args, cells, plural, span, type Tones, type Val, type View, type Viz } from './core.ts';
import { blank, csv, ex, grid, line, paint, quote, stack, Steps, tint, upTo, xy } from './shared.ts';

const D = 'Module 16-Dynamic Programming/07-MCM and Partition DP/';
const G = 'Dynamic programming: partitions';

const matrixChain = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const dp = upTo(n).map((i) => upTo(n).map((j): Val => (i && i === j ? 0 : '')));
  const cut = blank(n, n) as number[][];
  const used = tint(dp, (_, i, j) => (!i || !j || j < i) && 'dim');
  const mats = (i: number, j: number, k: number): View => ({ k: 'array', label: 'matrices (rows × columns)', cells: cells(upTo(n - 1, 1).map((m) => `${arr[m - 1]}×${arr[m]}`)), index: upTo(n - 1, 1), tones: { ...span(i - 1, k - 1, 'active'), ...span(k, j - 1, 'compare') } });
  const view = (t: Tones = {}, i = 1, j = 0, k = 0): View[] => [mats(i, j, k), grid('dp: fewest multiplications for matrices i to j', dp, { ...used, ...t }, upTo(n), upTo(n))];
  r.add('vector<vector<int>> dp(n, vector<int>(n, 0));', `There ${n === 2 ? 'is 1 matrix' : `are ${n - 1} matrices`}. One alone needs no multiplication, so the diagonal is 0.`, view());
  for (let i = n - 1; i >= 1; i--)
    for (let j = i + 1; j < n; j++) {
      let top = Infinity;
      for (let k = i; k < j; k++) {
        const [a, b, c] = [dp[i][k] as number, dp[k + 1][j] as number, arr[i - 1] * arr[k] * arr[j]];
        const v = a + b + c;
        const old = top;
        if (v < top) [top, cut[i][j]] = [v, k];
        dp[i][j] = top;
        r.add('dp[i][j] = min(dp[i][j], dp[i][k] + dp[k + 1][j]', `Matrices ${i} to ${j}, split after ${k}: ${a} + ${b} + ${arr[i - 1]}·${arr[k]}·${arr[j]} = ${v}. ${old === Infinity ? 'The first option.' : v < old ? `Better than ${old}.` : `Not better than ${old}.`}`, view({ [xy(i, k)]: 'compare', [xy(k + 1, j)]: 'compare', [xy(i, j)]: 'change' }, i, j, k), { i, j, k });
      }
    }
  const name = (i: number, j: number): string => (i === j ? `M${i}` : `(${name(i, cut[i][j])}·${name(cut[i][j] + 1, j)})`);
  return r.end('return dp[1][n - 1];', n === 2 ? 'There is only one matrix, so nothing is multiplied: 0.' : `The best order is ${name(1, n - 1)} with ${dp[1][n - 1]} multiplications.`, view({ [xy(1, n - 1)]: 'done' }), dp[1][n - 1]);
};

/** Intervals between two borders l and r that stay: used for the stick and for the balloons. */
const interval = (r: Steps, o: { a: number[]; label: string; name: string; at: { start: string; cell: string }; start: string; min: boolean; value: (l: number, k: number, r: number) => number; say: (l: number, k: number, r: number, left: number, right: number, v: number) => string }) => {
  const { a } = o;
  const m = a.length;
  const dp = upTo(m).map((l) => upTo(m).map((x): Val => (x === l || x === l + 1 ? 0 : '')));
  const cut = blank(m, m) as number[][];
  const used = tint(dp, (_, l, x) => x <= l && 'dim');
  const view = (t: Tones = {}, c: Tones = {}, ptr = {}): View[] => [line(o.name, a, c, ptr), grid(o.label, dp, { ...used, ...t }, upTo(m), upTo(m))];
  r.add(o.at.start, o.start, view());
  for (let l = m - 2; l >= 0; l--)
    for (let x = l + 2; x < m; x++) {
      let top = o.min ? Infinity : -Infinity;
      for (let k = l + 1; k < x; k++) {
        const [left, right] = [dp[l][k] as number, dp[k][x] as number];
        const v = left + right + o.value(l, k, x);
        const better = o.min ? v < top : v > top;
        const old = top;
        if (better) [top, cut[l][x]] = [v, k];
        dp[l][x] = top;
        r.add(o.at.cell, `${o.say(l, k, x, left, right, v)} ${Number.isFinite(old) ? (better ? `Better than ${old}.` : `Not better than ${old}.`) : 'The first option.'}`, view({ [xy(l, k)]: 'compare', [xy(k, x)]: 'compare', [xy(l, x)]: 'change' }, { ...span(l + 1, x - 1, 'compare'), [l]: 'mark', [x]: 'mark', [k]: 'active' }, { l, k, r: x }), { l, r: x, k });
      }
    }
  return { dp, cut, view, ans: dp[0][m - 1] as number, corner: { [xy(0, m - 1)]: 'done' } as Tones };
};

const stick = ({ n, cuts }: Args) => {
  const r = new Steps();
  const pos = [0, ...[...cuts].sort((a: number, b: number) => a - b), n] as number[];
  const t = interval(r, {
    a: pos, name: 'pos: both ends and all cuts, sorted', label: 'dp: cost to make all cuts between l and r', min: true,
    at: { start: 'vector<vector<int>> dp(m, vector<int>(m, 0));', cell: 'best = min(best, dp[l][k] + dp[k][r]);' },
    start: `A cut costs the length of the piece it is made in. A piece without a cut inside costs 0.`,
    value: (l, _, x) => pos[x] - pos[l],
    say: (l, k, x, a, b, v) => `Piece ${pos[l]} to ${pos[x]}, first cut at ${pos[k]}: length ${pos[x] - pos[l]}, then ${a} on the left and ${b} on the right. Total ${v}.`,
  });
  const order: number[] = [];
  const go = (l: number, x: number) => {
    if (x - l < 2) return;
    order.push(pos[t.cut[l][x]]);
    go(l, t.cut[l][x]);
    go(t.cut[l][x], x);
  };
  go(0, pos.length - 1);
  return r.end('return dp[0][m - 1];', `The cheapest order costs ${t.ans}: cut at ${csv(order)}.`, t.view(t.corner), t.ans);
};
const cutRule = ({ n, cuts }: Args) => (cuts.some((c: number) => c >= n) ? `Cuts: they must lie between 0 and ${n}.` : new Set(cuts).size < cuts.length ? 'Cuts: every position may be there only once.' : null);

const balloons = ({ arr }: Args) => {
  const r = new Steps();
  const a = [1, ...arr, 1] as number[];
  const t = interval(r, {
    a, name: 'a: the balloons with a 1 at each end', label: 'dp: most coins between l and r', min: false,
    at: { start: 'vector<vector<int>> dp(m, vector<int>(m, 0));', cell: 'dp[l][r] = max(dp[l][r], dp[l][k] + a[l] * a[k] * a[r] + dp[k][r]);' },
    start: 'Ask which balloon bursts last between l and r. At that time its neighbours are l and r themselves, and the two sides do not affect each other.',
    value: (l, k, x) => a[l] * a[k] * a[x],
    say: (l, k, x, p, q, v) => `Between ${l} and ${x}, balloon ${k} (${a[k]}) bursts last: ${p} + ${a[l]}·${a[k]}·${a[x]} + ${q} = ${v}.`,
  });
  const order: number[] = [];
  const go = (l: number, x: number) => {
    if (x - l < 2) return;
    go(l, t.cut[l][x]);
    go(t.cut[l][x], x);
    order.push(a[t.cut[l][x]]);
  };
  go(0, a.length - 1);
  return r.end('return dp[0][m - 1];', `At most ${t.ans} coins, for example in the order ${csv(order)}.`, t.view(t.corner), t.ans);
};

type Ways = [number, number];
const booleans = ({ s }: Args) => {
  const r = new Steps();
  const n = s.length;
  const at = upTo((n + 1) / 2).map((i) => 2 * i);
  const dp: (Ways | null)[][] = at.map(() => at.map(() => null));
  const used = tint(at.map((i) => at.map((j) => (j < i ? 1 : 0))), (v) => !!v && 'dim');
  const view = (t: Tones = {}, c: Tones = {}): View[] => [line('s', [...s], c), grid('dp: ways to be true / ways to be false', dp.map((x) => x.map((w) => (w ? `${w[0]}/${w[1]}` : ''))), { ...used, ...t }, at.map((i) => `${i}`), at.map((i) => `${i}`))];
  r.add('vector<vector<Ways>> dp(n, vector<Ways>(n, {0, 0}));', 'The operator that is worked out last splits the expression in two. Count the ways to be true and to be false for each part. The table has a row and a column for each value.', view());
  for (let p = at.length - 1; p >= 0; p--) {
    const i = at[p];
    dp[p][p] = s[i] === 'T' ? [1, 0] : [0, 1];
    r.add("dp[i][i] = s[i] == 'T' ? Ways{1, 0} : Ways{0, 1};", `${s[i]} alone is ${s[i] === 'T' ? 'true' : 'false'} in one way.`, view({ [xy(p, p)]: 'change' }, { [i]: 'active' }), { i });
    for (let q = p + 1; q < at.length; q++) {
      const j = at[q];
      let total: Ways = [0, 0];
      for (let m = p; m < q; m++) {
        const op = s[2 * m + 1];
        const [lt, lf] = dp[p][m]!;
        const [rt, rf] = dp[m + 1][q]!;
        const w: Ways = op === '&' ? [lt * rt, lt * rf + lf * rt + lf * rf] : op === '|' ? [lt * rt + lt * rf + lf * rt, lf * rf] : [lt * rf + lf * rt, lt * rt + lf * rf];
        total = [total[0] + w[0], total[1] + w[1]];
        dp[p][q] = total;
        r.add('Ways w = combine(dp[i][k - 1], s[k], dp[k + 1][j]);', `${s.slice(i, 2 * m + 1)} ${op} ${s.slice(2 * m + 2, j + 1)}: the left side is ${lt}/${lf}, the right side ${rt}/${rf}. This split adds ${w[0]}/${w[1]}.`, view({ [xy(p, m)]: 'compare', [xy(m + 1, q)]: 'compare', [xy(p, q)]: 'change' }, { ...span(i, j, 'compare'), [2 * m + 1]: 'active' }), { i, j, k: 2 * m + 1 });
      }
    }
  }
  const ans = dp[0][at.length - 1]![0];
  return r.end('return dp[0][n - 1].first;', `The expression can be made true in ${plural(ans, 'way')}.`, view({ [xy(0, at.length - 1)]: 'done' }), ans);
};

/** Reads one expression of parsing-a-boolean from position i. Returns the position after it, or -1. */
const parse = (s: string, i: number): number => {
  if (s[i] === 't' || s[i] === 'f') return i + 1;
  if (!'!&|'.includes(s[i] ?? ' ') || s[i + 1] !== '(') return -1;
  let j = parse(s, i + 2);
  while (s[i] !== '!' && j >= 0 && s[j] === ',') j = parse(s, j + 1);
  return j >= 0 && s[j] === ')' ? j + 1 : -1;
};
const parseBool = ({ s }: Args) => {
  const r = new Steps();
  const st: string[] = [];
  const view = (i: number): View[] => [line('expression', [...s], { ...span(0, Math.min(i, s.length) - 1, 'dim'), ...(i >= 0 && i < s.length ? { [i]: 'active' } : {}) }), stack('st', st)];
  r.add('stack<char> st;', 'Push everything until a closing bracket arrives. Then the innermost expression is on top of the stack.', view(-1));
  [...s].forEach((c: string, i) => {
    if (c === ',') return r.add("if (c == ',') continue;", 'A comma only separates values.', view(i), { c });
    if (c !== ')') {
      st.push(c);
      return r.add('st.push(c);', `Push ${c}.`, view(i), { c });
    }
    const vals: string[] = [];
    while (st.at(-1) !== '(') vals.unshift(st.pop()!);
    r.add("while (st.top() != '(') {", `The bracket closes. Take the values off: ${vals.join(', ')}.`, view(i), { c });
    st.pop();
    const op = st.pop()!;
    const [T, F] = [vals.includes('t'), vals.includes('f')];
    const v = op === '&' ? !F : op === '|' ? T : F;
    st.push(v ? 't' : 'f');
    r.add("st.push(value ? 't' : 'f');", `${op === '&' ? `& is true only if there is no f` : op === '|' ? '| is true if there is a t' : '! turns the value around'}: the result is ${v ? 't' : 'f'}. Push it in place of the whole bracket.`, view(i), { c, op });
  });
  return r.end("return st.top() == 't';", `One value is left: ${st[0]}. The expression is ${st[0] === 't'}.`, view(s.length), st[0] === 't');
};

const palCuts = ({ s }: Args) => {
  const r = new Steps();
  const n = s.length;
  const pal = blank(n, n);
  const dp: number[] = Array(n + 1).fill(Infinity);
  const next: number[] = Array(n).fill(0);
  dp[n] = 0;
  const used = tint(pal, (_, i, j) => j < i && 'dim');
  const view = (t: Tones = {}, c: Tones = {}, d: Tones = {}): View[] => [line('s', [...s], c), grid('pal: is s[i .. j] a palindrome?', pal, { ...used, ...tint(pal, (v) => v === 'T' && 'mark'), ...t }, [...s], [...s]), line('dp: fewest pieces from here to the end', dp.map((v) => (v === Infinity ? '∞' : v)), d)];
  r.add('dp[n] = 0;', 'dp[i] is the smallest number of palindromes that make up the rest of the string from i on. After the end, that is 0.', view({}, {}, { [n]: 'change' }));
  for (let i = n - 1; i >= 0; i--)
    for (let j = i; j < n; j++) {
      const ok = s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1] === 'T');
      pal[i][j] = ok ? 'T' : 'F';
      const part = quote(s.slice(i, j + 1));
      const c: Tones = { ...span(i, j, 'compare'), [i]: 'active', [j]: 'active' };
      if (!ok) {
        r.add('pal[i][j] = s[i] == s[j] && (j - i < 2 || pal[i + 1][j - 1]);', `${part} is no palindrome: ${s[i] !== s[j] ? `${s[i]} and ${s[j]} differ` : 'the ends match, but the inside does not read the same both ways'}.`, view({ [xy(i, j)]: 'change', ...(s[i] === s[j] ? { [xy(i + 1, j - 1)]: 'compare' } : {}) }, c), { i, j });
        continue;
      }
      const old = dp[i];
      if (1 + dp[j + 1] < old) [dp[i], next[i]] = [1 + dp[j + 1], j + 1];
      r.add('if (pal[i][j]) dp[i] = min(dp[i], 1 + dp[j + 1]);', `${part} is a palindrome. With it as the first piece: 1 + ${dp[j + 1]} = ${1 + dp[j + 1]}. ${dp[i] < old ? (old === Infinity ? 'The first option.' : `Better than ${old}.`) : `Not better than ${old}.`}`, view({ [xy(i, j)]: 'change' }, c, { [j + 1]: 'compare', [i]: dp[i] < old ? 'change' : 'active' }), { i, j });
    }
  const parts: string[] = [];
  for (let i = 0; i < n; i = next[i]) parts.push(s.slice(i, next[i]));
  return r.end('return dp[0] - 1;', `${parts.join(' | ')}: ${plural(dp[0], 'piece')}, so ${plural(dp[0] - 1, 'cut')}.`, view({}, {}, { 0: 'done' }), dp[0] - 1);
};

const maxParts = ({ arr, k }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const dp: Val[] = Array(n + 1).fill('');
  const size: number[] = Array(n).fill(1);
  dp[n] = 0;
  const view = (a: Tones = {}, d: Tones = {}): View[] => [line('arr', arr, a), line('dp: best sum from here to the end', dp, d)];
  r.add('vector<int> dp(n + 1, 0);', `Cut the array into parts of at most ${k}. Every value in a part becomes the largest one of that part.`, view({}, { [n]: 'change' }), { k });
  for (let i = n - 1; i >= 0; i--) {
    let [big, top] = [0, 0];
    for (let len = 1; len <= k && i + len <= n; len++) {
      big = Math.max(big, arr[i + len - 1]);
      const v = len * big + (dp[i + len] as number);
      const old = top;
      const better = len === 1 || v > old;
      if (better) [top, size[i]] = [v, len];
      dp[i] = top;
      r.add('dp[i] = max(dp[i], len * largest + dp[i + len]);', `First part of length ${len}, largest value ${big}: ${len} × ${big} + ${dp[i + len]} = ${v}. ${len === 1 ? 'The first option.' : better ? `Better than ${old}.` : `Not better than ${old}.`}`, view({ ...span(i, i + len - 1, 'active') }, { [i + len]: 'compare', [i]: better ? 'change' : 'active' }), { i, len, largest: big });
    }
  }
  const parts: number[][] = [];
  for (let i = 0; i < n; i += size[i]) parts.push(arr.slice(i, i + size[i]));
  const res = parts.flatMap((p) => p.map(() => Math.max(...p)));
  const tones: Tones = {};
  parts.reduce((i, p, x) => (Object.assign(tones, paint(upTo(p.length, i), x % 2 ? 'mark' : 'done')), i + p.length), 0);
  return r.end('return dp[0];', `The parts are ${parts.map((p) => `[${csv(p)}]`).join(' ')}. They become ${csv(res)}, with sum ${dp[0]}.`, view(tones, { 0: 'done' }), dp[0]);
};

const ints = (key: string, label: string, value: string, more = {}) => ({ key, label, kind: 'ints' as const, value, min: 1, max: 6, range: [1, 99] as [number, number], ...more });
export default [
  { id: 'dp-matrix-chain', title: 'Matrix chain multiplication', group: G, blurb: 'Which product is worked out last?', file: D + '01-matrix_chain_multiplication.cpp', fns: ['int matrixChain('], build: matrixChain, inputs: [ints('arr', 'Dimensions', '10, 20, 30, 40, 50', { min: 2, max: 7 })], examples: ex(['arr'], ['One matrix', '5, 8'], ['Two matrices', '2, 3, 4'], ['The order matters a lot', '40, 1, 40, 1, 40'], ['Six numbers', '4, 2, 6, 1, 3, 5']) },
  { id: 'dp-cut-stick', title: 'Minimum cost to cut a stick', group: G, blurb: 'Which cut comes first?', file: D + '02-minimum_cost_to_cut_a_stick.cpp', fns: ['vector<int> positions', 'int minCost('], build: stick, check: cutRule, inputs: [{ key: 'n', label: 'Length', kind: 'int', value: '7', min: 2, max: 99 }, ints('cuts', 'Cuts', '1, 3, 4, 5')], examples: ex(['n', 'cuts'], ['One cut', '10', '4'], ['Not sorted', '9', '5, 6, 1, 4, 2'], ['Near the end', '20', '17, 18, 19'], ['Halves', '8', '2, 4, 6']) },
  { id: 'dp-burst-balloons', title: 'Burst balloons', group: G, blurb: 'Which balloon bursts last?', file: D + '03-burst_balloons.cpp', fns: ['vector<int> withBorders', 'int maxCoins('], build: balloons, inputs: [ints('arr', 'Balloons', '3, 1, 5, 8', { range: [0, 50] })], examples: ex(['arr'], ['One balloon', '7'], ['Two balloons', '1, 5'], ['With a zero', '4, 0, 6'], ['Equal balloons', '2, 2, 2, 2']) },
  { id: 'dp-boolean-ways', title: 'Ways to make an expression true', group: G, blurb: 'Count true and false for each part', file: D + '04-evaluate_boolean_expression_to_true.cpp', fns: ['Ways combine', 'int countTrue('], build: booleans, inputs: [{ key: 's', label: 'Expression', kind: 'text', value: 'T|T&F^T', max: 11, pattern: /^[TF]([&|^][TF])*$/, hint: 'use T and F with &, | or ^ between them' }], examples: ex(['s'], ['One value', 'T'], ['Never true', 'F&F|F'], ['Always true', 'T|T|T'], ['Longer', 'T^F|F&T^T']) },
  { id: 'dp-parse-boolean', title: 'Parse a boolean expression', group: G, blurb: 'A stack solves the innermost bracket', file: D + '04-parsing_a_boolean_expression.cpp', fns: ['bool parseBoolExpr'], build: parseBool, check: ({ s }) => (parse(s, 0) === s.length ? null : 'Expression: write t, f, !(x), &(x,y) or |(x,y), and close every bracket.'), inputs: [{ key: 's', label: 'Expression', kind: 'text', value: '|(&(t,f),!(f))', max: 24, pattern: /^[tf!&|(),]+$/, hint: 'use t, f, !, &, |, brackets and commas' }], examples: ex(['s'], ['One value', 'f'], ['Not', '!(t)'], ['A single value inside', '&(|(f))'], ['Nested', '!(&(t,|(f,t),t))']) },
  { id: 'dp-palindrome-cuts', title: 'Palindrome partitioning II', group: G, blurb: 'Fewest pieces from each position', file: D + '05-palindrome_partitioning_II.cpp', fns: ['int minCut('], build: palCuts, inputs: [{ key: 's', label: 's', kind: 'text', value: 'aabcb', max: 8, pattern: /^[a-z]+$/, hint: 'use small letters only' }], examples: ex(['s'], ['Already a palindrome', 'level'], ['All different', 'abcd'], ['One letter', 'z'], ['Two palindromes', 'nooncivi']) },
  { id: 'dp-partition-max-sum', title: 'Partition an array for maximum sum', group: G, blurb: 'Let the first part grow', file: D + '06-partition_array_for_maximum_sum.cpp', fns: ['int maxSumAfterPartitioning'], build: maxParts, check: ({ arr, k }) => (k <= arr.length ? null : 'k: must not be larger than the array.'), inputs: [ints('arr', 'Array', '1, 15, 7, 9, 2, 5, 10', { max: 9, range: [0, 99] }), { key: 'k', label: 'Longest part (k)', kind: 'int', value: '3', min: 1, max: 9 }], examples: ex(['arr', 'k'], ['Parts of one', '4, 8, 1', '1'], ['One part for all', '1, 2, 9', '3'], ['One value', '7', '1'], ['Falling and rising', '9, 5, 1, 1, 6', '2']) },
] satisfies Viz[];
