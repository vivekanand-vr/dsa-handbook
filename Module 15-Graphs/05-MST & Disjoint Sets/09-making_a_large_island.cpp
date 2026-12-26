#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 827) Given an n x n grid of 0s and 1s, you may change at most
//    one 0 into a 1. Return the size of the largest island (group of 1s
//    connected up, down, left or right) after that.
//
// Example:
//   [[1,0],[0,1]]   ->  3   (change one 0 and join both 1s)
//   [[1,1],[1,0]]   ->  4
//   [[1,1],[1,1]]   ->  4   (no 0 to change)

/*
    Approach: DSU with set sizes, then try each 0

    - Trying every 0 and measuring the island again with a DFS costs O(n^4).
      But the islands themselves do not change between tries, so compute them
      once: a DSU over the cells with the size of each set.
    - Changing the 0 at (r, c) joins the islands around it, so the new size is
          1 + sum of the sizes of the DIFFERENT neighbouring islands.
    - "Different" is the trap: the same island can touch the cell on two or
      more sides (as in [[1,1],[1,0]]). Collect the roots of the neighbours in
      a set, so each island is added once.
    - If the grid has no 0, no try happens. So start the answer with the
      largest existing island.

    Algorithm Steps
    ----------------
    1. Union every 1 with the 1 to its right and the 1 below it.
    2. best = the largest set size among the 1s.
    3. For each 0: collect the roots of its neighbours that are 1, add their
       sizes plus 1, and update best.
    4. Return best.

    Time Complexity: O(n^2 * alpha) - each cell does a constant number of DSU
                     operations
    Space Complexity: O(n^2) - the DSU
*/
class DSU {
  vector<int> parent, sz;

 public:
  DSU(int n) : parent(n), sz(n, 1) { iota(parent.begin(), parent.end(), 0); }

  int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }
  int size(int x) { return sz[find(x)]; }

  void unionSet(int x, int y) {
    x = find(x), y = find(y);
    if (x == y) return;
    if (sz[x] < sz[y]) swap(x, y);
    parent[y] = x;
    sz[x] += sz[y];
  }
};

int largestIsland(vector<vector<int>>& grid) {
  int n = grid.size();
  DSU dsu(n * n);
  for (int r = 0; r < n; ++r) {
    for (int c = 0; c < n; ++c) {
      if (!grid[r][c]) continue;
      if (c + 1 < n && grid[r][c + 1]) dsu.unionSet(r * n + c, r * n + c + 1);
      if (r + 1 < n && grid[r + 1][c]) dsu.unionSet(r * n + c, (r + 1) * n + c);
    }
  }

  int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
  int best = 0;
  for (int r = 0; r < n; ++r) {
    for (int c = 0; c < n; ++c) {
      if (grid[r][c]) {
        best = max(best, dsu.size(r * n + c));  // covers a grid without any 0
        continue;
      }
      set<int> roots;  // the same island may touch this cell on several sides
      for (int d = 0; d < 4; ++d) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr >= 0 && nc >= 0 && nr < n && nc < n && grid[nr][nc]) roots.insert(dsu.find(nr * n + nc));
      }
      int total = 1;
      for (int root : roots) total += dsu.size(root);
      best = max(best, total);
    }
  }
  return best;
}

int main() {
  vector<vector<vector<int>>> tests = {
      {{1, 0}, {0, 1}}, {{1, 1}, {1, 0}}, {{1, 1}, {1, 1}}, {{1, 1, 0}, {1, 0, 1}, {0, 0, 1}}};
  for (auto& grid : tests) cout << "largest island: " << largestIsland(grid) << endl;
  // 3, 4, 4, 6
  return 0;
}

/*
    ==========================================================================
    DRY RUN: grid = [[1,1,0],[1,0,1],[0,0,1]]   (answer = 6)
    ==========================================================================

      1 1 .        island A = (0,0) (0,1) (1,0)   size 3
      1 . 1        island B = (1,2) (2,2)         size 2
      . . 1

    --------------------------------------------------------------------------
    Existing islands
      best         max(3, 2) = 3
    --------------------------------------------------------------------------
    0 at (0,2)
      neighbours   (1,2) = B, (0,1) = A
      total        1 + 3 + 2 = 6            best = 6
    --------------------------------------------------------------------------
    0 at (1,1)
      neighbours   (0,1) = A, (1,2) = B, (1,0) = A again
      roots        {A, B}
      total        1 + 3 + 2 = 6            best = 6
      note         without the set, A would be added twice: 9, more than the
                   6 cells that are really there.
    --------------------------------------------------------------------------
    0 at (2,0)
      neighbours   (1,0) = A
      total        1 + 3 = 4                best = 6
    --------------------------------------------------------------------------
    0 at (2,1)
      neighbours   (2,2) = B
      total        1 + 2 = 3                best = 6
    --------------------------------------------------------------------------
    RETURN 6
*/
