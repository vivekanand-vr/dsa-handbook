// Directed graphs: topological order and everything built on it.
import { type Args, out, plural, type Tones, type View, type Viz } from './core.ts';
import { adjacency, csv, drawer, edgeRule, edgesInput, ek, ex, line, nInput, paint, queue, quote, stack, Steps, words } from './shared.ts';

const F = 'Module 15-Graphs/03-Topo Sort/';
const G = 'Graphs';
const directed = ({ n, edges }: Args) => edgeRule(n, edges, { directed: true });
const acyclic = (n: number, edges: number[][]) => {
  const left = new Set(Array.from({ length: n }, (_, i) => i));
  for (let go = true; go; ) {
    go = false;
    for (const v of left) if (!edges.some(([a, b]) => b === v && left.has(a))) (left.delete(v), (go = true));
  }
  return !left.size;
};
export const dagRule = ({ n, edges }: Args) => directed({ n, edges }) ?? (acyclic(n, edges) ? null : 'Edges: they form a cycle, so there is no order.');

const topoDfs = ({ n, edges }: Args) => {
  const r = new Steps();
  const pic = drawer(n, edges, { directed: true });
  const adj = adjacency(n, edges, true);
  const seen: Tones = {};
  const calls: number[] = [];
  const st: number[] = [];
  const order: number[] = [];
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...seen, ...paint(calls, 'mark'), ...t }, e), stack('call stack', calls.map((c) => `dfs(${c})`)), stack('st', st), out('order', order)];
  r.add('stack<int> st;', 'A vertex goes on the stack when its DFS is finished. Everything it points to is finished before that, and lies below it.', view());
  const dfs = (u: number) => {
    seen[u] = 'done';
    calls.push(u);
    r.add('vis[ver] = true;', `Visit ${u}.`, view({ [u]: 'active' }), { ver: u });
    for (const { v } of adj[u]) {
      r.add('if (!vis[nbr]) dfs(nbr, adj, vis, st);', `Edge ${u} → ${v}: ${seen[v] ? `${v} is already visited, skip it.` : `go to ${v} first.`}`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'active' }), { ver: u });
      if (!seen[v]) dfs(v);
    }
    calls.pop();
    st.push(u);
    r.add('st.push(ver);', `Everything after ${u} is on the stack already. Push ${u} on top.`, view({ [u]: 'change' }), { ver: u });
  };
  for (let u = 0; u < n; u++) {
    if (seen[u]) continue;
    r.add('if (!vis[ver]) dfs(ver, adj, vis, st);', `Vertex ${u} has not been reached yet. Start a DFS there.`, view({ [u]: 'compare' }), { ver: u });
    dfs(u);
  }
  while (st.length) {
    order.push(st.pop()!);
    r.add('order.push_back(st.top());', `Take ${order.at(-1)} from the top of the stack.`, view({ [order.at(-1)!]: 'active' }));
  }
  return r.end('return order;', `Every edge points forward in this order: ${csv(order)}.`, view(), csv(order));
};

/** Three states: unvisited, on the current path, finished. */
const cycle = (course: boolean) => ({ n, edges: given }: Args) => {
  const r = new Steps();
  const edges: number[][] = course ? given.map(([a, b]: number[]) => [b, a]) : given;
  const pic = drawer(n, edges, { directed: true });
  const adj = adjacency(n, edges, true);
  const vis: number[] = Array(n).fill(0);
  const bad: Tones = {};
  const calls: number[] = [];
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...paint(vis.flatMap((v, i) => (v === 2 ? [i] : [])), 'done'), ...paint(calls, 'mark'), ...t }, { ...bad, ...e }), stack('current path', calls), line('vis (0 new, 1 on path, 2 finished)', vis)];
  r.add('vector<int> vis(', course ? 'A pair [a, b] says b comes before a, so draw an edge b → a. The courses can be finished unless the edges form a cycle.' : 'An edge back to a vertex on the current path closes a cycle. An edge to a finished vertex does not.', view());
  const dfs = (u: number): boolean => {
    vis[u] = 1;
    calls.push(u);
    r.add('vis[ver] = 1;', `${u} joins the current path.`, view({ [u]: 'active' }), { ver: u });
    for (const { v } of adj[u]) {
      if (vis[v] === 1) {
        bad[ek(u, v)] = 'change';
        r.add('if (vis[nbr] == 1) return true;', `Edge ${u} → ${v} leads back into the current path: a cycle through ${calls.slice(calls.indexOf(v)).join(' → ')} → ${v}.`, view(paint(calls.slice(calls.indexOf(v)), 'change')), { ver: u, nbr: v });
        return true;
      }
      r.add('if (vis[nbr] == 0 && dfs(nbr, adj, vis)) return true;', vis[v] ? `Edge ${u} → ${v}: ${v} is finished and lies on no cycle. Skip it.` : `Edge ${u} → ${v}: ${v} is new, so follow it.`, view({ [u]: 'active', [v]: 'compare' }, { [ek(u, v)]: 'active' }), { ver: u, nbr: v });
      if (!vis[v] && dfs(v)) return true;
    }
    calls.pop();
    vis[u] = 2;
    r.add('vis[ver] = 2;', `All edges out of ${u} are checked. It leaves the path for good.`, view({ [u]: 'done' }), { ver: u });
    return false;
  };
  for (let u = 0; u < n; u++) {
    if (vis[u] || !dfs(u)) continue;
    return course ? r.end('if (vis[ver] == 0 && dfs(ver, adj, vis)) return false;', 'These courses wait for each other, so they can never be finished: false.', view(), false) : r.end('if (vis[ver] == 0 && dfs(ver, adj, vis)) return true;', 'The graph has a cycle: true.', view(), true);
  }
  return course ? r.end('return true;@3', 'Every course is checked and there is no cycle: true.', view(), true) : r.end('return false;@2', 'Every vertex is finished and there is no cycle: false.', view(), false);
};

/** Kahn's algorithm: take what waits for nothing, and free what waited for it. */
type Kahn = { n: number; edges: number[][]; deg: number[]; next: { v: number }[][]; badge: string; at: { count: string; seed: string; take: string; free: string }; say: { count: string; seed: (v: number) => string; take: (v: number) => string }; list: string };
const kahn = (r: Steps, { n, edges, deg, next, badge, at, say, list }: Kahn) => {
  const pic = drawer(n, edges, { directed: true });
  const done: Tones = {};
  const gone: Tones = {};
  const q: number[] = [];
  const got: number[] = [];
  const view = (t: Tones = {}, e: Tones = {}): View[] => [pic({ ...paint(q, 'mark'), ...done, ...t }, { ...gone, ...e }, Object.fromEntries(deg.map((d, i) => [i, `${badge} ${d}`]))), queue('q', q), out(list, got)];
  r.add(at.count, say.count, view());
  deg.forEach((d, v) => {
    if (d) return;
    q.push(v);
    r.add(at.seed, say.seed(v), view({ [v]: 'change' }), { ver: v });
  });
  while (q.length) {
    const u = q.shift()!;
    got.push(u);
    done[u] = 'done';
    r.add(at.take, say.take(u), view({ [u]: 'active' }), { ver: u });
    for (const { v } of next[u]) {
      deg[v]--;
      gone[ek(u, v)] = 'dim';
      if (!deg[v]) q.push(v);
      r.add(at.free, `The edge between ${u} and ${v} is dealt with. ${deg[v] ? `${v} still waits for ${deg[v]}.` : `${v} waits for nothing any more: queue it.`}`, view({ [u]: 'active', [v]: deg[v] ? 'compare' : 'change' }, { [ek(u, v)]: 'active' }), { ver: u });
    }
  }
  return { got, view };
};
const degrees = (n: number, edges: number[][], end: 0 | 1) => Array.from({ length: n }, (_, v) => edges.filter((e) => e[end] === v).length);

const cycleKahn = ({ n, edges }: Args) => {
  const r = new Steps();
  const { got, view } = kahn(r, {
    n, edges, deg: degrees(n, edges, 1), next: adjacency(n, edges, true), badge: 'in', list: 'removed',
    at: { count: 'for (int v : adj[u]) indeg[v]++;', seed: 'if (indeg[ver] == 0) q.push(ver);', take: 'cnt++;', free: 'if (--indeg[nbr] == 0) q.push(nbr);' },
    say: { count: 'Count the edges coming into each vertex. On a cycle, every vertex keeps at least one.', seed: (v) => `Nothing points to ${v}, so it is on no cycle. Queue it.`, take: (v) => `Remove ${v} together with its edges.` },
  });
  const cyc = got.length < n;
  return r.end('return cnt < V;', cyc ? `Only ${got.length} of ${n} vertices could be removed. The rest wait for each other: true.` : `All ${n} vertices were removed, so there is no cycle: false.`, view(), cyc, { cnt: got.length });
};

const courseOrder = ({ n, edges: pre }: Args) => {
  const r = new Steps();
  const edges = pre.map(([a, b]: number[]) => [b, a]);
  const { got, view } = kahn(r, {
    n, edges, deg: degrees(n, edges, 1), next: adjacency(n, edges, true), badge: 'in', list: 'order',
    at: { count: 'indeg[p[0]]++;', seed: 'if (indeg[ver] == 0) q.push(ver);', take: 'order.push_back(ver);', free: 'if (--indeg[nbr] == 0) q.push(nbr);' },
    say: { count: 'A pair [a, b] says b comes before a: an edge b → a. The number at each course is how many prerequisites are missing.', seed: (v) => `Course ${v} has no prerequisites, so it can be taken now.`, take: (v) => `Take course ${v}.` },
  });
  if (got.length < n) return r.end('if (order.size() < n) return {};', `Only ${got.length} of ${n} courses can be taken. The rest wait for each other, so there is no order.`, view(), 'none');
  return r.end('return order;', `A valid order is ${csv(got)}.`, view(), csv(got));
};

const safeStates = ({ n, edges }: Args) => {
  const r = new Steps();
  const { got, view } = kahn(r, {
    n, edges, deg: degrees(n, edges, 0), next: adjacency(n, edges.map(([a, b]: number[]) => [b, a]), true), badge: 'out', list: 'safe, as found',
    at: { count: 'outdeg[i] = graph[i].size();', seed: 'if (outdeg[ver] == 0) q.push(ver);', take: 'safe[ver] = true;', free: 'if (--outdeg[pred] == 0) q.push(pred);' },
    say: { count: 'A vertex is safe if every path from it ends somewhere. The number is how many of its edges are not known to be safe yet.', seed: (v) => `No edge leaves ${v}: every path ends here, so it is safe.`, take: (v) => `${v} is safe. Tell every vertex with an edge to ${v}.` },
  });
  const res = [...got].sort((a, b) => a - b);
  return r.end('return res;', res.length ? `Safe vertices: ${csv(res)}.${res.length < n ? ' From all others a path can run into a cycle.' : ''}` : 'Every vertex can run into a cycle, so none is safe.', view(), res.length ? csv(res) : 'none');
};

const alien = ({ dict }: Args) => {
  const r = new Steps();
  const ws = words(dict);
  const letters = [...new Set(ws.join(''))].sort();
  const id = (c: string) => letters.indexOf(c);
  const edges: number[][] = [];
  const deg = letters.map(() => 0);
  const q: number[] = [];
  const done: Tones = {};
  const gone: Tones = {};
  let order = '';
  const view = (t: Tones = {}, e: Tones = {}, w: Tones = {}): View[] => [line('words', ws, w), drawer(letters.length, edges, { directed: true, names: letters })({ ...paint(q, 'mark'), ...done, ...t }, { ...gone, ...e }, Object.fromEntries(deg.map((d, i) => [i, `in ${d}`]))), queue('q', q.map((i) => letters[i])), out('order', [...order])];
  r.add('present[c - \'a\'] = true;', `The words are sorted by an unknown alphabet. It has ${plural(letters.length, 'letter')}.`, view());
  for (let i = 0; i + 1 < ws.length; i++) {
    const [a, b] = [ws[i], ws[i + 1]];
    let j = 0;
    while (j < Math.min(a.length, b.length) && a[j] === b[j]) j++;
    const w: Tones = { [i]: 'compare', [i + 1]: 'compare' };
    if (j === Math.min(a.length, b.length)) {
      if (a.length > b.length) return r.end('if (a.size() > b.size()) return "";', `${quote(b)} is the start of ${quote(a)} and must come first. No alphabet sorts the words like this.`, view({}, {}, w), 'none');
      r.add('if (j == len) {', `${quote(a)} is the start of ${quote(b)}, so this pair says nothing about letters.`, view({}, {}, w));
      continue;
    }
    const [x, y] = [id(a[j]), id(b[j])];
    const old = edges.some((e) => e[0] === x && e[1] === y);
    if (!old) {
      edges.push([x, y]);
      deg[y]++;
    }
    r.add('if (adj[a[j] - \'a\'].insert(b[j] - \'a\').second)', `${quote(a)} and ${quote(b)} first differ in ${a[j]} and ${b[j]}. So ${a[j]} comes before ${b[j]}${old ? ', which is known already' : ''}.`, view({ [x]: 'active', [y]: 'active' }, { [ek(x, y)]: 'active' }, w));
  }
  deg.forEach((d, i) => d || q.push(i));
  r.add('if (indegree[c] == 0) q.push(c);', q.length ? `Letters with nothing before them can come first: ${q.map((i) => letters[i]).join(', ')}.` : 'Every letter has another one before it.', view());
  while (q.length) {
    const u = q.shift()!;
    order += letters[u];
    done[u] = 'done';
    const hit: Tones = {};
    for (const [a, b] of edges.filter((e) => e[0] === u).sort((p, s) => p[1] - s[1])) {
      gone[ek(a, b)] = 'dim';
      if (!--deg[b]) (q.push(b), (hit[b] = 'change'));
      else hit[b] = 'compare';
    }
    r.add("order += char('a' + c);", `Place ${letters[u]} and remove its edges. ${Object.values(hit).includes('change') ? `Now free: ${Object.keys(hit).filter((k) => hit[k] === 'change').map((k) => letters[+k]).join(', ')}.` : 'No new letter becomes free.'}`, view({ ...hit, [u]: 'active' }));
  }
  const ok = order.length === letters.length;
  return r.end('return (int)order.size() == letters ? order : "";', ok ? `All ${plural(letters.length, 'letter')} placed. One valid alphabet is ${quote(order)}.` : `Only ${order.length} of ${letters.length} letters could be placed. The rest form a cycle, so there is no alphabet.`, view(), ok ? order : 'none');
};
const alienRule = ({ dict }: Args) => {
  const w = words(dict);
  return w.length > 7 ? 'Words: use at most 7.' : w.some((x) => x.length > 6) ? 'Words: use at most 6 letters in a word.' : new Set(w.join('')).size > 8 ? 'Words: use at most 8 different letters.' : null;
};

const DAG = '5, 0; 5, 2; 4, 0; 4, 1; 2, 3; 3, 1';
const pre = (v: string) => edgesInput(v, { label: 'Prerequisites [a, b]: b before a' });
export default [
  { id: 'topological-sort-dfs', title: 'Topological sort (DFS)', group: G, blurb: 'Finished last comes first', file: F + '01-topological_sort.cpp', fns: ['void dfs', 'vector<int> topoSort'], build: topoDfs, check: dagRule, inputs: [nInput('6'), edgesInput(DAG)], examples: ex(['n', 'edges'], ['No edges', '3', ''], ['A line', '4', '3, 2; 2, 1; 1, 0'], ['One before all', '5', '0, 1; 0, 2; 0, 3; 0, 4'], ['A diamond', '4', '0, 1; 0, 2; 1, 3; 2, 3']) },
  { id: 'directed-cycle-dfs', title: 'Cycle in a directed graph (DFS)', group: G, blurb: 'An edge back into the current path', file: F + '03-cycle_detection_directed_dfs.cpp', fns: ['bool dfs', 'bool isCyclic'], build: cycle(false), check: directed, inputs: [nInput('6'), edgesInput('0, 1; 1, 2; 0, 3; 3, 4; 4, 5; 5, 3')], examples: ex(['n', 'edges'], ['Two routes, no cycle', '4', '0, 1; 0, 2; 1, 3; 2, 3'], ['Two vertices', '2', '0, 1; 1, 0'], ['No edges', '3', ''], ['Triangle', '3', '0, 1; 1, 2; 2, 0']) },
  { id: 'directed-cycle-bfs', title: 'Cycle in a directed graph (BFS)', group: G, blurb: "Kahn's algorithm gets stuck on a cycle", file: F + '04-cycle_detection_directed_bfs.cpp', fns: ['bool isCyclic'], build: cycleKahn, check: directed, inputs: [nInput('6'), edgesInput('0, 1; 1, 2; 2, 3; 3, 1; 0, 4; 4, 5')], examples: ex(['n', 'edges'], ['No cycle', '4', '0, 1; 0, 2; 1, 3; 2, 3'], ['All on the cycle', '3', '0, 1; 1, 2; 2, 0'], ['No edges', '3', ''], ['After the cycle', '5', '0, 1; 1, 0; 1, 2; 2, 3; 3, 4']) },
  { id: 'course-schedule', title: 'Course schedule', group: G, blurb: 'Can every course be finished?', file: F + '05-course_schedule.cpp', fns: ['bool dfs', 'bool canFinish'], build: cycle(true), check: directed, inputs: [nInput('4', 8, 'Courses'), pre('1, 0; 2, 0; 3, 1; 3, 2')], examples: ex(['n', 'edges'], ['Two that wait for each other', '2', '1, 0; 0, 1'], ['No prerequisites', '3', ''], ['A longer cycle', '5', '1, 0; 2, 1; 3, 2; 1, 3; 4, 3'], ['A chain', '4', '0, 1; 1, 2; 2, 3']) },
  { id: 'course-schedule-ii', title: 'Course schedule II', group: G, blurb: 'Take what has no prerequisites left', file: F + '06-course_schedule_II.cpp', fns: ['vector<int> findOrder'], build: courseOrder, check: directed, inputs: [nInput('4', 8, 'Courses'), pre('1, 0; 2, 0; 3, 1; 3, 2')], examples: ex(['n', 'edges'], ['Impossible', '3', '1, 0; 2, 1; 1, 2'], ['No prerequisites', '3', ''], ['A chain', '4', '0, 1; 1, 2; 2, 3'], ['Two subjects', '6', '1, 0; 2, 1; 4, 3; 5, 4']) },
  { id: 'eventual-safe-states', title: 'Eventual safe states', group: G, blurb: 'Work backwards from the dead ends', file: F + '07-eventual_safe_states.cpp', fns: ['vector<int> eventualSafeNodes'], build: safeStates, check: directed, inputs: [nInput('7'), edgesInput('0, 1; 0, 2; 1, 2; 1, 3; 2, 5; 3, 0; 4, 5')], examples: ex(['n', 'edges'], ['All safe', '4', '0, 1; 0, 2; 1, 3; 2, 3'], ['None safe', '3', '0, 1; 1, 2; 2, 0'], ['No edges', '3', ''], ['Leads into a cycle', '5', '0, 1; 1, 2; 2, 1; 3, 4']) },
  { id: 'alien-dictionary', title: 'Alien dictionary', group: G, blurb: 'Neighbouring words reveal the order', file: F + '08-alien_dictionary.cpp', fns: ['string alienOrder'], build: alien, check: alienRule, inputs: [{ key: 'dict', label: 'Sorted words', kind: 'text', value: 'wrt wrf er ett rftt', max: 50, pattern: /^[a-z]+([\s,]+[a-z]+)*$/, hint: 'words in small letters, separated by spaces' }], examples: ex(['dict'], ['A contradiction', 'z x z'], ['Longer word first', 'abc ab'], ['Nothing to learn', 'a ab abc'], ['Four letters', 'baa abcd abca cab cad']) },
] satisfies Viz[];
