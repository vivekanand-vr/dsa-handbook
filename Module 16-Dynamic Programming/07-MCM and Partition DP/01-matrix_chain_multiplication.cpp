#include <bits/stdc++.h>
using namespace std;

// Q: Given an array dims of length n, the matrix i (1 <= i <= n - 1) has
//    dims[i - 1] rows and dims[i] columns. Multiplying a p x q matrix by a q x r
//    matrix costs p * q * r. Return the smallest total cost of multiplying all
//    matrices in the given order; only the brackets can be chosen.
//
// Example:
//   dims = [40, 20, 30, 10, 30]   ->  26000   ((A(BC))D)
//   dims = [10, 20, 30]           ->  6000    (two matrices, one way)
//   dims = [10, 30, 5, 60]        ->  4500    ((AB)C; A(BC) costs 27000)

/*
    Approach: choose the LAST multiplication

    - Whatever the brackets, one multiplication comes last. It joins the product of
      the matrices i .. k with that of k + 1 .. j. Before it, both groups are
      worked out on their own, so
          cost(i, j) = min over k = i .. j - 1 of
                       cost(i, k) + cost(k + 1, j) + dims[i-1] * dims[k] * dims[j]
      The left product has the size dims[i-1] x dims[k], the right one
      dims[k] x dims[j].
    - A single matrix costs nothing: cost(i, i) = 0.
    - This is the pattern of "partition DP": the state is an interval, and every
      split point is tried. All problems in this folder are variations of it.
    - Greedy (cheapest multiplication first) is not optimal, and the number of
      bracketings is exponential.

      1. Memoization (top-down)
      2. Tabulation (bottom-up): cost(i, j) needs shorter intervals: (i, k) has a
         smaller end and (k + 1, j) a larger start. So i goes from high to low and
         j from low to high.

    Algorithm Steps (tabulation)
    ----------------
    1. dp[i][i] = 0.
    2. For i = n - 1 down to 1, for j = i + 1 .. n - 1: dp[i][j] = the minimum over
       all k of the formula above.
    3. Return dp[1][n - 1].

    Time Complexity:  O(n^3) for both - n^2 intervals with up to n split points
    Space Complexity: memoization O(n^2) - the table + O(n) recursion stack
                      tabulation  O(n^2) - the table
*/

// 1. Memoization
int cost(int i, int j, vector<int>& dims, vector<vector<int>>& dp) {
  if (i == j) return 0;
  if (dp[i][j] != -1) return dp[i][j];
  int best = INT_MAX;
  for (int k = i; k < j; ++k)
    best = min(best, cost(i, k, dims, dp) + cost(k + 1, j, dims, dp) + dims[i - 1] * dims[k] * dims[j]);
  return dp[i][j] = best;
}

int matrixChainMemo(vector<int>& dims) {
  int n = dims.size();
  vector<vector<int>> dp(n, vector<int>(n, -1));
  return cost(1, n - 1, dims, dp);
}

// 2. Tabulation
int matrixChain(vector<int>& dims) {
  int n = dims.size();
  vector<vector<int>> dp(n, vector<int>(n, 0));
  for (int i = n - 1; i >= 1; --i) {
    for (int j = i + 1; j < n; ++j) {
      dp[i][j] = INT_MAX;
      for (int k = i; k < j; ++k)
        dp[i][j] = min(dp[i][j], dp[i][k] + dp[k + 1][j] + dims[i - 1] * dims[k] * dims[j]);
    }
  }
  return dp[1][n - 1];
}

int main() {
  vector<vector<int>> tests = {{40, 20, 30, 10, 30}, {10, 20, 30}, {10, 30, 5, 60}};
  for (auto& dims : tests)
    cout << "memo = " << matrixChainMemo(dims) << ", tab = " << matrixChain(dims) << endl;
  // 26000, 6000, 4500 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: dims = [40, 20, 30, 10, 30]   (answer = 26000)
    ==========================================================================

    A = 40 x 20 (1), B = 20 x 30 (2), C = 30 x 10 (3), D = 10 x 30 (4)

    --------------------------------------------------------------------------
    i = 3
      (3,4) CD     k = 3: 30 * 10 * 30 = 9000
    --------------------------------------------------------------------------
    i = 2
      (2,3) BC     k = 2: 20 * 30 * 10 = 6000
      (2,4) BCD    k = 2: B(CD) = 0 + 9000 + 20 * 30 * 30 = 27000
                   k = 3: (BC)D = 6000 + 0 + 20 * 10 * 30 = 12000
                   -> 12000
    --------------------------------------------------------------------------
    i = 1
      (1,2) AB     k = 1: 40 * 20 * 30 = 24000
      (1,3) ABC    k = 1: A(BC) = 0 + 6000 + 40 * 20 * 10 = 14000
                   k = 2: (AB)C = 24000 + 0 + 40 * 30 * 10 = 36000
                   -> 14000
      (1,4) ABCD   k = 1: A(BCD) = 0 + 12000 + 40 * 20 * 30 = 36000
                   k = 2: (AB)(CD) = 24000 + 9000 + 40 * 30 * 30 = 69000
                   k = 3: (ABC)D = 14000 + 0 + 40 * 10 * 30 = 26000
                   -> 26000
    --------------------------------------------------------------------------
    RETURN dp[1][4] = 26000   ((A(BC))D)

      | i \ j | 1 | 2     | 3     | 4     |
      |-------|---|-------|-------|-------|
      | 1     | 0 | 24000 | 14000 | 26000 |
      | 2     | - | 0     | 6000  | 12000 |
      | 3     | - | -     | 0     | 9000  |
      | 4     | - | -     | -     | 0     |
*/
