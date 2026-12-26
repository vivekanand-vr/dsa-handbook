// Dynamic programming on grids: paths, two walkers, and squares and rectangles of 1s.
import { type Args, plural, type Tones, type Val, type View, type Viz } from './core.ts';
import { area, blank, csv, ex, grid, gridInput, inf, line, paint, Steps, tint, upTo, xy } from './shared.ts';

const D = 'Module 16-Dynamic Programming/02-2D DP and Grids/';
const S = 'Module 16-Dynamic Programming/08-DP on Squares/';
const G = 'Dynamic programming: grids';

const training = ({ m }: Args) => {
  const r = new Steps();
  const n = m.length;
  const dp = blank(n, 4);
  const from = blank(n, 4) as number[][];
  const view = (p: Tones = {}, d: Tones = {}): View[] => [grid('points', m, p, upTo(n).map((i) => `day ${i}`), ['a0', 'a1', 'a2']), grid('dp: best total if this activity is forbidden', dp, d, upTo(n).map((i) => `day ${i}`), ['a0', 'a1', 'a2', 'none'])];
  r.add('vector<vector<int>> dp(n, vector<int>(4, 0));', 'The same activity may not be done on two days in a row. So the table has a column for each activity that is forbidden, and one for no limit.', view());
  for (let day = 0; day < n; day++)
    for (let last = 0; last < 4; last++) {
      const opts = [0, 1, 2].filter((a) => a !== last).map((a) => ({ a, v: m[day][a] + (day ? (dp[day - 1][a] as number) : 0) }));
      const top = opts.reduce((x, y) => (y.v > x.v ? y : x));
      dp[day][last] = top.v;
      from[day][last] = top.a;
      r.add('if (a != last) dp[day][last] = max(', `Day ${day}, ${last === 3 ? 'nothing forbidden' : `a${last} forbidden`}: ${opts.map(({ a, v }) => `a${a} gives ${day ? `${m[day][a]} + ${dp[day - 1][a]} = ` : ''}${v}`).join(', ')}. The best is ${top.v}.`, view(paint(opts.map((o) => xy(day, o.a)), 'active'), { ...(day ? paint(opts.map((o) => xy(day - 1, o.a)), 'compare') : {}), [xy(day, last)]: 'change' }), { day, last });
    }
  const path: Tones = {};
  for (let day = n - 1, last = 3; day >= 0; day--) path[xy(day, (last = from[day][last]))] = 'done';
  return r.end('return dp[n - 1][3];', `The best total is ${dp[n - 1][3]}. The highlighted activities add up to it.`, view(path, { [xy(n - 1, 3)]: 'done' }), dp[n - 1][3]);
};

const uniquePaths = ({ rows, cols }: Args) => {
  const r = new Steps();
  const dp = upTo(rows).map((i) => upTo(cols).map((j): Val => (i && j ? '' : 1)));
  const view = (t: Tones = {}): View[] => [grid('dp: ways to reach each cell', dp, t, upTo(rows), upTo(cols))];
  r.add('vector<vector<int>> dp(m, vector<int>(n, 1));', 'Only moves to the right and down are allowed. So there is one way to each cell of the first row and the first column.', view({ ...area(0, 0, 0, cols - 1, 'mark'), ...area(0, 0, rows - 1, 0, 'mark') }));
  for (let i = 1; i < rows; i++)
    for (let j = 1; j < cols; j++) {
      const [up, left] = [dp[i - 1][j] as number, dp[i][j - 1] as number];
      dp[i][j] = up + left;
      r.add('dp[r][c] = dp[r - 1][c] + dp[r][c - 1];', `The last move into (${i}, ${j}) comes from above or from the left: ${up} + ${left} = ${up + left}.`, view({ [xy(i - 1, j)]: 'compare', [xy(i, j - 1)]: 'compare', [xy(i, j)]: 'change' }), { r: i, c: j });
    }
  const ans = dp[rows - 1][cols - 1] as number;
  return r.end('return dp[m - 1][n - 1];', `There ${ans === 1 ? 'is 1 path' : `are ${ans} paths`} to the bottom right cell.`, view({ [xy(rows - 1, cols - 1)]: 'done' }), ans);
};

const obstacles = ({ m }: Args) => {
  const r = new Steps();
  const [R, C] = [m.length, m[0].length];
  const dp = blank(R, C);
  const walls = tint(m as number[][], (v) => v === 1 && 'dim');
  const view = (t: Tones = {}): View[] => [grid('grid (1 is an obstacle)', m, walls, upTo(R), upTo(C)), grid('dp: ways to reach each cell', dp, { ...walls, ...t }, upTo(R), upTo(C))];
  r.add('vector<vector<int>> dp(m, vector<int>(n, 0));', 'Count the ways to each cell. An obstacle has 0 ways, and so nothing passes through it.', view());
  for (let i = 0; i < R; i++)
    for (let j = 0; j < C; j++) {
      const here = xy(i, j);
      if (m[i][j]) {
        dp[i][j] = 0;
        r.add('if (grid[r][c] == 1) continue;', `(${i}, ${j}) is an obstacle: 0 ways.`, view({ [here]: 'change' }), { r: i, c: j });
        continue;
      }
      if (!i && !j) {
        dp[i][j] = 1;
        r.add('if (r == 0 && c == 0) dp[r][c] = 1;', 'The start is open: one way to be there.', view({ [here]: 'change' }), { r: i, c: j });
        continue;
      }
      const up = i ? (dp[i - 1][j] as number) : 0;
      const left = j ? (dp[i][j - 1] as number) : 0;
      dp[i][j] = up + left;
      r.add('else dp[r][c] = (r ? dp[r - 1][c] : 0) + (c ? dp[r][c - 1] : 0);', `(${i}, ${j}): ${up} from above and ${left} from the left make ${up + left}.`, view({ ...(i ? { [xy(i - 1, j)]: 'compare' } : {}), ...(j ? { [xy(i, j - 1)]: 'compare' } : {}), [here]: 'change' }), { r: i, c: j });
    }
  const ans = dp[R - 1][C - 1] as number;
  return r.end('return dp[m - 1][n - 1];', `There ${ans === 1 ? 'is 1 path' : `are ${ans} paths`} around the obstacles.`, view({ [xy(R - 1, C - 1)]: 'done' }), ans);
};

const minPath = ({ m }: Args) => {
  const r = new Steps();
  const [R, C] = [m.length, m[0].length];
  const dp = blank(R, C) as number[][];
  const view = (t: Tones = {}, g: Tones = {}): View[] => [grid('grid', m, g, upTo(R), upTo(C)), grid('dp: cheapest sum up to each cell', dp, t, upTo(R), upTo(C))];
  r.add('vector<vector<int>> dp(m, vector<int>(n));', 'The cheapest way into a cell comes from the cheaper of two neighbours: above or left.', view());
  for (let i = 0; i < R; i++)
    for (let j = 0; j < C; j++) {
      if (!i && !j) {
        dp[0][0] = m[0][0];
        r.add('dp[r][c] = grid[r][c];', `The start costs its own value, ${m[0][0]}.`, view({ '0,0': 'change' }, { '0,0': 'active' }), { r: 0, c: 0 });
        continue;
      }
      const up = i ? dp[i - 1][j] : Infinity;
      const left = j ? dp[i][j - 1] : Infinity;
      dp[i][j] = m[i][j] + Math.min(up, left);
      r.add('dp[r][c] = grid[r][c] + min(up, left);', `(${i}, ${j}): ${i && j ? `the cheaper of ${up} (above) and ${left} (left) is ${Math.min(up, left)}` : `the only way in is from ${i ? 'above' : 'the left'}, ${Math.min(up, left)}`}. Plus ${m[i][j]} makes ${dp[i][j]}.`, view({ ...(i ? { [xy(i - 1, j)]: 'compare' } : {}), ...(j ? { [xy(i, j - 1)]: 'compare' } : {}), [xy(i, j)]: 'change' }, { [xy(i, j)]: 'active' }), { r: i, c: j, up: inf(up), left: inf(left) });
    }
  const path: Tones = { '0,0': 'done' };
  for (let i = R - 1, j = C - 1; i || j; ) {
    path[xy(i, j)] = 'done';
    if (!j || (i && dp[i - 1][j] <= dp[i][j - 1])) i--;
    else j--;
  }
  return r.end('return dp[m - 1][n - 1];', `The cheapest path costs ${dp[R - 1][C - 1]}. It is highlighted.`, view(path, path), dp[R - 1][C - 1]);
};

const triangleOf = (s: string) => s.split(';').map((l) => l.trim().split(/[\s,]+/).filter(Boolean).map(Number)).filter((l) => l.length);
const triangleRule = ({ t }: Args) => {
  const a = triangleOf(t);
  if (!a.length || a.length > 6) return 'Triangle: enter 1 to 6 rows.';
  const bad = a.findIndex((l, i) => l.length !== i + 1);
  return bad >= 0 ? `Triangle: row ${bad + 1} needs ${plural(bad + 1, 'value')}.` : a.flat().some((v) => !Number.isInteger(v) || Math.abs(v) > 99) ? 'Triangle: every value must be a whole number from -99 to 99.' : null;
};
const triangle = ({ t: raw }: Args) => {
  const r = new Steps();
  const t = triangleOf(raw);
  const n = t.length;
  const full = (x: number[][]) => x.map((l) => upTo(n).map((j): Val => l[j] ?? ''));
  const dp = blank(n, n) as number[][];
  dp[n - 1] = [...t[n - 1]];
  const edge = Object.assign({}, ...t.map((l, i) => paint(upTo(n - l.length, l.length).map((j) => xy(i, j)), 'dim'))) as Tones;
  const view = (d: Tones = {}, g: Tones = {}): View[] => [grid('triangle', full(t), { ...edge, ...g }, upTo(n), upTo(n)), grid('dp: cheapest way down from each cell', dp, { ...edge, ...d }, upTo(n), upTo(n))];
  r.add('vector<vector<int>> dp = t;', 'Work from the bottom up. A cell of the last row is the end of a path, so its cost is its own value.', view(area(n - 1, 0, n - 1, n - 1, 'mark')));
  for (let i = n - 2; i >= 0; i--) {
    for (let j = 0; j <= i; j++) {
      const [a, b] = [dp[i + 1][j], dp[i + 1][j + 1]];
      dp[i][j] = t[i][j] + Math.min(a, b);
      r.add('dp[r][c] = t[r][c] + min(dp[r + 1][c], dp[r + 1][c + 1]);', `From (${i}, ${j}) the way goes on to ${a} or ${b}. The cheaper one plus ${t[i][j]} makes ${dp[i][j]}.`, view({ [xy(i + 1, j)]: 'compare', [xy(i + 1, j + 1)]: 'compare', [xy(i, j)]: 'change' }, { [xy(i, j)]: 'active' }), { r: i, c: j });
    }
  }
  const path: Tones = {};
  for (let i = 0, j = 0; i < n; i++) {
    path[xy(i, j)] = 'done';
    if (i + 1 < n && dp[i + 1][j + 1] < dp[i + 1][j]) j++;
  }
  return r.end('return dp[0][0];', `The cheapest path from top to bottom costs ${dp[0][0]}.`, view({ '0,0': 'done' }, path), dp[0][0]);
};

const falling = ({ m }: Args) => {
  const r = new Steps();
  const n = m.length;
  const dp = blank(n, n) as number[][];
  dp[0] = [...m[0]];
  const view = (d: Tones = {}, g: Tones = {}): View[] => [grid('a', m, g, upTo(n), upTo(n)), grid('dp: cheapest path that ends here', dp, d, upTo(n), upTo(n))];
  r.add('vector<vector<int>> dp = a;', 'A path may start anywhere in the first row, so those costs are the values themselves.', view(area(0, 0, 0, n - 1, 'mark')));
  const above = (i: number, j: number) => [j, j - 1, j + 1].filter((c) => c >= 0 && c < n).map((c) => ({ c, v: dp[i - 1][c] })).reduce((x, y) => (y.v < x.v ? y : x));
  for (let i = 1; i < n; i++)
    for (let j = 0; j < n; j++) {
      const near = [j - 1, j, j + 1].filter((c) => c >= 0 && c < n);
      const up = above(i, j);
      dp[i][j] = m[i][j] + up.v;
      r.add('dp[r][c] = a[r][c] + up;', `(${i}, ${j}) can be reached from ${near.map((c) => dp[i - 1][c]).join(', ')} above it. The smallest, ${up.v}, plus ${m[i][j]} makes ${dp[i][j]}.`, view({ ...paint(near.map((c) => xy(i - 1, c)), 'compare'), [xy(i, j)]: 'change' }, { [xy(i, j)]: 'active' }), { r: i, c: j, up: up.v });
    }
  const ans = Math.min(...dp[n - 1]);
  const path: Tones = {};
  for (let i = n - 1, j = dp[n - 1].indexOf(ans); i >= 0; i--) {
    path[xy(i, j)] = 'done';
    if (i) j = above(i, j).c;
  }
  return r.end('return *min_element(dp[n - 1].begin(), dp[n - 1].end());', `The smallest value in the last row is ${ans}. The highlighted path costs that much.`, view({ [xy(n - 1, dp[n - 1].indexOf(ans))]: 'done' }, path), ans);
};
const square = ({ m }: Args) => (m.length === m[0].length ? null : 'Matrix: needs as many rows as columns.');

const friends = ({ m }: Args) => {
  const r = new Steps();
  const [R, C] = [m.length, m[0].length];
  const dp = upTo(R + 1).map((i) => blank(C, C, i === R ? 0 : '') as number[][]);
  const steps = (r0: number, a: number, b: number) => {
    let top = { a: -1, b: -1, v: -1 };
    for (let x = Math.max(0, a - 1); x <= Math.min(C - 1, a + 1); x++) for (let y = Math.max(0, b - 1); y <= Math.min(C - 1, b + 1); y++) if (dp[r0 + 1][x][y] > top.v) top = { a: x, b: y, v: dp[r0 + 1][x][y] };
    return top;
  };
  const view = (i: number, g: Tones = {}, d: Tones = {}, below: Tones = {}): View[] => [grid('chocolates', m, g, upTo(R), upTo(C)), grid(`row ${i + 1}: best from there on (c1 down, c2 across)`, dp[i + 1], below, upTo(C), upTo(C)), grid(`row ${i}`, dp[i], d, upTo(C), upTo(C))];
  r.add('dp(rows + 1, vector<vector<int>>(cols, vector<int>(cols, 0)));', `Both friends move down one row at a time, so one row number and two columns describe the state. Below the last row there is nothing left: all 0.`, view(R - 1));
  for (let i = R - 1; i >= 0; i--)
    for (let a = 0; a < C; a++)
      for (let b = 0; b < C; b++) {
        const next = steps(i, a, b);
        const here = m[i][a] + (a === b ? 0 : m[i][b]);
        dp[i][a][b] = here + next.v;
        r.add('dp[r][c1][c2] = grid[r][c1] + (c1 != c2 ? grid[r][c2] : 0) + next;', `Row ${i}, columns ${a} and ${b}: ${a === b ? `both on one cell, counted once: ${here}` : `${m[i][a]} + ${m[i][b]} = ${here}`}. The best of the possible next positions is ${next.v}. Total ${here + next.v}.`, view(i, { [xy(i, a)]: 'active', [xy(i, b)]: 'active' }, { [xy(a, b)]: 'change' }, area(Math.max(0, a - 1), Math.max(0, b - 1), Math.min(C - 1, a + 1), Math.min(C - 1, b + 1), 'compare')), { r: i, c1: a, c2: b, next: next.v });
      }
  const path: Tones = {};
  for (let i = 0, a = 0, b = C - 1; i < R; i++) {
    path[xy(i, a)] = 'done';
    path[xy(i, b)] = 'mark';
    ({ a, b } = steps(i, a, b));
  }
  const ans = dp[0][0][C - 1];
  return r.end('return dp[0][0][cols - 1];', `They start in the two top corners, columns 0 and ${C - 1}: at most ${ans} chocolates. The highlighted cells show the two ways.`, view(0, path, { [xy(0, C - 1)]: 'done' }), ans);
};

// ---------- squares and rectangles ----------

const rectangle = ({ m }: Args) => {
  const r = new Steps();
  const C = m[0].length;
  const height: number[] = Array(C).fill(0);
  const left: number[] = Array(C).fill(0);
  const right: number[] = Array(C).fill(C);
  let top = 0;
  let where: Tones = {};
  const ones = tint(m as number[][], (v) => !v && 'dim');
  const view = (g: Tones = {}, t: Tones = {}): View[] => [grid('matrix', m, { ...ones, ...g }, upTo(m.length), upTo(C)), line('height: 1s above, with this one', height, t), line('left: first column of the rectangle', left, t), line('right: one past its last column', right, t)];
  r.add('vector<int> height(cols, 0), left(cols, 0), right(cols, cols);', 'For each cell, think of the rectangle as high as the run of 1s above it, made as wide as possible.', view(), { best: top });
  m.forEach((x: number[], i: number) => {
    let start = 0;
    x.forEach((v, c) => {
      if (v) {
        height[c]++;
        left[c] = Math.max(left[c], start);
      } else {
        height[c] = left[c] = 0;
        start = c + 1;
      }
    });
    r.add('left[c] = max(left[c], runStart);', `Row ${i}, from left to right: update the heights, and how far each rectangle reaches to the left.`, view(area(i, 0, i, C - 1, 'active')), { row: i, best: top });
    let end = C;
    for (let c = C - 1; c >= 0; c--) {
      if (x[c]) right[c] = Math.min(right[c], end);
      else {
        right[c] = C;
        end = c;
        r.add('runEnd = c;', `Row ${i}, column ${c} is 0: the run of 1s ends here.`, view({ [xy(i, c)]: 'active' }, { [c]: 'active' }), { row: i, c, best: top });
        continue;
      }
      const size = height[c] * (right[c] - left[c]);
      const box = area(i - height[c] + 1, left[c], i, right[c] - 1, 'mark');
      const better = size > top;
      if (better) [top, where] = [size, area(i - height[c] + 1, left[c], i, right[c] - 1, 'done')];
      r.add('best = max(best, height[c] * (right[c] - left[c]));', `Row ${i}, column ${c}: height ${height[c]}, columns ${left[c]} to ${right[c] - 1}. Area ${height[c]} × ${right[c] - left[c]} = ${size}. ${better ? 'The best so far.' : `Not more than ${top}.`}`, view({ ...box, [xy(i, c)]: 'active' }, { [c]: 'active' }), { row: i, c, best: top });
    }
  });
  return r.end('return best;', top ? `The largest rectangle of 1s has area ${top}.` : 'There is no 1 at all: area 0.', view(where), top);
};

const squares = ({ m }: Args) => {
  const r = new Steps();
  const [R, C] = [m.length, m[0].length];
  const dp = blank(R, C) as number[][];
  let total = 0;
  const view = (d: Tones = {}, g: Tones = {}): View[] => [grid('matrix', m, { ...tint(m as number[][], (v) => !v && 'dim'), ...g }, upTo(R), upTo(C)), grid('dp: side of the largest square that ends here', dp, d, upTo(R), upTo(C))];
  r.add('vector<vector<int>> dp = matrix;', 'If the largest square with its lower right corner here has side 3, then squares of side 1 and 2 end here too. So the sum of all sides is the number of squares.', view(), { total });
  for (let i = 0; i < R; i++)
    for (let j = 0; j < C; j++) {
      const full = i > 0 && j > 0 && m[i][j];
      const near = full ? [dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]] : [];
      dp[i][j] = full ? 1 + Math.min(...near) : m[i][j];
      total += dp[i][j];
      const k = dp[i][j];
      r.add(full ? 'dp[r][c] = 1 + min({dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]});' : 'total += dp[r][c];', !m[i][j] ? `(${i}, ${j}) is 0: no square ends here.` : full ? `(${i}, ${j}): the smallest of ${csv(near)} is ${k - 1}, so the largest square here has side ${k}. That adds ${plural(k, 'square')}.` : `(${i}, ${j}) lies on the edge, so only a square of side 1 fits. That adds 1.`, view({ ...(full ? { [xy(i - 1, j)]: 'compare', [xy(i, j - 1)]: 'compare', [xy(i - 1, j - 1)]: 'compare' } : {}), [xy(i, j)]: 'change' }, k ? area(i - k + 1, j - k + 1, i, j, 'mark') : { [xy(i, j)]: 'active' }), { r: i, c: j, total });
    }
  return r.end('return total;', `All sides add up to ${plural(total, 'square')}.`, view(tint(dp, (v) => v > 0 && 'done')), total);
};

const side = (key: string, label: string, value: string) => ({ key, label, kind: 'int' as const, value, min: 1, max: 7 });
export default [
  { id: 'ninja-training', title: "Ninja's training", group: G, blurb: 'Remember what is forbidden', file: D + '01-ninjas_training.cpp', fns: ['int ninjaTab'], build: training, inputs: [{ key: 'm', label: 'Points (3 activities per day)', kind: 'rows', value: '10, 40, 70; 20, 50, 80; 30, 60, 90', min: 1, max: 6, cols: [3, 3], range: [0, 99] }], examples: ex(['m'], ['One day', '5, 9, 2'], ['The best one twice in a row', '1, 50, 2; 3, 60, 40'], ['All equal', '5, 5, 5; 5, 5, 5; 5, 5, 5'], ['Four days', '18, 11, 19; 4, 13, 7; 1, 8, 13; 10, 2, 6']) },
  { id: 'unique-paths', title: 'Unique paths', group: G, blurb: 'Ways from above plus ways from the left', file: D + '02-unique_paths.cpp', fns: ['int uniquePathsTab'], build: uniquePaths, inputs: [side('rows', 'Rows', '3'), side('cols', 'Columns', '4')], examples: ex(['rows', 'cols'], ['One row', '1', '5'], ['Two by two', '2', '2'], ['Square', '4', '4'], ['Large', '7', '7']) },
  { id: 'unique-paths-ii', title: 'Unique paths II', group: G, blurb: 'An obstacle has no ways', file: D + '03-unique_paths_II.cpp', fns: ['int uniquePathsTab'], build: obstacles, inputs: [gridInput('m', 'Grid (1 is an obstacle)', '0, 0, 0; 0, 1, 0; 0, 0, 0', [0, 1])], examples: ex(['m'], ['Start blocked', '1, 0; 0, 0'], ['Walled off', '0, 0, 1; 0, 1, 0; 1, 0, 0'], ['No obstacles', '0, 0, 0; 0, 0, 0'], ['One row', '0, 0, 0, 0']) },
  { id: 'min-path-sum', title: 'Minimum path sum', group: G, blurb: 'The cheaper of two neighbours', file: D + '04-minimum_path_sum.cpp', fns: ['int minPathSumTab'], build: minPath, inputs: [gridInput('m', 'Grid', '1, 3, 1; 1, 5, 1; 4, 2, 1', [0, 99])], examples: ex(['m'], ['One row', '1, 2, 3, 4'], ['One column', '5; 1; 2'], ['Around the hill', '1, 9, 1, 1; 1, 9, 1, 9; 1, 1, 1, 1'], ['One cell', '7']) },
  { id: 'triangle', title: 'Triangle', group: G, blurb: 'From the last row up to the top', file: D + '05-triangle.cpp', fns: ['int minimumTotalTab'], build: triangle, check: triangleRule, inputs: [{ key: 't', label: 'Triangle', kind: 'text', value: '2; 3 4; 6 5 7; 4 1 8 3', max: 90, pattern: /^[-\d\s,;]+$/, hint: 'numbers separated by spaces, rows by semicolons' }], examples: ex(['t'], ['One value', '-10'], ['Negative values', '1; -2 5; 3 -4 9'], ['The small step is a trap', '1; 2 3; 50 60 1'], ['Five rows', '5; 9 6; 4 6 8; 0 7 1 5; 3 2 4 1 8']) },
  { id: 'falling-path-sum', title: 'Minimum falling path sum', group: G, blurb: 'Three ways down to each cell', file: D + '06-minimum_falling_path_sum.cpp', fns: ['int minFallingTab'], build: falling, check: square, inputs: [gridInput('m', 'Matrix', '2, 1, 3; 6, 5, 4; 7, 8, 9', [-99, 99], { cols: 5 })], examples: ex(['m'], ['Two by two', '-19, 57; -40, -5'], ['One cell', '-48'], ['All equal', '3, 3, 3; 3, 3, 3; 3, 3, 3'], ['Four by four', '9, 2, 7, 8; 6, 4, 3, 7; 5, 8, 1, 8; 7, 6, 9, 4']) },
  { id: 'ninja-friends', title: 'Ninja and his friends', group: G, blurb: 'Two walkers, one table per row', file: D + '07-ninja_and_his_friends.cpp', fns: ['int maxChocolatesTab'], build: friends, inputs: [{ key: 'm', label: 'Chocolates', kind: 'rows', value: '2, 3, 1; 3, 4, 2; 5, 6, 3', min: 1, max: 4, cols: [2, 4], range: [0, 99] }], examples: ex(['m'], ['One row', '4, 9, 5'], ['Two columns', '1, 1; 2, 3; 4, 1'], ['A rich middle', '1, 0, 1; 0, 9, 0; 0, 9, 0'], ['Four columns', '1, 2, 0, 8; 0, 7, 3, 1; 5, 0, 0, 4']) },
  { id: 'maximal-rectangle-dp', title: 'Maximal rectangle', group: G, blurb: 'Height, left and right for each column', file: S + '01-maximal_rectangle.cpp', fns: ['int maximalRectangle'], build: rectangle, inputs: [gridInput('m', 'Matrix', '1, 0, 1, 0, 0; 1, 0, 1, 1, 1; 1, 1, 1, 1, 1; 1, 0, 0, 1, 0', [0, 1])], examples: ex(['m'], ['All zeros', '0, 0; 0, 0'], ['All ones', '1, 1, 1; 1, 1, 1'], ['One row', '1, 1, 0, 1, 1, 1'], ['Steps', '1, 0, 0; 1, 1, 0; 1, 1, 1']) },
  { id: 'count-squares', title: 'Count square submatrices', group: G, blurb: 'The largest square counts the smaller ones', file: S + '02-count_square_submatrices.cpp', fns: ['int countSquaresTab'], build: squares, inputs: [gridInput('m', 'Matrix', '0, 1, 1, 1; 1, 1, 1, 1; 0, 1, 1, 1', [0, 1])], examples: ex(['m'], ['All ones', '1, 1, 1; 1, 1, 1; 1, 1, 1'], ['All zeros', '0, 0; 0, 0'], ['A hole in the middle', '1, 1, 1; 1, 0, 1; 1, 1, 1'], ['One row', '1, 1, 0, 1']) },
] satisfies Viz[];
