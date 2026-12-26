#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1334) There are n cities 0 .. n - 1 and two-way roads
//    edges[i] = [u, v, weight]. For a city, count the other cities that can be
//    reached with a total distance of at most distanceThreshold. Return the
//    city with the smallest count; if several tie, return the one with the
//    greatest number.
//
// Example:
//   n = 4, edges = [[0,1,3],[1,2,1],[1,3,4],[2,3,1]], threshold = 4   ->  3
//
//        3       1       1
//     0 ---- 1 ---- 2 ---- 3        and 1 - 3 with weight 4
//
//     reachable within 4:  0: {1,2}   1: {0,2,3}   2: {0,1,3}   3: {1,2}
//     0 and 3 tie with 2 cities; 3 is the greater number.

/*
    Approach: Floyd-Warshall for all pairs, then count

    - The question needs the shortest distance between EVERY pair of cities.
      That is what Floyd-Warshall computes (11-floyd_warshall_algorithm.cpp),
      with three short loops, and n <= 100 makes O(n^3) cheap.
    - Idea of Floyd-Warshall: allow the cities as intermediate stops one after
      another. When city k is allowed, a path i -> j may improve by going
      through it:  dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]).
      k must be the OUTER loop: both parts have to be final for the stops
      0 .. k - 1 before they are combined.
    - For the tie rule go through the cities in increasing order and accept an
      equal count (<=), so the last, greatest city wins.
    - Alternative: Dijkstra from each city, O(n * E log n), better when there
      are few roads.

    Algorithm Steps
    ----------------
    1. dist[i][i] = 0, dist[u][v] = dist[v][u] = weight, all others infinite.
    2. For k, i, j: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]).
    3. For each city count the others with dist <= threshold; keep the city
       with the smallest count, replacing on ties.

    Time Complexity: O(n^3) - the three loops
    Space Complexity: O(n^2) - the distance matrix
*/
int findTheCity(int n, vector<vector<int>>& edges, int distanceThreshold) {
  const int INF = 1e9;  // INF + INF still fits in an int
  vector<vector<int>> dist(n, vector<int>(n, INF));
  for (int i = 0; i < n; ++i) dist[i][i] = 0;
  for (auto& e : edges) dist[e[0]][e[1]] = dist[e[1]][e[0]] = e[2];

  for (int k = 0; k < n; ++k)
    for (int i = 0; i < n; ++i)
      for (int j = 0; j < n; ++j) dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);

  int bestCity = -1, bestCount = n;
  for (int i = 0; i < n; ++i) {
    int count = 0;
    for (int j = 0; j < n; ++j)
      if (j != i && dist[i][j] <= distanceThreshold) count++;
    if (count <= bestCount) {  // <= : on a tie the greater city number wins
      bestCount = count;
      bestCity = i;
    }
  }
  return bestCity;
}

int main() {
  vector<vector<int>> edges = {{0, 1, 3}, {1, 2, 1}, {1, 3, 4}, {2, 3, 1}};
  cout << "city: " << findTheCity(4, edges, 4) << endl;  // 3

  edges = {{0, 1, 2}, {0, 4, 8}, {1, 2, 3}, {1, 4, 2}, {2, 3, 1}, {3, 4, 1}};
  cout << "city: " << findTheCity(5, edges, 2) << endl;  // 0
  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 4, edges = [[0,1,3],[1,2,1],[1,3,4],[2,3,1]], threshold = 4
             (answer = 3)
    ==========================================================================

    Initial dist (- means infinite):

            0  1  2  3
        0 [ 0  3  -  - ]
        1 [ 3  0  1  4 ]
        2 [ -  1  0  1 ]
        3 [ -  4  1  0 ]

    --------------------------------------------------------------------------
    k = 0
      city 0 is only connected to 1, so it shortens nothing
    --------------------------------------------------------------------------
    k = 1
      0 - 2        3 + 1 = 4   (was infinite)
      0 - 3        3 + 4 = 7   (was infinite)
    --------------------------------------------------------------------------
    k = 2
      0 - 3        4 + 1 = 5   (was 7)
      1 - 3        1 + 1 = 2   (was 4)
    --------------------------------------------------------------------------
    k = 3
      no change
    --------------------------------------------------------------------------
    Count the cities within distance 4

            0  1  2  3     count
        0 [ 0  3  4  5 ]     2      best = city 0
        1 [ 3  0  1  2 ]     3
        2 [ 4  1  0  1 ]     3
        3 [ 5  2  1  0 ]     2      2 <= 2 -> best = city 3
    --------------------------------------------------------------------------
    RETURN 3
*/
