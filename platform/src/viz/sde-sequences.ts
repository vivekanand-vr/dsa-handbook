// Problems that came with the SDE sheet: arrays, strings, lists, stacks, heaps and permutations.
import { type Args, type Input, out, plural, span, type Tones, type Val, type View, type Viz } from './core.ts';
import { csv, ex, grid, gridInput, Heap, line, map, paint, quote, stack, Steps, upTo, words, xy } from './shared.ts';

const ints = (key: string, label: string, value: string, over: Partial<Input> = {}): Input => ({ key, label, kind: 'ints', value, min: 1, max: 9, ...over });
const int = (key: string, label: string, value: string, max: number, min = 1): Input => ({ key, label, kind: 'int', value, min, max });
const text = (key: string, label: string, value: string, max: number, pattern: RegExp, hint: string): Input => ({ key, label, kind: 'text', value, max, pattern, hint });
const rising = (a: number[]) => a.every((x, i) => !i || a[i - 1] <= x);
const letters = (s: string, tones: Tones = {}, ptr = {}, label = 's') => line(label, [...s], tones, ptr);

// ---------- arrays ----------

const duplicate = ({ arr }: Args) => {
  const r = new Steps();
  let slow = arr[0];
  let fast = arr[0];
  const view = (): View[] => [line('nums (read each value as the next index)', arr, slow === fast ? { [slow]: 'mark' } : { [slow]: 'active', [fast]: 'compare' }, slow === fast ? { 'slow, fast': slow } : { slow, fast })];
  const add = (at: string, note: string) => r.add(at, note, view(), { slow, fast });
  add('int slow = nums[0], fast = nums[0];', `Follow the values as arrows: from index i go to index nums[i]. Both pointers start at nums[0] = ${slow}.`);
  do {
    slow = arr[slow];
    fast = arr[arr[fast]];
    add('fast = nums[nums[fast]];', `slow takes one step to ${slow}, fast takes two steps to ${fast}. ${slow === fast ? 'They meet inside the cycle.' : 'Not the same yet.'}`);
  } while (slow !== fast);
  slow = arr[0];
  add('slow = nums[0];', `Put slow back at nums[0] = ${slow} and leave fast at ${fast}. Both are now equally far from the entry of the cycle.`);
  while (slow !== fast) {
    slow = arr[slow];
    fast = arr[fast];
    add('fast = nums[fast];', `One step each: slow is at ${slow} and fast at ${fast}.${slow === fast ? ' They meet at the entry.' : ''}`);
  }
  const from = upTo(arr.length).filter((i) => arr[i] === slow);
  return r.end('return slow;', `Indices ${from.join(' and ')} both lead to ${slow}, so ${slow} is the repeated number.`, [line('nums', arr, paint(from, 'done'))], slow);
};
const oneRepeat = ({ arr }: Args) => {
  if (arr.some((x: number) => x < 1 || x > arr.length - 1)) return `Array: with ${arr.length} numbers, each must be from 1 to ${arr.length - 1}.`;
  const twice = new Set(arr.filter((x: number, i: number) => arr.indexOf(x) !== i));
  return twice.size === 1 ? null : 'Array: exactly one number may be repeated.';
};

const windowDistinct = ({ arr, k }: Args) => {
  const r = new Steps();
  const freq = new Map<number, number>();
  const res: number[] = [];
  const view = (i: number, tones: Tones = {}, hot?: number): View[] => [{ ...line('arr', arr, tones, { i }), range: [Math.max(0, i - k + 1), i] } as View, { ...map('freq: value and copies', [...freq], hot), empty: 'empty' } as View, out('res', res)];
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    freq.set(x, (freq.get(x) ?? 0) + 1);
    r.add('++freq[arr[i]];', `${x} enters the window. ${freq.get(x) === 1 ? 'It is new.' : `There are ${freq.get(x)} copies now.`}`, view(i, { [i]: 'change' }, x), { i });
    if (i >= k) {
      const old = arr[i - k];
      const left = freq.get(old)! - 1;
      if (left) freq.set(old, left);
      else freq.delete(old);
      r.add('if (i >= k && --freq[arr[i - k]] == 0)', `${old} at index ${i - k} leaves. ${left ? `${left === 1 ? 'Another copy is' : `${left} copies are`} still inside, so it keeps counting.` : 'That was its last copy, so erase it.'}`, view(i, { [i - k]: 'dim' }, old), { i });
    }
    if (i >= k - 1) {
      res.push(freq.size);
      r.add('res.push_back(freq.size());', `The window is full and holds ${plural(freq.size, 'different value')}.`, view(i, span(i - k + 1, i, 'active')), { i });
    }
  }
  return r.end('return res;', `Counts for all windows: ${csv(res)}.`, [line('arr', arr), out('res', res, span(0, res.length - 1, 'done'))], csv(res));
};
const windowFits = ({ arr, k }: Args) => (k > arr.length ? 'k cannot be larger than the array.' : null);

// ---------- stacks ----------

const maxOfMins = ({ arr }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const ans: number[] = Array(n + 1).fill(-Infinity);
  const st: number[] = [];
  const view = (i: number, tones: Tones = {}, w = 0): View[] => [line('arr', arr, { ...paint(st, 'mark'), ...tones }, { i }), stack('st (indices)', st), line('ans, by window size', ans.slice(1).map((x) => (x === -Infinity ? '' : x)), w ? { [w - 1]: 'change' } : {}, {}, upTo(n, 1))];
  r.add('stack<int> st;', 'Find how long a window each element can rule as the minimum. The stack keeps indices whose values rise.', view(-1));
  for (let i = 0; i <= n; i++) {
    while (st.length && (i === n || arr[st.at(-1)!] >= arr[i])) {
      const top = st.pop()!;
      const left = st.at(-1) ?? -1;
      const len = i - left - 1;
      const better = arr[top] > ans[len];
      ans[len] = Math.max(ans[len], arr[top]);
      r.add('ans[len] = max(ans[len], value);', `${i === n ? 'The array has ended' : `${arr[i]} is not larger than ${arr[top]}`}, so ${arr[top]} is done. It is the minimum from index ${left + 1} to ${i - 1}, a window of ${len}. ${better ? `Best so far for size ${len}.` : `Size ${len} already has ${ans[len]}.`}`, view(i, { ...span(left + 1, i - 1, 'compare'), [top]: 'active' }, len), { i, left, len });
    }
    st.push(i);
    if (i < n) r.add('st.push(i);', `Push index ${i} (value ${arr[i]}).`, view(i, { [i]: 'active' }), { i });
  }
  st.length = 0;
  for (let w = n - 1; w >= 1; w--) {
    const old = ans[w];
    ans[w] = Math.max(ans[w], ans[w + 1]);
    r.add('for (int w = n - 1; w >= 1; --w)', `Size ${w}: a minimum for size ${w + 1} also works for size ${w}. ${ans[w] === old ? `${old} is already at least ${ans[w + 1]}.` : `Take ${ans[w]}.`}`, view(-1, {}, w), { w });
  }
  const res = ans.slice(1);
  return r.end('return vector<int>', `Best minimum for sizes 1 to ${n}: ${csv(res)}.`, [line('arr', arr), line('ans, by window size', res, span(0, n - 1, 'done'), {}, upTo(n, 1))], csv(res));
};

const celebrity = ({ m }: Args) => {
  const r = new Steps();
  const n = m.length;
  let top = 0;
  let down = n - 1;
  const outs = new Set<number>();
  const people = (): View => line('people', upTo(n), { ...paint(outs, 'dim'), ...(top === down ? { [top]: 'mark' } : { [top]: 'active', [down]: 'active' }) }, top === down ? { candidate: top } : { top, down });
  const view = (t: Tones = {}): View[] => [people(), grid('mat: does the row know the column?', m, t, upTo(n), upTo(n))];
  r.add('int top = 0, down = n - 1;', 'Anyone could be the celebrity. Each question to a pair of people rules one of them out.', view(), { top, down });
  while (top < down) {
    const [a, b] = [top, down];
    const knows = m[a][b];
    outs.add(knows ? a : b);
    knows ? top++ : down--;
    r.add(knows ? 'if (mat[top][down]) ++top;' : 'else --down;', knows ? `${a} knows ${b}. A celebrity knows nobody, so ${a} is out.` : `${a} does not know ${b}. Everyone knows a celebrity, so ${b} is out.`, view({ [xy(a, b)]: 'active' }), { top, down });
  }
  const ok: Tones = {};
  for (let i = 0; i < n; i++) {
    if (i === top) continue;
    const bad = m[top][i] || !m[i][top];
    if (bad) return r.end('if (mat[top][i] || !mat[i][top]) return -1;', m[top][i] ? `Check ${top}: it knows ${i}, so there is no celebrity.` : `Check ${top}: ${i} does not know it, so there is no celebrity.`, view({ ...ok, [xy(top, i)]: 'change', [xy(i, top)]: 'change' }), -1);
    ok[xy(top, i)] = ok[xy(i, top)] = 'done';
    r.add('if (mat[top][i] || !mat[i][top]) return -1;', `Check ${top} against ${i}: ${top} does not know ${i}, and ${i} knows ${top}. Fine.`, view({ ...ok }), { top, i });
  }
  return r.end('return top;', `${top} knows nobody and everybody knows ${top}. ${top} is the celebrity.`, view(ok), top);
};
const squareMatrix = ({ m }: Args) => (m[0].length === m.length ? null : 'Matrix: needs as many rows as columns.');

// ---------- strings ----------

const versions = ({ a: v1, b: v2 }: Args) => {
  const r = new Steps();
  let [i, j, p, q] = [0, 0, 0, 0];
  const view = (t1: Tones = {}, t2: Tones = {}): View[] => [line('version1', [...v1], { ...span(0, p - 1, 'dim'), ...t1 }, { i }), line('version2', [...v2], { ...span(0, q - 1, 'dim'), ...t2 }, { j })];
  r.add('int i = 0, j = 0;', 'Compare revision by revision. Each pointer marks where the next revision starts.', view());
  while (i < v1.length || j < v2.length) {
    let [a, b] = [0, 0];
    [p, q] = [i, j];
    while (i < v1.length && v1[i] !== '.') a = a * 10 + Number(v1[i++]);
    while (j < v2.length && v2[j] !== '.') b = b * 10 + Number(v2[j++]);
    const t1 = span(p, i - 1, 'active');
    const t2 = span(q, j - 1, 'active');
    const read = (from: number, to: number, x: number) => (from >= to ? 'nothing left, which counts as 0' : String(x));
    r.add('while (j < m && version2[j]', `Read one revision each. version1: ${read(p, i, a)}. version2: ${read(q, j, b)}.`, view(t1, t2), { a, b });
    if (a !== b) return r.end('if (a != b) return a < b ? -1 : 1;', `${a} is ${a < b ? 'smaller' : 'larger'} than ${b}, and the first difference decides. The answer is ${a < b ? -1 : 1}.`, view(t1, t2), a < b ? -1 : 1, { a, b });
    r.add('if (a != b) return a < b ? -1 : 1;', `Both are ${a}. Step over the dots and go on.`, view(span(p, i - 1, 'done'), span(q, j - 1, 'done')), { a, b });
    i++;
    j++;
  }
  return r.end('return 0;', 'Every revision was equal, so the versions are equal.', [line('version1', [...v1], span(0, v1.length - 1, 'done')), line('version2', [...v2], span(0, v2.length - 1, 'done'))], 0);
};

const zFunction = ({ s }: Args) => {
  const r = new Steps();
  const n = s.length;
  const z: number[] = Array(n).fill(0);
  let [l, R] = [0, 0];
  const view = (i: number, t: Tones = {}, hot = false): View[] => [{ ...letters(s, t, { i }), range: R > l ? [l, R - 1] : undefined } as View, line('z', z.map((x, k) => (k <= Math.max(0, i) ? x : '')), hot ? { [i]: 'change' } : {})];
  r.add('vector<int> z(n, 0);', 'z[i] is how far the text from i matches the start of s. The bracket will mark the match that reaches furthest right.', view(0));
  for (let i = 1; i < n; i++) {
    if (i < R) {
      z[i] = Math.min(R - i, z[i - l]);
      r.add('if (i < r) z[i] = min(r - i, z[i - l]);', `Index ${i} is inside the window and is a copy of index ${i - l}. So z[${i}] starts at min(${R - i}, ${z[i - l]}) = ${z[i]}, without comparing letters.`, view(i, { [i]: 'active', [i - l]: 'mark' }, true), { i, l, r: R });
    }
    for (;;) {
      const [a, b] = [z[i], i + z[i]];
      const same = b < n && s[a] === s[b];
      r.add('while (i + z[i] < n && s[z[i]] == s[i + z[i]]) ++z[i];', b >= n ? `The string ends here, so z[${i}] = ${z[i]}.` : same ? `s[${a}] and s[${b}] are both ${s[a]}, so z[${i}] grows to ${z[i] + 1}.` : `s[${a}] = ${s[a]} but s[${b}] = ${s[b]}, so z[${i}] = ${z[i]}.`, view(i, { ...span(0, a - 1, 'mark'), ...span(i, b - 1, 'mark'), ...(b < n ? { [a]: 'compare', [b]: 'compare' } : {}) }, true), { i, l, r: R });
      if (!same) break;
      z[i]++;
    }
    if (i + z[i] > R) {
      [l, R] = [i, i + z[i]];
      r.add('r = i + z[i];', `This match reaches further right than any before. The window is now index ${l} to ${R - 1}.`, view(i, span(l, R - 1, 'active')), { i, l, r: R });
    }
  }
  return r.end('return z;', `z = ${csv(z)}.`, [letters(s), line('z', z, span(0, n - 1, 'done'))], csv(z));
};

const rabinKarp = ({ s, p }: Args) => {
  const r = new Steps();
  const [BASE, MOD] = [31, 1000000007];
  const [n, m] = [s.length, p.length];
  const code = (c: string) => c.charCodeAt(0) - 96;
  const res: number[] = [];
  const view = (i: number, tone?: Tones[string]): View[] => [{ ...letters(s, i >= 0 && tone ? span(i, i + m - 1, tone) : {}, { i }, 'text'), range: i >= 0 ? [i, i + m - 1] : undefined } as View, letters(p, {}, {}, 'pattern'), out('res', res)];
  if (m > n) {
    r.add('int n = text.size(), m = pattern.size();', `The text has ${plural(n, 'letter')}, the pattern ${m}.`, view(-1));
    return r.end('if (m > n) return res;', 'The pattern is longer than the text, so it cannot occur.', view(-1), 'none');
  }
  const hash = (t: string) => [...t].reduce((h, c) => (h * BASE + code(c)) % MOD, 0);
  const want = hash(p);
  let have = hash(s.slice(0, m));
  let power = 1;
  for (let i = 1; i < m; i++) power = (power * BASE) % MOD;
  r.add('want = (want * BASE', `Read the pattern as a number in base ${BASE} with a = 1, b = 2 and so on: ${want}.`, view(-1), { want });
  r.add('have = (have * BASE + (text[i]', `Do the same with the first ${plural(m, 'letter')} of the text: ${have}.`, view(0, 'active'), { want, have });
  for (let i = 0; i + m <= n; i++) {
    const hit = have === want;
    if (hit && s.slice(i, i + m) === p) res.push(i);
    r.add('if (have == want && text.compare', hit ? `The hashes are both ${want}. The letters are equal too, so record index ${i}.` : `${have} is not ${want}, so ${quote(s.slice(i, i + m))} cannot be a match. No letter is compared.`, view(i, hit ? 'done' : 'dim'), { i, want, have });
    if (i + m < n) {
      const old = have;
      have = (have - ((code(s[i]) * power) % MOD) + MOD) % MOD;
      have = (have * BASE + code(s[i + m])) % MOD;
      r.add('have = (have * BASE + (text[i + m]', `Roll on: take ${s[i]} away (${code(s[i])} × ${power}) from ${old}, multiply by ${BASE} and add ${s[i + m]} (${code(s[i + m])}). The new hash is ${have}.`, view(i + 1, 'active'), { i, want, have });
    }
  }
  return r.end('return res;', res.length ? `The pattern occurs at ${csv(res)}.` : 'The pattern does not occur.', [letters(s, paint(res.flatMap((i) => upTo(m, i)), 'done'), {}, 'text'), letters(p, {}, {}, 'pattern'), out('res', res)], res.length ? csv(res) : 'none');
};

// ---------- linked lists and heaps ----------

const mergeTwo = ({ a, b }: Args) => {
  const r = new Steps();
  const res: number[] = [];
  let [i, j] = [0, 0];
  const chain = (label: string, v: Val[], tones: Tones = {}, ptr: Record<string, number | null> = {}): View => (v.length ? { k: 'list', label, vals: v, next: v.map((_, k) => (k + 1 < v.length ? k + 1 : null)), ptr, tones } : { k: 'array', label, cells: [], index: false, empty: 'nullptr' });
  const view = (ta: Tones = {}, tb: Tones = {}): View[] => [chain('a: what is left', a.slice(i), ta, { a: 0 }), chain('b: what is left', b.slice(j), tb, { b: 0 }), chain('result', res, res.length ? { [res.length - 1]: 'change' } : {}, { tail: res.length - 1 })];
  r.add('ListNode* tail = &dummy;', 'tail marks the end of the result. It starts on a dummy node, so the first real node needs no special case.', view());
  while (i < a.length && j < b.length) {
    const [x, y] = [a[i], b[j]];
    r.add('if (a->val <= b->val) {', `Compare the two fronts, ${x} and ${y}. ${x <= y ? (x === y ? 'They are equal, so take the one from a.' : `${x} is smaller.`) : `${y} is smaller.`}`, view({ 0: 'compare' }, { 0: 'compare' }));
    res.push(x <= y ? x : y);
    x <= y ? i++ : j++;
    r.add(x <= y ? 'tail->next = a;' : 'tail->next = b;', `Link ${res.at(-1)} behind the result and step past it.`, view());
  }
  const rest = [...a.slice(i), ...b.slice(j)];
  r.add('tail->next = a ? a : b;', rest.length ? `One list is used up. The rest (${csv(rest)}) is sorted and linked already, so attach it in one go.` : 'Both lists are used up.', view(span(0, a.length - i - 1, 'active'), span(0, b.length - j - 1, 'active')));
  res.push(...rest);
  return r.end('return dummy.next;', res.length ? `The merged list is ${csv(res)}.` : 'Both lists were empty, so the result is empty.', [chain('result', res, span(0, res.length - 1, 'done'), { head: 0 })], res.length ? csv(res) : 'empty');
};
const bothSorted = ({ a, b }: Args) => (rising(a) && rising(b) ? null : 'Lists: both must be in ascending order.');

const rowsText = (s: string) => s.split(';').map((x) => words(x).map(Number));
const mergeArrays = ({ rows }: Args) => {
  const r = new Steps();
  const a = rowsText(rows);
  const heap = new Heap<number[]>('pq: value (row)', (x, y) => (x[0] - y[0] || x[1] - y[1]) < 0, (x) => `${x[0]} (${x[1]})`);
  const res: number[] = [];
  const at = a.map(() => 0);
  const view = (row = -1, id?: number): View[] => [...a.map((v, k) => ({ ...line(`row ${k}`, v, { ...span(0, at[k] - 1, 'dim'), ...(at[k] < v.length ? { [at[k]]: k === row ? 'active' : 'mark' } : {}) }), empty: 'empty' }) as View), heap.view({}, id), out('res', res)];
  a.forEach((v, row) => {
    if (!v.length) return r.add('if (!arrays[row].empty())', `Row ${row} is empty, so it has nothing to offer.`, view(row));
    const id = heap.push([v[0], row, 0]);
    r.add('if (!arrays[row].empty())', `Push ${v[0]}, the front of row ${row}.`, view(row, id));
  });
  while (heap.size) {
    const [value, row, col] = heap.pop();
    res.push(value);
    at[row]++;
    r.add('res.push_back(value);', `${value} is the smallest front. Move it to the result.`, view(row), { value, row, col });
    if (col + 1 < a[row].length) {
      const id = heap.push([a[row][col + 1], row, col + 1]);
      r.add('if (col + 1 < (int)arrays[row].size())', `Row ${row} moves up: push its next value, ${a[row][col + 1]}.`, view(row, id), { row, col: col + 1 });
    } else r.add('if (col + 1 < (int)arrays[row].size())', `Row ${row} is used up, so nothing is pushed.`, view(), { row, col });
  }
  return r.end('return res;', `The heap is empty. Merged: ${csv(res)}.`, [out('res', res, span(0, res.length - 1, 'done'))], csv(res));
};
const rowsSorted = ({ rows }: Args) => {
  const a = rowsText(rows);
  if (a.length > 4 || a.some((v) => v.length > 5)) return 'Arrays: use at most 4 arrays with at most 5 numbers each.';
  if (!a.flat().length) return 'Arrays: enter at least one number.';
  return a.every(rising) ? null : 'Arrays: each one must be in ascending order.';
};

// ---------- permutations ----------

const permutations = ({ arr }: Args) => {
  const r = new Steps();
  const a = [...arr];
  const ids = upTo(a.length);
  const res: string[] = [];
  const n = a.length;
  const view = (ind: number, t: Tones = {}): View[] => [{ k: 'array', label: 'nums', cells: ids.map((id) => ({ id, v: arr[id] })), tones: Object.fromEntries(Object.entries({ ...span(0, ind - 1, 'mark'), ...t }).map(([p, x]) => [ids[+p], x])), ptr: ind < n ? { ind } : undefined }, out('res', res)];
  const swap = (i: number, j: number) => ([a[i], a[j], ids[i], ids[j]] = [a[j], a[i], ids[j], ids[i]]);
  r.add('solve(0, nums, res);', 'Fill the positions from left to right. Marked positions are fixed, the others are still free.', view(0));
  const go = (ind: number) => {
    if (ind === n) {
      res.push(`[${csv(a)}]`);
      r.add('res.push_back(nums);', `Every position is fixed. Record ${csv(a)}.`, view(n, span(0, n - 1, 'done')), { ind });
      return;
    }
    for (let i = ind; i < n; i++) {
      swap(ind, i);
      r.add('swap(nums[ind], nums[i]);', i === ind ? `Position ${ind}: keep ${a[ind]} where it is.` : `Position ${ind}: swap ${a[ind]} in from index ${i}.`, view(ind, { [ind]: 'active', ...(i !== ind ? { [i]: 'change' } : {}) }), { ind, i });
      go(ind + 1);
      swap(ind, i);
      if (i !== ind) r.add('swap(nums[ind], nums[i]);@2', `Back at position ${ind}: undo the swap with index ${i}.`, view(ind, { [ind]: 'change', [i]: 'change' }), { ind, i });
    }
  };
  go(0);
  return r.end('return res;', `All ${plural(res.length, 'permutation')} found.`, view(0, span(0, n - 1, 'done')), res.join(' '));
};
const noRepeats = ({ arr }: Args) => (new Set(arr).size === arr.length ? null : 'Array: every number must be different.');

const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));
const kthPermutation = ({ n, k }: Args) => {
  const r = new Steps();
  const nums = upTo(n, 1);
  let fact = factorial(n - 1);
  let left = k;
  let ans = '';
  const view = (block = -1): View[] => [line('numbers not used yet', nums, block >= 0 ? { [block]: 'active' } : {}, block >= 0 ? { block } : {}), out('ans', [...ans])];
  r.add('numbers.push_back(n);', `The first digit splits the ${factorial(n)} permutations into ${plural(n, 'block')} of ${fact}, one block for each number.`, view(), { fact, k: left });
  left--;
  r.add('--k;', `Count from 0, so k = ${left}.`, view(), { fact, k: left });
  for (;;) {
    const block = Math.floor(left / fact);
    r.add('int block = k / fact;', `${left} / ${fact} = ${block}, so the digit is ${nums[block]}, the number at index ${block}.${block ? ` That skips ${block * fact} permutations.` : ''}`, view(block), { fact, k: left, block });
    ans += nums[block];
    nums.splice(block, 1);
    r.add('numbers.erase(numbers.begin() + block);', `Write ${ans.at(-1)} and take it off the list.`, view(), { fact, k: left });
    if (!nums.length) break;
    left %= fact;
    fact /= nums.length;
    r.add('fact /= numbers.size();', `Go inside that block: k = ${left}. Its own blocks have ${plural(fact, 'permutation')} each.`, view(), { fact, k: left });
  }
  return r.end('return ans;', `Permutation number ${k} is ${ans}.`, [out('ans', [...ans], span(0, n - 1, 'done'))], ans);
};
const kInRange = ({ n, k }: Args) => (k <= factorial(n) ? null : `k: there are only ${factorial(n)} permutations of ${plural(n, 'number')}.`);

const A = 'Module 03-Arrays/02-Medium/';
const S = 'Module 05-Strings/';
const R = 'Module 07-Recursion/03-Try All Combos/';
const Q = 'Module 09-Stacks & Queues/04-Hard/';
const VERSION = /^\d{1,4}(\.\d{1,4})*$/;

export default [
  { id: 'find-duplicate', title: 'Find the duplicate number', group: 'Arrays', blurb: 'The array is a list with a cycle', file: A + '15-find_the_duplicate_number.cpp', fns: ['int findDuplicate'], build: duplicate, check: oneRepeat,
    inputs: [ints('arr', 'Array', '1, 3, 4, 2, 2', { min: 2 })], examples: ex(['arr'], ['Duplicate in front', '3, 1, 3, 4, 2'], ['All the same', '3, 3, 3, 3, 3'], ['Two numbers', '1, 1'], ['A long tail', '2, 5, 1, 6, 3, 4, 3']) },
  { id: 'merge-two-lists', title: 'Merge two sorted lists', group: 'Linked lists', blurb: 'Link the smaller front', file: 'Module 06-Linked List/03-Medium Linked List/15-merge_two_sorted_lists.cpp', fns: ['ListNode* mergeTwoLists'], build: mergeTwo, check: bothSorted,
    inputs: [ints('a', 'List a', '1, 2, 4', { min: 0, max: 6 }), ints('b', 'List b', '1, 3, 4', { min: 0, max: 6 })], examples: ex(['a', 'b'], ['One is empty', '', '2, 5'], ['One goes first', '1, 2, 3', '7, 8'], ['Taking turns', '1, 5, 9', '3, 7, 11'], ['Equal values', '2, 2', '2, 2']) },
  { id: 'permutations', title: 'Permutations', group: 'Recursion', blurb: 'Swap in, recurse, swap back', file: R + '09-permutations.cpp', fns: ['void solve', 'vector<vector<int>> permute'], build: permutations, check: noRepeats,
    inputs: [ints('arr', 'nums', '1, 2, 3', { max: 4 })], examples: ex(['arr'], ['Two numbers', '0, 1'], ['One number', '7'], ['Four numbers', '1, 2, 3, 4'], ['Not sorted', '5, -1, 2']) },
  { id: 'kth-permutation', title: 'Kth permutation sequence', group: 'Recursion', blurb: 'Skip whole blocks', file: R + '10-kth_permutation_sequence.cpp', fns: ['string getPermutation'], build: kthPermutation, check: kInRange,
    inputs: [int('n', 'n', '4', 7), int('k', 'k', '17', 5040)], examples: ex(['n', 'k'], ['The first one', '3', '1'], ['The last one', '4', '24'], ['End of a block', '4', '6'], ['Seven digits', '7', '2500']) },
  { id: 'max-of-mins', title: 'Maximum of minimums of every window', group: 'Monotonic stacks', blurb: 'How long does each value stay the minimum?', file: Q + '06-maximum_of_minimums_of_every_window.cpp', fns: ['vector<int> maxOfMins'], build: maxOfMins,
    inputs: [ints('arr', 'Array', '10, 20, 30, 50, 10, 70, 30')], examples: ex(['arr'], ['Rising', '10, 20, 30'], ['Falling', '9, 6, 4, 1'], ['All equal', '5, 5, 5'], ['One value', '8']) },
  { id: 'celebrity', title: 'The celebrity problem', group: 'Stacks and queues', blurb: 'Each question rules one person out', file: Q + '07-celebrity_problem.cpp', fns: ['int celebrity'], build: celebrity, check: squareMatrix,
    inputs: [gridInput('m', 'Who knows whom (rows separated by ;)', '0, 1, 0; 0, 0, 0; 0, 1, 0', [0, 1], { max: 6 })], examples: ex(['m'], ['They know each other', '0, 1; 1, 0'], ['Four people', '0, 0, 1, 1; 1, 0, 1, 0; 0, 0, 0, 0; 0, 1, 1, 0'], ['Nobody knows anybody', '0, 0, 0; 0, 0, 0; 0, 0, 0'], ['Alone at the party', '0']) },
  { id: 'str-compare-versions', title: 'Compare version numbers', group: 'Strings', blurb: 'One revision at a time', file: S + '02-Medium/09-compare_version_numbers.cpp', fns: ['int compareVersion'], build: versions,
    inputs: [text('a', 'version1', '1.01.2', 14, VERSION, 'use numbers separated by single dots, such as 1.0.2'), text('b', 'version2', '1.1.10', 14, VERSION, 'use numbers separated by single dots, such as 1.0.2')], examples: ex(['a', 'b'], ['Leading zeros', '1.01', '1.001'], ['Different lengths', '1.0.1', '1'], ['Missing means zero', '1', '1.0.0'], ['Decided at once', '2.1', '1.9.9']) },
  { id: 'str-z-function', title: 'Z function', group: 'Strings: hard', blurb: 'Reuse the match that reaches furthest', file: S + '03-Hard/08-z_function.cpp', fns: ['vector<int> zFunction'], build: zFunction,
    inputs: [text('s', 's', 'aabxaab', 14, /^\S+$/, 'leave out spaces')], examples: ex(['s'], ['All the same', 'aaaaa'], ['Nothing repeats', 'abcde'], ['Pattern search: ab in cabab', 'ab#cabab'], ['Repeating blocks', 'abcabcab']) },
  { id: 'str-rabin-karp', title: 'Rabin-Karp', group: 'Strings: hard', blurb: 'Roll a hash along the text', file: S + '03-Hard/09-rabin_karp.cpp', fns: ['vector<int> rabinKarp'], build: rabinKarp,
    inputs: [text('s', 'text', 'abcab', 12, /^[a-z]+$/, 'use lowercase letters only'), text('p', 'pattern', 'ab', 5, /^[a-z]+$/, 'use lowercase letters only')], examples: ex(['s', 'p'], ['Overlapping matches', 'aaaa', 'aa'], ['No match', 'abcde', 'x'], ['Match at the end', 'zxyzxq', 'zxq'], ['Pattern is the text', 'code', 'code'], ['Pattern too long', 'ab', 'abc']) },
  { id: 'distinct-in-window', title: 'Distinct numbers in every window', group: 'Sliding window and two pointers', blurb: 'One value in, one value out', file: 'Module 10-Sliding Window & Two Pointers/01-Medium/09-distinct_numbers_in_window.cpp', fns: ['vector<int> distinctInWindows'], build: windowDistinct, check: windowFits,
    inputs: [ints('arr', 'Array', '1, 2, 1, 3, 4, 3', { max: 10 }), int('k', 'Window size (k)', '3', 10)], examples: ex(['arr', 'k'], ['Windows of one', '1, 1, 2, 2', '1'], ['All equal', '4, 4, 4, 4', '2'], ['One window', '3, 1, 3, 2', '4'], ['All different', '1, 2, 3, 4, 5', '3']) },
  { id: 'merge-k-arrays', title: 'Merge k sorted arrays', group: 'Heaps', blurb: 'A heap of the array fronts', file: 'Module 11-Heaps/02-Medium/08-merge_k_sorted_arrays.cpp', fns: ['vector<int> mergeKArrays'], build: mergeArrays, check: rowsSorted,
    inputs: [text('rows', 'Arrays', '1, 4, 7; 2, 5; 3, 6, 9', 80, /^[\d\s,;]+$/, 'numbers separated by commas, arrays by semicolons')], examples: ex(['rows'], ['An empty array', '5; ; 1, 2'], ['One array', '1, 2, 3'], ['Equal values', '1, 1; 1'], ['Four arrays', '10, 40; 20, 30; 5; 25, 50']) },
] satisfies Viz[];
