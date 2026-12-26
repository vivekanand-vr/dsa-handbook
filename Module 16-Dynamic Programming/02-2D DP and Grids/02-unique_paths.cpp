#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 62) A robot stands in the top-left corner of an m x n grid and
//    can only move right or down. Return the number of different paths to the
//    bottom-right corner.
//
// Example:
//   m = 3, n = 7   ->  28
//   m = 3, n = 2   ->  3    (right-down-down, down-right-down, down-down-right)
//   m = 1, n = 1   ->  1

/*
    Approach: every path enters a cell from above or from the left

    - Let paths(r, c) = the number of paths from the start to (r, c). The last
      move was either down from (r - 1, c) or right from (r, c - 1). The two
      groups of paths have no path in common, so
          paths(r, c) = paths(r - 1, c) + paths(r, c - 1).
    - Base cases: paths(0, 0) = 1 (stay where you are), and 0 outside the grid.
    - Plain recursion recomputes the same cells again and again: exponential.

      1. Memoization (top-down): store paths(r, c).
      2. Tabulation (bottom-up): fill row by row.
      3. Space optimized: a cell only needs the row above and the cell to its
         left. In a single row, row[c] still holds the value from above before
         it is overwritten, and row[c - 1] is already the new left value:
         row[c] += row[c - 1].
    - Alternative: every path has m + n - 2 moves, m - 1 of them down, so the
      answer is the binomial C(m + n - 2, m - 1), computed in O(min(m, n)).

    Algorithm Steps (space optimized)
    ----------------
    1. row = n ones (one way along the top row).
    2. For each further row, for c = 1 .. n - 1: row[c] += row[c - 1].
    3. Return row[n - 1].

    Time Complexity:  O(m * n) for all three - each cell once
    Space Complexity: memoization O(m * n) - the table + recursion stack
                      tabulation  O(m * n) - the table
                      optimized   O(n) - one row
*/

// 1. Memoization
int paths(int r, int c, vector<vector<int>>& dp) {
  if (r < 0 || c < 0) return 0;
  if (r == 0 && c == 0) return 1;
  if (dp[r][c] != -1) return dp[r][c];
  return dp[r][c] = paths(r - 1, c, dp) + paths(r, c - 1, dp);
}

int uniquePathsMemo(int m, int n) {
  vector<vector<int>> dp(m, vector<int>(n, -1));
  return paths(m - 1, n - 1, dp);
}

// 2. Tabulation
int uniquePathsTab(int m, int n) {
  vector<vector<int>> dp(m, vector<int>(n, 1));  // first row and column: one way
  for (int r = 1; r < m; ++r)
    for (int c = 1; c < n; ++c) dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
  return dp[m - 1][n - 1];
}

// 3. Space optimized
int uniquePaths(int m, int n) {
  vector<int> row(n, 1);
  for (int r = 1; r < m; ++r)
    for (int c = 1; c < n; ++c) row[c] += row[c - 1];  // old row[c] = from above
  return row[n - 1];
}

int main() {
  vector<pair<int, int>> tests = {{3, 7}, {3, 2}, {1, 1}, {3, 4}};
  for (auto [m, n] : tests)
    cout << m << " x " << n << ": memo = " << uniquePathsMemo(m, n) << ", tab = " << uniquePathsTab(m, n)
         << ", optimized = " << uniquePaths(m, n) << endl;
  // 28, 3, 1, 10 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: m = 3, n = 4   (answer = 10)
    ==========================================================================

    --------------------------------------------------------------------------
    row 0
      start        [1, 1, 1, 1]        only one way: keep going right
    --------------------------------------------------------------------------
    row 1
      c = 1        1 + 1 = 2           [1, 2, 1, 1]
      c = 2        1 + 2 = 3           [1, 2, 3, 1]
      c = 3        1 + 3 = 4           [1, 2, 3, 4]
    --------------------------------------------------------------------------
    row 2
      c = 1        2 + 1 = 3           [1, 3, 3, 4]
      c = 2        3 + 3 = 6           [1, 3, 6, 4]
      c = 3        4 + 6 = 10          [1, 3, 6, 10]
    --------------------------------------------------------------------------
    RETURN row[3] = 10

    The full table (tabulation):

      | r | c0 | c1 | c2 | c3 |
      |---|----|----|----|----|
      | 0 | 1  | 1  | 1  | 1  |
      | 1 | 1  | 2  | 3  | 4  |
      | 2 | 1  | 3  | 6  | 10 |

    Check with the formula: C(3 + 4 - 2, 2) = C(5, 2) = 10.
*/
