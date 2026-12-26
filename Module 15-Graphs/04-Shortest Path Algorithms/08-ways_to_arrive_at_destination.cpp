#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1976) A city has n intersections 0 .. n - 1 joined by two-way
//    roads; roads[i] = [u, v, time]. Return the number of ways to travel from
//    0 to n - 1 in the shortest possible time, modulo 10^9 + 7.
//
// Example:
//   n = 7, roads = [[0,6,7],[0,1,2],[1,2,3],[1,3,3],[6,3,3],[3,5,1],
//                   [6,5,1],[2,5,1],[0,4,5],[4,6,2]]   ->  4
//     (all take 7: 0-6, 0-4-6, 0-1-2-5-6, 0-1-3-5-6)
//   n = 2, roads = [[1,0,10]]   ->  1

/*
    Approach: Dijkstra that also counts the shortest paths

    - Every shortest path to v arrives over some last road u - v, and its part
      up to u is a shortest path to u. So
          ways[v] = sum of ways[u] over the u with dist[u] + w == dist[v].
    - Dijkstra already looks at each of these roads. When relaxing u -> v:
        shorter:  a new best time; every path counted so far is too long, so
                  ways[v] is replaced by ways[u].
        equal:    more paths with the same best time: ways[v] += ways[u].
    - Why ways[u] is final when it is used: road times are positive, so every
      u that can contribute to v has a smaller distance and is settled before
      v. Each node must relax its roads only once, which the check
      "d > dist[u]: skip" guarantees - an equal distance is never pushed a
      second time.
    - Distances can exceed the int range (200 nodes, times up to 10^9), so
      they are long long.

    Algorithm Steps
    ----------------
    1. dist[0] = 0, ways[0] = 1, all other distances infinite. Push (0, 0).
    2. Pop the closest (d, u); skip it if d > dist[u].
    3. For each road u -> v with time w:
         a. d + w < dist[v]: dist[v] = d + w, ways[v] = ways[u], push.
         b. d + w == dist[v]: ways[v] = (ways[v] + ways[u]) mod 10^9 + 7.
    4. Return ways[n - 1].

    Time Complexity: O((V + E) log V) - plain Dijkstra; counting adds O(1) per
                     road
    Space Complexity: O(V + E) - the adjacency list, dist, ways and the heap
*/
int countPaths(int n, vector<vector<int>>& roads) {
  const int MOD = 1e9 + 7;
  vector<vector<pair<int, int>>> adj(n);
  for (auto& r : roads) {
    adj[r[0]].push_back({r[1], r[2]});
    adj[r[1]].push_back({r[0], r[2]});
  }

  vector<long long> dist(n, LLONG_MAX);
  vector<int> ways(n, 0);
  priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<pair<long long, int>>> pq;
  dist[0] = 0;
  ways[0] = 1;
  pq.push({0, 0});

  while (!pq.empty()) {
    auto [d, u] = pq.top();
    pq.pop();
    if (d > dist[u]) continue;  // an older, longer entry
    for (auto [v, w] : adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        ways[v] = ways[u];  // the paths counted before are longer: drop them
        pq.push({dist[v], v});
      } else if (d + w == dist[v]) {
        ways[v] = (ways[v] + ways[u]) % MOD;
      }
    }
  }
  return ways[n - 1];
}

int main() {
  vector<vector<int>> roads = {{0, 6, 7}, {0, 1, 2}, {1, 2, 3}, {1, 3, 3}, {6, 3, 3},
                               {3, 5, 1}, {6, 5, 1}, {2, 5, 1}, {0, 4, 5}, {4, 6, 2}};
  cout << "ways: " << countPaths(7, roads) << endl;  // 4

  roads = {{1, 0, 10}};
  cout << "ways: " << countPaths(2, roads) << endl;  // 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: the first example, n = 7   (answer = 4)
    ==========================================================================

    Roads from each node (neighbour:time):
      0: 6:7 1:2 4:5     1: 0:2 2:3 3:3     2: 1:3 5:1     3: 1:3 6:3 5:1
      4: 0:5 6:2         5: 3:1 6:1 2:1     6: 0:7 3:3 5:1 4:2

    Only roads that change something are listed.

    --------------------------------------------------------------------------
    pop (0, node 0)
      6: 7         dist 7, ways 1
      1: 2         dist 2, ways 1
      4: 5         dist 5, ways 1
    --------------------------------------------------------------------------
    pop (2, node 1)
      2: 2 + 3     dist 5, ways 1
      3: 2 + 3     dist 5, ways 1
    --------------------------------------------------------------------------
    pop (5, node 2)
      5: 5 + 1     dist 6, ways 1
    --------------------------------------------------------------------------
    pop (5, node 3)
      6: 5 + 3 = 8 > 7, no change
      5: 5 + 1     equal to 6 -> ways 1 + 1 = 2
    --------------------------------------------------------------------------
    pop (5, node 4)
      6: 5 + 2     equal to 7 -> ways 1 + 1 = 2
    --------------------------------------------------------------------------
    pop (6, node 5)
      6: 6 + 1     equal to 7 -> ways 2 + 2 = 4
    --------------------------------------------------------------------------
    pop (7, node 6)
      nothing improves
    --------------------------------------------------------------------------
    RETURN ways[6] = 4

    | node | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
    |------|---|---|---|---|---|---|---|
    | dist | 0 | 2 | 5 | 5 | 5 | 6 | 7 |
    | ways | 1 | 1 | 1 | 1 | 1 | 2 | 4 |

    ways[6] = 1 (from 0) + 1 (from 4) + 2 (from 5).
*/
