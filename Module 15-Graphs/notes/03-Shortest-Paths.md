# Shortest Paths — One Operation, Different Orders

> Every algorithm here repeats **relaxation**: if the way to `v` through `u` is shorter, write it down. They differ only in the **order** in which edges are relaxed, and the edge weights decide which order is safe.

---

## Table of Contents

1. [Choosing the Algorithm](#1-choosing-the-algorithm)
2. [BFS for Equal Weights](#2-bfs-for-equal-weights)
3. [DAG — Topological Order](#3-dag--topological-order)
4. [Dijkstra](#4-dijkstra)
5. [Dijkstra with a Different Cost](#5-dijkstra-with-a-different-cost)
6. [A Limit on the Number of Edges](#6-a-limit-on-the-number-of-edges)
7. [Bellman-Ford](#7-bellman-ford)
8. [Floyd-Warshall](#8-floyd-warshall)
9. [Common Pitfalls](#9-common-pitfalls)
10. [Related Problems in This Module](#10-related-problems-in-this-module)

---

## 1. Choosing the Algorithm

```cpp
if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;     // relax u -> v
```

| Graph | Algorithm | Time |
| --- | --- | --- |
| All weights equal | BFS | O(V + E) |
| No cycles, any weights | topological order | O(V + E) |
| Weights `>= 0` | Dijkstra | O((V + E) log V) |
| Negative weights | Bellman-Ford | O(V · E) |
| All pairs | Floyd-Warshall | O(V³) |

---

## 2. BFS for Equal Weights

BFS meets vertices in order of distance, so the **first arrival is the shortest**. Store `dist[v] = dist[u] + 1` at that moment and never change it.

The same holds for graphs that are not written down:

- **Binary matrix:** cells with 8 neighbours. Count cells, not steps, if the statement does.
- **Minimum multiplications:** the vertices are the numbers `0 .. 99999`; from `x` there is an edge to `x * a % 100000` for each `a` in the array.

→ [01-shortest_path_undirected_graph.cpp](../04-Shortest%20Path%20Algorithms/01-shortest_path_undirected_graph.cpp), [04-shortest_path_binary_matrix.cpp](../04-Shortest%20Path%20Algorithms/04-shortest_path_binary_matrix.cpp), [09-minimum_multiplications_to_reach_end.cpp](../04-Shortest%20Path%20Algorithms/09-minimum_multiplications_to_reach_end.cpp)

---

## 3. DAG — Topological Order

If `u` stands before `v` for every edge, then `dist[u]` is final by the time it is used. So relax each vertex's edges once, in topological order. Negative weights are fine, and **longest** paths work too, by using `max`.

→ [02-shortest_path_dag.cpp](../04-Shortest%20Path%20Algorithms/02-shortest_path_dag.cpp)

---

## 4. Dijkstra

Always settle the closest vertex that is not settled yet. With weights `>= 0`, no detour through a farther vertex can make it closer, so its distance is final.

```cpp
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;
dist[src] = 0;
pq.push({0, src});
while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();
    if (d > dist[u]) continue;                 // stale entry
    for (auto& [v, w] : adj[u])
        if (d + w < dist[v]) {
            dist[v] = d + w;
            pq.push({dist[v], v});
        }
}
```

```
edges 0-1:4  0-2:1  2-1:2  1-3:1  2-3:5       source 0
pop (0,0)   dist 1 = 4, 2 = 1
pop (1,2)   dist 1 = 3, 3 = 6
pop (3,1)   dist 3 = 4
pop (4,1)   stale, skip
pop (4,3)   done
pop (6,3)   stale, skip                       dist = 0 3 1 4
```

**Why negative weights break it:** a vertex could be settled with distance 5 although a path of length `6 − 4 = 2` is still waiting.

**Network delay time** asks when the last vertex is reached: run Dijkstra and take the largest distance.

→ [03-dijkstras_algorithm.cpp](../04-Shortest%20Path%20Algorithms/03-dijkstras_algorithm.cpp), [07-network_delay_time.cpp](../04-Shortest%20Path%20Algorithms/07-network_delay_time.cpp)

---

## 5. Dijkstra with a Different Cost

Dijkstra needs only one property: extending a path never makes it **better**.

- **Path with minimum effort.** The cost of a path is its largest step, so the new cost is `max(d, |height difference|)` in place of `d + w`.
- **Counting shortest paths.** Keep `ways[v]` beside `dist[v]`. A shorter path replaces the count, `ways[v] = ways[u]`. An equally long one adds to it, `ways[v] += ways[u]`, under the modulus.

→ [05-path_with_min_effort.cpp](../04-Shortest%20Path%20Algorithms/05-path_with_min_effort.cpp), [08-ways_to_arrive_at_destination.cpp](../04-Shortest%20Path%20Algorithms/08-ways_to_arrive_at_destination.cpp)

---

## 6. A Limit on the Number of Edges

*Cheapest flight with at most `k` stops.* Dijkstra by price can discard an expensive route that has fewer stops and is needed later. So order the search by **stops**: BFS by levels, relaxing prices, and stop after `k + 1` flights.

Use the cost stored in the queue entry, not `dist[u]`. The latter may already belong to a route with more stops.

→ [06-cheapest_flights_with_k_stops.cpp](../04-Shortest%20Path%20Algorithms/06-cheapest_flights_with_k_stops.cpp)

---

## 7. Bellman-Ford

A shortest path without cycles has at most `V − 1` edges. Relax **all** edges, `V − 1` times: after round `i`, every shortest path with at most `i` edges is correct.

If a further round still improves something, a **negative cycle** can be reached from the source, and shortest paths do not exist there.

```cpp
for (int round = 1; round <= V - 1; ++round)
    if (!relax(edges, dist)) break;          // nothing changed: finished early
if (relax(edges, dist)) return {-1};         // negative cycle
```

→ [10-bellman_ford_algorithm.cpp](../04-Shortest%20Path%20Algorithms/10-bellman_ford_algorithm.cpp)

---

## 8. Floyd-Warshall

All pairs at once. In round `k`, vertex `k` becomes available as a stop in the middle:

```cpp
for (int k = 0; k < n; ++k)
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j)
            if (dist[i][k] != INF && dist[k][j] != INF)
                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
```

`k` must be the **outer** loop: both halves have to be final for the earlier middle vertices. Afterwards `dist[i][i] < 0` reveals a negative cycle.

→ [11-floyd_warshall_algorithm.cpp](../04-Shortest%20Path%20Algorithms/11-floyd_warshall_algorithm.cpp), [12-city_with_smallest_number_of_neighbors.cpp](../04-Shortest%20Path%20Algorithms/12-city_with_smallest_number_of_neighbors.cpp)

---

## 9. Common Pitfalls

1. **Adding to infinity.** `INT_MAX + w` overflows. Check reachability first or use a smaller constant.
2. **Dijkstra with negative weights.**
3. **Forgetting the stale check.** The result stays right, but vertices are processed again and again.
4. **A max-heap by accident.** `priority_queue<pair<int,int>>` returns the farthest vertex.
5. **`k` in an inner loop** of Floyd-Warshall.
6. **Stops and flights.** `k` stops mean `k + 1` flights.
7. **`int` distances** when many large weights are added; use `long long`.

---

## 10. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Shortest path undirected graph | BFS | [04/01](../04-Shortest%20Path%20Algorithms/01-shortest_path_undirected_graph.cpp) |
| Shortest path DAG | DAG order | [04/02](../04-Shortest%20Path%20Algorithms/02-shortest_path_dag.cpp) |
| Dijkstra's algorithm | Dijkstra | [04/03](../04-Shortest%20Path%20Algorithms/03-dijkstras_algorithm.cpp) |
| Shortest path binary matrix | BFS on 8 neighbours | [04/04](../04-Shortest%20Path%20Algorithms/04-shortest_path_binary_matrix.cpp) |
| Path with min effort | Largest step as cost | [04/05](../04-Shortest%20Path%20Algorithms/05-path_with_min_effort.cpp) |
| Cheapest flights with K stops | BFS by stops | [04/06](../04-Shortest%20Path%20Algorithms/06-cheapest_flights_with_k_stops.cpp) |
| Network delay time | Largest distance | [04/07](../04-Shortest%20Path%20Algorithms/07-network_delay_time.cpp) |
| Ways to arrive at destination | Count the shortest paths | [04/08](../04-Shortest%20Path%20Algorithms/08-ways_to_arrive_at_destination.cpp) |
| Minimum multiplications to reach end | Numbers as vertices | [04/09](../04-Shortest%20Path%20Algorithms/09-minimum_multiplications_to_reach_end.cpp) |
| Bellman Ford algorithm | Negative weights | [04/10](../04-Shortest%20Path%20Algorithms/10-bellman_ford_algorithm.cpp) |
| Floyd Warshall algorithm | All pairs | [04/11](../04-Shortest%20Path%20Algorithms/11-floyd_warshall_algorithm.cpp) |
| City with smallest number of neighbors | All pairs, then count | [04/12](../04-Shortest%20Path%20Algorithms/12-city_with_smallest_number_of_neighbors.cpp) |
| Swim in rising water | Largest cell on the way, solved with a DSU | [05/10](../05-MST%20%26%20Disjoint%20Sets/10-swim_in_rising_water.cpp) |

---

## Cheat Sheet

| Algorithm | Order of relaxing | Negative weights |
| --- | --- | --- |
| BFS | by number of edges | not applicable |
| DAG | topological | yes |
| Dijkstra | closest first | no |
| Bellman-Ford | all edges, `V − 1` rounds | yes, detects negative cycles |
| Floyd-Warshall | by allowed middle vertex | yes, `dist[i][i] < 0` |
