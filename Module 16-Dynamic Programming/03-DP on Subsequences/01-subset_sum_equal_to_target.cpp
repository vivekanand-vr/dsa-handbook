#include <bits/stdc++.h>
using namespace std;

// Q: Given an array arr of positive integers and a target k, return true if
//    some subset (subsequence) of arr has the sum k.
//
// Example:
//   arr = [2, 3, 1], k = 4         ->  true    (3 + 1)
//   arr = [1, 2, 3, 4], k = 11     ->  false   (the total is only 10)
//   arr = [4, 3, 9, 2], k = 10     ->  false

/*
    Approach: take or skip each element, state (index, target left)

    - Let can(i, t) = "can some of arr[0 .. i] add up to t?". For arr[i]:
        skip it:  can(i - 1, t)
        take it:  can(i - 1, t - arr[i]), only if arr[i] <= t
      The answer is true if either one is.
    - Base cases: t = 0 is always possible (take nothing). With one element
      left, only t = arr[0] works.
    - Trying all subsets costs O(2^n). But different subsets often leave the
      same (i, t), and there are only n * (k + 1) such states.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: row i only reads row i - 1, at t and at a smaller
         index. With a single row, go through t from HIGH to LOW, so
         dp[t - arr[i]] is still the value without arr[i]. From low to high the
         same element could be used twice.

    Algorithm Steps (space optimized)
    ----------------
    1. dp[0] = true, all others false.
    2. For each x in arr, for t = k down to x: dp[t] = dp[t] or dp[t - x].
    3. Return dp[k].

    Time Complexity:  O(n * k) for all three - each state once, O(1) work
    Space Complexity: memoization O(n * k) - the table + O(n) recursion stack
                      tabulation  O(n * k) - the table
                      optimized   O(k) - one row
*/

// 1. Memoization (-1 = not computed)
bool can(int i, int t, vector<int>& arr, vector<vector<int>>& dp) {
  if (t == 0) return true;
  if (i == 0) return arr[0] == t;
  if (dp[i][t] != -1) return dp[i][t];
  bool skip = can(i - 1, t, arr, dp);
  bool take = arr[i] <= t && can(i - 1, t - arr[i], arr, dp);
  dp[i][t] = skip || take;
  return dp[i][t];
}

bool subsetSumMemo(vector<int>& arr, int k) {
  vector<vector<int>> dp(arr.size(), vector<int>(k + 1, -1));
  return can(arr.size() - 1, k, arr, dp);
}

// 2. Tabulation: dp[i][t] uses arr[0 .. i]
bool subsetSumTab(vector<int>& arr, int k) {
  int n = arr.size();
  vector<vector<bool>> dp(n, vector<bool>(k + 1, false));
  for (int i = 0; i < n; ++i) dp[i][0] = true;
  if (arr[0] <= k) dp[0][arr[0]] = true;
  for (int i = 1; i < n; ++i)
    for (int t = 1; t <= k; ++t) dp[i][t] = dp[i - 1][t] || (arr[i] <= t && dp[i - 1][t - arr[i]]);
  return dp[n - 1][k];
}

// 3. Space optimized
bool subsetSum(vector<int>& arr, int k) {
  vector<bool> dp(k + 1, false);
  dp[0] = true;
  for (int x : arr)
    for (int t = k; t >= x; --t)  // high to low: x is used at most once
      if (dp[t - x]) dp[t] = true;
  return dp[k];
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{2, 3, 1}, 4}, {{1, 2, 3, 4}, 11}, {{4, 3, 9, 2}, 10}};
  cout << boolalpha;
  for (auto& [arr, k] : tests)
    cout << "k = " << k << ": memo = " << subsetSumMemo(arr, k) << ", tab = " << subsetSumTab(arr, k)
         << ", optimized = " << subsetSum(arr, k) << endl;
  // true, false, false (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [2, 3, 1], k = 4   (answer = true)
    ==========================================================================

    Space optimized; T = true, . = false.

      t:           0  1  2  3  4
      start        T  .  .  .  .       (the empty subset)

    --------------------------------------------------------------------------
    x = 2, t = 4 down to 2
      t = 4        dp[2] is false
      t = 3        dp[1] is false
      t = 2        dp[0] is true -> dp[2] = true
      dp           T  .  T  .  .       sums {0, 2}
      note         going upwards, t = 2 would come first and t = 4 would then
                   read the new dp[2]: 2 + 2 = 4, the same element twice.
    --------------------------------------------------------------------------
    x = 3, t = 4 down to 3
      t = 4        dp[1] is false
      t = 3        dp[0] is true -> dp[3] = true
      dp           T  .  T  T  .       sums {0, 2, 3}   (5 is over the limit)
    --------------------------------------------------------------------------
    x = 1, t = 4 down to 1
      t = 4        dp[3] is true -> dp[4] = true        3 + 1
      t = 3        dp[2] is true, dp[3] stays true      2 + 1
      t = 2        dp[1] is false, dp[2] stays true
      t = 1        dp[0] is true -> dp[1] = true
      dp           T  T  T  T  T
    --------------------------------------------------------------------------
    RETURN dp[4] = true
*/
