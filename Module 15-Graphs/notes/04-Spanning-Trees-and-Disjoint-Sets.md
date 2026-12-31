# Spanning Trees and Disjoint Sets — Connecting Things

> A minimum spanning tree connects all vertices with `V − 1` edges of the smallest total weight. A disjoint set union (DSU) answers "are these two already connected?" in almost constant time. Kruskal needs it, and so do many problems that never mention a tree.

---

## Table of Contents

1. [The Cut Property](#1-the-cut-property)
2. [Prim — Grow One Tree](#2-prim--grow-one-tree)
3. [Kruskal — Join Forests](#3-kruskal--join-forests)
4. [Disjoint Set Union](#4-disjoint-set-union)
5. [Modelling with a DSU](#5-modelling-with-a-dsu)
6. [Connectivity That Grows](#6-connectivity-that-grows)
7. [DSU or DFS?](#7-dsu-or-dfs)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. The Cut Property

Divide the vertices into any two groups. The **cheapest edge between the groups** belongs to some minimum spanning tree. If a tree used another edge across the cut, exchanging it for the cheapest one would not make it more expensive.

Prim and Kruskal are two ways of choosing the cuts.

---

## 2. Prim — Grow One Tree

The groups are "in the tree" and "not yet". Take the cheapest edge leaving the tree and add its endpoint.

```cpp
pq.push({0, 0});                       // (weight, vertex)
while (!pq.empty()) {
    auto [w, u] = pq.top(); pq.pop();
    if (vis[u]) continue;              // joined through a cheaper edge
    vis[u] = true;
    sum += w;
    for (auto& [v, wt] : adj[u]) if (!vis[v]) pq.push({wt, v});
}
```

It looks like Dijkstra, with one difference: the heap holds the weight of **one edge**, not the distance from the start. O(E log E).

→ [01-mst_prims_algorithm.cpp](../05-MST%20%26%20Disjoint%20Sets/01-mst_prims_algorithm.cpp)

---

## 3. Kruskal — Join Forests

Sort all edges by weight. Take an edge if its ends are in different components, and skip it otherwise, because it would close a cycle. Stop after `V − 1` edges.

```
edges by weight:  2-3:1   0-1:2   1-2:3   0-3:4   1-3:5
take 2-3, take 0-1, take 1-2   -> 3 edges for 4 vertices, total 6
0-3 would close a cycle
```

O(E log E) for sorting; the DSU work is negligible.

→ [04-kruskals_algorithm.cpp](../05-MST%20%26%20Disjoint%20Sets/04-kruskals_algorithm.cpp)

---

## 4. Disjoint Set Union

Each set is a tree of parent pointers, and the root is the name of the set.

```cpp
int find(int x) {
    if (parent[x] == x) return x;
    return parent[x] = find(parent[x]);        // path compression
}
bool unionSet(int x, int y) {
    int rx = find(x), ry = find(y);
    if (rx == ry) return false;                // already together
    if (size[rx] < size[ry]) swap(rx, ry);
    parent[ry] = rx;                           // small tree under the large one
    size[rx] += size[ry];
    return true;
}
```

| Improvement | Effect |
| --- | --- |
| Union by size or rank | height at most `log n` |
| Path compression | later finds are nearly O(1) |
| Both together | O(α(n)) amortised, below 5 for any real `n` |

Union by **size** is the more useful variant, because the size of a component is often part of the answer. **Rank** is an upper bound for the height, and path compression does not update it.

→ [02-disjoint_set_union_by_rank.cpp](../05-MST%20%26%20Disjoint%20Sets/02-disjoint_set_union_by_rank.cpp), [03-disjoint_set_union_by_size.cpp](../05-MST%20%26%20Disjoint%20Sets/03-disjoint_set_union_by_size.cpp)

---

## 5. Modelling with a DSU

The code hardly changes. What matters is **what gets joined**:

| Problem | Elements | Union | Answer |
| --- | --- | --- | --- |
| Make network connected | computers | each cable | components − 1, if there are at least `n − 1` cables |
| Most stones removed | rows and columns | the row and column of each stone | stones − components |
| Accounts merge | account numbers | accounts sharing an email | emails grouped by root |

**Stones** is the clever one. A stone is an *edge* between its row and its column. Each connected group can be reduced to a single stone.

→ [05-ops_to_make_network_connected.cpp](../05-MST%20%26%20Disjoint%20Sets/05-ops_to_make_network_connected.cpp), [06-most_stones_removed.cpp](../05-MST%20%26%20Disjoint%20Sets/06-most_stones_removed.cpp), [07-accounts_merge.cpp](../05-MST%20%26%20Disjoint%20Sets/07-accounts_merge.cpp)

---

## 6. Connectivity That Grows

DFS would start again after every change. A DSU absorbs new connections as they come.

- **Number of islands II.** A new land cell adds 1 to the count. Every successful union with a land neighbour subtracts 1. Ignore a cell that is already land.
- **Making a large island.** Build components with sizes. For each 0, add the sizes of the **different** components around it, plus 1. A `set` of roots prevents counting an island twice.
- **Swim in rising water.** Flood the cells in order of height and join each with its flooded neighbours. The answer is the first time at which start and end share a root.

A cell `(r, c)` becomes the element `r * cols + c`.

→ [08-number_of_islands_II.cpp](../05-MST%20%26%20Disjoint%20Sets/08-number_of_islands_II.cpp), [09-making_a_large_island.cpp](../05-MST%20%26%20Disjoint%20Sets/09-making_a_large_island.cpp), [10-swim_in_rising_water.cpp](../05-MST%20%26%20Disjoint%20Sets/10-swim_in_rising_water.cpp)

---

## 7. DSU or DFS?

| Situation | Use |
| --- | --- |
| The graph is fixed, one question | DFS or BFS, O(V + E) |
| Edges are added between questions | DSU |
| Edges are **removed** | process them backwards with a DSU |
| Directed reachability | neither: [Low-Link and SCC](05-Low-Link-and-Strong-Components.md#4-strongly-connected-components--kosaraju) §4 |

---

## 8. Common Pitfalls

1. **Joining `x` and `y` instead of their roots.** `parent[y] = x` tears a set apart.
2. **Comparing `parent[x] == parent[y]`.** Not every element points at the root; use `find`.
3. **Reading `size[x]` of a non-root.** Only the root's value is kept up to date.
4. **Prim with accumulated distances.** That is Dijkstra, and it builds a shortest-path tree.
5. **Counting the same island twice** around a 0.
6. **A disconnected graph.** Then no spanning tree exists; check that `V − 1` edges were taken.

---

## 9. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| MST Prim's algorithm | Prim | [05/01](../05-MST%20%26%20Disjoint%20Sets/01-mst_prims_algorithm.cpp) |
| Disjoint set union by rank | DSU by rank | [05/02](../05-MST%20%26%20Disjoint%20Sets/02-disjoint_set_union_by_rank.cpp) |
| Disjoint set union by size | DSU by size | [05/03](../05-MST%20%26%20Disjoint%20Sets/03-disjoint_set_union_by_size.cpp) |
| Kruskal's algorithm | Kruskal | [05/04](../05-MST%20%26%20Disjoint%20Sets/04-kruskals_algorithm.cpp) |
| Ops to make network connected | Count components | [05/05](../05-MST%20%26%20Disjoint%20Sets/05-ops_to_make_network_connected.cpp) |
| Most stones removed | Rows and columns as elements | [05/06](../05-MST%20%26%20Disjoint%20Sets/06-most_stones_removed.cpp) |
| Accounts merge | Emails as links | [05/07](../05-MST%20%26%20Disjoint%20Sets/07-accounts_merge.cpp) |
| Number of islands II | Count while growing | [05/08](../05-MST%20%26%20Disjoint%20Sets/08-number_of_islands_II.cpp) |
| Making a large island | Sizes around a 0 | [05/09](../05-MST%20%26%20Disjoint%20Sets/09-making_a_large_island.cpp) |
| Swim in rising water | Join by height | [05/10](../05-MST%20%26%20Disjoint%20Sets/10-swim_in_rising_water.cpp) |

---

## Cheat Sheet

| Task | Tool | Time |
| --- | --- | --- |
| MST from an adjacency list | Prim | O(E log E) |
| MST from an edge list | Kruskal | O(E log E) |
| "Same group?" with new edges | DSU | O(α(n)) amortised |
| Number of components | `n` − successful unions | O(E · α(n)) |
