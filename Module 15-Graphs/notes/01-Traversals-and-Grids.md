# Graph Traversals and Grids — BFS, DFS and What They Answer

> Both traversals visit every reachable vertex once and look at every edge a constant number of times, so they cost **O(V + E)**. DFS explores one way to its end; BFS spreads in rings of equal distance. Most problems here are one of them with a well-chosen start.

---

## Table of Contents

1. [Storing a Graph](#1-storing-a-graph)
2. [DFS](#2-dfs)
3. [BFS](#3-bfs)
4. [Connected Components](#4-connected-components)
5. [Grids Are Graphs](#5-grids-are-graphs)
6. [Multi-Source BFS](#6-multi-source-bfs)
7. [Search from the Border](#7-search-from-the-border)
8. [Undirected Cycles and Two Colours](#8-undirected-cycles-and-two-colours)
9. [Implicit Graphs](#9-implicit-graphs)
10. [Common Pitfalls](#10-common-pitfalls)
11. [Related Problems in This Module](#11-related-problems-in-this-module)

---

## 1. Storing a Graph

| | Adjacency matrix | Adjacency list |
| --- | --- | --- |
| Space | O(V²) | O(V + E) |
| Is there an edge `u–v`? | O(1) | O(degree) |
| All neighbours of `u` | O(V) | O(degree) |
| Good for | small or dense graphs | almost everything else |

An undirected edge is stored **twice**. With weights, the list holds pairs `(neighbour, weight)`.

→ [01-graph_representation.cpp](../01-Learning/01-graph_representation.cpp)

---

## 2. DFS

```cpp
void dfs(int u, vector<vector<int>>& adj, vector<bool>& visited) {
    visited[u] = true;                 // mark on entry
    for (int v : adj[u])
        if (!visited[v]) dfs(v, adj, visited);
}
```

Marking on entry prevents endless loops in graphs with cycles. The stack can become O(V) deep.

→ [03-dfs_traversal.cpp](../01-Learning/03-dfs_traversal.cpp)

---

## 3. BFS

```cpp
queue<int> q;
q.push(src);
visited[src] = true;
while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u]) {
        if (visited[v]) continue;
        visited[v] = true;             // mark when PUSHING
        q.push(v);
    }
}
```

BFS leaves vertices in order of their distance in edges. That is why it answers "fewest steps" ([Shortest Paths](03-Shortest-Paths.md#2-bfs-for-equal-weights) §2).

| Choose | When |
| --- | --- |
| BFS | shortest number of steps, spreading in rounds |
| DFS | components, cycles, order of finishing, shapes |

→ [02-bfs_traversal.cpp](../01-Learning/02-bfs_traversal.cpp)

---

## 4. Connected Components

Start a traversal from every vertex that has not been visited. **Each start is one component.** The outer loop is needed in every algorithm whose graph may be disconnected.

On an adjacency matrix the same code costs O(V²), since each vertex scans a full row.

→ [01-number_of_provinces.cpp](../02-BFS%20%26%20DFS%20Traversals/01-number_of_provinces.cpp), [02-connected_components_undirected.cpp](../02-BFS%20%26%20DFS%20Traversals/02-connected_components_undirected.cpp)

---

## 5. Grids Are Graphs

A cell is a vertex; its neighbours come from a direction table. No adjacency list is built.

```cpp
int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
for (int d = 0; d < 4; ++d) {
    int nr = r + dr[d], nc = c + dc[d];
    if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;   // bounds first
    ...
}
```

- **Number of islands:** count how often a DFS starts on new land.
- **Flood fill:** repaint while visiting; the new colour works as the visited mark. If the new colour equals the old one, return at once.
- **Distinct islands:** store the cells relative to the first cell of the island and put the list into a `set`. If rotations and mirror images count as equal, build all 8 versions and keep the smallest as the representative.

→ [15-number_of_islands.cpp](../02-BFS%20%26%20DFS%20Traversals/15-number_of_islands.cpp), [04-flood_fill.cpp](../02-BFS%20%26%20DFS%20Traversals/04-flood_fill.cpp), [11-number_of_distinct_islands.cpp](../02-BFS%20%26%20DFS%20Traversals/11-number_of_distinct_islands.cpp), [11-number_of_distinct_islands_II.cpp](../02-BFS%20%26%20DFS%20Traversals/11-number_of_distinct_islands_II.cpp)

---

## 6. Multi-Source BFS

If several cells start at the same time, push **all** of them before the loop. Every cell is then reached by its nearest source first.

```
2 1 1        round 0: (0,0)
1 1 0        round 1: (0,1) (1,0)
0 1 1        round 2: (0,2) (1,1)
             round 3: (2,1)
             round 4: (2,2)                 -> 4 minutes
```

One BFS per source would cost O(cells²); this is O(cells). Look for the wording "nearest" or "spreads at the same time". Reverse the question if needed: instead of searching the nearest 0 from each 1, start from all zeros.

→ [03-rotting_oranges.cpp](../02-BFS%20%26%20DFS%20Traversals/03-rotting_oranges.cpp), [06-01_matrix.cpp](../02-BFS%20%26%20DFS%20Traversals/06-01_matrix.cpp)

---

## 7. Search from the Border

*Which regions do **not** touch the border?* Deciding this region by region is awkward. Do the opposite: start from every border cell, mark what can escape, and everything unmarked is the answer.

→ [07-surrounded_regions.cpp](../02-BFS%20%26%20DFS%20Traversals/07-surrounded_regions.cpp), [08-number_of_enclaves.cpp](../02-BFS%20%26%20DFS%20Traversals/08-number_of_enclaves.cpp)

---

## 8. Undirected Cycles and Two Colours

**Cycle.** During the traversal, a visited neighbour that is **not the vertex we came from** is a second route to it, so there is a cycle. BFS stores the parent in the queue; DFS passes it as a parameter.

**Bipartite.** Give each new vertex the opposite colour of its predecessor. An edge between equal colours proves that no split exists. A graph is bipartite exactly when it has **no cycle of odd length**.

→ [05-undirected_graph_cycle.cpp](../02-BFS%20%26%20DFS%20Traversals/05-undirected_graph_cycle.cpp), [13-undirected_graph_cycle_bfs.cpp](../02-BFS%20%26%20DFS%20Traversals/13-undirected_graph_cycle_bfs.cpp), [12-is_graph_bipartite.cpp](../02-BFS%20%26%20DFS%20Traversals/12-is_graph_bipartite.cpp), [16-is_graph_bipartite_bfs.cpp](../02-BFS%20%26%20DFS%20Traversals/16-is_graph_bipartite_bfs.cpp)

---

## 9. Implicit Graphs

**Word ladder.** Words are vertices; an edge joins words that differ in one letter. Comparing all pairs is expensive, so generate the neighbours: replace each position by each of 26 letters and look the result up in a set. Removing a word from the set marks it as visited.

**All shortest ladders.** Keep *every* parent on the previous level, not just the first. A word is removed only after its whole level is finished, because another word of the same level may also lead to it. Then walk back from the end over the parents.

**Clone graph.** The map from old node to copy is also the visited structure. Enter the copy into the map **before** visiting its neighbours, or a cycle never ends.

→ [09-word_ladder.cpp](../02-BFS%20%26%20DFS%20Traversals/09-word_ladder.cpp), [10-word_ladder_II.cpp](../02-BFS%20%26%20DFS%20Traversals/10-word_ladder_II.cpp), [14-clone_graph.cpp](../02-BFS%20%26%20DFS%20Traversals/14-clone_graph.cpp)

---

## 10. Common Pitfalls

1. **Marking visited when popping** in BFS. The same vertex then enters the queue many times.
2. **Forgetting the outer loop** for disconnected graphs.
3. **Checking the cell before the bounds.**
4. **Using the parent rule in a directed graph.** It is wrong there; see [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#4-directed-cycles) §4.
5. **Counting one round too many** in "minutes" problems. Count only the rounds that reach something new.
6. **Deep recursion on large grids.** A 1000 × 1000 region can overflow the stack; BFS does not.

---

## 11. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Number of provinces | Components on a matrix | [02/01](../02-BFS%20%26%20DFS%20Traversals/01-number_of_provinces.cpp) |
| Rotting oranges | All rotten cells start together | [02/03](../02-BFS%20%26%20DFS%20Traversals/03-rotting_oranges.cpp) |
| 0/1 matrix | All zeros start together | [02/06](../02-BFS%20%26%20DFS%20Traversals/06-01_matrix.cpp) |
| Surrounded regions | Mark what escapes | [02/07](../02-BFS%20%26%20DFS%20Traversals/07-surrounded_regions.cpp) |
| Number of enclaves | Sink what escapes | [02/08](../02-BFS%20%26%20DFS%20Traversals/08-number_of_enclaves.cpp) |
| Word ladder | Generated neighbours | [02/09](../02-BFS%20%26%20DFS%20Traversals/09-word_ladder.cpp) |
| Word ladder II | All parents of a level | [02/10](../02-BFS%20%26%20DFS%20Traversals/10-word_ladder_II.cpp) |
| Number of distinct islands | Relative cells as the shape | [02/11](../02-BFS%20%26%20DFS%20Traversals/11-number_of_distinct_islands.cpp) |
| Is graph bipartite | Two colours | [02/12](../02-BFS%20%26%20DFS%20Traversals/12-is_graph_bipartite.cpp) |
| Clone graph | Map from node to copy | [02/14](../02-BFS%20%26%20DFS%20Traversals/14-clone_graph.cpp) |
| Number of islands | Count the starts | [02/15](../02-BFS%20%26%20DFS%20Traversals/15-number_of_islands.cpp) |

---

## Cheat Sheet

| Task | Tool | Time |
| --- | --- | --- |
| Components, islands | DFS or BFS per unvisited start | O(V + E) |
| Nearest source for all cells | multi-source BFS | O(cells) |
| Regions away from the border | search from the border | O(cells) |
| Undirected cycle | visited neighbour ≠ parent | O(V + E) |
| Bipartite | two colours | O(V + E) |
