#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 931) Given an n x n matrix, return the smallest sum of a falling
//    path. A falling path starts at any cell of the first row and goes down one
//    row at a time, to the same column or to a neighbouring one (diagonally
//    left or right), until the last row.
//
// Example:
//   2 1 3
//   6 5 4    ->  13   (1 -> 5 -> 7 or 1 -> 4 -> 8)
//   7 8 9
//
//   -19  57
//   -40  -5  ->  -59  (-19 -> -40)

/*
    Approach: the best of the three cells above

    - Let cost(r, c) = the smallest sum of a falling path that ends at (r, c).
      It comes from one of up to three cells above:
          cost(r, c) = matrix[r][c] + min(cost(r-1, c-1), cost(r-1, c),
                                          cost(r-1, c+1))
      with cost(0, c) = matrix[0][c].
    - Both ends are free: any start column (each has its own base case) and any
      end column, so the answer is the minimum over the last row.
    - For the MAXIMUM falling path (also a common version), replace every min by
      max and the infinite border value by minus infinite.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: only the previous row is read. It has to be a second
         row: writing in place would destroy the diagonal-left value, which the
         next cell still needs.

    Algorithm Steps (space optimized)
    ----------------
    1. prev = the first row.
    2. For each further row: cur[c] = matrix[r][c] + min of prev[c - 1], prev[c]
       and prev[c + 1] (those that exist). prev = cur.
    3. Return the minimum of prev.

    Time Complexity:  O(n^2) for all three - three lookups per cell
    Space Complexity: memoization O(n^2) - the table + recursion stack
                      tabulation  O(n^2) - the table
                      optimized   O(n) - two rows
*/
const int INF = 1e9;

// 1. Memoization (INF = not computed)
int cost(int r, int c, vector<vector<int>>& a, vector<vector<int>>& dp) {
  if (c < 0 || c >= (int)a.size()) return INF;
  if (r == 0) return a[0][c];
  if (dp[r][c] != INF) return dp[r][c];
  return dp[r][c] = a[r][c] + min({cost(r - 1, c - 1, a, dp), cost(r - 1, c, a, dp), cost(r - 1, c + 1, a, dp)});
}

int minFallingMemo(vector<vector<int>>& a) {
  int n = a.size(), ans = INF;
  vector<vector<int>> dp(n, vector<int>(n, INF));
  for (int c = 0; c < n; ++c) ans = min(ans, cost(n - 1, c, a, dp));
  return ans;
}

// 2. Tabulation
int minFallingTab(vector<vector<int>>& a) {
  int n = a.size();
  vector<vector<int>> dp = a;
  for (int r = 1; r < n; ++r) {
    for (int c = 0; c < n; ++c) {
      int up = dp[r - 1][c];
      if (c > 0) up = min(up, dp[r - 1][c - 1]);
      if (c + 1 < n) up = min(up, dp[r - 1][c + 1]);
      dp[r][c] = a[r][c] + up;
    }
  }
  return *min_element(dp[n - 1].begin(), dp[n - 1].end());
}

// 3. Space optimized
int minFallingPathSum(vector<vector<int>>& a) {
  int n = a.size();
  vector<int> prev = a[0], cur(n);
  for (int r = 1; r < n; ++r) {
    for (int c = 0; c < n; ++c) {
      int up = prev[c];
      if (c > 0) up = min(up, prev[c - 1]);
      if (c + 1 < n) up = min(up, prev[c + 1]);
      cur[c] = a[r][c] + up;
    }
    prev = cur;
  }
  return *min_element(prev.begin(), prev.end());
}

int main() {
  vector<vector<vector<int>>> tests = {{{2, 1, 3}, {6, 5, 4}, {7, 8, 9}}, {{-19, 57}, {-40, -5}}};
  for (auto& a : tests)
    cout << "memo = " << minFallingMemo(a) << ", tab = " << minFallingTab(a)
         << ", optimized = " << minFallingPathSum(a) << endl;
  // 13, -59 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: matrix = [[2,1,3],[6,5,4],[7,8,9]]   (answer = 13)
    ==========================================================================

    Initial state: prev = [2, 1, 3]

    --------------------------------------------------------------------------
    r = 1: 6 5 4
      c = 0        6 + min(2, 1) = 7           no column to the left
      c = 1        5 + min(2, 1, 3) = 6
      c = 2        4 + min(1, 3) = 5           no column to the right
      prev         [7, 6, 5]
    --------------------------------------------------------------------------
    r = 2: 7 8 9
      c = 0        7 + min(7, 6) = 13
      c = 1        8 + min(7, 6, 5) = 13
      c = 2        9 + min(6, 5) = 14
      prev         [13, 13, 14]
    --------------------------------------------------------------------------
    RETURN min(13, 13, 14) = 13

      | r | c0 | c1 | c2 |
      |---|----|----|----|
      | 0 | 2  | 1  | 3  |
      | 1 | 7  | 6  | 5  |
      | 2 | 13 | 13 | 14 |

    Two paths reach 13: 1 -> 5 -> 7 and 1 -> 4 -> 8.
*/
