#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 778) In an n x n grid, grid[r][c] is the height of the cell; all
//    heights 0 .. n*n - 1 are different. At time t the water is t high, and you
//    can swim between two neighbouring cells (up, down, left, right) if both
//    heights are at most t. Swimming itself takes no time. Return the least
//    time to get from (0, 0) to (n - 1, n - 1).
//
// Example:
//   [[0,2],[1,3]]   ->  3   (the last cell itself is 3 high)
//   [[3,2],[0,1]]   ->  3   (the start is 3 high)

/*
    Approach: flood the cells in order of height, joining them in a DSU

    - A route can be used at time t if all its cells are at most t high. So the
      answer is the smallest t for which (0, 0) and (n-1, n-1) are connected
      through cells of height <= t.
    - The set of flooded cells only grows. At time t exactly one new cell (the
      one with height t) appears, and it connects with its flooded neighbours.
      That is the same situation as in 08-number_of_islands_II.cpp.
    - After each new cell ask the DSU whether both corners are in one set. The
      first t that says yes is the answer. Both corners are automatically
      flooded then, because a dry cell is still a set of its own.
    - Alternative: Dijkstra where the cost of a path is its highest cell (as in
      05-path_with_min_effort.cpp), O(n^2 log n).

    Algorithm Steps
    ----------------
    1. where[h] = the cell with height h.
    2. For t = 0, 1, 2, ...: take the cell where[t]; union it with each
       neighbour whose height is <= t.
    3. If find(first cell) == find(last cell), return t.

    Time Complexity: O(n^2 * alpha) - each cell is flooded once with up to 4
                     unions; no sorting, since heights are 0 .. n*n - 1
    Space Complexity: O(n^2) - the DSU and where
*/
class DSU {
  vector<int> parent, size;

 public:
  DSU(int n) : parent(n), size(n, 1) { iota(parent.begin(), parent.end(), 0); }

  int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }

  void unionSet(int x, int y) {
    x = find(x), y = find(y);
    if (x == y) return;
    if (size[x] < size[y]) swap(x, y);
    parent[y] = x;
    size[x] += size[y];
  }
};

int swimInWater(vector<vector<int>>& grid) {
  int n = grid.size();
  vector<int> where(n * n);  // where[h] = index of the cell with height h
  for (int r = 0; r < n; ++r)
    for (int c = 0; c < n; ++c) where[grid[r][c]] = r * n + c;

  DSU dsu(n * n);
  int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
  for (int t = 0; t < n * n; ++t) {
    int r = where[t] / n, c = where[t] % n;
    for (int d = 0; d < 4; ++d) {
      int nr = r + dr[d], nc = c + dc[d];
      if (nr >= 0 && nc >= 0 && nr < n && nc < n && grid[nr][nc] <= t)  // neighbour is flooded too
        dsu.unionSet(where[t], nr * n + nc);
    }
    if (dsu.find(0) == dsu.find(n * n - 1)) return t;
  }
  return -1;  // not reached: at t = n*n - 1 every cell is connected
}

int main() {
  vector<vector<vector<int>>> tests = {
      {{0, 2}, {1, 3}},
      {{3, 2}, {0, 1}},
      {{0, 1, 2, 3, 4}, {24, 23, 22, 21, 5}, {12, 13, 14, 15, 16}, {11, 17, 18, 19, 20}, {10, 9, 8, 7, 6}}};
  for (auto& grid : tests) cout << "least time: " << swimInWater(grid) << endl;
  // 3, 3, 16
  return 0;
}

/*
    ==========================================================================
    DRY RUN: grid = [[0,1,8],[7,2,6],[5,3,4]]   (answer = 4)
    ==========================================================================

        0 1 8        start = height 0 at (0,0)
        7 2 6        end   = height 4 at (2,2)
        5 3 4

    Cells are named by their height.

    --------------------------------------------------------------------------
    t = 0: flood 0
      neighbours   1 and 7 are dry
      sets         {0}
      connected?   start {0}, end {4} -> no
    --------------------------------------------------------------------------
    t = 1: flood 1
      neighbours   0 is flooded -> union
      sets         {0,1}                       -> no
    --------------------------------------------------------------------------
    t = 2: flood 2
      neighbours   1 is flooded -> union
      sets         {0,1,2}                     -> no
    --------------------------------------------------------------------------
    t = 3: flood 3
      neighbours   2 is flooded -> union
      sets         {0,1,2,3}                   -> no
    --------------------------------------------------------------------------
    t = 4: flood 4
      neighbours   3 is flooded -> union
      sets         {0,1,2,3,4}
      connected?   start and end are in one set -> yes
    --------------------------------------------------------------------------
    RETURN 4

    The route is 0 -> 1 -> 2 -> 3 -> 4, and its highest cell is 4. The cells 5
    to 8 were never flooded.
*/
