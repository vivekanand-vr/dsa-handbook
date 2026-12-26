#include <bits/stdc++.h>
using namespace std;

// Q: Given an array arr of non-negative integers and an integer d, count the
//    ways to split arr into two subsets S1 and S2 with
//    sum(S1) - sum(S2) = d (d >= 0). Return the count modulo 10^9 + 7.
//
// Example:
//   arr = [5, 2, 6, 4], d = 3   ->  1    ([6, 4] = 10 and [5, 2] = 7)
//   arr = [1, 1, 1, 1], d = 0   ->  6    (choose which two ones go to S1)
//   arr = [1, 2], d = 2         ->  0

/*
    Approach: turn the difference into a target sum

    - With S1 + S2 = total and S1 - S2 = d, subtracting gives
          2 * S2 = total - d,   so   S2 = (total - d) / 2.
      Every subset with this sum fixes S1 as the rest. So the answer is the
      number of subsets with the sum (total - d) / 2 - exactly
      04-count_subsets_with_sum_k.cpp.
    - If total - d is negative or odd, no split exists: 0.
    - S2 is the better target than S1 = (total + d) / 2: it is the smaller of
      the two, so the row is shorter.
    - Zeros can go to either side and are counted twice, which the base case
      "no numbers left" handles.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row, t from high to low.

    Algorithm Steps (space optimized)
    ----------------
    1. If total < d or total - d is odd, return 0.
    2. target = (total - d) / 2, dp[0] = 1.
    3. For each x, for t = target down to x: dp[t] += dp[t - x] (mod).
    4. Return dp[target].

    Time Complexity:  O(n * target) for all three - each state once
    Space Complexity: memoization O(n * target) - the table + recursion stack
                      tabulation  O(n * target) - the table
                      optimized   O(target) - one row
*/
const int MOD = 1e9 + 7;

// (total - d) / 2, or -1 if no split can have the difference d
int targetSum(vector<int>& arr, int d) {
  int total = accumulate(arr.begin(), arr.end(), 0);
  return total < d || (total - d) % 2 ? -1 : (total - d) / 2;
}

// 1. Memoization
int countWays(int i, int t, vector<int>& arr, vector<vector<int>>& dp) {
  if (i == 0) return t == 0;
  if (dp[i][t] != -1) return dp[i][t];
  int ways = countWays(i - 1, t, arr, dp);
  if (arr[i - 1] <= t) ways = (ways + countWays(i - 1, t - arr[i - 1], arr, dp)) % MOD;
  return dp[i][t] = ways;
}

int countPartitionsMemo(vector<int>& arr, int d) {
  int target = targetSum(arr, d);
  if (target < 0) return 0;
  vector<vector<int>> dp(arr.size() + 1, vector<int>(target + 1, -1));
  return countWays(arr.size(), target, arr, dp);
}

// 2. Tabulation
int countPartitionsTab(vector<int>& arr, int d) {
  int n = arr.size(), target = targetSum(arr, d);
  if (target < 0) return 0;
  vector<vector<int>> dp(n + 1, vector<int>(target + 1, 0));
  dp[0][0] = 1;
  for (int i = 1; i <= n; ++i)
    for (int t = 0; t <= target; ++t) {
      dp[i][t] = dp[i - 1][t];
      if (arr[i - 1] <= t) dp[i][t] = (dp[i][t] + dp[i - 1][t - arr[i - 1]]) % MOD;
    }
  return dp[n][target];
}

// 3. Space optimized
int countPartitions(vector<int>& arr, int d) {
  int target = targetSum(arr, d);
  if (target < 0) return 0;
  vector<int> dp(target + 1, 0);
  dp[0] = 1;
  for (int x : arr)
    for (int t = target; t >= x; --t) dp[t] = (dp[t] + dp[t - x]) % MOD;
  return dp[target];
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{5, 2, 6, 4}, 3}, {{1, 1, 1, 1}, 0}, {{1, 2}, 2}};
  for (auto& [arr, d] : tests)
    cout << "d = " << d << ": memo = " << countPartitionsMemo(arr, d) << ", tab = " << countPartitionsTab(arr, d)
         << ", optimized = " << countPartitions(arr, d) << endl;
  // 1, 6, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [5, 2, 6, 4], d = 3   (answer = 1)
    ==========================================================================

    total = 17, total - d = 14 (even) -> target = 7.
    dp[t] = number of subsets with the sum t.

      | after x | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
      |---------|---|---|---|---|---|---|---|---|
      | start   | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
      | 5       | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
      | 2       | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 1 |
      | 6       | 1 | 0 | 1 | 0 | 0 | 1 | 1 | 1 |
      | 4       | 1 | 0 | 1 | 0 | 1 | 1 | 2 | 1 |

    --------------------------------------------------------------------------
    x = 5
      t = 5        dp[0] = 1 -> 1      {5}
    --------------------------------------------------------------------------
    x = 2
      t = 7        dp[5] = 1 -> 1      {5, 2}
      t = 2        dp[0] = 1 -> 1      {2}
    --------------------------------------------------------------------------
    x = 6
      t = 6        dp[0] = 1 -> 1      {6}
    --------------------------------------------------------------------------
    x = 4
      t = 7        dp[3] = 0 -> stays 1
      t = 6        dp[2] = 1 -> 2      {6} and {2, 4}
      t = 4        dp[0] = 1 -> 1      {4}
    --------------------------------------------------------------------------
    RETURN dp[7] = 1

    S2 = {5, 2} = 7, S1 = {6, 4} = 10, and 10 - 7 = 3.
*/
