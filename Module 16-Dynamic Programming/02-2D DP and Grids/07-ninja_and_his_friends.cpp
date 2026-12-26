#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1463, Cherry Pickup II / Chocolate Pickup) In a rows x cols
//    grid, grid[r][c] is the number of chocolates in a cell. One friend starts
//    at (0, 0), the other at (0, cols - 1). Both move down one row at a time,
//    to the same column or a neighbouring one, until the last row. Each takes
//    all chocolates of the cells they pass; if both are on the same cell, its
//    chocolates count only once. Return the maximum total.
//
// Example:
//   2 3 1 2
//   3 4 2 2    ->  21   (friend 1: 2 + 4 + 6, friend 2: 2 + 2 + 5)
//   5 6 3 5
//
//   3 1 1
//   2 5 1      ->  24
//   1 5 5
//   2 1 1

/*
    Approach: move both friends together, state (row, column 1, column 2)

    - Taking the best path for one friend, then the best for the other on what
      is left, is not optimal: the first path may take what both need. The two
      have to be planned together.
    - Both move down one row per step, so they are always in the same row. That
      makes the state only three numbers: (r, c1, c2). It is also what makes
      "the same cell" easy to detect: c1 == c2.
    - best(r, c1, c2) = the most chocolates from row r downwards:
          here = grid[r][c1] + (c1 != c2 ? grid[r][c2] : 0)
          best = here + max over the 3 x 3 = 9 pairs of next columns
    - After the last row there is nothing more to collect: 0.

      1. Memoization (top-down)
      2. Tabulation (bottom-up): from the last row to the first
      3. Space optimized: row r only reads row r + 1, so two cols x cols tables
         are enough.

    Algorithm Steps (space optimized)
    ----------------
    1. next = cols x cols zeros (below the last row).
    2. For r = rows - 1 up to 0, for each pair (c1, c2):
         cur[c1][c2] = here + max of next[c1 + d1][c2 + d2], d1, d2 in -1 .. 1,
         inside the grid. Then next = cur.
    3. Return next[0][cols - 1].

    Time Complexity:  O(R * C^2 * 9) for all three - 9 moves for each state
    Space Complexity: memoization O(R * C^2) - the table + recursion stack
                      tabulation  O(R * C^2) - the table
                      optimized   O(C^2) - two layers
*/

// 1. Memoization
int best(int r, int c1, int c2, vector<vector<int>>& grid, vector<vector<vector<int>>>& dp) {
  int cols = grid[0].size();
  if (r == (int)grid.size()) return 0;
  if (dp[r][c1][c2] != -1) return dp[r][c1][c2];

  int next = 0;
  for (int n1 = max(0, c1 - 1); n1 <= min(cols - 1, c1 + 1); ++n1)
    for (int n2 = max(0, c2 - 1); n2 <= min(cols - 1, c2 + 1); ++n2)
      next = max(next, best(r + 1, n1, n2, grid, dp));
  int here = grid[r][c1] + (c1 != c2 ? grid[r][c2] : 0);  // a shared cell counts once
  return dp[r][c1][c2] = here + next;
}

int maxChocolatesMemo(vector<vector<int>>& grid) {
  int rows = grid.size(), cols = grid[0].size();
  vector<vector<vector<int>>> dp(rows, vector<vector<int>>(cols, vector<int>(cols, -1)));
  return best(0, 0, cols - 1, grid, dp);
}

// 2. Tabulation: one extra row of zeros below the grid
int maxChocolatesTab(vector<vector<int>>& grid) {
  int rows = grid.size(), cols = grid[0].size();
  vector<vector<vector<int>>> dp(rows + 1, vector<vector<int>>(cols, vector<int>(cols, 0)));
  for (int r = rows - 1; r >= 0; --r)
    for (int c1 = 0; c1 < cols; ++c1)
      for (int c2 = 0; c2 < cols; ++c2) {
        int next = 0;
        for (int n1 = max(0, c1 - 1); n1 <= min(cols - 1, c1 + 1); ++n1)
          for (int n2 = max(0, c2 - 1); n2 <= min(cols - 1, c2 + 1); ++n2) next = max(next, dp[r + 1][n1][n2]);
        dp[r][c1][c2] = grid[r][c1] + (c1 != c2 ? grid[r][c2] : 0) + next;
      }
  return dp[0][0][cols - 1];
}

// 3. Space optimized: below = the layer of row r + 1
int maxChocolates(vector<vector<int>>& grid) {
  int rows = grid.size(), cols = grid[0].size();
  vector<vector<int>> below(cols, vector<int>(cols, 0)), cur = below;
  for (int r = rows - 1; r >= 0; --r) {
    for (int c1 = 0; c1 < cols; ++c1)
      for (int c2 = 0; c2 < cols; ++c2) {
        int next = 0;
        for (int n1 = max(0, c1 - 1); n1 <= min(cols - 1, c1 + 1); ++n1)
          for (int n2 = max(0, c2 - 1); n2 <= min(cols - 1, c2 + 1); ++n2) next = max(next, below[n1][n2]);
        cur[c1][c2] = grid[r][c1] + (c1 != c2 ? grid[r][c2] : 0) + next;
      }
    below = cur;
  }
  return below[0][cols - 1];
}

int main() {
  vector<vector<vector<int>>> tests = {{{2, 3, 1, 2}, {3, 4, 2, 2}, {5, 6, 3, 5}},
                                       {{3, 1, 1}, {2, 5, 1}, {1, 5, 5}, {2, 1, 1}}};
  for (auto& grid : tests)
    cout << "memo = " << maxChocolatesMemo(grid) << ", tab = " << maxChocolatesTab(grid)
         << ", optimized = " << maxChocolates(grid) << endl;
  // 21, 24 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: grid = [[2,3,1,2],[3,4,2,2],[5,6,3,5]]   (answer = 21)
    ==========================================================================

    Rows are filled from the bottom. Each layer is a table c1 (down) by c2
    (across); it is symmetric, since the friends can be exchanged.

    --------------------------------------------------------------------------
    r = 2: 5 6 3 5   (nothing below, so only "here")

        c1\c2 |  0   1   2   3
        ------+----------------
          0   |  5  11   8  10
          1   | 11   6   9  11
          2   |  8   9   3   8
          3   | 10  11   8   5

      example      (1,3) = 6 + 5 = 11, (1,1) = 6 (same cell, once)
    --------------------------------------------------------------------------
    r = 1: 3 4 2 2   (here + the best of the 9 pairs below)

        c1\c2 |  0   1   2   3
        ------+----------------
          0   | 14  18  16  16
          1   | 18  15  17  17
          2   | 16  17  13  15
          3   | 16  17  15  10

      example      (0,3): here 3 + 2 = 5; next c1 in {0,1}, c2 in {2,3}:
                   max(8, 10, 9, 11) = 11 -> 16
      example      (1,2): here 4 + 2 = 6; c1 in {0,1,2}, c2 in {1,2,3}:
                   best 11 -> 17
    --------------------------------------------------------------------------
    r = 0, only the start (0,3) matters
      here         2 + 2 = 4
      next         c1 in {0,1}, c2 in {2,3}: max(16, 16, 17, 17) = 17
      total        4 + 17 = 21
    --------------------------------------------------------------------------
    RETURN 21

    One best plan: friend 1 takes 2, 4, 6 and friend 2 takes 2, 2, 5.
*/
