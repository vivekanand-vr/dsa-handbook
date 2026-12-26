// Graph storage, and the problems solved by one plain BFS or DFS over a graph or a grid.
import { type Args, out, plural, type Tones, type Val, type View, type Viz } from './core.ts';
import { adjacency, csv, drawer, edgeRule, edgesInput, ek, ex, grid, gridInput, map, nInput, paint, queue, quote, stack, Steps, tint, upTo, words, xy } from './shared.ts';

const L = 'Module 15-Graphs/01-Learning/';
const T = 'Module 15-Graphs/02-BFS & DFS Traversals/';
const G = 'Graphs';
const GG = 'Grids';
const simple = ({ n, edges }: Args) => edgeRule(n, edges);

const representation = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const m = upTo(n).map(() => Array(n).fill(0));
  const adj: number[][] = upTo(n).map(() => []);
  const list = (hot?: number) => map('adjacency list', adj.map((a, i) => [i, a.length ? a.join(' ') : '–']), hot);
  const table = (t: Tones = {}) => grid('adjacency matrix', m, t, upTo(n), upTo(n));
  r.add('vector<vector<int>> matrix(n, vector<int>(n, 0));', `A matrix has one cell for every pair of vertices: ${n} × ${n}. All start at 0, for no edge.`, [pic(), table()]);
  for (const [u, v] of edges) {
    m[u][v] = m[v][u] = 1;
    r.add('matrix[v][u] = 1;', `Edge ${u}-${v} works in both directions, so set the cells (${u}, ${v}) and (${v}, ${u}).`, [pic({ [u]: 'active', [v]: 'active' }, { [ek(u, v)]: 'active' }), table({ [xy(u, v)]: 'change', [xy(v, u)]: 'change' })], { u, v });
  }
  r.add('vector<vector<int>> adj(n);', 'A list keeps only the edges that exist: each vertex gets the vertices next to it.', [pic(), table(), list()]);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
    r.add('adj[v].push_back(u);', `Edge ${u}-${v}: add ${v} to the list of ${u}, and ${u} to the list of ${v}.`, [pic({ [u]: 'active', [v]: 'active' }, { [ek(u, v)]: 'active' }), table(), list(v)], { u, v });
  }
  return r.end('return adj;', `The matrix uses ${n * n} cells whatever the edges are. The lists store ${plural(2 * edges.length, 'number')}, two for each edge.`, [pic(), table(), list()], adj.map((a, i) => `${i}: ${a.join(' ') || '–'}`).join(', '));
};

/** DFS over the components of an undirected graph. */
const provinces = ({ m }: Args) => {
  const r = new Steps();
  const n = m.length;
  const edges: number[][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (m[i][j]) edges.push([i, j]);
  const pic = drawer(n, edges);
  const seen: Tones = {};
  const calls: number[] = [];
  let count = 0;
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...seen, ...paint(calls, 'mark'), ...t }, e), stack('call stack', calls.map((c) => `dfs(${c})`)), grid('isConnected', m, calls.length ? Object.fromEntries(upTo(n).map((j) => [xy(calls.at(-1)!, j), 'active'])) : {}, upTo(n), upTo(n))];
  r.add('adj[i].push_back(j);', 'Turn the matrix into neighbour lists: a 1 in row i and column j joins the cities i and j.', view(), { provinces: count });
  const dfs = (c: number) => {
    seen[c] = 'done';
    calls.push(c);
    r.add('visited[city] = 1;', `Visit city ${c}. It belongs to province ${count}.`, view({ [c]: 'active' }), { provinces: count, city: c });
    for (let v = 0; v < n; v++) {
      if (v === c || !m[c][v]) continue;
      r.add('if (!visited[neighbour]) dfs(neighbour, adj, visited);', `City ${v} is joined to ${c}: ${seen[v] ? 'already visited, skip it.' : 'not visited yet, go there.'}`, view({ [c]: 'active', [v]: 'compare' }, { [ek(c, v)]: 'active' }), { provinces: count, city: c });
      if (!seen[v]) dfs(v);
    }
    calls.pop();
  };
  for (let c = 0; c < n; c++) {
    if (seen[c]) {
      r.add('if (!visited[city]) {', `City ${c} was reached before, so it starts nothing new.`, view({ [c]: 'compare' }), { provinces: count, city: c });
      continue;
    }
    count++;
    r.add('provinces++;', `No earlier search reached city ${c}, so it starts province ${count}.`, view({ [c]: 'active' }), { provinces: count, city: c });
    dfs(c);
  }
  return r.end('return provinces;', `Every city is visited. There ${count === 1 ? 'is 1 province' : `are ${count} provinces`}.`, view(), count);
};
const symmetric = ({ m }: Args) => {
  const n = m.length;
  if (m[0].length !== n) return 'Matrix: needs as many rows as columns.';
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) if (i === j ? !m[i][i] : m[i][j] !== m[j][i]) return i === j ? 'Matrix: every city is connected to itself, so the diagonal must be 1.' : `Matrix: cells (${i}, ${j}) and (${j}, ${i}) must be equal.`;
  return null;
};

const components = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const adj = adjacency(n, edges);
  const seen: Tones = {};
  const calls: number[] = [];
  const found: number[][] = [];
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...seen, ...paint(calls, 'mark'), ...t }, e), stack('call stack', calls.map((c) => `dfs(${c})`)), map('components', found.map((c, i) => [i + 1, c.join(' ')]), found.length)];
  r.add('vector<vector<int>> components;', 'One DFS reaches everything connected to its start. That is one component.', view());
  const dfs = (u: number) => {
    seen[u] = 'done';
    calls.push(u);
    found.at(-1)!.push(u);
    r.add('component.push_back(vertex);', `Visit ${u} and add it to component ${found.length}.`, view({ [u]: 'active' }), { vertex: u });
    for (const { v } of adj[u]) {
      r.add('if (!visited[neighbour]) {', `Neighbour ${v} of ${u}: ${seen[v] ? 'already visited, skip it.' : 'not visited yet, go there.'}`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'active' }), { vertex: u });
      if (!seen[v]) dfs(v);
    }
    calls.pop();
  };
  for (let u = 0; u < n; u++) {
    if (seen[u]) continue;
    found.push([]);
    r.add('vector<int> component;', `Vertex ${u} was not reached by any search so far. Start component ${found.length} here.`, view({ [u]: 'active' }), { vertex: u });
    dfs(u);
  }
  return r.end('return components;', `There ${found.length === 1 ? 'is 1 component' : `are ${found.length} components`}: ${found.map((c) => `[${csv(c)}]`).join(', ')}.`, view(), found.map((c) => `[${csv(c)}]`).join(' '));
};

const cycleDfs = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const adj = adjacency(n, edges);
  const seen: Tones = {};
  const tree: Tones = {};
  const calls: string[] = [];
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...seen, ...t }, { ...tree, ...e }), stack('call stack (vertex, parent)', calls)];
  r.add('vector<bool> visited(n, false);', 'Walk through the graph. Meeting a visited vertex that we did not just come from means there are two routes to it: a cycle.', view());
  const dfs = (u: number, p: number): boolean => {
    seen[u] = 'mark';
    calls.push(`dfs(${u}, ${p})`);
    r.add('visited[vertex] = true;', p < 0 ? `Start a new search at vertex ${u}. It has no parent.` : `Visit ${u}, reached from ${p}.`, view({ [u]: 'active' }), { vertex: u, parent: p });
    for (const { v } of adj[u]) {
      if (!seen[v]) {
        r.add('if (!visited[neighbour]) {', `${v} is new. Go on from there.`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'active' }), { vertex: u, parent: p });
        tree[ek(u, v)] = 'done';
        if (dfs(v, u)) return true;
      } else if (v !== p) {
        tree[ek(u, v)] = 'change';
        r.add('} else if (neighbour != parent) {', `${v} is visited, and it is not the parent of ${u}. So ${v} can be reached in two ways: a cycle.`, view({ [u]: 'active', [v]: 'change' }), { vertex: u, parent: p });
        return true;
      } else r.add('} else if (neighbour != parent) {', `${v} is visited, but ${u} was reached from there. That is the same edge, not a cycle.`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'compare' }), { vertex: u, parent: p });
    }
    calls.pop();
    seen[u] = 'done';
    r.add('return false;', `${u} has no more neighbours. No cycle below it.`, view(), { vertex: u, parent: p });
    return false;
  };
  for (let u = 0; u < n; u++) if (!seen[u] && dfs(u, -1)) return r.end('if (dfs(vertex, -1, adj, visited)) return true;', 'A cycle was found: true.', view(), true);
  return r.end('return false;@2', 'Every vertex was visited over a single route: no cycle, false.', view(), false);
};

const cycleBfs = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const adj = adjacency(n, edges);
  const seen: Tones = {};
  const tree: Tones = {};
  const q: [number, number][] = [];
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...seen, ...t }, { ...tree, ...e }), queue('q (vertex, reached from)', q.map(([a, b]) => `${a}, ${b}`))];
  r.add('vector<bool> visited(adj.size(), false);', 'Spread out ring by ring. If two routes lead to the same vertex, there is a cycle.', view());
  for (let s = 0; s < n; s++) {
    if (seen[s]) continue;
    seen[s] = 'mark';
    q.push([s, -1]);
    r.add('q.push({start, -1});', `Start a new search at vertex ${s}. It has no parent.`, view({ [s]: 'change' }));
    while (q.length) {
      const [u, p] = q.shift()!;
      seen[u] = 'done';
      r.add('auto [u, parent] = q.front();', `Take ${u} from the queue${p < 0 ? '' : `, reached from ${p}`}.`, view({ [u]: 'active' }), { u, parent: p });
      for (const { v } of adj[u]) {
        if (!seen[v]) {
          seen[v] = 'mark';
          q.push([v, u]);
          tree[ek(u, v)] = 'done';
          r.add('q.push({v, u});', `${v} is new. Mark it, and remember that it was reached from ${u}.`, view({ [u]: 'active', [v]: 'change' }), { u, parent: p, v });
        } else if (v !== p) {
          tree[ek(u, v)] = 'change';
          r.add('} else if (v != parent) {', `${v} is visited already, and not as the parent of ${u}. A second route leads to it.`, view({ [u]: 'active', [v]: 'change' }), { u, parent: p, v });
          return r.end('if (!visited[i] && bfsFindsCycle(i, adj, visited)) return true;', 'A cycle was found: true.', view({ [u]: 'change', [v]: 'change' }), true);
        } else r.add('} else if (v != parent) {', `${v} is the vertex ${u} was reached from. That is no cycle.`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'compare' }), { u, parent: p, v });
      }
    }
  }
  return r.end('return false;@2', 'Every vertex was reached over a single route: no cycle, false.', view(), false);
};

const bipartite = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const adj = adjacency(n, edges);
  const colour: number[] = Array(n).fill(-1);
  const bad: Tones = {};
  const calls: string[] = [];
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...Object.fromEntries(colour.flatMap((c, i) => (c < 0 ? [] : [[i, c ? 'mark' : 'done']]))), ...t } as Tones, { ...bad, ...e }, Object.fromEntries(colour.flatMap((c, i) => (c < 0 ? [] : [[i, `set ${c}`]])))), stack('call stack (vertex, colour)', calls)];
  r.add('vector<int> colour(graph.size(), -1);', 'Give neighbours opposite colours. The graph is bipartite if that never leads to a clash.', view());
  const dfs = (u: number, c: number): boolean => {
    colour[u] = c;
    calls.push(`dfs(${u}, ${c})`);
    r.add('colour[u] = c;', `Vertex ${u} gets colour ${c}, so all its neighbours need colour ${1 - c}.`, view({ [u]: 'change' }), { u, c });
    for (const { v } of adj[u]) {
      if (colour[v] < 0) {
        r.add('if (colour[v] == -1) {', `Neighbour ${v} has no colour yet. Give it ${1 - c}.`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'active' }), { u, c, v });
        if (!dfs(v, 1 - c)) return false;
      } else if (colour[v] === c) {
        bad[ek(u, v)] = 'change';
        r.add('} else if (colour[v] == c) {', `Neighbour ${v} has colour ${c} too. Both ends of this edge are in the same set.`, view({ [u]: 'change', [v]: 'change' }), { u, c, v });
        return false;
      } else r.add('} else if (colour[v] == c) {', `Neighbour ${v} has colour ${1 - c}, as it should.`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'active' }), { u, c, v });
    }
    calls.pop();
    return true;
  };
  for (let i = 0; i < n; i++) if (colour[i] < 0 && !dfs(i, 0)) return r.end('if (colour[i] == -1 && !dfs(i, 0, graph, colour)) return false;', 'Two neighbours need the same colour, so two sets are not enough: false.', view(), false);
  return r.end('return true;@2', 'Every edge joins the two sets: true.', view(), true);
};

// ---------- grids ----------

const around = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const flood = ({ m, sr, sc, color }: Args) => {
  const r = new Steps();
  const g = m.map((x: number[]) => [...x]) as number[][];
  const old = g[sr][sc];
  const path: string[] = [];
  const done: Tones = {};
  const view = (t: Tones = {}): View[] => [grid('image', g, { ...done, ...paint(path, 'mark'), ...t }, upTo(g.length), upTo(g[0].length))];
  r.add('int originalColor = image[sr][sc];', `Repaint the area around (${sr}, ${sc}) from ${old} to ${color}. Note the old colour before it is overwritten.`, view({ [xy(sr, sc)]: 'active' }), { originalColor: old, color });
  const dfs = (a: number, b: number) => {
    const k = xy(a, b);
    if (g[a]?.[b] === undefined) return;
    if (g[a][b] !== old || g[a][b] === color) {
      r.add('image[row][col] != originalColor || image[row][col] == color', old === color ? `(${a}, ${b}) already has the new colour, so there is nothing to do.` : `(${a}, ${b}) has colour ${g[a][b]}, not ${old}. Stop here.`, view({ [k]: 'compare' }), { row: a, col: b, color });
      return;
    }
    g[a][b] = color;
    path.push(k);
    r.add('image[row][col] = color;', `(${a}, ${b}) still has colour ${old}. Paint it ${color}, then try the four cells around it.`, view({ [k]: 'change' }), { row: a, col: b, color });
    for (const [x, y] of around) dfs(a + x, b + y);
    path.pop();
    done[k] = 'done';
  };
  dfs(sr, sc);
  return r.end('return image;', `${plural(Object.keys(done).length, 'pixel')} changed colour. Nothing else is connected to the start.`, view(), g.map((x) => x.join(' ')).join(' / '));
};

const zeroOne = ({ m }: Args) => {
  const r = new Steps();
  const [R, C] = [m.length, m[0].length];
  const dist: number[][] = m.map((x: number[]) => x.map((v) => (v ? -1 : 0)));
  const q: number[][] = [];
  m.forEach((x: number[], i: number) => x.forEach((v, j) => v || q.push([i, j])));
  const view = (t: Tones = {}): View[] => [grid('matrix', m, {}), grid('dist', dist.map((x) => x.map((v) => (v < 0 ? '' : v))), { ...tint(dist, (v) => v >= 0 && 'done'), ...paint(q.map(([a, b]) => xy(a, b)), 'mark'), ...t }), queue('cellQueue (row, col)', q.map(([a, b]) => `${a}, ${b}`))];
  r.add('cellQueue.push({row, col});', `Start from every 0 at once: ${plural(q.length, 'cell')} at distance 0. The 1s are not reached yet.`, view());
  while (q.length) {
    const [a, b] = q.shift()!;
    const hit: Tones = {};
    for (const [x, y] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const [i, j] = [a + x, b + y];
      if (i < 0 || j < 0 || i >= R || j >= C || dist[i][j] >= 0) continue;
      dist[i][j] = dist[a][b] + 1;
      q.push([i, j]);
      hit[xy(i, j)] = 'change';
    }
    const k = Object.keys(hit).length;
    r.add(k ? 'dist[nextRow][nextCol] = dist[row][col] + 1;' : 'if (dist[nextRow][nextCol] == -1) {', k ? `(${a}, ${b}) is at distance ${dist[a][b]}. ${plural(k, 'neighbour')} not reached before: distance ${dist[a][b] + 1}.` : `(${a}, ${b}) has no neighbour left to reach.`, view({ ...hit, [xy(a, b)]: 'active' }), { row: a, col: b });
  }
  return r.end('return dist;', 'Cells left the queue in order of distance, so each one was first reached over a shortest way.', view(), dist.map((x) => x.join(' ')).join(' / '));
};

/** Search inwards from the border. What is never reached is enclosed. */
const border = (r: Steps, g: Val[][], land: Val, mark: Val, name: string, at: { mark: string; sides: string[] }, note: (a: number, b: number) => string, view: (t?: Tones) => View[]) => {
  const [R, C] = [g.length, g[0].length];
  const dfs = (a: number, b: number) => {
    if (g[a]?.[b] !== land) return;
    g[a][b] = mark;
    r.add(at.mark, note(a, b), view({ [xy(a, b)]: 'change' }), { row: a, col: b });
    dfs(a, b + 1);
    dfs(a, b - 1);
    dfs(a + 1, b);
    dfs(a - 1, b);
  };
  const start = (a: number, b: number, side: number) => {
    if (g[a][b] !== land) return;
    r.add(at.sides[side], `(${a}, ${b}) is ${name} on the border. Search from there.`, view({ [xy(a, b)]: 'active' }), { row: a, col: b });
    dfs(a, b);
  };
  for (let i = 0; i < R; i++) start(i, 0, 0), start(i, C - 1, 1);
  for (let j = 0; j < C; j++) start(0, j, 2), start(R - 1, j, 3);
};
const boardOf = (s: string) => s.split(';').map((x) => [...x.trim()]).filter((x) => x.length);
const boardRule = ({ board }: Args) => {
  const b = boardOf(board);
  if (!b.length) return 'Board: enter at least one row.';
  if (b.length > 5 || b[0].length > 6) return 'Board: use at most 5 rows of 6 letters.';
  return b.every((x) => x.length === b[0].length) ? null : 'Board: every row needs the same length.';
};
const surrounded = ({ board }: Args) => {
  const r = new Steps();
  const g = boardOf(board);
  const flips: Tones = {};
  const view = (t: Tones = {}): View[] => [grid('X, O, and V for safe', g, { ...tint(g, (v) => (v === 'V' ? 'done' : v === 'X' && 'dim')), ...flips, ...t }, upTo(g.length), upTo(g[0].length))];
  r.add('void solve', 'An O region is surrounded unless it touches the border. So look for the regions that do touch it.', view());
  border(r, g, 'O', 'V', 'an O', { mark: "board[row][col] = 'V';", sides: ["if (board[row][0] == 'O')", "if (board[row][numCols - 1] == 'O')", "if (board[0][col] == 'O')", "if (board[numRows - 1][col] == 'O')"] }, (a, b) => `(${a}, ${b}) is connected to the border, so it is safe. Mark it V.`, view);
  g.forEach((x, i) => x.forEach((v, j) => {
    if (v !== 'O') return;
    x[j] = 'X';
    flips[xy(i, j)] = 'mark';
    r.add("board[row][col] = 'X';", `(${i}, ${j}) is still O: no path from the border reached it. Capture it.`, view({ [xy(i, j)]: 'change' }), { row: i, col: j });
  }));
  const safe = g.flatMap((x, i) => x.flatMap((v, j) => (v === 'V' ? [xy(i, j)] : [])));
  g.forEach((x) => x.forEach((v, j) => v === 'V' && (x[j] = 'O')));
  const k = Object.keys(flips).length;
  return r.end("board[row][col] = 'O';", `${safe.length ? `Turn the ${plural(safe.length, 'safe cell')} back into O.` : 'No cell was marked safe.'} ${plural(k, 'cell')} ${k === 1 ? 'was' : 'were'} captured.`, view(paint(safe, 'done')), g.map((x) => x.join('')).join(' / '));
};
const enclaves = ({ m }: Args) => {
  const r = new Steps();
  const g: number[][] = m.map((x: number[]) => [...x]);
  const kept: Tones = {};
  let count = 0;
  const view = (t: Tones = {}): View[] => [grid('1 land, 0 sea, -1 can walk off', g, { ...tint(g, (v) => v !== 1 && (v ? 'done' : 'dim')), ...kept, ...t }, upTo(g.length), upTo(g[0].length))];
  r.add('int numRows = grid.size();', 'From some land cells you can walk off the edge. Mark all of those, starting at the border.', view());
  border(r, g as Val[][], 1, -1, 'land', { mark: 'grid[row][col] = -1;', sides: ['if (grid[row][0] == 1)', 'if (grid[row][numCols - 1] == 1)', 'if (grid[0][col] == 1)', 'if (grid[numRows - 1][col] == 1)'] }, (a, b) => `(${a}, ${b}) is connected to the border: you can walk off from here.`, view);
  g.forEach((x, i) => x.forEach((v, j) => {
    if (v !== 1) return;
    count++;
    kept[xy(i, j)] = 'mark';
    r.add('if (grid[row][col] == 1) count++;', `(${i}, ${j}) is still 1, so there is no way to the border. That makes ${count}.`, view({ [xy(i, j)]: 'change' }), { count });
  }));
  return r.end('return count;', `${plural(count, 'land cell')} ${count === 1 ? 'is' : 'are'} enclosed.`, view(), count);
};

const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const islands = (two: boolean) => ({ m }: Args) => {
  const r = new Steps();
  const g = m as number[][];
  const seen: Tones = {};
  const shapes = new Map<string, number>();
  const show = (s: number[][]) => s.map((p) => `(${p})`).join(' ');
  const view = (t: Tones = {}, more: View[] = [], hot?: number): View[] => [grid('grid', g, { ...tint(g, (v) => !v && 'dim'), ...seen, ...t }, upTo(g.length), upTo(g[0].length)), ...more, map('shapes', [...shapes].map(([s, i]) => [i, s]), hot)];
  r.add('visited(rows', two ? 'Two islands are the same if one can be turned or mirrored into the other. So compare them in one fixed form.' : 'Two islands are the same if one can be moved onto the other. So write each cell relative to the first cell of its island.', view());
  let islandsSeen = 0;
  for (let i = 0; i < g.length; i++)
    for (let j = 0; j < g[0].length; j++) {
      if (!g[i][j] || seen[xy(i, j)]) continue;
      islandsSeen++;
      const cells: number[][] = [];
      const own = () => [out(two ? 'cells' : 'shape', cells.map((p) => `(${p})`))];
      const dfs = (a: number, b: number) => {
        if (!g[a]?.[b] || seen[xy(a, b)]) return;
        seen[xy(a, b)] = 'mark';
        cells.push(two ? [a, b] : [a - i, b - j]);
        r.add(two ? 'cells.push_back({r, c});' : 'shape.push_back({r - r0, c - c0});', a === i && b === j ? `Island ${islandsSeen} starts at (${i}, ${j})${two ? '' : ', which counts as (0, 0)'}.` : two ? `(${a}, ${b}) belongs to the same island.` : `(${a}, ${b}) belongs to it. Relative to the start it is (${a - i}, ${b - j}).`, view({ [xy(a, b)]: 'active' }, own()), { r: a, c: b });
        for (const [x, y] of DIRS) dfs(a + x, b + y);
      };
      dfs(i, j);
      let id = show(cells);
      let more = own();
      if (two) {
        const forms = upTo(8).map((t) => {
          const cur = cells.map(([x, y]) => [t & 1 ? -x : x, t & 2 ? -y : y]).map(([x, y]) => (t & 4 ? [y, x] : [x, y]));
          cur.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
          const [x0, y0] = cur[0];
          return cur.map(([x, y]) => [x - x0, y - y0]);
        });
        const less = (p: number[][], q: number[][]) => {
          for (let k = 0; k < p.length; k++) for (const z of [0, 1]) if (p[k][z] !== q[k][z]) return p[k][z] < q[k][z];
          return false;
        };
        let b = 0;
        forms.forEach((f, t) => less(f, forms[b]) && (b = t));
        id = show(forms[b]);
        more = [map('all 8 turns and mirror images', forms.map((f, t) => [t, show(f)]), b)];
        r.add('if (best.empty() || cur < best) best = cur;', `Write the island in all 8 positions, each moved to (0, 0). The smallest list, number ${b}, stands for all of them.`, view({}, more));
      }
      const old = shapes.get(id);
      if (!old) shapes.set(id, shapes.size + 1);
      r.add(two ? 'shapes.insert(canonical(cells));' : 'shapes.insert(shape);', old ? `This is shape ${old} again, so the set does not grow.` : `This shape is new: number ${shapes.size}.`, view({}, more, shapes.get(id)), { shapes: shapes.size });
      for (const k of Object.keys(seen)) seen[k] = 'done';
    }
  return r.end('return shapes.size();', `${plural(islandsSeen, 'island')}, ${plural(shapes.size, 'different shape')}.`, view(), shapes.size);
};

// ---------- word ladders ----------

const LETTERS = [...'abcdefghijklmnopqrstuvwxyz'];
const oneOff = (w: string) => [...w].flatMap((c, i) => LETTERS.filter((x) => x !== c).map((x) => w.slice(0, i) + x + w.slice(i + 1)));
const ladder = ({ from, to, dict: raw }: Args) => {
  const r = new Steps();
  const dict = new Set(words(raw));
  const nodes: { id: string; v: string; parent: string | null }[] = [{ id: from, v: from, parent: null }];
  const tones: Tones = {};
  const q: [string, number][] = [[from, 1]];
  const view = (t: Tones = {}): View[] => [{ k: 'tree', label: 'words, each under the one it was reached from', nodes: [...nodes], tones: { ...tones, ...t } }, queue('wordQueue (word, length)', q.map(([w, l]) => `${w}, ${l}`)), out('dictionary (not reached yet)', [...dict])];
  if (!dict.has(to)) return r.add('unordered_set<string> dictionary', 'Every word of the ladder must come from the dictionary.', view()), r.end('if (dictionary.find(endWord) == dictionary.end()) return 0;', `${quote(to)} is not in the dictionary, so no ladder can end there: 0.`, view(), 0);
  dict.delete(from);
  r.add('wordQueue.push({beginWord, 1});', `Start with ${quote(from)}, a ladder of 1 word. Each step changes one letter.`, view({ [from]: 'active' }));
  while (q.length) {
    const [w, len] = q.shift()!;
    if (w === to) {
      const path = [w];
      for (let n = nodes.find((x) => x.id === w)!; n.parent !== null; n = nodes.find((x) => x.id === n.parent)!) path.unshift(n.parent);
      return r.end('if (currentWord == endWord) return length;', `${quote(to)} leaves the queue at length ${len}. Shorter ladders left before it, so this is the shortest: ${path.join(' → ')}.`, view(paint(path, 'done')), len, { length: len });
    }
    tones[w] = 'mark';
    r.add('string currentWord = wordQueue.front().first;', `Take ${quote(w)}, reached with ${plural(len, 'word')}. Try every other letter at every position.`, view({ [w]: 'active' }), { length: len });
    let k = 0;
    for (const x of oneOff(w)) {
      if (!dict.delete(x)) continue;
      k++;
      nodes.push({ id: x, v: x, parent: w });
      q.push([x, len + 1]);
      r.add('wordQueue.push({currentWord, length + 1});', `${quote(x)} is in the dictionary. Queue it with length ${len + 1}, and remove it so it is not queued twice.`, view({ [w]: 'active', [x]: 'change' }), { length: len });
    }
    if (!k) r.add('if (dictionary.find(currentWord) != dictionary.end()) {', `Nothing left in the dictionary is one letter away from ${quote(w)}.`, view({ [w]: 'compare' }), { length: len });
  }
  return r.end('return 0;@2', `The queue is empty and ${quote(to)} was never reached: 0.`, view(), 0);
};
const ladderRule = ({ from, to, dict }: Args) => {
  const d = words(dict);
  if (d.length > 9) return 'Dictionary: use at most 9 words.';
  if (new Set(d).size !== d.length) return 'Dictionary: every word may be there only once.';
  return [to, ...d].every((w: string) => w.length === from.length) ? null : 'All words need the same length.';
};
const ladders = ({ from, to, dict: raw }: Args) => {
  const r = new Steps();
  const dict = new Set(words(raw));
  const parents = new Map<string, string[]>();
  let q = [from];
  const res: string[] = [];
  const path: string[] = [];
  const base = (hot?: string): View[] => [queue('wordQueue', q), out('dictionary (not reached yet)', [...dict]), map('parents', [...parents].map(([w, p]) => [w, p.join(' ')]), hot)];
  const back = (): View[] => [map('parents', [...parents].map(([w, p]) => [w, p.join(' ')]), path.at(-1)), out('path, built backwards', path, path.length ? { [path.length - 1]: 'active' } : {}), out('ladders', res)];
  if (from === to) return r.add('if (beginWord == endWord)', 'Begin and end are the same word.', base()), r.end('if (beginWord == endWord)', `The ladder is just ${quote(from)}.`, [out('ladders', [from])], from);
  if (!dict.has(to)) return r.add('unordered_set<string> dictionary', 'Every word of a ladder must come from the dictionary.', base()), r.end('return ladders;', `${quote(to)} is not in the dictionary, so there is no ladder.`, base(), 'none');
  dict.delete(from);
  r.add('wordQueue.push(beginWord);', `Search level by level from ${quote(from)}. For every word, note all the words one level back that lead to it.`, base());
  let found = false;
  let level = 0;
  while (q.length && !found) {
    level++;
    const now = q;
    q = [];
    const fresh = new Set<string>();
    r.add('int levelSize = wordQueue.size();', `Level ${level}: ${now.join(', ')}.`, base(), { level });
    for (const w of now)
      for (const x of oneOff(w)) {
        if (!dict.has(x)) continue;
        parents.set(x, [...(parents.get(x) ?? []), w]);
        const isNew = !fresh.has(x);
        fresh.add(x);
        if (x === to) found = true;
        else if (isNew) q.push(x);
        r.add('parents[currWord].push_back(', `${quote(w)} leads to ${quote(x)}. ${isNew ? (x === to ? 'That is the end word: finish this level, then stop.' : 'It is new on this level, so queue it.') : 'It was found on this level before. This is one more parent.'}`, base(x), { level });
      }
    for (const w of fresh) dict.delete(w);
    r.add('dictionary.erase(usedWord);', fresh.size ? 'The level is finished. Only now remove its words, so each could collect all its parents.' : 'This level led to nothing new.', base(), { level });
  }
  const walk = (w: string) => {
    path.push(w);
    if (w === from) {
      res.push([...path].reverse().join(' → '));
      r.add('ladders.push_back(ladder);', `Back at ${quote(from)}. Read the path from the end: ${res.at(-1)}.`, back());
    } else {
      r.add('path.push_back(word);', `Walk back from ${quote(w)}: ${plural(parents.get(w)?.length ?? 0, 'parent')} to try.`, back());
      for (const p of parents.get(w) ?? []) walk(p);
    }
    path.pop();
  };
  walk(to);
  return r.end('return ladders;@2', res.length ? `${plural(res.length, 'shortest ladder')}, all with ${plural(res[0].split(' → ').length, 'word')}.` : `${quote(to)} was never reached, so there is no ladder.`, back(), res.length ? res.join(', ') : 'none');
};

const word = (key: string, label: string, value: string) => ({ key, label, kind: 'text' as const, value, max: 5, pattern: /^[a-z]+$/, hint: 'use small letters only' });
const dictIn = (value: string) => ({ key: 'dict', label: 'Dictionary', kind: 'text' as const, value, max: 60, pattern: /^[a-z]+([\s,]+[a-z]+)*$/, hint: 'words in small letters, separated by spaces' });
const START = '0, 1; 0, 2; 1, 3; 2, 4; 5, 6';
export default [
  { id: 'graph-representation', title: 'Graph representation', group: G, blurb: 'One graph as a matrix and as lists', file: L + '01-graph_representation.cpp', fns: ['vector<vector<int>> buildAdjMatrix', 'vector<vector<int>> buildAdjList'], build: representation, check: simple, inputs: [nInput('5'), edgesInput('0, 1; 0, 2; 1, 2; 1, 3; 3, 4')], examples: ex(['n', 'edges'], ['No edges', '3', ''], ['Every pair joined', '4', '0, 1; 0, 2; 0, 3; 1, 2; 1, 3; 2, 3'], ['A star', '6', '0, 1; 0, 2; 0, 3; 0, 4; 0, 5'], ['Two parts', '4', '0, 1; 2, 3']) },
  { id: 'provinces', title: 'Number of provinces', group: G, blurb: 'One DFS for each province', file: T + '01-number_of_provinces.cpp', fns: ['void dfs', 'int findCircleNum'], build: provinces, check: symmetric, inputs: [gridInput('m', 'isConnected', '1, 1, 0, 0; 1, 1, 0, 1; 0, 0, 1, 0; 0, 1, 0, 1', [0, 1], { max: 6 })], examples: ex(['m'], ['All apart', '1, 0, 0; 0, 1, 0; 0, 0, 1'], ['All together', '1, 1, 1; 1, 1, 1; 1, 1, 1'], ['Two pairs', '1, 0, 1, 0; 0, 1, 0, 1; 1, 0, 1, 0; 0, 1, 0, 1'], ['One city', '1']) },
  { id: 'connected-components', title: 'Connected components', group: G, blurb: 'Collect what each DFS reaches', file: T + '02-connected_components_undirected.cpp', fns: ['void dfs', 'vector<vector<int>> getComponents'], build: components, check: simple, inputs: [nInput('7'), edgesInput(START)], examples: ex(['n', 'edges'], ['No edges', '3', ''], ['One component', '4', '0, 1; 1, 2; 2, 3; 3, 0'], ['Pairs', '6', '0, 3; 1, 4; 2, 5'], ['One lone vertex', '5', '0, 1; 1, 2; 2, 3']) },
  { id: 'undirected-cycle-dfs', title: 'Cycle in an undirected graph (DFS)', group: G, blurb: 'A visited vertex that is not the parent', file: T + '05-undirected_graph_cycle.cpp', fns: ['bool dfs', 'bool isCycle'], build: cycleDfs, check: simple, inputs: [nInput('5'), edgesInput('0, 1; 1, 2; 1, 3; 3, 4; 4, 1')], examples: ex(['n', 'edges'], ['A tree', '6', '0, 1; 0, 2; 1, 3; 1, 4; 2, 5'], ['Triangle', '3', '0, 1; 1, 2; 2, 0'], ['Cycle in the second part', '6', '0, 1; 2, 3; 3, 4; 4, 5; 5, 2'], ['No edges', '3', '']) },
  { id: 'undirected-cycle-bfs', title: 'Cycle in an undirected graph (BFS)', group: G, blurb: 'Two routes that meet', file: T + '13-undirected_graph_cycle_bfs.cpp', fns: ['bool bfsFindsCycle', 'bool isCycle'], build: cycleBfs, check: simple, inputs: [nInput('6'), edgesInput('0, 1; 0, 2; 1, 3; 2, 4; 4, 5; 3, 5')], examples: ex(['n', 'edges'], ['A line', '4', '0, 1; 1, 2; 2, 3'], ['Triangle', '3', '0, 1; 1, 2; 2, 0'], ['Cycle in the second part', '6', '0, 1; 2, 3; 3, 4; 4, 5; 5, 2'], ['No edges', '3', '']) },
  { id: 'bipartite', title: 'Is the graph bipartite?', group: G, blurb: 'Two colours, no clash', file: T + '12-is_graph_bipartite.cpp', fns: ['bool dfs', 'bool isBipartite'], build: bipartite, check: simple, inputs: [nInput('6'), edgesInput('0, 1; 0, 2; 1, 3; 2, 4; 3, 5; 4, 5')], examples: ex(['n', 'edges'], ['Odd cycle', '5', '0, 1; 1, 2; 2, 3; 3, 4; 4, 0'], ['Triangle with a tail', '4', '0, 1; 1, 2; 2, 3; 3, 1'], ['A tree', '6', '0, 1; 0, 2; 1, 3; 1, 4; 2, 5'], ['Clash in the second part', '5', '0, 1; 2, 3; 3, 4; 4, 2']) },
  { id: 'word-ladder', title: 'Word ladder', group: G, blurb: 'Words one letter apart are neighbours', file: T + '09-word_ladder.cpp', fns: ['int ladderLength'], build: ladder, check: ladderRule, inputs: [word('from', 'Begin word', 'hit'), word('to', 'End word', 'cog'), dictIn('hot dot dog lot log cog')], examples: ex(['from', 'to', 'dict'], ['End word missing', 'hit', 'cog', 'hot dot dog lot log'], ['A gap', 'hit', 'cog', 'hot dot lot cog'], ['One step', 'cat', 'car', 'car bar bat'], ['Two routes of different length', 'red', 'tax', 'ted tex tax rex tad den']) },
  { id: 'word-ladder-ii', title: 'Word ladder II', group: G, blurb: 'Keep every parent, then walk back', file: T + '10-word_ladder_II.cpp', fns: ['void dfs', 'vector<vector<string>> findLadders'], build: ladders, check: ladderRule, inputs: [word('from', 'Begin word', 'hit'), word('to', 'End word', 'cog'), dictIn('hot dot dog lot log cog')], examples: ex(['from', 'to', 'dict'], ['End word missing', 'hit', 'cog', 'hot dot dog lot log'], ['Three ladders', 'red', 'tax', 'ted tex red tax tad den rex pee'], ['Never reached', 'aaa', 'bbb', 'aab bbb'], ['One step', 'cat', 'car', 'car bar bat']) },
  { id: 'flood-fill', title: 'Flood fill', group: GG, blurb: 'Paint everything connected to the start', file: T + '04-flood_fill.cpp', fns: ['void dfs', 'vector<vector<int>> floodFill'], build: flood, check: ({ m, sr, sc }) => (sr < m.length && sc < m[0].length ? null : 'Start: this cell is outside the image.'), inputs: [gridInput('m', 'Image', '1, 1, 1; 1, 1, 0; 1, 0, 1', [0, 9]), { key: 'sr', label: 'Start row', kind: 'int', value: '1', max: 4 }, { key: 'sc', label: 'Start column', kind: 'int', value: '1', max: 5 }, { key: 'color', label: 'New color', kind: 'int', value: '2', max: 9 }], examples: ex(['m', 'sr', 'sc', 'color'], ['Same color', '0, 0; 0, 0', '0', '0', '0'], ['A single pixel', '1, 2, 1; 2, 1, 2', '1', '1', '7'], ['Around a corner', '3, 3, 5, 5; 5, 3, 5, 3; 5, 3, 3, 3', '0', '0', '8'], ['The whole image', '4, 4, 4; 4, 4, 4', '0', '2', '6']) },
  { id: 'zero-one-matrix', title: '01 matrix', group: GG, blurb: 'BFS from every 0 at once', file: T + '06-01_matrix.cpp', fns: ['vector<vector<int>> updateMatrix'], build: zeroOne, check: ({ m }) => (m.flat().includes(0) ? null : 'Matrix: needs at least one 0.'), inputs: [gridInput('m', 'Matrix', '0, 0, 0; 0, 1, 0; 1, 1, 1', [0, 1])], examples: ex(['m'], ['One zero in a corner', '0, 1, 1; 1, 1, 1; 1, 1, 1'], ['All zeros', '0, 0; 0, 0'], ['A zero at each end', '0, 1, 1, 1, 1, 0'], ['Zero in the middle', '1, 1, 1; 1, 0, 1; 1, 1, 1']) },
  { id: 'surrounded-regions', title: 'Surrounded regions', group: GG, blurb: 'Save what touches the border', file: T + '07-surrounded_regions.cpp', fns: ['void dfs', 'void solve'], build: surrounded, check: boardRule, inputs: [{ key: 'board', label: 'Board (rows of X and O)', kind: 'text', value: 'XXXX; XOOX; XXOX; XOXX', max: 40, pattern: /^[XO; ]+$/, hint: 'use X and O, rows separated by semicolons' }], examples: ex(['board'], ['Opening at the side', 'XXXX; XOOO; XOXX; XXXX'], ['Nothing to capture', 'XOX; OXO; XOX'], ['All O', 'OOO; OOO; OOO'], ['Two regions inside', 'XXXXX; XOXOX; XXXXX']) },
  { id: 'enclaves', title: 'Number of enclaves', group: GG, blurb: 'Count land that cannot reach the edge', file: T + '08-number_of_enclaves.cpp', fns: ['void dfs', 'int numEnclaves'], build: enclaves, inputs: [gridInput('m', 'Grid', '0, 0, 0, 0; 1, 0, 1, 0; 0, 1, 1, 0; 0, 0, 0, 0', [0, 1])], examples: ex(['m'], ['All connected to the edge', '0, 1, 1, 0; 0, 0, 1, 0; 0, 0, 1, 0; 0, 0, 0, 0'], ['No land', '0, 0; 0, 0'], ['Two enclaves', '0, 0, 0, 0, 0; 0, 1, 0, 1, 0; 0, 0, 0, 0, 0'], ['Corners do not connect', '1, 0, 0; 0, 1, 0; 0, 0, 1']) },
  { id: 'distinct-islands', title: 'Number of distinct islands', group: GG, blurb: 'Cells relative to the first one', file: T + '11-number_of_distinct_islands.cpp', fns: ['void dfs', 'int numDistinctIslands'], build: islands(false), inputs: [gridInput('m', 'Grid', '1, 1, 0, 0, 0; 1, 0, 0, 0, 1; 0, 0, 1, 1, 0; 0, 0, 1, 0, 0', [0, 1])], examples: ex(['m'], ['Mirror images differ', '1, 1, 0, 1, 1; 1, 0, 0, 0, 1'], ['No land', '0, 0; 0, 0'], ['Single cells', '1, 0, 1; 0, 1, 0; 1, 0, 1'], ['A row and a column', '1, 1, 0, 1; 0, 0, 0, 1; 1, 1, 0, 0']) },
  { id: 'distinct-islands-ii', title: 'Number of distinct islands II', group: GG, blurb: 'Turned and mirrored islands are equal', file: T + '11-number_of_distinct_islands_II.cpp', fns: ['void collect', 'Shape canonical', 'int numDistinctIslands2'], build: islands(true), inputs: [gridInput('m', 'Grid', '1, 1, 0, 0, 0; 1, 0, 0, 0, 1; 0, 0, 0, 1, 1', [0, 1])], examples: ex(['m'], ['A row and a column', '1, 1, 0, 1; 0, 0, 0, 1; 1, 1, 0, 0'], ['No land', '0, 0; 0, 0'], ['Different sizes', '1, 0, 1, 1; 0, 0, 0, 0; 1, 1, 1, 0'], ['Four corners', '1, 1, 0, 1, 1; 1, 0, 0, 0, 1; 0, 0, 0, 0, 0; 1, 0, 0, 0, 1; 1, 1, 0, 1, 1']) },
] satisfies Viz[];
