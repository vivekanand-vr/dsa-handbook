// Shortest paths: BFS for equal steps, Dijkstra for weights, Bellman-Ford and all pairs.
import { type Args, out, plural, type Tones, type Val, type View, type Viz } from './core.ts';
import { dagRule } from './graph-order.ts';
import { adjacency, best, csv, drawer, edgeRule, edgesInput, ek, ex, grid, gridInput, inf, line, map, nInput, paint, queue, stack, Steps, tint, upTo, xy } from './shared.ts';

const F = 'Module 15-Graphs/04-Shortest Path Algorithms/';
const G = 'Graphs';
const GG = 'Grids';
const near = (d: number[]): Record<string, Val> => Object.fromEntries(d.map((v, i) => [i, inf(v)]));
/** The route that ends in v, read off a list of predecessors. */
const route = (from: number[], v: number) => {
  const p = [v];
  while (from[p[0]] >= 0) p.unshift(from[p[0]]);
  return { p, edges: paint(p.slice(1).map((x, i) => ek(p[i], x)), 'done') };
};

const bfsPath = ({ n, edges, src, dest }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const adj = adjacency(n, edges);
  const dist: number[] = Array(n).fill(-1);
  const from: number[] = Array(n).fill(-1);
  const q = [src];
  dist[src] = 0;
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...paint(dist.flatMap((d, i) => (d < 0 ? [] : [i])), 'done'), ...paint(q, 'mark'), ...t }, e, near(dist.map((d) => (d < 0 ? Infinity : d)))), queue('q', q), line('dist', dist)];
  r.add('dist[src] = 0;', `Start at ${src}, at distance 0. Every other vertex has -1: not reached yet.`, view({ [src]: 'change' }));
  while (q.length) {
    const u = q.shift()!;
    if (u === dest) {
      const { p, edges: e } = route(from, u);
      return r.end('if (ver == dest) return dist[ver];', `${dest} leaves the queue at distance ${dist[u]}. Closer vertices left before it, so this is the shortest: ${p.join(' → ')}.`, view(paint(p, 'change'), e), dist[u]);
    }
    r.add('int ver = q.front();', `Take ${u}, at distance ${dist[u]}.`, view({ [u]: 'active' }), { ver: u });
    for (const { v } of adj[u]) {
      const fresh = dist[v] < 0;
      if (fresh) {
        dist[v] = dist[u] + 1;
        from[v] = u;
        q.push(v);
      }
      r.add(fresh ? 'dist[nbr] = dist[ver] + 1;' : 'if (dist[nbr] == -1) {', fresh ? `${v} is reached for the first time: distance ${dist[v]}. Queue it.` : `${v} already has distance ${dist[v]}, which cannot get shorter.`, view({ [u]: 'active', [v]: fresh ? 'change' : 'compare' }, { [ek(u, v)]: 'active' }), { ver: u, nbr: v });
    }
  }
  return r.end('return -1;', `The queue is empty and ${dest} was never reached: -1.`, view(), -1);
};
const ends = ({ n, edges, src, dest }: Args) => edgeRule(n, edges) ?? (src < n && dest < n ? null : `Source and target: vertices are numbered 0 to ${n - 1}.`);

const dagPath = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges, { directed: true });
  const adj = adjacency(n, edges, true);
  const st: number[] = [];
  const seen: Tones = {};
  const dist: number[] = Array(n).fill(Infinity);
  const view = (t: Tones = {}, e: Tones = {}, b = false): View[] => [pic({ ...seen, ...t }, e, b ? near(dist) : undefined), stack('st', st)];
  r.add('stack<int> st;', 'First put the vertices in topological order, so that every edge points from an earlier vertex to a later one.', view());
  const dfs = (u: number) => {
    seen[u] = 'mark';
    for (const { v } of adj[u]) if (!seen[v]) dfs(v);
    st.push(u);
    r.add('st.push(ver);', `Everything reachable from ${u} is on the stack. Push ${u} on top.`, view({ [u]: 'change' }), { ver: u });
  };
  for (let u = 0; u < n; u++) if (!seen[u]) dfs(u);
  for (const k of Object.keys(seen)) delete seen[k];
  dist[0] = 0;
  r.add('dist[0] = 0;', 'Now take the vertices off the stack in order. The source 0 has distance 0.', view({ 0: 'change' }, {}, true));
  while (st.length) {
    const u = st.pop()!;
    if (dist[u] === Infinity) {
      seen[u] = 'dim';
      r.add('if (dist[ver] == INT_MAX) continue;', `${u} cannot be reached from 0, so its edges are no use.`, view({ [u]: 'compare' }, {}, true), { ver: u });
      continue;
    }
    seen[u] = 'done';
    r.add('int ver = st.top();', `Take ${u}. Every edge into it has been used, so dist = ${dist[u]} is final.`, view({ [u]: 'active' }, {}, true), { ver: u });
    for (const { v, w } of adj[u]) {
      const old = dist[v];
      dist[v] = Math.min(old, dist[u] + w);
      r.add('dist[nbr] = min(dist[nbr], dist[ver] + wt);', `To ${v} through ${u}: ${dist[u]} + ${w} = ${dist[u] + w}. ${dist[v] < old ? `Better than ${inf(old)}.` : `Not better than ${old}.`}`, view({ [u]: 'active', [v]: dist[v] < old ? 'change' : 'compare' }, { [ek(u, v)]: 'active' }, true), { ver: u, nbr: v, wt: w });
    }
  }
  const res = dist.map((d) => (d === Infinity ? -1 : d));
  return r.end('return dist;', `Shortest distances from 0: ${csv(res)}.${res.includes(-1) ? ' -1 means it cannot be reached.' : ''}`, [...view({}, {}, true).slice(0, 1), line('dist', res, paint(upTo(n), 'done'))], csv(res));
};

const binaryMatrix = ({ m }: Args) => {
  const r = new Steps();
  const n = m.length;
  const dist: number[][] = m.map((x: number[]) => x.map(() => -1));
  const from: Record<string, number[]> = {};
  const q: number[][] = [];
  const view = (t: Tones = {}): View[] => [grid('dist, blocked cells are grey', m.map((x: number[], i: number) => x.map((v, j) => (v ? '×' : dist[i][j] < 0 ? '' : dist[i][j]))), { ...tint(m, (v) => !!v && 'dim'), ...tint(dist, (d) => d >= 0 && 'done'), ...paint(q.map(([a, b]) => xy(a, b)), 'mark'), ...t }, upTo(n), upTo(n)), queue('q (row, col)', q.map(([a, b]) => `${a}, ${b}`))];
  if (m[0][0] || m[n - 1][n - 1]) return r.add('int n = grid.size();', 'Go from the top left cell to the bottom right one, in all 8 directions.', view()), r.end('if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;', 'The start or the end is blocked: -1.', view(paint([m[0][0] ? '0,0' : xy(n - 1, n - 1)], 'change')), -1);
  dist[0][0] = 1;
  q.push([0, 0]);
  r.add('dist[0][0] = 1;', 'The length counts cells, so the start already counts 1. Moves go in all 8 directions.', view({ '0,0': 'change' }));
  while (q.length) {
    const [a, b] = q.shift()!;
    if (a === n - 1 && b === n - 1) {
      const path = [xy(a, b)];
      for (let p = from[path[0]]; p; p = from[path[0]]) path.unshift(xy(p[0], p[1]));
      return r.end('if (r == n - 1 && c == n - 1) return dist[r][c];', `The end leaves the queue at length ${dist[a][b]}. The highlighted cells are a shortest path.`, view(paint(path, 'change')), dist[a][b]);
    }
    const hit: Tones = {};
    for (let x = a - 1; x <= a + 1; x++)
      for (let y = b - 1; y <= b + 1; y++) {
        if (m[x]?.[y] !== 0 || dist[x][y] >= 0) continue;
        dist[x][y] = dist[a][b] + 1;
        from[xy(x, y)] = [a, b];
        q.push([x, y]);
        hit[xy(x, y)] = 'change';
      }
    const k = Object.keys(hit).length;
    r.add(k ? 'dist[nr][nc] = dist[r][c] + 1;' : 'grid[nr][nc] == 1 || dist[nr][nc] != -1', k ? `(${a}, ${b}) has length ${dist[a][b]}. ${plural(k, 'open neighbour')} reached for the first time: length ${dist[a][b] + 1}.` : `(${a}, ${b}) has no open neighbour left to reach.`, view({ ...hit, [xy(a, b)]: 'active' }), { r: a, c: b });
  }
  return r.end('return -1;@2', 'The queue is empty and the end was never reached: -1.', view(), -1);
};
const square = ({ m }: Args) => (m.length === m[0].length ? null : 'Grid: needs as many rows as columns.');

const minEffort = ({ m }: Args) => {
  const r = new Steps();
  const [R, C] = [m.length, m[0].length];
  const dist: number[][] = m.map((x: number[]) => x.map(() => Infinity));
  const from: Record<string, number[]> = {};
  const done: Tones = {};
  let pq: number[][] = [[0, 0, 0]];
  dist[0][0] = 0;
  const view = (t: Tones = {}): View[] => [grid('heights', m, { ...done, ...t }), grid('smallest effort so far', dist.map((x) => x.map((v) => (v === Infinity ? '' : v))), { ...done, ...t }), best('pq (effort, row, col), smallest first', pq.map((e) => csv(e)))];
  r.add('pq.push({0, 0, 0});', 'The effort of a route is its biggest single step. Always go on from the cell with the smallest effort.', view({ '0,0': 'change' }));
  while (pq.length) {
    const [e, a, b] = pq.shift()!;
    const k = xy(a, b);
    if (a === R - 1 && b === C - 1) {
      const path = [k];
      for (let p = from[path[0]]; p; p = from[path[0]]) path.unshift(xy(p[0], p[1]));
      return r.end('if (r == n - 1 && c == m - 1) return effort;', `The end comes out with effort ${e}. Everything still waiting costs at least as much. The highlighted route uses no bigger step.`, view(paint(path, 'change')), e, { effort: e });
    }
    if (e > dist[a][b]) {
      r.add('if (effort > dist[r][c]) continue;', `An old entry: (${a}, ${b}) was reached with effort ${dist[a][b]} since. Skip it.`, view({ [k]: 'compare' }), { effort: e, r: a, c: b });
      continue;
    }
    done[k] = 'done';
    const hit: Tones = {};
    for (const [x, y] of [[a, b + 1], [a - 1, b], [a + 1, b], [a, b - 1]]) {
      if (m[x]?.[y] === undefined) continue;
      const ne = Math.max(e, Math.abs(m[a][b] - m[x][y]));
      if (ne >= dist[x][y]) continue;
      dist[x][y] = ne;
      from[xy(x, y)] = [a, b];
      hit[xy(x, y)] = 'change';
      pq = [...pq, [ne, x, y]].sort((p, s) => p[0] - s[0] || p[1] - s[1] || p[2] - s[2]);
    }
    const c = Object.keys(hit).length;
    r.add(c ? 'dist[nr][nc] = newEffort;' : 'if (newEffort < dist[nr][nc]) {', c ? `Take (${a}, ${b}) with effort ${e}. For ${plural(c, 'neighbour')}, the bigger of ${e} and the step there improves what was known.` : `Take (${a}, ${b}) with effort ${e}. It improves no neighbour.`, view({ ...hit, [k]: 'active' }), { effort: e, r: a, c: b });
  }
  return r.frames;
};

const flights = ({ n, edges, src, dst, k }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges, { directed: true });
  const adj = adjacency(n, edges, true);
  const dist: number[] = Array(n).fill(Infinity);
  const q = [[0, src, 0]];
  dist[src] = 0;
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ [src]: 'mark', [dst]: 'mark', ...t }, e, near(dist)), queue('q (stops, city, cost)', q.map((x) => csv(x)))];
  r.add('q.push({0, src, 0});', `Fly from ${src} to ${dst} with at most ${plural(k, 'stop')}. Search by number of flights, not by price.`, view({ [src]: 'change' }), { k });
  while (q.length) {
    const [s, u, c] = q.shift()!;
    if (s > k) {
      r.add('if (stops > k) continue;', `This route to ${u} already used ${plural(s, 'flight')}. One more would be too many stops.`, view({ [u]: 'compare' }), { k, stops: s, ver: u, cost: c });
      continue;
    }
    r.add('auto [stops, ver, cost] = q.front();', `Take the route to ${u} that costs ${c}, after ${plural(s, 'flight')}.`, view({ [u]: 'active' }), { k, stops: s, ver: u, cost: c });
    for (const { v, w } of adj[u]) {
      const old = dist[v];
      const good = c + w < old;
      if (good) {
        dist[v] = c + w;
        q.push([s + 1, v, c + w]);
      }
      r.add(good ? 'dist[nbr] = cost + wt;' : 'if (cost + wt < dist[nbr]) {', `On to ${v}: ${c} + ${w} = ${c + w}. ${good ? `Better than ${inf(old)}, so queue this route.` : `Not better than ${old}.`}`, view({ [u]: 'active', [v]: good ? 'change' : 'compare' }, { [ek(u, v)]: 'active' }), { k, stops: s, ver: u, cost: c });
    }
  }
  const a = dist[dst] === Infinity ? -1 : dist[dst];
  return r.end('return dist[dst] == INT_MAX ? -1 : dist[dst];', a < 0 ? `No route to ${dst} has at most ${plural(k, 'stop')}: -1.` : `The cheapest route to ${dst} costs ${a}.`, view({ [dst]: 'done' }), a, { k });
};
const flightRule = ({ n, edges, src, dst }: Args) => edgeRule(n, edges, { directed: true }) ?? (src >= n || dst >= n ? `From and to: cities are numbered 0 to ${n - 1}.` : src === dst ? 'From and to: choose two different cities.' : null);

const delay = ({ n, edges, k }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges, { directed: true, from: 1 });
  const adj = adjacency(n + 1, edges, true);
  const dist: number[] = Array(n + 1).fill(Infinity);
  let pq = [[0, k]];
  dist[k] = 0;
  const done: Tones = {};
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...done, ...t }, e, near(dist)), best('pq (time, node), earliest first', pq.map((x) => csv(x)))];
  r.add('pq.push({0, k});', `The signal starts at node ${k} at time 0. The number at each node is the earliest time known.`, view({ [k]: 'change' }));
  while (pq.length) {
    const [d, u] = pq.shift()!;
    if (d > dist[u]) {
      r.add('if (d > dist[ver]) continue;', `An old entry: node ${u} hears the signal at time ${dist[u]} already. Skip it.`, view({ [u]: 'compare' }), { d, ver: u });
      continue;
    }
    done[u] = 'done';
    r.add('auto [d, ver] = pq.top();', `Node ${u} hears the signal at time ${d}. No other route can be faster.`, view({ [u]: 'active' }), { d, ver: u });
    for (const { v, w } of adj[u]) {
      const old = dist[v];
      const good = d + w < old;
      if (good) {
        dist[v] = d + w;
        pq = [...pq, [d + w, v]].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      }
      r.add(good ? 'dist[nbr] = d + wt;' : 'if (d + wt < dist[nbr]) {', `It passes on to ${v}: ${d} + ${w} = ${d + w}. ${good ? `Earlier than ${inf(old)}.` : `Not earlier than ${old}.`}`, view({ [u]: 'active', [v]: good ? 'change' : 'compare' }, { [ek(u, v)]: 'active' }), { d, ver: u, nbr: v, wt: w });
    }
  }
  const last = Math.max(...dist.slice(1));
  const slow = dist.indexOf(last, 1);
  return r.end('return maxTime == INT_MAX ? -1 : maxTime;', last === Infinity ? `Node ${slow} never hears the signal: -1.` : `The last node to hear the signal is ${slow}, at time ${last}.`, view({ [slow]: 'change' }), last === Infinity ? -1 : last);
};
const delayRule = ({ n, edges, k }: Args) => edgeRule(n, edges, { directed: true, from: 1 }) ?? (k <= n ? null : `Start node: nodes are numbered 1 to ${n}.`);

const waysTo = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const adj = adjacency(n, edges);
  const dist: number[] = Array(n).fill(Infinity);
  const ways: number[] = Array(n).fill(0);
  let pq = [[0, 0]];
  dist[0] = 0;
  ways[0] = 1;
  const done: Tones = {};
  const view = (t: Tones = {}, e: Tones = {}, w: Tones = {}): View[] => [pic({ ...done, ...t }, e, near(dist)), line('ways', ways, w), best('pq (distance, vertex), smallest first', pq.map((x) => csv(x)))];
  r.add('ways[0] = 1;', `Find the shortest way from 0 to ${n - 1}, and count how many ways are that short.`, view({ 0: 'change' }, {}, { 0: 'change' }));
  while (pq.length) {
    const [d, u] = pq.shift()!;
    if (d > dist[u]) {
      r.add('if (d > dist[u]) continue;', `An old, longer entry for ${u}. Skip it.`, view({ [u]: 'compare' }), { d, u });
      continue;
    }
    done[u] = 'done';
    r.add('auto [d, u] = pq.top();', `${u} is final: distance ${d}, reached in ${plural(ways[u], 'way')}.`, view({ [u]: 'active' }, {}, { [u]: 'active' }), { d, u });
    for (const { v, w } of adj[u]) {
      const old = dist[v];
      if (d + w < old) {
        dist[v] = d + w;
        ways[v] = ways[u];
        pq = [...pq, [d + w, v]].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        r.add('ways[v] = ways[u];', `To ${v}: ${d} + ${w} = ${d + w}, shorter than ${inf(old)}. Forget the longer ways and take over the ${ways[u]} of ${u}.`, view({ [u]: 'active', [v]: 'change' }, { [ek(u, v)]: 'active' }, { [v]: 'change', [u]: 'compare' }), { d, u, v, w });
      } else if (d + w === old) {
        ways[v] += ways[u];
        r.add('ways[v] = (ways[v] + ways[u]) % MOD;', `To ${v}: ${d} + ${w} = ${old}, exactly as short as before. Add the ${ways[u]} of ${u}: ${plural(ways[v], 'way')} now.`, view({ [u]: 'active', [v]: 'change' }, { [ek(u, v)]: 'active' }, { [v]: 'change', [u]: 'compare' }), { d, u, v, w });
      } else r.add('} else if (d + w == dist[v]) {', `To ${v}: ${d} + ${w} = ${d + w}, longer than ${old}. It changes nothing.`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'active' }), { d, u, v, w });
    }
  }
  return r.end('return ways[n - 1];', ways[n - 1] ? `${n - 1} is ${dist[n - 1]} away, and ${ways[n - 1] === 1 ? '1 way is' : `${ways[n - 1]} ways are`} that short.` : `${n - 1} cannot be reached: 0 ways.`, view({ [n - 1]: 'change' }, {}, { [n - 1]: 'done' }), ways[n - 1]);
};

const MOD = 100000;
/** How many numbers the search reaches before it is done. */
const reach = ({ arr, start, end }: Args) => {
  const seen = new Set<number>([start]);
  const q = [start];
  while (q.length && seen.size < 40 && start !== end) {
    const x = q.shift()!;
    for (const a of arr) {
      const y = (x * a) % MOD;
      if (seen.has(y)) continue;
      seen.add(y);
      if (y === end) return seen.size;
      q.push(y);
    }
  }
  return seen.size;
};
const multiply = ({ arr, start, end }: Args) => {
  const r = new Steps();
  const steps = new Map<number, number>([[start, 0]]);
  const nodes: { id: number; v: number; parent: number | null }[] = [{ id: start, v: start, parent: null }];
  const done: Tones = {};
  const q = [start];
  const view = (t: Tones = {}): View[] => [line('arr', arr), { k: 'tree', label: 'numbers reached, one multiplication per level', nodes: [...nodes], tones: { ...done, ...t } }, queue('q', q)];
  if (start === end) return r.add('const int MOD = 100000;', 'Multiply by the numbers in arr, and keep the last five digits.', view()), r.end('if (start == end) return 0;', 'Start and end are equal: 0 steps.', view({ [start]: 'done' }), 0);
  r.add('steps[start] = 0;', `Treat each number from 0 to 99999 as a vertex. Multiplying is a step. Search for ${end}, starting at ${start}.`, view({ [start]: 'change' }));
  while (q.length) {
    const x = q.shift()!;
    done[x] = 'mark';
    r.add('int x = q.front();', `Take ${x}, reached in ${plural(steps.get(x)!, 'step')}.`, view({ [x]: 'active' }), { x });
    for (const a of arr) {
      const y = (x * a) % MOD;
      const how = `${x} × ${a} = ${x * a}${x * a >= MOD ? `, which leaves ${y}` : ''}`;
      if (steps.has(y)) {
        r.add('if (steps[y] != -1) continue;', `${how}. That number was reached before, in as few steps.`, view({ [x]: 'active', [y]: 'compare' }), { x, a, y });
        continue;
      }
      steps.set(y, steps.get(x)! + 1);
      nodes.push({ id: y, v: y, parent: x });
      if (y === end) return r.end('if (y == end) return steps[y];', `${how}. That is the end, after ${plural(steps.get(y)!, 'step')}.`, view({ [y]: 'done' }), steps.get(y)!, { x, a, y });
      q.push(y);
      r.add('steps[y] = steps[x] + 1;', `${how}. New: ${plural(steps.get(y)!, 'step')}.`, view({ [x]: 'active', [y]: 'change' }), { x, a, y });
    }
  }
  return r.end('return -1;', `Nothing new can be made, and ${end} was never reached: -1.`, view(), -1);
};

const bellman = ({ n, edges, src }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges, { directed: true });
  const dist: number[] = Array(n).fill(Infinity);
  dist[src] = 0;
  const view = (j = -1, t: Tones = {}, e: Tones = {}): View[] => [pic(t, e, near(dist)), grid('edges, always in this order', [edges.map((x: number[]) => x[0]), edges.map((x: number[]) => x[1]), edges.map((x: number[]) => x[2])], j < 0 ? {} : paint([0, 1, 2].map((i) => xy(i, j)), 'active'), ['u', 'v', 'wt'])];
  r.add('dist[src] = 0;', `Only ${src} has a known distance. Weights may be negative, so no vertex is final early.`, edges.length ? view(-1, { [src]: 'change' }) : [pic({ [src]: 'change' }, {}, near(dist))]);
  const relax = (round: number) => {
    let changed = false;
    edges.forEach(([u, v, w]: number[], j: number) => {
      const old = dist[v];
      const via = dist[u] + w;
      const good = via < old;
      if (good) {
        dist[v] = via;
        changed = true;
      }
      r.add(good ? 'dist[v] = dist[u] + wt;' : 'if (dist[u] != INF && dist[u] + wt < dist[v]) {', dist[u] === Infinity ? `Edge ${u} → ${v}: ${u} is not reached yet.` : `Edge ${u} → ${v}: ${via - w} + ${w < 0 ? `(${w})` : w} = ${via}. ${good ? `Better than ${inf(old)}.` : `Not better than ${old}.`}`, view(j, { [u]: 'active', [v]: good ? 'change' : 'compare' }, { [ek(u, v)]: 'active' }), { round, u, v, wt: w });
    });
    return changed;
  };
  const show = () => (edges.length ? view() : [pic({}, {}, near(dist))]);
  for (let i = 1; i < n; i++) {
    r.add('for (int round = 1; round <= V - 1; ++round) {', `Round ${i} of at most ${n - 1}: try every edge once. After it, all shortest paths with up to ${plural(i, 'edge')} are right.`, show(), { round: i });
    if (!relax(i)) {
      r.add('if (!relax(edges, dist)) break;', 'Nothing changed in this round, so nothing will change later either.', show(), { round: i });
      break;
    }
  }
  r.add('if (relax(edges, dist)) return {-1};', 'One more round as a test. An improvement now can only come from a negative cycle.', show(), { round: n });
  if (relax(n)) return r.end('if (relax(edges, dist)) return {-1};', 'A distance still got smaller, so there is a negative cycle: no shortest paths, -1.', show(), '-1');
  return r.end('return dist;', `Shortest distances from ${src}: ${csv(dist.map(inf))}.`, [pic(paint(upTo(n), 'done'), {}, near(dist)), line('dist', dist.map(inf))], csv(dist.map(inf)));
};
const bellmanRule = ({ n, edges, src }: Args) => (edges.some((e: number[]) => e[0] < 0 || e[1] < 0) ? 'Edges: only the third number, the weight, may be negative.' : edgeRule(n, edges, { directed: true }) ?? (src < n ? null : `Source: vertices are numbered 0 to ${n - 1}.`));

const city = ({ n, edges, limit }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const d: number[][] = upTo(n).map((i) => upTo(n).map((j) => (i === j ? 0 : Infinity)));
  for (const [a, b, w] of edges) d[a][b] = d[b][a] = w;
  const view = (t: Tones = {}, g: Tones = {}, count?: number[]): View[] => [pic(g), grid('dist', d.map((x) => x.map(inf)), t, upTo(n), upTo(n)), ...(count ? [map('cities within reach', count.map((c, i) => [i, c]), count.length - 1)] : [])];
  r.add('dist[e[0]][e[1]] = dist[e[1]][e[0]] = e[2];', 'Start with the direct roads. ∞ means there is none.', view());
  for (let k = 0; k < n; k++) {
    const cross = { ...paint(upTo(n).map((x) => xy(k, x)), 'mark'), ...paint(upTo(n).map((x) => xy(x, k)), 'mark') };
    const hit: Tones = {};
    const said: string[] = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const via = d[i][k] + d[k][j];
        if (via >= d[i][j]) continue;
        if (i < j) said.push(`${i}–${j}: ${via}`);
        d[i][j] = via;
        hit[xy(i, j)] = 'change';
      }
    r.add('dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);', `Allow a stop in city ${k}. ${said.length ? `Shorter now: ${said.join(', ')}.` : 'No distance gets shorter.'}`, view({ ...cross, ...hit }, { [k]: 'active' }), { k });
  }
  let bestCity = -1;
  let bestCount = n;
  const counts: number[] = [];
  for (let i = 0; i < n; i++) {
    const js = upTo(n).filter((j) => j !== i && d[i][j] <= limit);
    counts.push(js.length);
    const good = js.length <= bestCount;
    const tie = js.length === bestCount && bestCity >= 0;
    if (good) [bestCity, bestCount] = [i, js.length];
    r.add(good ? 'bestCity = i;' : 'if (count <= bestCount) {', `City ${i} reaches ${js.length} other ${js.length === 1 ? 'city' : 'cities'} within ${limit}. ${good ? (tie ? 'A tie: the greater number wins.' : 'The fewest so far.') : `More than the ${bestCount} of city ${bestCity}.`}`, view(paint(js.map((j) => xy(i, j)), 'compare'), { [i]: 'active', ...paint(js, 'compare') }, counts), { i, bestCity, bestCount });
  }
  return r.end('return bestCity;', `City ${bestCity} has the fewest cities within ${limit}.`, view({}, { [bestCity]: 'done' }, counts), bestCity, { bestCount });
};

const weights = (v: string, label = 'Edges (from, to, weight)') => edgesInput(v, { cols: 3, top: 99, max: 12, label });
const int = (key: string, label: string, value: string, max: number, min = 0) => ({ key, label, kind: 'int' as const, value, min, max });
const undirected = ({ n, edges }: Args) => edgeRule(n, edges);
export default [
  { id: 'shortest-path-bfs', title: 'Shortest path, equal edges', group: G, blurb: 'The first arrival is the shortest', file: F + '01-shortest_path_undirected_graph.cpp', fns: ['int shortestPath'], build: bfsPath, check: ends, inputs: [nInput('6'), edgesInput('0, 1; 0, 2; 1, 3; 2, 4; 3, 5; 4, 5; 1, 4'), int('src', 'Source', '0', 7), int('dest', 'Target', '5', 7)], examples: ex(['n', 'edges', 'src', 'dest'], ['Another component', '5', '0, 1; 1, 2; 3, 4', '0', '4'], ['Already there', '3', '0, 1; 1, 2', '1', '1'], ['A shortcut', '5', '0, 1; 1, 2; 2, 3; 3, 4; 0, 4', '0', '4'], ['All the way along', '6', '0, 1; 1, 2; 2, 3; 3, 4; 4, 5', '5', '0']) },
  { id: 'shortest-path-dag', title: 'Shortest path in a DAG', group: G, blurb: 'Topological order, then one pass', file: F + '02-shortest_path_dag.cpp', fns: ['void dfs', 'vector<int> shortestPath'], build: dagPath, check: dagRule, inputs: [nInput('6'), weights('0, 1, 2; 0, 4, 1; 4, 5, 4; 4, 2, 2; 1, 2, 3; 2, 3, 6; 5, 3, 1')], examples: ex(['n', 'edges'], ['Not everything is reachable', '4', '1, 0, 3; 0, 2, 5; 1, 3, 2'], ['The detour is shorter', '3', '0, 2, 9; 0, 1, 2; 1, 2, 3'], ['No edges', '3', ''], ['A line', '4', '0, 1, 4; 1, 2, 1; 2, 3, 7']) },
  { id: 'cheapest-flights', title: 'Cheapest flights with k stops', group: G, blurb: 'Search by stops, not by price', file: F + '06-cheapest_flights_with_k_stops.cpp', fns: ['int findCheapestPrice'], build: flights, check: flightRule, inputs: [nInput('4', 7, 'Cities'), weights('0, 1, 10; 1, 2, 10; 2, 0, 10; 1, 3, 60; 2, 3, 20', 'Flights (from, to, price)'), int('src', 'From', '0', 6), int('dst', 'To', '3', 6), int('k', 'Stops allowed (k)', '1', 5)], examples: ex(['n', 'edges', 'src', 'dst', 'k'], ['One more stop is cheaper', '4', '0, 1, 10; 1, 2, 10; 2, 0, 10; 1, 3, 60; 2, 3, 20', '0', '3', '2'], ['Direct flights only', '3', '0, 1, 10; 1, 2, 10; 0, 2, 50', '0', '2', '0'], ['No route', '4', '0, 1, 5; 2, 3, 5', '0', '3', '3'], ['Too many stops needed', '4', '0, 1, 5; 1, 2, 5; 2, 3, 5', '0', '3', '1']) },
  { id: 'network-delay', title: 'Network delay time', group: G, blurb: 'When does the last node hear it?', file: F + '07-network_delay_time.cpp', fns: ['int networkDelayTime'], build: delay, check: delayRule, inputs: [nInput('4', 8, 'Nodes'), weights('2, 1, 1; 2, 3, 1; 3, 4, 1', 'Links (from, to, time)'), int('k', 'Start node', '2', 8, 1)], examples: ex(['n', 'edges', 'k'], ['A node is never reached', '3', '1, 2, 1; 2, 1, 3', '1'], ['The detour is faster', '4', '1, 2, 9; 1, 3, 2; 3, 2, 3; 2, 4, 1', '1'], ['One node', '1', '', '1'], ['All at once', '5', '1, 2, 4; 1, 3, 4; 1, 4, 4; 1, 5, 4', '1']) },
  { id: 'count-shortest-paths', title: 'Ways to arrive at the destination', group: G, blurb: "Dijkstra's algorithm that also counts", file: F + '08-ways_to_arrive_at_destination.cpp', fns: ['int countPaths'], build: waysTo, check: undirected, inputs: [nInput('5'), weights('0, 1, 1; 0, 2, 2; 1, 2, 1; 1, 3, 3; 2, 3, 2; 3, 4, 1; 2, 4, 3', 'Roads (a, b, time)')], examples: ex(['n', 'edges'], ['One way only', '3', '0, 1, 1; 1, 2, 1; 0, 2, 5'], ['Out of reach', '4', '0, 1, 2; 2, 3, 2'], ['Two diamonds', '7', '0, 1, 1; 0, 2, 1; 1, 3, 1; 2, 3, 1; 3, 4, 1; 3, 5, 1; 4, 6, 1; 5, 6, 1'], ['A tie with the direct road', '3', '0, 2, 4; 0, 1, 1; 1, 2, 3']) },
  { id: 'min-multiplications', title: 'Minimum multiplications to reach the end', group: G, blurb: 'Numbers are vertices, products are edges', file: F + '09-minimum_multiplications_to_reach_end.cpp', fns: ['int minimumMultiplications'], build: multiply, check: (a) => (reach(a) < 40 ? null : 'This search reaches 40 numbers or more, too many to draw. Try fewer factors or a closer end.'), inputs: [{ key: 'arr', label: 'Factors', kind: 'ints', value: '2, 5, 7', min: 1, max: 4, range: [1, 999] }, int('start', 'Start', '3', 99999), int('end', 'End', '75', 99999)], examples: ex(['arr', 'start', 'end'], ['Never reached', '10', '7', '5'], ['Already there', '2, 3', '8', '8'], ['The last five digits', '65, 4', '7', '18300'], ['One factor again and again', '3', '2', '1458']) },
  { id: 'bellman-ford', title: 'Bellman-Ford', group: G, blurb: 'Every edge, round after round', file: F + '10-bellman_ford_algorithm.cpp', fns: ['bool relax', 'vector<int> bellmanFord'], build: bellman, check: bellmanRule, inputs: [nInput('5', 6), { key: 'edges', label: 'Edges (from, to, weight)', kind: 'rows', value: '1, 3, 2; 4, 3, -1; 2, 4, 1; 1, 2, 1; 0, 1, 5', min: 0, max: 9, cols: [3, 3], range: [-20, 99] }, int('src', 'Source', '0', 5)], examples: ex(['n', 'edges', 'src'], ['Negative cycle', '4', '0, 1, 4; 1, 2, -6; 2, 3, 5; 3, 1, -2', '0'], ['Out of reach', '4', '0, 1, 4; 2, 3, 1', '0'], ['Done after one round', '4', '0, 1, 1; 1, 2, 1; 2, 3, 1', '0'], ['A negative shortcut', '3', '0, 1, 4; 0, 2, 5; 2, 1, -3', '0']) },
  { id: 'fewest-neighbours-city', title: 'City with the fewest neighbours', group: G, blurb: 'All distances first, then count', file: F + '12-city_with_smallest_number_of_neighbors.cpp', fns: ['int findTheCity'], build: city, check: undirected, inputs: [nInput('4', 7, 'Cities'), weights('0, 1, 3; 1, 2, 1; 1, 3, 4; 2, 3, 1', 'Roads (a, b, distance)'), int('limit', 'Distance limit', '4', 99)], examples: ex(['n', 'edges', 'limit'], ['Five cities', '5', '0, 1, 2; 0, 4, 8; 1, 2, 3; 1, 4, 2; 2, 3, 1; 3, 4, 1', '2'], ['No roads', '3', '', '5'], ['Limit 0', '3', '0, 1, 1; 1, 2, 1', '0'], ['Everything in reach', '4', '0, 1, 1; 1, 2, 1; 2, 3, 1', '9']) },
  { id: 'binary-matrix-path', title: 'Shortest path in a binary matrix', group: GG, blurb: 'BFS in eight directions', file: F + '04-shortest_path_binary_matrix.cpp', fns: ['int shortestPathBinaryMatrix'], build: binaryMatrix, check: square, inputs: [gridInput('m', 'Grid (1 is blocked)', '0, 0, 0; 1, 1, 0; 1, 1, 0', [0, 1])], examples: ex(['m'], ['Straight down the diagonal', '0, 1; 1, 0'], ['Start blocked', '1, 0; 0, 0'], ['Walled off', '0, 0, 1, 0; 0, 0, 1, 0; 1, 1, 1, 0; 0, 0, 0, 0'], ['Around the wall', '0, 0, 0, 0; 1, 1, 1, 0; 0, 0, 0, 0; 0, 1, 1, 0']) },
  { id: 'min-effort-path', title: 'Path with minimum effort', group: GG, blurb: 'Only the biggest step counts', file: F + '05-path_with_min_effort.cpp', fns: ['int minimumEffortPath'], build: minEffort, inputs: [gridInput('m', 'Heights', '1, 2, 2; 3, 8, 2; 5, 3, 5', [0, 99], { cols: 5 })], examples: ex(['m'], ['A flat way round', '1, 2, 1, 1; 1, 9, 9, 1; 1, 1, 1, 1'], ['All equal', '3, 3; 3, 3'], ['One cell', '7'], ['A single row', '1, 5, 6, 12']) },
] satisfies Viz[];
