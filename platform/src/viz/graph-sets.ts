// Disjoint sets at work, and what one DFS with entry times can tell: bridges, cut vertices and strong components.
import { type Args, out, plural, type Tones, type Val, type View, type Viz } from './core.ts';
import { adjacency, csv, drawer, edgeRule, edgesInput, ek, ex, grid, gridInput, map, nInput, paint, Sets, stack, Steps, tint, upTo, xy } from './shared.ts';

const D = 'Module 15-Graphs/05-MST & Disjoint Sets/';
const O = 'Module 15-Graphs/06-Other Algorithms/';
const G = 'Graphs';
const GG = 'Grids';
const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const simple = ({ n, edges }: Args) => edgeRule(n, edges);

const network = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const s = new Sets(n);
  const tones: Tones = {};
  let merges = 0;
  let spare = 0;
  const view = (t: Tones = {}, e: Tones = {}, hot?: number): View[] => [pic(t, { ...tones, ...e }), s.view('groups (root → computers)', upTo(n), undefined, hot)];
  if (edges.length < n - 1) return r.add('int makeConnected', `Connect ${n} computers by moving cables that are not needed.`, view()), r.end('if ((int)con.size() < n - 1) return -1;', `${n} computers need at least ${n - 1} cables, but there ${edges.length === 1 ? 'is' : 'are'} only ${edges.length}: -1.`, view(), -1);
  r.add('MyDSU dsu(n);', `${plural(edges.length, 'cable')} for ${n} computers: enough. Every computer starts as its own group.`, view(), { merges });
  for (const [a, b] of edges) {
    const joined = s.union(a, b);
    if (joined) merges++;
    else spare++;
    tones[ek(a, b)] = joined ? 'done' : 'dim';
    r.add(joined ? 'if (dsu.unionSet(c[0], c[1])) merges++;' : 'if (rx == ry) return false;', joined ? `Cable ${a}-${b} joins two groups.` : `${a} and ${b} are in one group already. Cable ${a}-${b} is spare and can be moved.`, view({ [a]: 'active', [b]: 'active' }, { [ek(a, b)]: joined ? 'active' : 'compare' }, a), { merges, spare });
  }
  const comps = n - merges;
  r.add('int comps = n - merges;', `${n} computers and ${plural(merges, 'merge')} leave ${plural(comps, 'group')}.`, view(), { merges, comps });
  return r.end('return comps - 1;', comps === 1 ? 'Everything is connected already: 0 cables to move.' : `One moved cable joins two groups, so ${comps} groups need ${comps - 1}. There ${spare === 1 ? 'is 1 spare cable' : `are ${spare} spare cables`}.`, view(), comps - 1, { comps });
};

const stones = ({ pts }: Args) => {
  const r = new Steps();
  const maxRow = Math.max(...pts.map((p: number[]) => p[0]));
  const maxCol = Math.max(...pts.map((p: number[]) => p[1]));
  const s = new Sets(maxRow + maxCol + 2);
  const name = (i: number) => (i <= maxRow ? `r${i}` : `c${i - maxRow - 1}`);
  const usedIds = [...new Set<number>(pts.flatMap((p: number[]) => [p[0], maxRow + 1 + p[1]]))].sort((a, b) => a - b);
  const g = upTo(maxRow + 1).map((i) => upTo(maxCol + 1).map((j) => (pts.some((p: number[]) => p[0] === i && p[1] === j) ? '●' : '')));
  const tones: Tones = {};
  const view = (t: Tones = {}, hot?: number): View[] => [grid('stones', g, { ...tones, ...t }, upTo(maxRow + 1).map((i) => `r${i}`), upTo(maxCol + 1).map((j) => `c${j}`)), s.view('groups (root → rows and columns)', usedIds, name, hot)];
  r.add('DSU dsu(maxRow + maxCol + 2);', 'A stone ties its row and its column together. Treat every row and every column as an element.', view());
  for (const [a, b] of pts) {
    const joined = s.union(a, maxRow + 1 + b);
    tones[xy(a, b)] = 'mark';
    r.add('for (auto& s : stones) dsu.unionSet(s[0], maxRow + 1 + s[1]);', `The stone at (${a}, ${b}) joins row ${a} and column ${b}${joined ? '' : ', which were in one group already'}.`, view({ [xy(a, b)]: 'active' }, a));
  }
  const groups = new Set(pts.map((p: number[]) => s.find(p[0]))).size;
  r.add('groups.insert(dsu.find(s[0]));', `The stones form ${plural(groups, 'group')}. In a group, stones can be taken away one by one until a single one is left.`, view(), { groups });
  return r.end('return stones.size() - groups.size();', `${pts.length} stones minus ${plural(groups, 'group')}: ${pts.length - groups} can be removed.`, view(), pts.length - groups, { groups });
};
const stonesRule = ({ pts }: Args) => (new Set(pts.map(String)).size === pts.length ? null : 'Stones: two stones cannot be in the same place.');

const people = (s: string) => s.split(';').map((a) => a.trim().split(/[\s,:]+/).filter(Boolean)).filter((a) => a.length);
const accounts = ({ list }: Args) => {
  const r = new Steps();
  const acc = people(list);
  const s = new Sets(acc.length);
  const owner = new Map<string, number>();
  const view = (hot?: string, row?: number): View[] => [map('accounts', acc.map((a, i) => [i, a.join(' ')]), row), map('owner (email → first account)', [...owner].sort((a, b) => (a[0] < b[0] ? -1 : 1)), hot), s.view('groups (root → accounts)', upTo(acc.length), undefined, row)];
  r.add('DSU dsu(n);', 'Two accounts belong to the same person if they share an email. The name alone proves nothing.', view());
  acc.forEach(([, ...mails], i) => mails.forEach((m) => {
    const first = owner.get(m);
    if (first === undefined) {
      owner.set(m, i);
      r.add('auto [it, isNew] = owner.insert({accounts[i][j], i});', `${m} is new. Its owner is account ${i}.`, view(m, i), { i });
    } else {
      const joined = s.union(i, first);
      r.add('if (!isNew) dsu.unionSet(i, it->second);', first === i ? `${m} is in account ${i} twice. Nothing to join.` : `${m} was seen in account ${first}. ${joined ? `So accounts ${first} and ${i} belong to one person: join them.` : 'Those two are in one group already.'}`, view(m, i), { i });
    }
  }));
  const group: string[][] = acc.map(() => []);
  for (const [m, i] of [...owner].sort((a, b) => (a[0] < b[0] ? -1 : 1))) group[s.find(i)].push(m);
  const shown = () => map('emails of each group', group.flatMap((g, i): [Val, Val][] => (g.length ? [[i, g.join(' ')]] : [])));
  r.add('group[dsu.find(i)].push_back(email);', 'Go through the emails in sorted order and hand each one to the root of its group.', [shown()]);
  const res = group.flatMap((g, i) => (g.length ? [`${acc[i][0]}: ${g.join(' ')}`] : []));
  return r.end('return ans;', `${plural(acc.length, 'account')} became ${res.length}.`, [out('ans', res, paint(upTo(res.length), 'done'))], res.join('; '));
};
const peopleRule = ({ list }: Args) => {
  const p = people(list);
  return p.length > 6 ? 'Accounts: use at most 6.' : p.some((a) => a.length < 2) ? 'Accounts: each needs a name and at least one email.' : p.some((a) => a.length > 5) ? 'Accounts: use at most 4 emails in one.' : null;
};

const islands2 = ({ m, n, pts }: Args) => {
  const r = new Steps();
  const s = new Sets(m * n);
  const land = new Set<number>();
  const ans: number[] = [];
  let count = 0;
  const view = (t: Tones = {}): View[] => [grid('each land cell shows the root of its island', upTo(m).map((a) => upTo(n).map((b) => (land.has(a * n + b) ? s.find(a * n + b) : ''))), { ...paint([...land].map((c) => xy(Math.floor(c / n), c % n)), 'done'), ...t }, upTo(m), upTo(n)), out('ans', ans)];
  r.add('vector<bool> land(m * n, false);', `All water. Cell (r, c) has the number r × ${n} + c.`, view(), { count });
  for (const [a, b] of pts) {
    const c = a * n + b;
    if (land.has(c)) {
      ans.push(count);
      r.add('if (!land[cell]) {', `(${a}, ${b}) is land already. The count stays ${count}.`, view({ [xy(a, b)]: 'compare' }), { count });
      continue;
    }
    land.add(c);
    count++;
    r.add('count++;', `Add land at (${a}, ${b}), cell ${c}. For now it is an island of its own: ${count}.`, view({ [xy(a, b)]: 'change' }), { count, cell: c });
    for (const [x, y] of SIDES) {
      const [p, q] = [a + x, b + y];
      if (p < 0 || q < 0 || p >= m || q >= n || !land.has(p * n + q)) continue;
      const joined = s.union(c, p * n + q);
      if (joined) count--;
      r.add('if (dsu.unionSet(cell, nr * n + nc)) count--;', joined ? `(${p}, ${q}) next to it is land too. Two islands become one: ${count}.` : `(${p}, ${q}) next to it is in the same island already.`, view({ [xy(a, b)]: 'active', [xy(p, q)]: 'compare' }), { count, cell: c });
    }
    ans.push(count);
    r.add('ans.push_back(count);', `After this cell there ${count === 1 ? 'is 1 island' : `are ${count} islands`}.`, view({ [xy(a, b)]: 'active' }), { count });
  }
  return r.end('return ans;', `Island counts after each step: ${csv(ans)}.`, view(), csv(ans));
};

const largeIsland = ({ m }: Args) => {
  const r = new Steps();
  const n = m.length;
  const s = new Sets(n * n);
  let bestSize = 0;
  const view = (t: Tones = {}): View[] => [grid('land cells show the size of their island', upTo(n).map((a) => upTo(n).map((b) => (m[a][b] ? s.size[s.find(a * n + b)] : ''))), { ...tint(m, (v) => !!v && 'done'), ...t }, upTo(n), upTo(n))];
  r.add('DSU dsu(n * n);', 'First find the size of every island. Then try each water cell: turning it into land joins the islands around it.', view(), { best: bestSize });
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++) {
      if (!m[a][b]) continue;
      for (const [p, q, at] of [[a, b + 1, 'if (c + 1 < n && grid[r][c + 1])'], [a + 1, b, 'if (r + 1 < n && grid[r + 1][c])']] as const) {
        if (!m[p]?.[q]) continue;
        s.union(a * n + b, p * n + q);
        r.add(at, `(${a}, ${b}) and (${p}, ${q}) are neighbours: one island of ${s.size[s.find(a * n + b)]} cells.`, view({ [xy(a, b)]: 'active', [xy(p, q)]: 'active' }), { best: bestSize });
      }
    }
  let at: number[] | null = null;
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++) {
      if (m[a][b]) {
        const z = s.size[s.find(a * n + b)];
        if (z > bestSize) {
          bestSize = z;
          r.add('best = max(best, dsu.size(r * n + c));', `The island at (${a}, ${b}) has ${plural(z, 'cell')} without any change.`, view({ [xy(a, b)]: 'active' }), { best: bestSize });
        }
        continue;
      }
      const roots = new Set<number>();
      const touch: Tones = {};
      for (const [x, y] of SIDES) if (m[a + x]?.[b + y]) (roots.add(s.find((a + x) * n + b + y)), (touch[xy(a + x, b + y)] = 'compare'));
      const sizes = [...roots].map((x) => s.size[x]);
      const total = 1 + sizes.reduce((x, y) => x + y, 0);
      const better = total > bestSize;
      if (better) [bestSize, at] = [total, [a, b]];
      r.add('best = max(best, total);', `Turn (${a}, ${b}) into land: ${roots.size ? `1 + ${sizes.join(' + ')} = ${total}` : 'it touches no island, so 1'}. ${better ? 'The best so far.' : `Not more than ${bestSize}.`}`, view({ ...touch, [xy(a, b)]: better ? 'change' : 'active' }), { total, best: bestSize });
    }
  return r.end('return best;', at ? `Turning (${at}) into land gives the largest island: ${plural(bestSize, 'cell')}.` : `There is no better change: the largest island has ${plural(bestSize, 'cell')}.`, view(at ? { [xy(at[0], at[1])]: 'change' } : {}), bestSize);
};
const square = ({ m }: Args) => (m.length === m[0].length ? null : 'Grid: needs as many rows as columns.');

const swim = ({ m }: Args) => {
  const r = new Steps();
  const n = m.length;
  const s = new Sets(n * n);
  const where: number[][] = [];
  m.forEach((x: number[], i: number) => x.forEach((h, j) => (where[h] = [i, j])));
  let t = -1;
  const view = (more: Tones = {}): View[] => {
    const own = s.find(0);
    return [grid('heights, flooded cells are coloured', m, { ...tint(m as number[][], (h, i, j) => h <= t && (s.find(i * n + j) === own ? 'done' : 'mark')), ...more }, upTo(n), upTo(n))];
  };
  r.add('where[grid[r][c]] = r * n + c;', 'At time t all cells of height t or less are under water. Exactly one new cell is flooded at each time.', view());
  for (t = 0; t < n * n; t++) {
    const [a, b] = where[t];
    const joined: Tones = {};
    for (const [x, y] of SIDES) {
      if (!(m[a + x]?.[b + y] <= t)) continue;
      s.union(a * n + b, (a + x) * n + b + y);
      joined[xy(a + x, b + y)] = 'compare';
    }
    const k = Object.keys(joined).length;
    r.add('dsu.unionSet(where[t], nr * n + nc);', `Time ${t}: water covers (${a}, ${b}). ${k ? `Join it with ${plural(k, 'flooded neighbour')}.` : 'No neighbour is flooded yet.'}`, view({ ...joined, [xy(a, b)]: 'change' }), { t });
    if (s.find(0) === s.find(n * n - 1)) return r.end('if (dsu.find(0) == dsu.find(n * n - 1)) return t;', `The first and the last cell are now in one flooded area. The earliest time is ${t}.`, view(), t, { t });
  }
  return r.frames;
};
const swimRule = ({ m }: Args) => {
  const e = square({ m });
  const n = m.length;
  return e ?? (m.flat().sort((a: number, b: number) => a - b).every((h: number, i: number) => h === i) ? null : `Grid: every height from 0 to ${n * n - 1} must be there exactly once.`);
};

// ---------- entry times ----------

const lowLink = (points: boolean) => ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges);
  const adj = adjacency(n, edges);
  const tin: number[] = Array(n).fill(-1);
  const low: number[] = Array(n).fill(-1);
  const calls: number[] = [];
  const bridges: number[][] = [];
  const point = new Set<number>();
  const tree: Tones = {};
  let timer = 0;
  const view = (t: Tones = {}, e: Tones = {}): View[] => [
    pic({ ...paint(tin.flatMap((x, i) => (x < 0 ? [] : [i])), 'done'), ...paint(calls, 'mark'), ...paint(point, 'change'), ...t }, { ...tree, ...e, ...paint(bridges.map(([a, b]) => ek(a, b)), 'change') }, Object.fromEntries(tin.flatMap((x, i) => (x < 0 ? [] : [[i, `${x} / ${low[i]}`]])))),
    stack('call stack', calls.map((c) => `dfs(${c})`)),
    points ? out('cut vertices', [...point]) : out('bridges', bridges.map(([a, b]) => `${a}–${b}`)),
  ];
  r.add('int timer = 0;', 'The numbers under a vertex are tin / low: when it was entered, and the earliest vertex its subtree can get back to.', view());
  const dfs = (u: number, parent: number) => {
    tin[u] = low[u] = timer++;
    calls.push(u);
    let children = 0;
    r.add('tin[u] = low[u] = timer++;', `Enter ${u} at time ${tin[u]}. So far it reaches nothing earlier.`, view({ [u]: 'active' }), { u, parent });
    for (const { v } of adj[u]) {
      if (v === parent) {
        r.add('if (v == parent) continue;', `${v} is where we came from. Going back over the same edge does not count.`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'compare' }), { u, v, parent });
        continue;
      }
      if (tin[v] >= 0) {
        low[u] = Math.min(low[u], tin[v]);
        r.add('low[u] = min(low[u], tin[v]);', `${v} was visited before, at time ${tin[v]}. This back edge gives low[${u}] = ${low[u]}.`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'active' }), { u, v, parent });
        continue;
      }
      tree[ek(u, v)] = 'done';
      dfs(v, u);
      children++;
      low[u] = Math.min(low[u], low[v]);
      r.add('low[u] = min(low[u], low[v]);', `Back in ${u}. Whatever ${v} can reach, ${u} can reach too: low[${u}] = ${low[u]}.`, view({ [u]: 'active', [v]: 'compare' }), { u, v, parent });
      if (points) {
        if (parent < 0) continue;
        const cut = low[v] >= tin[u];
        if (cut) point.add(u);
        r.add('if (parent != -1 && low[v] >= tin[u]) isPoint[u] = true;', cut ? `low[${v}] = ${low[v]} is not before tin[${u}] = ${tin[u]}: the part below ${v} gets no higher than ${u}. Without ${u} it is cut off.` : `low[${v}] = ${low[v]} is before tin[${u}] = ${tin[u]}: ${v} has a way around ${u}.`, view({ [u]: cut ? 'change' : 'active', [v]: 'compare' }), { u, v, parent });
      } else {
        const cut = low[v] > tin[u];
        if (cut) bridges.push([u, v]);
        r.add('if (low[v] > tin[u]) bridges.push_back({u, v});', cut ? `low[${v}] = ${low[v]} is after tin[${u}] = ${tin[u]}: nothing below ${v} leads back to ${u}. Edge ${u}–${v} is a bridge.` : `low[${v}] = ${low[v]} is not after tin[${u}] = ${tin[u]}: there is another way back, so ${u}–${v} is no bridge.`, view({ [u]: 'active', [v]: 'compare' }), { u, v, parent });
      }
    }
    if (points && parent < 0) {
      if (children > 1) point.add(u);
      r.add('if (parent == -1 && children > 1) isPoint[u] = true;', `${u} is the root of the search with ${children === 1 ? '1 subtree' : `${children} subtrees`}. ${children > 1 ? 'Only it joins them, so it is a cut vertex.' : 'Without it the rest stays together.'}`, view({ [u]: children > 1 ? 'change' : 'active' }), { u, parent, children });
    }
    calls.pop();
  };
  for (let i = 0; i < n; i++) if (tin[i] < 0) dfs(i, -1);
  if (points) {
    const res = [...point].sort((a, b) => a - b);
    return r.end('return ans.empty() ? vector<int>{-1} : ans;', res.length ? `Removing any of ${csv(res)} splits the graph.` : 'No single vertex splits the graph: -1.', view(), res.length ? csv(res) : '-1');
  }
  return r.end('return bridges;', bridges.length ? `${plural(bridges.length, 'bridge')}: ${bridges.map(([a, b]) => `${a}–${b}`).join(', ')}. Without it, a part of the graph is cut off.` : 'Every edge lies on a cycle, so there is no bridge.', view(), bridges.length ? bridges.map(([a, b]) => ek(a, b)).join(' ') : 'none');
};

const kosaraju = ({ n, edges }: Args) => {
  const r = new Steps();
  const adj = adjacency(n, edges, true);
  const back = edges.map(([a, b]: number[]) => [b, a]);
  const rev = adjacency(n, [...back].sort((x, y) => x[1] - y[1]), true);
  let pic = drawer(n, edges, { directed: true });
  const seen: Tones = {};
  const done: number[] = [];
  const comps: number[][] = [];
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...seen, ...t }, e), stack('finished', done), map('components', comps.map((c, i) => [i + 1, c.join(' ')]), comps.length)];
  r.add('stack<int> finished;', 'First DFS: push each vertex when its search is finished. The last one to finish can reach the others, not the other way round.', view());
  const first = (u: number) => {
    seen[u] = 'mark';
    r.add('visited[u] = true;', `Visit ${u}.`, view({ [u]: 'active' }), { u });
    for (const { v } of adj[u]) if (!seen[v]) first(v);
    done.push(u);
    seen[u] = 'done';
    r.add('finished.push(u);', `Everything reachable from ${u} is done. Push ${u}.`, view({ [u]: 'change' }), { u });
  };
  for (let i = 0; i < n; i++) if (!seen[i]) first(i);
  pic = drawer(n, back, { directed: true });
  for (const k of Object.keys(seen)) delete seen[k];
  r.add('rev[v].push_back(u);', 'Turn every edge around. The components stay the same, but the ways between different components are now blocked.', view());
  const second = (u: number) => {
    seen[u] = 'mark';
    comps.at(-1)!.push(u);
    r.add('component.push_back(u);', `${u} belongs to component ${comps.length}.`, view({ [u]: 'active' }), { u });
    for (const { v } of rev[u]) if (!seen[v]) second(v);
  };
  while (done.length) {
    const u = done.pop()!;
    if (seen[u]) {
      r.add('if (visited[u]) continue;', `${u} already has a component.`, view({ [u]: 'compare' }), { u });
      continue;
    }
    comps.push([]);
    r.add('components.push_back({});', `${u} is on top of the stack and has no component yet. Collect what it reaches over the reversed edges.`, view({ [u]: 'active' }), { u });
    second(u);
    for (const v of comps.at(-1)!) seen[v] = 'done';
  }
  return r.end('return components;', `${plural(comps.length, 'strongly connected component')}: ${comps.map((c) => `[${csv(c)}]`).join(', ')}.`, view(), comps.map((c) => `[${csv(c)}]`).join(' '));
};

const pairs = (label: string, value: string, top: number, max = 9, key = 'pts') => ({ key, label, kind: 'rows' as const, value, min: 1, max, cols: [2, 2] as [number, number], range: [0, top] as [number, number] });
export default [
  { id: 'connect-network', title: 'Connect the network', group: G, blurb: 'Spare cables join separate groups', file: D + '05-ops_to_make_network_connected.cpp', fns: ['class MyDSU', 'int makeConnected'], build: network, check: simple, inputs: [nInput('6', 8, 'Computers'), edgesInput('0, 1; 0, 2; 0, 3; 1, 2; 1, 3', { label: 'Cables' })], examples: ex(['n', 'edges'], ['Too few cables', '6', '0, 1; 0, 2; 0, 3; 1, 2'], ['Connected already', '4', '0, 1; 1, 2; 2, 3'], ['One cable to move', '4', '0, 1; 0, 2; 1, 2'], ['One computer', '1', '']) },
  { id: 'stones-removed', title: 'Most stones removed', group: GG, blurb: 'A stone joins its row and its column', file: D + '06-most_stones_removed.cpp', fns: ['class DSU', 'int removeStones'], build: stones, check: stonesRule, inputs: [pairs('Stones (row, column)', '0, 0; 0, 1; 1, 0; 1, 2; 2, 1; 2, 2', 5)], examples: ex(['pts'], ['Two groups', '0, 0; 0, 2; 1, 1; 2, 0; 2, 2'], ['One stone', '0, 0'], ['Nothing shared', '0, 0; 1, 1; 2, 2'], ['One row', '1, 0; 1, 2; 1, 4; 1, 5']) },
  { id: 'accounts-merge', title: 'Accounts merge', group: G, blurb: 'A shared email joins two accounts', file: D + '07-accounts_merge.cpp', fns: ['class DSU', 'vector<vector<string>> accountsMerge'], build: accounts, check: peopleRule, inputs: [{ key: 'list', label: 'Accounts (name: emails)', kind: 'text', value: 'John: j1 j2; John: j3; John: j1 j4; Mary: m1', max: 120, pattern: /^\w+\s*:[\w@.,\s]+(;\s*\w+\s*:[\w@.,\s]+)*$/, hint: 'write "name: email email", accounts separated by semicolons' }], examples: ex(['list'], ['Nothing shared', 'Ann: a1; Ann: a2; Bob: b1'], ['Joined by a third account', 'Eve: e1 e2; Eve: e3 e4; Eve: e2 e3'], ['One account', 'Kim: k2 k1'], ['The same account twice', 'Leo: x1 x2; Leo: x2 x1; Leo: x3']) },
  { id: 'islands-ii', title: 'Number of islands II', group: GG, blurb: 'Land appears cell by cell', file: D + '08-number_of_islands_II.cpp', fns: ['class DSU', 'vector<int> numIslands2'], build: islands2, check: ({ m, n, pts }) => (pts.every((p: number[]) => p[0] < m && p[1] < n) ? null : `New land: rows go from 0 to ${m - 1} and columns from 0 to ${n - 1}.`), inputs: [{ key: 'm', label: 'Rows', kind: 'int', value: '3', min: 1, max: 5 }, { key: 'n', label: 'Columns', kind: 'int', value: '3', min: 1, max: 5 }, pairs('New land (row, column)', '0, 0; 0, 1; 1, 2; 2, 1; 1, 1', 4)], examples: ex(['m', 'n', 'pts'], ['The same cell twice', '2', '2', '0, 0; 0, 0; 1, 1'], ['A ring closes', '3', '3', '0, 0; 0, 2; 2, 0; 2, 2; 0, 1; 1, 0; 1, 2; 2, 1'], ['One row', '1', '5', '0, 0; 0, 2; 0, 4; 0, 1; 0, 3'], ['One cell', '1', '1', '0, 0']) },
  { id: 'large-island', title: 'Making a large island', group: GG, blurb: 'Sizes first, then try each 0', file: D + '09-making_a_large_island.cpp', fns: ['class DSU', 'int largestIsland'], build: largeIsland, check: square, inputs: [gridInput('m', 'Grid', '1, 0, 1; 1, 0, 0; 0, 1, 1', [0, 1], { cols: 5 })], examples: ex(['m'], ['All land', '1, 1; 1, 1'], ['No land', '0, 0; 0, 0'], ['Same island on two sides', '1, 1, 0; 1, 0, 0; 1, 1, 0'], ['Four islands meet', '0, 1, 0; 1, 0, 1; 0, 1, 0']) },
  { id: 'swim-rising-water', title: 'Swim in rising water', group: GG, blurb: 'Flood one cell at a time', file: D + '10-swim_in_rising_water.cpp', fns: ['class DSU', 'int swimInWater'], build: swim, check: swimRule, inputs: [gridInput('m', 'Heights', '0, 1, 2; 5, 4, 3; 6, 7, 8', [0, 24], { cols: 5 })], examples: ex(['m'], ['Two by two', '0, 2; 1, 3'], ['One cell', '0'], ['A high start', '8, 1, 2; 3, 0, 4; 5, 6, 7'], ['A long way round', '0, 1, 2, 3; 15, 14, 13, 4; 8, 7, 6, 5; 9, 10, 11, 12']) },
  { id: 'bridges', title: 'Bridges in a graph', group: G, blurb: 'Edges with no way around', file: O + '01-bridges_in_graph.cpp', fns: ['class Solution'], build: lowLink(false), check: simple, inputs: [nInput('6'), edgesInput('0, 1; 1, 2; 2, 0; 1, 3; 3, 4; 4, 5; 5, 3')], examples: ex(['n', 'edges'], ['Every edge is a bridge', '4', '0, 1; 1, 2; 1, 3'], ['No bridge', '4', '0, 1; 1, 2; 2, 3; 3, 0'], ['Two parts', '5', '0, 1; 2, 3; 3, 4; 4, 2'], ['No edges', '3', '']) },
  { id: 'articulation-points', title: 'Articulation points', group: G, blurb: 'Vertices that hold the graph together', file: O + '02-articulation_points.cpp', fns: ['class Solution'], build: lowLink(true), check: simple, inputs: [nInput('5'), edgesInput('0, 1; 1, 4; 4, 2; 4, 3; 2, 3')], examples: ex(['n', 'edges'], ['The root is one', '5', '0, 1; 1, 2; 2, 0; 0, 3; 3, 4; 4, 0'], ['None in a cycle', '4', '0, 1; 1, 2; 2, 3; 3, 0'], ['A star', '6', '0, 1; 0, 2; 0, 3; 0, 4; 0, 5'], ['A line', '4', '0, 1; 1, 2; 2, 3']) },
  { id: 'kosaraju', title: "Kosaraju's algorithm", group: G, blurb: 'Two searches find the strong components', file: O + '03-kosarajus_algorithm.cpp', fns: ['void finishOrder', 'void collect', 'vector<vector<int>> kosaraju'], build: kosaraju, check: ({ n, edges }) => edgeRule(n, edges, { directed: true }), inputs: [nInput('5'), edgesInput('0, 2; 2, 1; 1, 0; 0, 3; 3, 4')], examples: ex(['n', 'edges'], ['No cycle', '4', '0, 1; 1, 2; 2, 3'], ['One big cycle', '4', '0, 1; 1, 2; 2, 3; 3, 0'], ['Two cycles, one bridge', '6', '0, 1; 1, 2; 2, 0; 2, 3; 3, 4; 4, 5; 5, 3'], ['No edges', '3', '']) },
] satisfies Viz[];
