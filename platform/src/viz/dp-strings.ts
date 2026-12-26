// Dynamic programming on strings: a cell (i, j) stands for the first i letters of one string and the first j of the other.
import { type Args, out, plural, type Tones, type Val, type View, type Viz } from './core.ts';
import { ex, grid, line, paint, quote, Steps, tint, xy } from './shared.ts';

const D = 'Module 16-Dynamic Programming/04-DP on Strings/';
const G = 'Dynamic programming: strings';
const heads = (s: string): Val[] => ['–', ...s];

type Pair = { a: string; b: string; names?: [string, string]; label: string };
/** Draws the table with both strings along its sides. */
const board = ({ a, b, names = ['a', 'b'], label }: Pair, dp: (Val | null)[][]) => (t: Tones = {}, i = 0, j = 0, done: Tones = {}, doneB: Tones = {}): View[] => [
  line(names[0], [...a], { ...done, ...(i ? { [i - 1]: 'active' } : {}) }),
  line(names[1], [...b], { ...doneB, ...(j ? { [j - 1]: 'active' } : {}) }),
  grid(label, dp.map((x) => x.map((v) => v ?? '')), t, heads(a), heads(b)),
];

const LCS = 'dp[i][j] = a[i - 1] == b[j - 1] ? 1 + dp[i - 1][j - 1] : max(dp[i - 1][j], dp[i][j - 1]);';
const REV = LCS.replace('a[i - 1] == b[j - 1]', 's[i - 1] == t[j - 1]');
/** Fills the longest common subsequence table, which half of these problems start from. */
const lcs = (r: Steps, p: Pair, at: { start: string; cell: string }, start: string) => {
  const { a, b } = p;
  const dp: (number | null)[][] = [...` ${a}`].map((_, i) => [...` ${b}`].map((_, j) => (i && j ? null : 0)));
  const view = board(p, dp);
  r.add(at.start, start, view());
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      const [up, left, diag] = [dp[i - 1][j]!, dp[i][j - 1]!, dp[i - 1][j - 1]!];
      dp[i][j] = same ? 1 + diag : Math.max(up, left);
      r.add(at.cell, same ? `Both end in ${a[i - 1]}. Use it: 1 + ${diag} = ${1 + diag}.` : `${a[i - 1]} and ${b[j - 1]} differ, so one of them is not used. The better of ${up} and ${left} is ${dp[i][j]}.`, view({ ...paint(same ? [xy(i - 1, j - 1)] : [xy(i - 1, j), xy(i, j - 1)], 'compare'), [xy(i, j)]: 'change' }, i, j), { i, j });
    }
  /** The cells and letters of one longest common subsequence. */
  const back = () => {
    const path: Tones = {};
    const [ta, tb]: [Tones, Tones] = [{}, {}];
    let text = '';
    for (let i = a.length, j = b.length; i && j; ) {
      path[xy(i, j)] = 'mark';
      if (a[i - 1] === b[j - 1]) {
        path[xy(i, j)] = ta[i - 1] = tb[j - 1] = 'done';
        text = a[i - 1] + text;
        i--, j--;
      } else if (dp[i - 1][j]! >= dp[i][j - 1]!) i--;
      else j--;
    }
    return { path, ta, tb, text };
  };
  return { dp: dp as number[][], view, back, len: dp[a.length][b.length]! };
};
const TABLE = 'dp: length of the longest common subsequence';
const INTRO = 'Row 0 and column 0 stand for an empty string, which has nothing in common with the other.';
const START = 'vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));';

const longest = ({ a, b }: Args) => {
  const r = new Steps();
  const t = lcs(r, { a, b, label: TABLE }, { start: START, cell: LCS }, INTRO);
  const { path, ta, tb, text } = t.back();
  return r.end('return dp[n][m];', t.len ? `The longest common subsequence has length ${t.len}, for example ${quote(text)}.` : 'The strings have no letter in common: 0.', t.view(path, 0, 0, ta, tb), t.len);
};

const printLcs = ({ a, b }: Args) => {
  const r = new Steps();
  const { dp, view } = lcs(r, { a, b, label: TABLE }, { start: START, cell: LCS }, `First fill the table of lengths. ${INTRO}`);
  const path: Tones = {};
  const [ta, tb]: [Tones, Tones] = [{}, {}];
  let ans = '';
  let [i, j] = [a.length, b.length];
  const show = (): View[] => [...view({ ...path, [xy(i, j)]: 'active' }, 0, 0, ta, tb), out('ans, found from the back', [...ans])];
  r.add('int i = a.size(), j = b.size();', 'Now walk back from the last cell and see where each length came from.', show(), { i, j });
  while (i && j) {
    const [p, q] = [i, j];
    path[xy(i, j)] = 'mark';
    if (a[i - 1] === b[j - 1]) {
      ans += a[i - 1];
      path[xy(p, q)] = ta[i - 1] = tb[j - 1] = 'done';
      i--, j--;
      r.add('ans += a[i - 1];', `Both have ${a[p - 1]} here. It belongs to the answer. Go diagonally.`, show(), { i, j });
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
      r.add('i--;  // the length came from above', `${a[p - 1]} and ${b[q - 1]} differ. The cell above is at least as large as the one on the left: go up.`, show(), { i, j });
    } else {
      j--;
      r.add('j--;@2', `${a[p - 1]} and ${b[q - 1]} differ. The larger value is on the left: go there.`, show(), { i, j });
    }
  }
  const res = [...ans].reverse().join('');
  return r.end('reverse(ans.begin(), ans.end());', res ? `The letters came from the back, so turn them around: ${quote(res)}.` : 'No letter was collected: the answer is empty.', view(path, 0, 0, ta, tb), res || 'empty');
};

const substring = ({ a, b }: Args) => {
  const r = new Steps();
  const dp: (number | null)[][] = [...` ${a}`].map((_, i) => [...` ${b}`].map((_, j) => (i && j ? null : 0)));
  const view = board({ a, b, label: 'dp: length of the common run that ends here' }, dp);
  let top = 0;
  let end = [0, 0];
  r.add(START, 'A substring has no gaps. So a cell counts how many equal letters in a row end exactly here.', view(), { best: top });
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      const v = (dp[i][j] = same ? 1 + dp[i - 1][j - 1]! : 0);
      const better = v > top;
      if (better) [top, end] = [v, [i, j]];
      r.add('if (a[i - 1] == b[j - 1]) best = max(best, dp[i][j] = 1 + dp[i - 1][j - 1]);', same ? `Both have ${a[i - 1]}: the run grows to ${v}. ${better ? 'The longest so far.' : `The longest is still ${top}.`}` : `${a[i - 1]} and ${b[j - 1]} differ, so no common run ends here: 0.`, view({ ...(same ? { [xy(i - 1, j - 1)]: 'compare' } : {}), [xy(i, j)]: 'change' }, i, j), { i, j, best: top });
    }
  const on = (e: number) => paint(Array.from({ length: top }, (_, k) => e - 1 - k), 'done');
  return r.end('return best;', top ? `The longest common substring is ${quote(a.slice(end[0] - top, end[0]))}, with ${plural(top, 'letter')}.` : 'The strings have no letter in common: 0.', view(Object.fromEntries(Array.from({ length: top }, (_, k) => [xy(end[0] - k, end[1] - k), 'done'])), 0, 0, on(end[0]), on(end[1])), top);
};

const mirror = (s: string) => [...s].reverse().join('');
const palSubseq = ({ s }: Args) => {
  const r = new Steps();
  const t = mirror(s);
  const z = lcs(r, { a: s, b: t, names: ['s', 't: s backwards'], label: TABLE }, { start: 'vector<vector<int>> dp(n + 1, vector<int>(n + 1, 0));', cell: REV }, 'A palindrome reads the same backwards. So look for the longest subsequence that s shares with its own reverse.');
  const { path, ta, text } = z.back();
  return r.end('return dp[n][n];', `The longest palindromic subsequence has length ${z.len}, for example ${quote(text)}.`, z.view(path, 0, 0, ta), z.len);
};
const insertions = ({ s }: Args) => {
  const r = new Steps();
  const t = mirror(s);
  const n = s.length;
  const z = lcs(r, { a: s, b: t, names: ['s', 't: s backwards'], label: 'each row is cur, the row above it is prev' }, { start: 'vector<int> prev(n + 1, 0), cur(n + 1, 0);', cell: 'cur[j] = x == t[j - 1] ? 1 + prev[j - 1] : max(prev[j], cur[j - 1]);' }, 'Letters of the longest palindromic subsequence already have a partner. Every other letter needs one inserted. The code keeps only two rows, shown here one under the other.');
  const { path, ta } = z.back();
  return r.end('return n - prev[n];', `${plural(z.len, 'letter')} of ${n} already ${z.len === 1 ? 'fits' : 'fit'}, so ${n} - ${z.len} = ${plural(n - z.len, 'insertion')}.`, z.view(path, 0, 0, ta), n - z.len);
};
const convert = ({ a, b }: Args) => {
  const r = new Steps();
  const z = lcs(r, { a, b, label: TABLE }, { start: START, cell: LCS }, 'Keep the longest common subsequence. All other letters of a are deleted, and all other letters of b are inserted.');
  const { path, ta, tb } = z.back();
  const [del, ins] = [a.length - z.len, b.length - z.len];
  return r.end('return n + m - 2 * dp[n][m];', `${plural(z.len, 'letter')} can stay. Delete ${del} from a and insert ${ins} from b: ${del + ins} in all.`, z.view(path, 0, 0, ta, tb), del + ins);
};

const superseq = ({ a, b }: Args) => {
  const r = new Steps();
  const { dp, view } = lcs(r, { a, b, label: TABLE }, { start: START, cell: LCS }, 'Letters both strings share need to be written only once. So start with the table of common subsequences.');
  const path: Tones = {};
  const [ta, tb]: [Tones, Tones] = [{}, {}];
  let ans = '';
  let [i, j] = [a.length, b.length];
  const show = (): View[] => [...view({ ...path, [xy(i, j)]: 'active' }, 0, 0, ta, tb), out('ans, built from the back', [...ans])];
  r.add('int i = n, j = m;', 'Now walk back from the last cell and write down a letter at every step.', show(), { i, j });
  while (i && j) {
    path[xy(i, j)] = 'mark';
    if (a[i - 1] === b[j - 1]) {
      ans += a[i - 1];
      ta[i - 1] = tb[j - 1] = 'done';
      i--, j--;
      r.add('ans += a[i - 1];', `Both have ${ans.at(-1)}. Write it once and go diagonally.`, show(), { i, j });
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      ta[i - 1] = 'mark';
      ans += a[--i];
      r.add('ans += a[--i];', `The letters differ, and the cell above is at least as large. Write ${ans.at(-1)} from a and go up.`, show(), { i, j });
    } else {
      tb[j - 1] = 'mark';
      ans += b[--j];
      r.add('ans += b[--j];', `The letters differ, and the cell on the left is larger. Write ${ans.at(-1)} from b and go left.`, show(), { i, j });
    }
  }
  while (i) {
    ta[i - 1] = 'mark';
    ans += a[--i];
    r.add('while (i > 0) ans += a[--i];', `b is used up. Write the remaining ${ans.at(-1)} from a.`, show(), { i, j });
  }
  while (j) {
    tb[j - 1] = 'mark';
    ans += b[--j];
    r.add('while (j > 0) ans += b[--j];', `a is used up. Write the remaining ${ans.at(-1)} from b.`, show(), { i, j });
  }
  const res = mirror(ans);
  return r.end('reverse(ans.begin(), ans.end());', `Turn it around: ${quote(res)}, ${res.length} letters. Both strings are in it.`, view(path, 0, 0, ta, tb), res);
};

const distinct = ({ s, t }: Args) => {
  const r = new Steps();
  const dp: (number | null)[][] = [...` ${s}`].map((_, i) => [...` ${t}`].map((_, j) => (!j ? 1 : i ? null : 0)));
  const view = board({ a: s, b: t, names: ['s', 't'], label: 'dp: ways to pick the first letters of t out of s' }, dp);
  r.add('dp[i][0] = 1;', 'The empty string can be picked in one way: take nothing. From an empty s, nothing else can be picked.', view());
  for (let i = 1; i <= s.length; i++)
    for (let j = 1; j <= t.length; j++) {
      const same = s[i - 1] === t[j - 1];
      const [up, diag] = [dp[i - 1][j]!, dp[i - 1][j - 1]!];
      dp[i][j] = up + (same ? diag : 0);
      r.add('dp[i][j] = dp[i - 1][j] + (s[i - 1] == t[j - 1] ? dp[i - 1][j - 1] : 0);', same ? `${s[i - 1]} fits. Leave it out: ${plural(up, 'way')}. Use it as the last letter: ${plural(diag, 'way')}. Together ${up + diag}.` : `${s[i - 1]} is not ${t[j - 1]}, so it has to be left out: ${plural(up, 'way')} as before.`, view({ [xy(i - 1, j)]: 'compare', ...(same ? { [xy(i - 1, j - 1)]: 'compare' } : {}), [xy(i, j)]: 'change' }, i, j), { i, j });
    }
  const ans = dp[s.length][t.length]!;
  return r.end('return dp[n][m];', `${quote(t)} can be picked out of ${quote(s)} in ${plural(ans, 'way')}.`, view({ [xy(s.length, t.length)]: 'done' }), ans);
};

const edit = ({ a, b }: Args) => {
  const r = new Steps();
  const dp: (number | null)[][] = [...` ${a}`].map((_, i) => [...` ${b}`].map((_, j) => (!j ? i : i ? null : j)));
  const view = board({ a, b, label: 'dp: fewest edits' }, dp);
  r.add('dp[0][j] = j;', 'To an empty string it takes one deletion per letter. From an empty string it takes one insertion per letter.', view({ ...tint(dp.map((x) => x.map((v) => v ?? '')), (_, i, j) => (!i || !j) && 'mark') }));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      const [ins, del, rep] = [dp[i][j - 1]!, dp[i - 1][j]!, dp[i - 1][j - 1]!];
      dp[i][j] = same ? rep : 1 + Math.min(ins, del, rep);
      r.add(same ? 'dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1]' : ': 1 + min({dp[i][j - 1], dp[i - 1][j], dp[i - 1][j - 1]});', same ? `Both end in ${a[i - 1]}, so this letter costs nothing: copy ${rep} from the diagonal.` : `${a[i - 1]} and ${b[j - 1]} differ. Insert: ${ins}, delete: ${del}, replace: ${rep}. The smallest plus 1 is ${dp[i][j]}.`, view({ ...paint(same ? [xy(i - 1, j - 1)] : [xy(i - 1, j - 1), xy(i - 1, j), xy(i, j - 1)], 'compare'), [xy(i, j)]: 'change' }, i, j), { i, j });
    }
  const path: Tones = {};
  const steps: string[] = [];
  for (let [i, j] = [a.length, b.length]; i || j; ) {
    path[xy(i, j)] = 'done';
    if (i && j && a[i - 1] === b[j - 1]) i--, j--;
    else if (i && j && dp[i][j] === dp[i - 1][j - 1]! + 1) (steps.unshift(`replace ${a[i - 1]} by ${b[j - 1]}`), i--, j--);
    else if (i && dp[i][j] === dp[i - 1][j]! + 1) (steps.unshift(`delete ${a[i - 1]}`), i--);
    else (steps.unshift(`insert ${b[j - 1]}`), j--);
  }
  const ans = dp[a.length][b.length]!;
  return r.end('return dp[n][m];', ans ? `${plural(ans, 'edit')}: ${steps.join(', ')}.` : 'The strings are equal: 0 edits.', view(path), ans);
};

const wildcard = ({ s, p }: Args) => {
  const r = new Steps();
  const n = s.length;
  const m = p.length;
  const dp: (boolean | null)[][] = [...` ${s}`].map((_, i) => [...` ${p}`].map((_, j) => (i ? (j ? null : false) : !j)));
  for (let j = 1; j <= m; j++) dp[0][j] = dp[0][j - 1] && p[j - 1] === '*';
  const say = (v: boolean | null) => (v === null ? '' : v ? 'T' : 'F');
  const view = (t: Tones = {}, i = 0, j = 0) => board({ a: s, b: p, names: ['s', 'p'], label: 'dp: does the pattern match so far?' }, dp.map((x) => x.map(say)))({ ...tint(dp.map((x) => x.map(say)), (v) => v === 'T' && 'mark'), ...t }, i, j);
  r.add("dp[0][j] = dp[0][j - 1] && p[j - 1] == '*';", 'An empty pattern matches only the empty string. The empty string is matched only by stars.', view());
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const c = p[j - 1];
      if (c === '*') {
        const [none, one] = [dp[i][j - 1]!, dp[i - 1][j]!];
        dp[i][j] = none || one;
        r.add("if (p[j - 1] == '*') dp[i][j] = dp[i][j - 1] || dp[i - 1][j];", `* may stand for nothing (${say(none)}, on the left) or also take in ${s[i - 1]} (${say(one)}, above). That gives ${say(dp[i][j])}.`, view({ [xy(i, j - 1)]: 'compare', [xy(i - 1, j)]: 'compare', [xy(i, j)]: 'change' }, i, j), { i, j });
        continue;
      }
      const fits = c === '?' || c === s[i - 1];
      dp[i][j] = fits && dp[i - 1][j - 1]!;
      r.add("else if (p[j - 1] == '?' || p[j - 1] == s[i - 1]) dp[i][j] = dp[i - 1][j - 1];", fits ? `${c === '?' ? `? matches any letter, here ${s[i - 1]}` : `${c} matches ${c}`}. The rest before it: ${say(dp[i - 1][j - 1])}.` : `${c} does not match ${s[i - 1]}: F.`, view({ ...(fits ? { [xy(i - 1, j - 1)]: 'compare' } : {}), [xy(i, j)]: 'change' }, i, j), { i, j });
    }
  const ok = dp[n][m]!;
  return r.end('return dp[n][m];', `The pattern ${quote(p)} ${ok ? 'matches' : 'does not match'} all of ${quote(s)}: ${ok}.`, view({ [xy(n, m)]: ok ? 'done' : 'change' }), ok);
};

const text = (key: string, value: string, label = key) => ({ key, label, kind: 'text' as const, value, max: 8, pattern: /^[a-z]+$/, hint: 'use small letters only' });
const two = (a: string, b: string) => [text('a', a), text('b', b)];
export default [
  { id: 'dp-lcs', title: 'Longest common subsequence', group: G, blurb: 'Equal letters step along the diagonal', file: D + '01-longest_common_subsequence.cpp', fns: ['int lcsTab'], build: longest, inputs: two('abcde', 'ace'), examples: ex(['a', 'b'], ['Nothing in common', 'abc', 'xyz'], ['Equal strings', 'tree', 'tree'], ['Crossing letters', 'abcdgh', 'aedfhr'], ['One letter', 'a', 'banana']) },
  { id: 'dp-print-lcs', title: 'Print the longest common subsequence', group: G, blurb: 'Walk back through the table', file: D + '02-print_longest_common_subsequence.cpp', fns: ['vector<vector<int>> lcsTable', 'string printLCS'], build: printLcs, inputs: two('abcde', 'bdgek'), examples: ex(['a', 'b'], ['Nothing in common', 'abc', 'xyz'], ['Equal strings', 'tree', 'tree'], ['More than one answer', 'abac', 'cab'], ['Longer', 'aggtab', 'gxtxayb']) },
  { id: 'dp-common-substring', title: 'Longest common substring', group: G, blurb: 'A mismatch starts again at 0', file: D + '03-longest_common_substring.cpp', fns: ['int lcSubstringTab'], build: substring, inputs: two('abcjklp', 'acjkp'), examples: ex(['a', 'b'], ['Nothing in common', 'abc', 'xyz'], ['Equal strings', 'moon', 'moon'], ['Repeated letters', 'aaa', 'aaaa'], ['Two runs', 'abxcde', 'cdeab']) },
  { id: 'dp-lps', title: 'Longest palindromic subsequence', group: G, blurb: 'Compare the string with its reverse', file: D + '04-longest_palindromic_subsequence.cpp', fns: ['int lpsTab'], build: palSubseq, inputs: [text('s', 'bbbab')], examples: ex(['s'], ['A palindrome', 'level'], ['All different', 'abcd'], ['One letter', 'z'], ['Letters in between', 'agbdba']) },
  { id: 'dp-palindrome-insertions', title: 'Minimum insertions for a palindrome', group: G, blurb: 'Letters without a partner', file: D + '05-min_insertions_to_make_palindrome.cpp', fns: ['int minInsertions('], build: insertions, inputs: [text('s', 'mbadm')], examples: ex(['s'], ['A palindrome', 'level'], ['All different', 'abcd'], ['One letter', 'z'], ['Longer', 'leetcode']) },
  { id: 'dp-min-delete-insert', title: 'Minimum insertions and deletions', group: G, blurb: 'Keep what both strings share', file: D + '06-min_insertions_deletions_to_convert.cpp', fns: ['int minStepsTab'], build: convert, inputs: two('heap', 'pea'), examples: ex(['a', 'b'], ['Equal strings', 'tree', 'tree'], ['Nothing in common', 'abc', 'xyz'], ['Only insertions', 'ace', 'abcde'], ['Only deletions', 'abcde', 'bd']) },
  { id: 'dp-supersequence', title: 'Shortest common supersequence', group: G, blurb: 'Shared letters are written once', file: D + '07-shortest_common_supersequence.cpp', fns: ['string shortestCommonSupersequence'], build: superseq, inputs: two('abac', 'cab'), examples: ex(['a', 'b'], ['Nothing in common', 'ab', 'xy'], ['One inside the other', 'abcde', 'bd'], ['Equal strings', 'moon', 'moon'], ['Longer', 'brute', 'groot']) },
  { id: 'dp-distinct-subsequences', title: 'Distinct subsequences', group: G, blurb: 'Leave the letter out or use it', file: D + '08-distinct_subsequences.cpp', fns: ['int numDistinctTab'], build: distinct, inputs: [text('s', 'rabbbit'), text('t', 'rabbit')], examples: ex(['s', 't'], ['No way', 'abc', 'cb'], ['Repeated letters', 'aaaa', 'aa'], ['Longer than s', 'ab', 'abc'], ['Two letters', 'babgbag', 'bag']) },
  { id: 'dp-edit-distance', title: 'Edit distance', group: G, blurb: 'Insert, delete or replace', file: D + '09-edit_distance.cpp', fns: ['int editDistanceTab'], build: edit, inputs: two('horse', 'ros'), examples: ex(['a', 'b'], ['Equal strings', 'tree', 'tree'], ['All replaced', 'abc', 'xyz'], ['Only insertions', 'cat', 'carrot'], ['Mixed', 'intent', 'execut']) },
  { id: 'dp-wildcard', title: 'Wildcard matching', group: G, blurb: '? for one letter, * for any number', file: D + '10-wildcard_matching.cpp', fns: ['bool isMatchTab'], build: wildcard, inputs: [text('s', 'adceb'), { key: 'p', label: 'p (? one, * any)', kind: 'text', value: '*a*b', max: 8, pattern: /^[a-z?*]+$/, hint: 'use small letters, ? and * only' }], examples: ex(['s', 'p'], ['A star matches everything', 'aa', '*'], ['Too short', 'aa', 'a'], ['A question mark needs a letter', 'cb', '?a'], ['Star in the middle', 'abcde', 'a*?e']) },
] satisfies Viz[];
