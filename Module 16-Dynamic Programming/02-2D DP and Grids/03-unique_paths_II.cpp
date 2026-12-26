#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 63) A robot moves from the top-left to the bottom-right corner
//    of an m x n grid, only right or down. grid[r][c] = 1 is an obstacle that
//    can not be entered. Return the number of different paths.
//
// Example:
//   0 0 0
//   0 1 0    ->  2   (around the obstacle on either side)
//   0 0 0
//
//   0 1
//   0 0      ->  1
//
//   [[1]]    ->  0   (the start itself is blocked)

/*
    Approach: unique paths, with 0 ways into an obstacle

    - Same idea as 02-unique_paths.cpp: paths(r, c) = paths from above + paths
      from the left. An obstacle can not be on any path, so its value is 0.
      That 0 then flows into the later sums by itself.
    - The first row and column can no longer be filled with ones: behind an
      obstacle in the first row, no cell of that row can be reached. Computing
      them with the same formula (outside the grid = 0) handles this.
    - The three DP versions are the same as before.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row; an obstacle sets row[c] = 0.

    Algorithm Steps (space optimized)
    ----------------
    1. row = n zeros, row[0] = 1 (one way to be at the start).
    2. For each cell, row by row: if it is an obstacle, row[c] = 0; otherwise,
       if c > 0, row[c] += row[c - 1].
    3. Return row[n - 1].

    Time Complexity:  O(m * n) for all three - each cell once
    Space Complexity: memoization O(m * n) - the table + recursion stack
                      tabulation  O(m * n) - the table
                      optimized   O(n) - one row
*/

// 1. Memoization
int paths(int r, int c, vector<vector<int>>& grid, vector<vector<int>>& dp) {
  if (r < 0 || c < 0 || grid[r][c] == 1) return 0;  // check before the start: it may be blocked
  if (r == 0 && c == 0) return 1;
  if (dp[r][c] != -1) return dp[r][c];
  return dp[r][c] = paths(r - 1, c, grid, dp) + paths(r, c - 1, grid, dp);
}

int uniquePathsMemo(vector<vector<int>>& grid) {
  int m = grid.size(), n = grid[0].size();
  vector<vector<int>> dp(m, vector<int>(n, -1));
  return paths(m - 1, n - 1, grid, dp);
}

// 2. Tabulation
int uniquePathsTab(vector<vector<int>>& grid) {
  int m = grid.size(), n = grid[0].size();
  vector<vector<int>> dp(m, vector<int>(n, 0));
  for (int r = 0; r < m; ++r) {
    for (int c = 0; c < n; ++c) {
      if (grid[r][c] == 1) continue;  // stays 0
      if (r == 0 && c == 0) dp[r][c] = 1;
      else dp[r][c] = (r ? dp[r - 1][c] : 0) + (c ? dp[r][c - 1] : 0);
    }
  }
  return dp[m - 1][n - 1];
}

// 3. Space optimized
int uniquePathsWithObstacles(vector<vector<int>>& grid) {
  int n = grid[0].size();
  vector<int> row(n, 0);
  row[0] = 1;
  for (auto& line : grid) {
    for (int c = 0; c < n; ++c) {
      if (line[c] == 1) row[c] = 0;
      else if (c > 0) row[c] += row[c - 1];
    }
  }
  return row[n - 1];
}

int main() {
  vector<vector<vector<int>>> tests = {{{0, 0, 0}, {0, 1, 0}, {0, 0, 0}}, {{0, 1}, {0, 0}}, {{1}}};
  for (auto& grid : tests)
    cout << "memo = " << uniquePathsMemo(grid) << ", tab = " << uniquePathsTab(grid)
         << ", optimized = " << uniquePathsWithObstacles(grid) << endl;
  // 2, 1, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: grid = [[0,0,0],[0,1,0],[0,0,0]]   (answer = 2)
    ==========================================================================

    Initial state: row = [1, 0, 0]

    --------------------------------------------------------------------------
    r = 0: 0 0 0
      c = 1        0 + 1 = 1           [1, 1, 0]
      c = 2        0 + 1 = 1           [1, 1, 1]
    --------------------------------------------------------------------------
    r = 1: 0 1 0
      c = 0        free, no left cell  [1, 1, 1]
      c = 1        obstacle -> 0       [1, 0, 1]
      c = 2        1 + 0 = 1           [1, 0, 1]
    --------------------------------------------------------------------------
    r = 2: 0 0 0
      c = 1        0 + 1 = 1           [1, 1, 1]
      c = 2        1 + 1 = 2           [1, 1, 2]
    --------------------------------------------------------------------------
    RETURN row[2] = 2

      | r | c0 | c1 | c2 |
      |---|----|----|----|
      | 0 | 1  | 1  | 1  |
      | 1 | 1  | 0  | 1  |
      | 2 | 1  | 1  | 2  |
*/
