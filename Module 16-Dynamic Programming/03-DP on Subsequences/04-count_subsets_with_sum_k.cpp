#include <bits/stdc++.h>
using namespace std;

// Q: (Perfect Sum Problem) Given an array arr of non-negative integers and an
//    integer k, return the number of subsets with the sum k, modulo 10^9 + 7.
//    Equal values at different positions are different elements.
//
// Example:
//   arr = [1, 2, 2, 3], k = 3   ->  3    (1 + first 2, 1 + second 2, 3)
//   arr = [0, 1], k = 1         ->  2    ([1] and [0, 1])
//   arr = [2, 3], k = 7         ->  0

/*
    Approach: subset sum again, adding the two choices instead of "or"

    - Let count(i, t) = the number of subsets of the first i numbers with the
      sum t. The last number x is either not in the subset or in it, and no
      subset is in both groups:
          count(i, t) = count(i - 1, t) + count(i - 1, t - x)   (if x <= t)
    - Base case: with no numbers there is one subset, the empty one, with sum 0:
      count(0, 0) = 1 and count(0, t) = 0 for t > 0.
    - Zeros are the trap. A 0 doubles the number of subsets for every sum, also
      for t = 0. So "if t == 0 return 1" is only right when no numbers are left.
      Using "no numbers left" as the only base case avoids a special case.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row, t from high to low (each number once). For
         x = 0 it does dp[t] += dp[t], the doubling.

    Algorithm Steps (space optimized)
    ----------------
    1. dp[0] = 1, all others 0.
    2. For each x, for t = k down to x: dp[t] = (dp[t] + dp[t - x]) mod.
    3. Return dp[k].

    Time Complexity:  O(n * k) for all three - each state once
    Space Complexity: memoization O(n * k) - the table + recursion stack
                      tabulation  O(n * k) - the table
                      optimized   O(k) - one row
*/
const int MOD = 1e9 + 7;

// 1. Memoization: the first i numbers
int countWays(int i, int t, vector<int>& arr, vector<vector<int>>& dp) {
  if (i == 0) return t == 0;  // only the empty subset is left
  if (dp[i][t] != -1) return dp[i][t];
  int ways = countWays(i - 1, t, arr, dp);
  if (arr[i - 1] <= t) ways = (ways + countWays(i - 1, t - arr[i - 1], arr, dp)) % MOD;
  return dp[i][t] = ways;
}

int perfectSumMemo(vector<int>& arr, int k) {
  vector<vector<int>> dp(arr.size() + 1, vector<int>(k + 1, -1));
  return countWays(arr.size(), k, arr, dp);
}

// 2. Tabulation
int perfectSumTab(vector<int>& arr, int k) {
  int n = arr.size();
  vector<vector<int>> dp(n + 1, vector<int>(k + 1, 0));
  dp[0][0] = 1;
  for (int i = 1; i <= n; ++i)
    for (int t = 0; t <= k; ++t) {  // from 0: a zero changes this column too
      dp[i][t] = dp[i - 1][t];
      if (arr[i - 1] <= t) dp[i][t] = (dp[i][t] + dp[i - 1][t - arr[i - 1]]) % MOD;
    }
  return dp[n][k];
}

// 3. Space optimized
int perfectSum(vector<int>& arr, int k) {
  vector<int> dp(k + 1, 0);
  dp[0] = 1;
  for (int x : arr)
    for (int t = k; t >= x; --t) dp[t] = (dp[t] + dp[t - x]) % MOD;
  return dp[k];
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{1, 2, 2, 3}, 3}, {{0, 1}, 1}, {{2, 3}, 7}};
  for (auto& [arr, k] : tests)
    cout << "k = " << k << ": memo = " << perfectSumMemo(arr, k) << ", tab = " << perfectSumTab(arr, k)
         << ", optimized = " << perfectSum(arr, k) << endl;
  // 3, 2, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [1, 2, 2, 3], k = 3   (answer = 3)
    ==========================================================================

      | after x | t=0 | t=1 | t=2 | t=3 |
      |---------|-----|-----|-----|-----|
      | start   | 1   | 0   | 0   | 0   |
      | 1       | 1   | 1   | 0   | 0   |
      | 2       | 1   | 1   | 1   | 1   |
      | 2       | 1   | 1   | 2   | 2   |
      | 3       | 1   | 1   | 2   | 3   |

    --------------------------------------------------------------------------
    x = 1
      t = 3, 2     dp[2] and dp[1] are 0, nothing changes
      t = 1        0 + dp[0] = 1
    --------------------------------------------------------------------------
    x = 2 (first)
      t = 3        0 + dp[1] = 1       {1, 2}
      t = 2        0 + dp[0] = 1       {2}
    --------------------------------------------------------------------------
    x = 2 (second)
      t = 3        1 + dp[1] = 2       {1, 2} with either 2
      t = 2        1 + dp[0] = 2
    --------------------------------------------------------------------------
    x = 3
      t = 3        2 + dp[0] = 3       {3}
    --------------------------------------------------------------------------
    RETURN dp[3] = 3
*/
