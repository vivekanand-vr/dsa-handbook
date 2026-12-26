#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 120) Given a triangle of numbers, return the smallest sum of a
//    path from the top to the bottom row. From index c of a row you may move
//    to index c or c + 1 of the next row.
//
// Example:
//       2
//      3 4
//     6 5 7       ->  11   (2 + 3 + 5 + 1)
//    4 1 8 3
//
//   [[-10]]       ->  -10

/*
    Approach: solve it from the bottom row upwards

    - Let cost(r, c) = the smallest sum from (r, c) down to the last row:
          cost(r, c) = triangle[r][c] + min(cost(r + 1, c), cost(r + 1, c + 1))
      and cost(last row, c) = triangle[last][c].
    - Why this direction: the start is one fixed cell, (0, 0), but the end can
      be any cell of the last row. Going from the bottom up, the answer is
      simply cost(0, 0), with no extra min over a row, and both cells below
      always exist, so there are no border cases.
    - Greedy (step to the smaller of the two) fails: it does not see what is
      below that cell.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row. Going left to right, row[c] is written
         after its old value was read, and row[c + 1] is still from below.

    Algorithm Steps (space optimized)
    ----------------
    1. row = the last row of the triangle.
    2. For r = n - 2 up to 0, for c = 0 .. r:
         row[c] = triangle[r][c] + min(row[c], row[c + 1]).
    3. Return row[0].

    Time Complexity:  O(n^2) for all three - n rows, n(n + 1)/2 cells
    Space Complexity: memoization O(n^2) - the table + recursion stack
                      tabulation  O(n^2) - the table
                      optimized   O(n) - one row
*/

// 1. Memoization (INT_MIN = not computed; -1 could be a real sum here)
int cost(int r, int c, vector<vector<int>>& t, vector<vector<int>>& dp) {
  if (r == (int)t.size() - 1) return t[r][c];
  if (dp[r][c] != INT_MIN) return dp[r][c];
  return dp[r][c] = t[r][c] + min(cost(r + 1, c, t, dp), cost(r + 1, c + 1, t, dp));
}

int minimumTotalMemo(vector<vector<int>>& t) {
  int n = t.size();
  vector<vector<int>> dp(n, vector<int>(n, INT_MIN));
  return cost(0, 0, t, dp);
}

// 2. Tabulation
int minimumTotalTab(vector<vector<int>>& t) {
  int n = t.size();
  vector<vector<int>> dp = t;  // the last row is already right
  for (int r = n - 2; r >= 0; --r)
    for (int c = 0; c <= r; ++c) dp[r][c] = t[r][c] + min(dp[r + 1][c], dp[r + 1][c + 1]);
  return dp[0][0];
}

// 3. Space optimized
int minimumTotal(vector<vector<int>>& t) {
  vector<int> row = t.back();
  for (int r = (int)t.size() - 2; r >= 0; --r)
    for (int c = 0; c <= r; ++c) row[c] = t[r][c] + min(row[c], row[c + 1]);
  return row[0];
}

int main() {
  vector<vector<vector<int>>> tests = {{{2}, {3, 4}, {6, 5, 7}, {4, 1, 8, 3}}, {{-10}}, {{-1}, {2, 3}, {1, -1, -3}}};
  for (auto& t : tests)
    cout << "memo = " << minimumTotalMemo(t) << ", tab = " << minimumTotalTab(t)
         << ", optimized = " << minimumTotal(t) << endl;
  // 11, -10, -1 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: triangle = [[2],[3,4],[6,5,7],[4,1,8,3]]   (answer = 11)
    ==========================================================================

    Initial state: row = [4, 1, 8, 3]   (the last row)

    --------------------------------------------------------------------------
    r = 2: 6 5 7
      c = 0        6 + min(4, 1) = 7
      c = 1        5 + min(1, 8) = 6
      c = 2        7 + min(8, 3) = 10       row = [7, 6, 10, 3]
    --------------------------------------------------------------------------
    r = 1: 3 4
      c = 0        3 + min(7, 6) = 9
      c = 1        4 + min(6, 10) = 10      row = [9, 10, 10, 3]
    --------------------------------------------------------------------------
    r = 0: 2
      c = 0        2 + min(9, 10) = 11      row = [11, 10, 10, 3]
    --------------------------------------------------------------------------
    RETURN row[0] = 11

    The values to the right of c = r are left over from lower rows and are not
    read again.

    The path follows the smaller choice down: 2, 3 (9 < 10), 5 (6 < 7), 1 (1 < 8).
*/
