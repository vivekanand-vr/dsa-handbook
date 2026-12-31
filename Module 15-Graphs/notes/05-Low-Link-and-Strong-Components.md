# Low-Link and Strong Components — How Far Back Can We Get?

> One DFS with two numbers per vertex finds every **bridge** and **articulation point** of an undirected graph in O(V + E). For directed graphs, two DFS passes split the vertices into **strongly connected components**.

---

## Table of Contents

1. [Discovery Time and Low Time](#1-discovery-time-and-low-time)
2. [Bridges](#2-bridges)
3. [Articulation Points](#3-articulation-points)
4. [Strongly Connected Components — Kosaraju](#4-strongly-connected-components--kosaraju)
5. [Common Pitfalls](#5-common-pitfalls)
6. [Related Problems in This Module](#6-related-problems-in-this-module)

---

## 1. Discovery Time and Low Time

- `tin[u]`: when DFS first entered `u`.
- `low[u]`: the smallest `tin` that the subtree of `u` can reach, using at most one edge that is not in the DFS tree.

```cpp
void dfs(int u, int parent) {
    tin[u] = low[u] = timer++;
    for (int v : adj[u]) {
        if (v == parent) continue;
        if (tin[v] != -1) low[u] = min(low[u], tin[v]);   // back edge
        else {
            dfs(v, u);
            low[u] = min(low[u], low[v]);                 // the child's reach is ours
        }
    }
}
```

In an undirected graph, every edge outside the DFS tree connects a vertex with one of its **ancestors**. So "can `v` get above `u` without the edge `u–v`?" is answered by one number.

---

## 2. Bridges

The tree edge `u–v` is a bridge when the subtree of `v` cannot reach `u` or anything above it in another way:

```
low[v] > tin[u]
```

```
edges 0-1  1-2  2-0  1-3

vertex  0  1  2  3
tin     0  1  2  3
low     0  0  0  3        low[3] = 3 > tin[1] = 1   -> bridge 1-3
                          low[2] = 0                -> 1-2 is on a cycle
```

→ [01-bridges_in_graph.cpp](../06-Other%20Algorithms/01-bridges_in_graph.cpp)

---

## 3. Articulation Points

Removing a **vertex** is a stronger cut than removing an edge: a back edge to `u` itself no longer helps, because `u` is gone. So the test includes equality:

```
low[v] >= tin[u]        for some child v, if u is not the root
```

The **root** has nothing above it. It is an articulation point only if it has at least **two children in the DFS tree**, counted in tree edges, not in neighbours.

In the example above: `low[3] = 3 >= tin[1] = 1`, so vertex 1 is an articulation point.

→ [02-articulation_points.cpp](../06-Other%20Algorithms/02-articulation_points.cpp)

---

## 4. Strongly Connected Components — Kosaraju

In a directed graph, `u` and `v` belong together if each can reach the other. Reversing all edges leaves these groups unchanged.

1. DFS on the graph; push each vertex when it is **finished**.
2. Reverse all edges.
3. Pop the vertices. Each one that is still unvisited starts a DFS on the reversed graph, and everything it reaches is one component.

```
0 -> 1 -> 2 -> 0      1 -> 3 -> 4
finished in the order  2, 4, 3, 1, 0
reversed graph:  from 0 -> {0, 2, 1}    from 3 -> {3}    from 4 -> {4}
```

**Why it works.** The vertex that finishes last lies in a component that no other component leads into. In the reversed graph that component has no way out, so the DFS stays inside it. Then the same argument holds for the rest.

If each component is shrunk to one vertex, the result is a DAG, and the components are found in topological order.

→ [03-kosarajus_algorithm.cpp](../06-Other%20Algorithms/03-kosarajus_algorithm.cpp)

---

## 5. Common Pitfalls

1. **`low[v]` instead of `tin[v]` on a back edge.** It is harmless for bridges but wrong for articulation points.
2. **Mixing up `>` and `>=`.** Bridges need `>`, vertices `>=`.
3. **Using the general rule for the root.**
4. **Parallel edges.** `if (v == parent) continue` skips both copies; compare edge numbers if they can occur.
5. **Not starting from every vertex** in a disconnected graph.
6. **Finishing order or discovery order?** Kosaraju needs the finishing order.

---

## 6. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Bridges in graph | `low[v] > tin[u]` | [06/01](../06-Other%20Algorithms/01-bridges_in_graph.cpp) |
| Articulation points | `low[v] >= tin[u]`, and the root rule | [06/02](../06-Other%20Algorithms/02-articulation_points.cpp) |
| Kosaraju's algorithm | Two passes, reversed graph | [06/03](../06-Other%20Algorithms/03-kosarajus_algorithm.cpp) |

See also: [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#2-dfs--reverse-finishing-order) §2 (the same finishing order).

---

## Cheat Sheet

| Find | Graph | Test |
| --- | --- | --- |
| Bridge `u–v` | undirected | `low[v] > tin[u]` |
| Articulation point, not the root | undirected | `low[v] >= tin[u]` for some child |
| Articulation point, root | undirected | two or more DFS children |
| Strong components | directed | finishing order + reversed graph |
