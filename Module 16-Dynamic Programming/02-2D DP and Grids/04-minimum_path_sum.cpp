#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 64) Given an m x n grid of non-negative numbers, find a path
//    from the top-left to the bottom-right corner with the smallest sum of all
//    numbers on it. You can only move right or down. Return that sum.
//
// Example:
//   1 3 1
//   1 5 1    ->  7    (1 -> 3 -> 1 -> 1 -> 1)
//   4 2 1
//
//   1 2 3
//   4 5 6    ->  12   (1 -> 2 -> 3 -> 6)

/*
    Approach: the cheaper way in, plus the cell itself

    - Let cost(r, c) = the smallest sum of a path from the start to (r, c). It
      enters from above or from the left, and must use the best path up to
      there:  cost(r, c) = grid[r][c] + min(cost(r - 1, c), cost(r, c - 1)).
    - Base case cost(0, 0) = grid[0][0]. A cell outside the grid costs
      "infinite", so it never wins the min.
    - Greedy (always step on the smaller neighbour) fails: a cheap step can lead
      into an expensive corner.

      1. Memoization (top-down): store cost(r, c).
      2. Tabulation (bottom-up): fill row by row.
      3. Space optimized: one row; row[c] is the value from above until it is
         overwritten, row[c - 1] is already the left one.

    Algorithm Steps (space optimized)
    ----------------
    1. row = n times infinite, but row[0] = 0 so the start costs only itself.
    2. For each cell: row[c] = grid[r][c] + min(row[c], row[c - 1] if c > 0).
    3. Return row[n - 1].

    Time Complexity:  O(m * n) for all three - each cell once
    Space Complexity: memoization O(m * n) - the table + recursion stack
                      tabulation  O(m * n) - the table
                      optimized   O(n) - one row
*/
const int INF = 1e9;

// 1. Memoization
int cost(int r, int c, vector<vector<int>>& grid, vector<vector<int>>& dp) {
  if (r < 0 || c < 0) return INF;  // never chosen by the min
  if (r == 0 && c == 0) return grid[0][0];
  if (dp[r][c] != -1) return dp[r][c];
  return dp[r][c] = grid[r][c] + min(cost(r - 1, c, grid, dp), cost(r, c - 1, grid, dp));
}

int minPathSumMemo(vector<vector<int>>& grid) {
  int m = grid.size(), n = grid[0].size();
  vector<vector<int>> dp(m, vector<int>(n, -1));
  return cost(m - 1, n - 1, grid, dp);
}

// 2. Tabulation
int minPathSumTab(vector<vector<int>>& grid) {
  int m = grid.size(), n = grid[0].size();
  vector<vector<int>> dp(m, vector<int>(n));
  for (int r = 0; r < m; ++r) {
    for (int c = 0; c < n; ++c) {
      if (r == 0 && c == 0) {
        dp[r][c] = grid[r][c];
        continue;
      }
      int up = r ? dp[r - 1][c] : INF;
      int left = c ? dp[r][c - 1] : INF;
      dp[r][c] = grid[r][c] + min(up, left);
    }
  }
  return dp[m - 1][n - 1];
}

// 3. Space optimized
int minPathSum(vector<vector<int>>& grid) {
  int n = grid[0].size();
  vector<int> row(n, INF);
  row[0] = 0;
  for (auto& line : grid)
    for (int c = 0; c < n; ++c) row[c] = line[c] + min(row[c], c ? row[c - 1] : INF);
  return row[n - 1];
}

int main() {
  vector<vector<vector<int>>> tests = {{{1, 3, 1}, {1, 5, 1}, {4, 2, 1}}, {{1, 2, 3}, {4, 5, 6}}};
  for (auto& grid : tests)
    cout << "memo = " << minPathSumMemo(grid) << ", tab = " << minPathSumTab(grid)
         << ", optimized = " << minPathSum(grid) << endl;
  // 7, 12 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: grid = [[1,3,1],[1,5,1],[4,2,1]]   (answer = 7)
    ==========================================================================

    Initial state: row = [0, inf, inf]

    --------------------------------------------------------------------------
    r = 0: 1 3 1
      c = 0        1 + 0 = 1
      c = 1        3 + min(inf, 1) = 4
      c = 2        1 + min(inf, 4) = 5          row = [1, 4, 5]
    --------------------------------------------------------------------------
    r = 1: 1 5 1
      c = 0        1 + 1 = 2                    (only from above)
      c = 1        5 + min(up 4, left 2) = 7
      c = 2        1 + min(up 5, left 7) = 6    row = [2, 7, 6]
    --------------------------------------------------------------------------
    r = 2: 4 2 1
      c = 0        4 + 2 = 6
      c = 1        2 + min(up 7, left 6) = 8
      c = 2        1 + min(up 6, left 8) = 7    row = [6, 8, 7]
    --------------------------------------------------------------------------
    RETURN row[2] = 7

      | r | c0 | c1 | c2 |
      |---|----|----|----|
      | 0 | 1  | 4  | 5  |
      | 1 | 2  | 7  | 6  |
      | 2 | 6  | 8  | 7  |

    Path back from the corner: 7 came from 6 (up), 6 from 5 (up), 5 from 4
    (left), 4 from 1: the cells 1, 3, 1, 1, 1. Greedy would have stepped down
    to the 1 first and could then do no better than 1 + 1 + 5 + 1 + 1 = 9 or
    1 + 1 + 4 + 2 + 1 = 9.
*/
