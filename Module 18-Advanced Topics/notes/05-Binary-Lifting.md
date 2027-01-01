# Binary Lifting — Jumps of 1, 2, 4, 8 …

> Store for every node where you get after 1, 2, 4, 8 … steps up. Any number of steps is a sum of powers of two, so k steps are at most log k + 1 jumps. The same table finds the lowest common ancestor of two nodes, and with it the distance between them.

---

## Table of Contents

1. [The Jump Table](#1-the-jump-table)
2. [The K-th Ancestor](#2-the-k-th-ancestor)
3. [Lowest Common Ancestor](#3-lowest-common-ancestor)
4. [Distances](#4-distances)
5. [Variations](#5-variations)
6. [Common Pitfalls](#6-common-pitfalls)
7. [Related Problems in This Module](#7-related-problems-in-this-module)

---

## 1. The Jump Table

`up[j][v]` is the node 2^j steps above v. Eight steps are four steps, twice:

```cpp
up[0][v] = parent[v];
up[j][v] = up[j - 1][ up[j - 1][v] ];
```

With n nodes no way up is longer than n − 1, so about log2(n) rows are enough. Memory and preparation are O(n log n).

What lies above the root? Two conventions are common: **−1**, if "there is no such ancestor" is a possible answer, or **the root itself**, if jumps past the top should do no harm. The LCA below uses the second one.

---

## 2. The K-th Ancestor

Jump once for each set bit of k:

```
k = 13 = 1101   ->   jumps of 1, 4 and 8
```

The order of the jumps does not matter.

→ [01-kth_ancestor_of_a_tree_node.cpp](../05-Binary%20Lifting/01-kth_ancestor_of_a_tree_node.cpp)

---

## 3. Lowest Common Ancestor

1. Lift the deeper node until both have the same depth.
2. If they are equal now, that is the answer.
3. From the largest jump to the smallest: jump with both nodes **only if they would still be different**.
4. Both are now directly below the meeting point. Return the parent.

```cpp
for (int j = levels - 1; j >= 0; --j)
    if (up[j][a] != up[j][b]) { a = up[j][a]; b = up[j][b]; }
return up[0][a];
```

This is a binary search. Going up, the question "are they different?" is answered yes, yes, yes, no, no. The loop finds the last yes.

→ [02-company_queries_II.cpp](../05-Binary%20Lifting/02-company_queries_II.cpp)

For a **single** question, one walk over the tree is enough, see [LCA in a binary tree](../../Module%2013-Binary%20Trees/notes/02-Bottom-Up-Recursion.md). Binary lifting pays off with many questions about one tree.

---

## 4. Distances

The path from a to b climbs to the lowest common ancestor and goes down again:

```
distance(a, b) = depth[a] + depth[b] - 2 * depth[lca(a, b)]
```

For weighted edges, replace the depth by the distance from the root. The tree may be given as plain edges. Choose any node as the root and find parents and depths with one BFS.

→ [03-distance_queries.cpp](../05-Binary%20Lifting/03-distance_queries.cpp)

---

## 5. Variations

| Question | Change |
| --- | --- |
| Largest edge on the path between two nodes | store the maximum over each jump next to its target |
| Is u an ancestor of v? | lift v to the depth of u and compare |
| Where is a walker after k steps, if every place has one next place? | the same table, no tree needed |
| How many nodes lie on the path? | the distance plus 1 |

---

## 6. Common Pitfalls

1. **Small jumps first in step 3.** Then a large jump can be missed. Only step 1 may use any order.
2. **Jumping when the targets are equal.** That finds a common ancestor, not the lowest.
3. **Filling the table before the parents are known.** Parents have to come before their children.
4. **Following −1.** With that convention, check before every jump.
5. **Recursion depth.** A chain of 200,000 nodes can overflow the call stack, so use BFS for the depths.

---

## 7. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Kth ancestor of a tree node | One jump per set bit | [05/01](../05-Binary%20Lifting/01-kth_ancestor_of_a_tree_node.cpp) |
| Company queries II | Jump while still different | [05/02](../05-Binary%20Lifting/02-company_queries_II.cpp) |
| Distance queries | Depths minus twice the LCA | [05/03](../05-Binary%20Lifting/03-distance_queries.cpp) |

---

## Cheat Sheet

| Task | Time |
| --- | --- |
| Prepare the table | O(n log n) |
| K-th ancestor | O(log k) |
| LCA of two nodes | O(log n) |
| Distance of two nodes | O(log n) |
