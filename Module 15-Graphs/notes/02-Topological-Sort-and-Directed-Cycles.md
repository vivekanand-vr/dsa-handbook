# Topological Sort and Directed Cycles — Putting Rules in Order

> An edge `u -> v` says "`u` comes before `v`". A topological order lists all vertices so that every edge points forward. It exists **exactly when the graph has no directed cycle**, so sorting and cycle detection are the same problem.

---

## Table of Contents

1. [The Core Idea](#1-the-core-idea)
2. [DFS — Reverse Finishing Order](#2-dfs--reverse-finishing-order)
3. [Kahn's Algorithm](#3-kahns-algorithm)
4. [Directed Cycles](#4-directed-cycles)
5. [Prerequisites](#5-prerequisites)
6. [Safe States — Kahn Backwards](#6-safe-states--kahn-backwards)
7. [Alien Dictionary — Finding the Edges](#7-alien-dictionary--finding-the-edges)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. The Core Idea

```
5 -> 0 <- 4        one valid order:  4 5 2 0 3 1
|         |        another one:      5 4 2 3 1 0
v         v
2 -> 3 -> 1
```

There are usually several valid orders. Any answer is fine unless the problem fixes one, such as the alphabetically smallest (then use a min-heap instead of the queue).

---

## 2. DFS — Reverse Finishing Order

A vertex is **finished** when everything reachable from it is finished. So all vertices that must come after it have already been pushed, and pushing it now puts it in front of them.

```cpp
void dfs(int u) {
    visited[u] = true;
    for (int v : adj[u]) if (!visited[v]) dfs(v);
    stk.push(u);                      // after all descendants
}
```

Pop the stack to read the order. This version assumes that there is no cycle; it does not notice one.

→ [01-topological_sort.cpp](../03-Topo%20Sort/01-topological_sort.cpp)

---

## 3. Kahn's Algorithm

A vertex with **in-degree 0** has nothing that must come before it. Take it, remove its edges, and new vertices become free.

```cpp
for (int v = 0; v < V; ++v) if (indeg[v] == 0) q.push(v);
while (!q.empty()) {
    int u = q.front(); q.pop();
    order.push_back(u);
    for (int v : adj[u])
        if (--indeg[v] == 0) q.push(v);
}
```

```
edges 5->2 5->0 4->0 4->1 2->3 3->1
queue [4, 5]     take 4: indeg 0 -> 1, 1 -> 1
queue [5]        take 5: 2 and 0 become free
queue [2, 0]     take 2: 3 becomes free
queue [0, 3]     take 0, take 3: 1 becomes free, take 1
order 4 5 2 0 3 1
```

→ [02-kahns_algorithm.cpp](../03-Topo%20Sort/02-kahns_algorithm.cpp)

---

## 4. Directed Cycles

**With Kahn.** Vertices on a cycle wait for each other, so their in-degree never reaches 0. If the order has fewer than `V` vertices, there is a cycle.

**With DFS.** A visited vertex is not enough evidence: two paths may simply meet. A cycle needs an edge back into the **current path**, so there are three states:

| State | Meaning | Meeting it means |
| --- | --- | --- |
| 0 | not visited | explore it |
| 1 | on the current path | **cycle** |
| 2 | finished | safe, skip it |

```
0 -> 1 -> 3        3 is reached twice, but there is no cycle:
0 -> 2 -> 3        at the second visit its state is 2
```

→ [03-cycle_detection_directed_dfs.cpp](../03-Topo%20Sort/03-cycle_detection_directed_dfs.cpp), [04-cycle_detection_directed_bfs.cpp](../03-Topo%20Sort/04-cycle_detection_directed_bfs.cpp)

---

## 5. Prerequisites

*To take course `a` you must first take `b`* becomes the edge `b -> a`. Then:

- **Can all courses be finished?** Is there no cycle?
- **In which order?** Any topological order; return an empty list if there is a cycle.

→ [05-course_schedule.cpp](../03-Topo%20Sort/05-course_schedule.cpp), [06-course_schedule_II.cpp](../03-Topo%20Sort/06-course_schedule_II.cpp)

---

## 6. Safe States — Kahn Backwards

A node is safe if **every** path from it ends. Nodes without outgoing edges are safe. A node becomes safe once all its successors are safe.

That is Kahn's algorithm on the **reversed** graph, with out-degrees in the role of in-degrees. Three-state DFS works as well: the safe nodes are those that end in state 2 without having met a cycle.

→ [07-eventual_safe_states.cpp](../03-Topo%20Sort/07-eventual_safe_states.cpp)

---

## 7. Alien Dictionary — Finding the Edges

The words are sorted by an unknown alphabet. Compare **neighbouring** words only. The first position where they differ gives one edge; the letters after it say nothing.

```
"wrt", "wrf"  ->  t before f
"wrf", "er"   ->  w before e
"er",  "ett"  ->  r before t
"ett", "rftt" ->  e before r            order: w e r t f
```

Two traps:

- If the longer word comes first and the shorter one is its prefix (`"abc"`, `"ab"`), no alphabet can explain it. Return an empty string.
- The same edge can come from several pairs. Count it once, or the in-degree never returns to 0.

→ [08-alien_dictionary.cpp](../03-Topo%20Sort/08-alien_dictionary.cpp)

---

## 8. Common Pitfalls

1. **Edge direction.** `[a, b]` with "b before a" is `b -> a`. Write it down before coding.
2. **Two states in directed cycle detection.** That reports a cycle whenever two paths meet.
3. **Pushing before the recursive calls.** The order is then a preorder, which is not topological.
4. **Forgetting isolated vertices.** They belong in the order too.
5. **Not comparing the length of the order with `V`.**

---

## 9. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Topological sort | Stack of finished vertices | [03/01](../03-Topo%20Sort/01-topological_sort.cpp) |
| Kahn's algorithm | In-degrees and a queue | [03/02](../03-Topo%20Sort/02-kahns_algorithm.cpp) |
| Cycle detection directed DFS | Three states | [03/03](../03-Topo%20Sort/03-cycle_detection_directed_dfs.cpp) |
| Cycle detection directed BFS | Length of Kahn's order | [03/04](../03-Topo%20Sort/04-cycle_detection_directed_bfs.cpp) |
| Course schedule | Is it possible? | [03/05](../03-Topo%20Sort/05-course_schedule.cpp) |
| Course schedule II | Return the order | [03/06](../03-Topo%20Sort/06-course_schedule_II.cpp) |
| Eventual safe states | Reversed graph | [03/07](../03-Topo%20Sort/07-eventual_safe_states.cpp) |
| Alien dictionary | Derive the edges first | [03/08](../03-Topo%20Sort/08-alien_dictionary.cpp) |
| Shortest path DAG | Shortest paths in a DAG | [04/02](../04-Shortest%20Path%20Algorithms/02-shortest_path_dag.cpp) |

---

## Cheat Sheet

| Question | Tool |
| --- | --- |
| Any valid order | Kahn, or reversed DFS finishing order |
| Is there a directed cycle | order shorter than `V`, or an edge to state 1 |
| Smallest valid order | Kahn with a min-heap |
| Which vertices never reach a cycle | Kahn on the reversed graph |
| All of them | O(V + E) time, O(V) extra space (a min-heap adds a log factor) |
