# Graphs — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 15-Graphs](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Traversals and Grids](01-Traversals-and-Grids.md) | matrix vs list, BFS and DFS, components, grids as graphs, multi-source BFS, border search, bipartite check, undirected cycles |
| 02 | [Topological Sort and Directed Cycles](02-Topological-Sort-and-Directed-Cycles.md) | DFS finishing order, Kahn's algorithm, three-state cycle detection, courses, safe states, alien dictionary |
| 03 | [Shortest Paths](03-Shortest-Paths.md) | which algorithm for which weights, BFS, DAG order, Dijkstra and its variants, Bellman-Ford, Floyd-Warshall |
| 04 | [Spanning Trees and Disjoint Sets](04-Spanning-Trees-and-Disjoint-Sets.md) | cut property, Prim, Kruskal, DSU with path compression, modelling with DSU, growing connectivity |
| 05 | [Low-Link and Strong Components](05-Low-Link-and-Strong-Components.md) | discovery and low times, bridges, articulation points, Kosaraju |

---

## Which technique for which problem?

```
What is CONNECTED to what?
|
+-- count or mark regions                     -> BFS / DFS from each new one  [01]
+-- regions touching the border are special   -> start from the border        [01]
+-- edges arrive one by one, ask in between   -> disjoint set union           [04]
+-- mutual reachability in a directed graph   -> Kosaraju                     [05]

An ORDER in which things must happen?
|
+-- "a before b" rules                        -> topological sort             [02]
+-- is the set of rules possible at all?      -> cycle detection, directed    [02]

FEWEST steps or CHEAPEST way?
|
+-- every step costs the same                 -> BFS                          [03]
+-- several starting points at once           -> multi-source BFS             [01]
+-- no cycles                                 -> relax in topological order   [03]
+-- weights >= 0                              -> Dijkstra                     [03]
+-- negative weights                          -> Bellman-Ford                 [03]
+-- all pairs, few vertices                   -> Floyd-Warshall               [03]
+-- at most k edges                           -> BFS by levels, relax prices  [03]

CONNECT everything as cheaply as possible?    -> Prim or Kruskal              [04]
Split into TWO groups with no inner edge?     -> two-colouring                [01]
Which edge or vertex is CRITICAL?             -> low-link times               [05]
```

---

## Technique index by problem

### 01-Learning

| Problem | Technique |
| --- | --- |
| [01 Graph representation](../01-Learning/01-graph_representation.cpp) | Adjacency matrix and adjacency list — [Traversals and Grids](01-Traversals-and-Grids.md#1-storing-a-graph) §1 |
| [02 BFS traversal](../01-Learning/02-bfs_traversal.cpp) | Queue + visited — [Traversals and Grids](01-Traversals-and-Grids.md#3-bfs) §3 |
| [03 DFS traversal](../01-Learning/03-dfs_traversal.cpp) | Recursion + visited — [Traversals and Grids](01-Traversals-and-Grids.md#2-dfs) §2 |

### 02-BFS & DFS Traversals

| Problem | Technique |
| --- | --- |
| [01 Number of provinces](../02-BFS%20%26%20DFS%20Traversals/01-number_of_provinces.cpp) | One DFS per component, on a matrix — [Traversals and Grids](01-Traversals-and-Grids.md#4-connected-components) §4 |
| [02 Connected components undirected](../02-BFS%20%26%20DFS%20Traversals/02-connected_components_undirected.cpp) | One DFS per component — [Traversals and Grids](01-Traversals-and-Grids.md#4-connected-components) §4 |
| [03 Rotting oranges](../02-BFS%20%26%20DFS%20Traversals/03-rotting_oranges.cpp) | Multi-source BFS, count the rounds — [Traversals and Grids](01-Traversals-and-Grids.md#6-multi-source-bfs) §6 |
| [04 Flood fill](../02-BFS%20%26%20DFS%20Traversals/04-flood_fill.cpp) | DFS that repaints cells — [Traversals and Grids](01-Traversals-and-Grids.md#5-grids-are-graphs) §5 |
| [05 Undirected graph cycle](../02-BFS%20%26%20DFS%20Traversals/05-undirected_graph_cycle.cpp) | DFS with the parent vertex — [Traversals and Grids](01-Traversals-and-Grids.md#8-undirected-cycles-and-two-colours) §8 |
| [06 0/1 matrix](../02-BFS%20%26%20DFS%20Traversals/06-01_matrix.cpp) | Multi-source BFS from all zeros — [Traversals and Grids](01-Traversals-and-Grids.md#6-multi-source-bfs) §6 |
| [07 Surrounded regions](../02-BFS%20%26%20DFS%20Traversals/07-surrounded_regions.cpp) | Mark from the border, flip the rest — [Traversals and Grids](01-Traversals-and-Grids.md#7-search-from-the-border) §7 |
| [08 Number of enclaves](../02-BFS%20%26%20DFS%20Traversals/08-number_of_enclaves.cpp) | Sink everything the border reaches — [Traversals and Grids](01-Traversals-and-Grids.md#7-search-from-the-border) §7 |
| [09 Word ladder](../02-BFS%20%26%20DFS%20Traversals/09-word_ladder.cpp) | BFS on an implicit graph of words — [Traversals and Grids](01-Traversals-and-Grids.md#9-implicit-graphs) §9 |
| [10 Word ladder II](../02-BFS%20%26%20DFS%20Traversals/10-word_ladder_II.cpp) | BFS that stores all parents, then backtracking — [Traversals and Grids](01-Traversals-and-Grids.md#9-implicit-graphs) §9 |
| [11 Number of distinct islands](../02-BFS%20%26%20DFS%20Traversals/11-number_of_distinct_islands.cpp) | Cells relative to the first one, in a set — [Traversals and Grids](01-Traversals-and-Grids.md#5-grids-are-graphs) §5 |
| [11 Number of distinct islands II](../02-BFS%20%26%20DFS%20Traversals/11-number_of_distinct_islands_II.cpp) | Smallest of 8 rotated and mirrored forms — [Traversals and Grids](01-Traversals-and-Grids.md#5-grids-are-graphs) §5 |
| [12 Is graph bipartite](../02-BFS%20%26%20DFS%20Traversals/12-is_graph_bipartite.cpp) | Two colours by DFS — [Traversals and Grids](01-Traversals-and-Grids.md#8-undirected-cycles-and-two-colours) §8 |
| [13 Undirected graph cycle BFS](../02-BFS%20%26%20DFS%20Traversals/13-undirected_graph_cycle_bfs.cpp) | BFS with the parent vertex — [Traversals and Grids](01-Traversals-and-Grids.md#8-undirected-cycles-and-two-colours) §8 |
| [14 Clone graph](../02-BFS%20%26%20DFS%20Traversals/14-clone_graph.cpp) | DFS with a map from node to copy — [Traversals and Grids](01-Traversals-and-Grids.md#9-implicit-graphs) §9 |
| [15 Number of islands](../02-BFS%20%26%20DFS%20Traversals/15-number_of_islands.cpp) | Count the DFS starts — [Traversals and Grids](01-Traversals-and-Grids.md#5-grids-are-graphs) §5 |
| [16 Is graph bipartite BFS](../02-BFS%20%26%20DFS%20Traversals/16-is_graph_bipartite_bfs.cpp) | Two colours by BFS — [Traversals and Grids](01-Traversals-and-Grids.md#8-undirected-cycles-and-two-colours) §8 |

### 03-Topo Sort

| Problem | Technique |
| --- | --- |
| [01 Topological sort](../03-Topo%20Sort/01-topological_sort.cpp) | Push after all descendants — [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#2-dfs--reverse-finishing-order) §2 |
| [02 Kahn's algorithm](../03-Topo%20Sort/02-kahns_algorithm.cpp) | Remove vertices with in-degree 0 — [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#3-kahns-algorithm) §3 |
| [03 Cycle detection directed DFS](../03-Topo%20Sort/03-cycle_detection_directed_dfs.cpp) | Three states — [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#4-directed-cycles) §4 |
| [04 Cycle detection directed BFS](../03-Topo%20Sort/04-cycle_detection_directed_bfs.cpp) | Whatever Kahn can not remove — [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#4-directed-cycles) §4 |
| [05 Course schedule](../03-Topo%20Sort/05-course_schedule.cpp) | Course graph, three states — [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#5-prerequisites) §5 |
| [06 Course schedule II](../03-Topo%20Sort/06-course_schedule_II.cpp) | Course graph, Kahn's order — [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#5-prerequisites) §5 |
| [07 Eventual safe states](../03-Topo%20Sort/07-eventual_safe_states.cpp) | Kahn on the reversed graph — [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#6-safe-states--kahn-backwards) §6 |
| [08 Alien dictionary](../03-Topo%20Sort/08-alien_dictionary.cpp) | Edges from neighbouring words — [Topological Sort](02-Topological-Sort-and-Directed-Cycles.md#7-alien-dictionary--finding-the-edges) §7 |

### 04-Shortest Path Algorithms

| Problem | Technique |
| --- | --- |
| [01 Shortest path undirected graph](../04-Shortest%20Path%20Algorithms/01-shortest_path_undirected_graph.cpp) | BFS, first arrival is shortest — [Shortest Paths](03-Shortest-Paths.md#2-bfs-for-equal-weights) §2 |
| [02 Shortest path DAG](../04-Shortest%20Path%20Algorithms/02-shortest_path_dag.cpp) | Relax in topological order — [Shortest Paths](03-Shortest-Paths.md#3-dag--topological-order) §3 |
| [03 Dijkstra's algorithm](../04-Shortest%20Path%20Algorithms/03-dijkstras_algorithm.cpp) | Min-heap of `(distance, vertex)` — [Shortest Paths](03-Shortest-Paths.md#4-dijkstra) §4 |
| [04 Shortest path binary matrix](../04-Shortest%20Path%20Algorithms/04-shortest_path_binary_matrix.cpp) | BFS over 8 directions — [Shortest Paths](03-Shortest-Paths.md#2-bfs-for-equal-weights) §2 |
| [05 Path with min effort](../04-Shortest%20Path%20Algorithms/05-path_with_min_effort.cpp) | Dijkstra with `max` instead of `+` — [Shortest Paths](03-Shortest-Paths.md#5-dijkstra-with-a-different-cost) §5 |
| [06 Cheapest flights with K stops](../04-Shortest%20Path%20Algorithms/06-cheapest_flights_with_k_stops.cpp) | BFS by number of stops — [Shortest Paths](03-Shortest-Paths.md#6-a-limit-on-the-number-of-edges) §6 |
| [07 Network delay time](../04-Shortest%20Path%20Algorithms/07-network_delay_time.cpp) | Dijkstra, then the largest distance — [Shortest Paths](03-Shortest-Paths.md#4-dijkstra) §4 |
| [08 Ways to arrive at destination](../04-Shortest%20Path%20Algorithms/08-ways_to_arrive_at_destination.cpp) | Dijkstra with a path counter — [Shortest Paths](03-Shortest-Paths.md#5-dijkstra-with-a-different-cost) §5 |
| [09 Minimum multiplications to reach end](../04-Shortest%20Path%20Algorithms/09-minimum_multiplications_to_reach_end.cpp) | BFS over the numbers modulo 100000 — [Shortest Paths](03-Shortest-Paths.md#2-bfs-for-equal-weights) §2 |
| [10 Bellman Ford algorithm](../04-Shortest%20Path%20Algorithms/10-bellman_ford_algorithm.cpp) | Relax all edges `V − 1` times — [Shortest Paths](03-Shortest-Paths.md#7-bellman-ford) §7 |
| [11 Floyd Warshall algorithm](../04-Shortest%20Path%20Algorithms/11-floyd_warshall_algorithm.cpp) | One more middle vertex per round — [Shortest Paths](03-Shortest-Paths.md#8-floyd-warshall) §8 |
| [12 City with smallest number of neighbors](../04-Shortest%20Path%20Algorithms/12-city_with_smallest_number_of_neighbors.cpp) | All pairs, then count — [Shortest Paths](03-Shortest-Paths.md#8-floyd-warshall) §8 |

### 05-MST & Disjoint Sets

| Problem | Technique |
| --- | --- |
| [01 MST Prim's algorithm](../05-MST%20%26%20Disjoint%20Sets/01-mst_prims_algorithm.cpp) | Grow one tree by its cheapest edge — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#2-prim--grow-one-tree) §2 |
| [02 Disjoint set union by rank](../05-MST%20%26%20Disjoint%20Sets/02-disjoint_set_union_by_rank.cpp) | Union by rank — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#4-disjoint-set-union) §4 |
| [03 Disjoint set union by size](../05-MST%20%26%20Disjoint%20Sets/03-disjoint_set_union_by_size.cpp) | Union by size — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#4-disjoint-set-union) §4 |
| [04 Kruskal's algorithm](../05-MST%20%26%20Disjoint%20Sets/04-kruskals_algorithm.cpp) | Cheapest edges first, skip cycles — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#3-kruskal--join-forests) §3 |
| [05 Ops to make network connected](../05-MST%20%26%20Disjoint%20Sets/05-ops_to_make_network_connected.cpp) | Components − 1 cables — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#5-modelling-with-a-dsu) §5 |
| [06 Most stones removed](../05-MST%20%26%20Disjoint%20Sets/06-most_stones_removed.cpp) | Join a row with a column — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#5-modelling-with-a-dsu) §5 |
| [07 Accounts merge](../05-MST%20%26%20Disjoint%20Sets/07-accounts_merge.cpp) | Join accounts through emails — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#5-modelling-with-a-dsu) §5 |
| [08 Number of islands II](../05-MST%20%26%20Disjoint%20Sets/08-number_of_islands_II.cpp) | Add land, count merges — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#6-connectivity-that-grows) §6 |
| [09 Making a large island](../05-MST%20%26%20Disjoint%20Sets/09-making_a_large_island.cpp) | Component sizes, try each 0 — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#6-connectivity-that-grows) §6 |
| [10 Swim in rising water](../05-MST%20%26%20Disjoint%20Sets/10-swim_in_rising_water.cpp) | Flood cells by height — [Spanning Trees and DSU](04-Spanning-Trees-and-Disjoint-Sets.md#6-connectivity-that-grows) §6 |

### 06-Other Algorithms

| Problem | Technique |
| --- | --- |
| [01 Bridges in graph](../06-Other%20Algorithms/01-bridges_in_graph.cpp) | `low[v] > tin[u]` — [Low-Link and SCC](05-Low-Link-and-Strong-Components.md#2-bridges) §2 |
| [02 Articulation points](../06-Other%20Algorithms/02-articulation_points.cpp) | `low[v] >= tin[u]`, root rule — [Low-Link and SCC](05-Low-Link-and-Strong-Components.md#3-articulation-points) §3 |
| [03 Kosaraju's algorithm](../06-Other%20Algorithms/03-kosarajus_algorithm.cpp) | Finishing order, reversed graph — [Low-Link and SCC](05-Low-Link-and-Strong-Components.md#4-strongly-connected-components--kosaraju) §4 |

---

## Related problems in other modules

| Problem | Connection |
| --- | --- |
| [Level Order and Views](../../Module%2013-Binary%20Trees/notes/03-Level-Order-and-Views.md) | BFS on a tree, no visited array needed |
| [Construction and Conversion](../../Module%2013-Binary%20Trees/notes/04-Construction-Parents-and-Conversion.md#4-parent-map-and-bfs-outwards) §4 | a tree turned into an undirected graph |
| [Top K and K-Way Merge](../../Module%2011-Heaps/notes/02-Top-K-and-K-Way-Merge.md#5-best-first-search-on-a-sorted-grid) §5 | best-first search on a grid of sums |
| [Backtracking](../../Module%2007-Recursion/notes/02-Backtracking.md) | DFS that undoes its marks |

---

## The one idea behind most of this module

**Name the vertices and the edges first.** A cell, a word, a number, a course or an email account can all be a vertex. Once the graph is stated, the question usually names its own algorithm: reachable, ordered, shortest, cheapest or critical. The hard problems in this module are mostly easy algorithms on a graph that is not drawn in the statement.
