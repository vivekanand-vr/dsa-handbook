#include <bits/stdc++.h>
using namespace std;

// Q: There are n kinds of items; kind i has the weight wt[i] and the value
//    val[i], and there is an unlimited number of each. A bag can carry a total
//    weight of at most W. Return the largest total value.
//
// Example:
//   wt = [2, 4, 6], val = [5, 11, 13], W = 10   ->  27   (4 + 4 + 2)
//   wt = [1, 3, 4, 5], val = [1, 4, 5, 7], W = 8   ->  11   (3 + 5)
//   wt = [5], val = [9], W = 4                  ->  0

/*
    Approach: 0/1 knapsack, but stay on the item after taking it

    - Let best(i, w) = the largest value from the first i kinds with the
      capacity w. For the last kind:
        skip it:  best(i - 1, w)
        take it:  val + best(i, w - wt)      still i: it can be taken again
      In 06-knapsack_01.cpp the take case goes to i - 1. Nothing else changes.
    - Greedy by value per weight fails here as well: the best ratio may leave
      space that nothing fits into.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row, capacities from LOW to HIGH, so dp[w - wt]
         may already contain this item.

    Algorithm Steps (space optimized)
    ----------------
    1. dp[w] = 0 for all w.
    2. For each kind, for w = wt .. W: dp[w] = max(dp[w], val + dp[w - wt]).
    3. Return dp[W].

    Time Complexity:  O(n * W) for all three - each state once
    Space Complexity: memoization O(n * W) - the table + recursion stack
                      tabulation  O(n * W) - the table
                      optimized   O(W) - one row
*/

// 1. Memoization
int best(int i, int w, vector<int>& wt, vector<int>& val, vector<vector<int>>& dp) {
  if (i == 0) return 0;
  if (dp[i][w] != -1) return dp[i][w];
  int ans = best(i - 1, w, wt, val, dp);
  if (wt[i - 1] <= w) ans = max(ans, val[i - 1] + best(i, w - wt[i - 1], wt, val, dp));  // stay on i
  return dp[i][w] = ans;
}

int unboundedMemo(vector<int>& wt, vector<int>& val, int W) {
  vector<vector<int>> dp(wt.size() + 1, vector<int>(W + 1, -1));
  return best(wt.size(), W, wt, val, dp);
}

// 2. Tabulation
int unboundedTab(vector<int>& wt, vector<int>& val, int W) {
  int n = wt.size();
  vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));
  for (int i = 1; i <= n; ++i)
    for (int w = 0; w <= W; ++w) {
      dp[i][w] = dp[i - 1][w];
      if (wt[i - 1] <= w) dp[i][w] = max(dp[i][w], val[i - 1] + dp[i][w - wt[i - 1]]);
    }
  return dp[n][W];
}

// 3. Space optimized
int unboundedKnapsack(vector<int>& wt, vector<int>& val, int W) {
  vector<int> dp(W + 1, 0);
  for (int i = 0; i < (int)wt.size(); ++i)
    for (int w = wt[i]; w <= W; ++w) dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);
  return dp[W];
}

int main() {
  vector<tuple<vector<int>, vector<int>, int>> tests = {
      {{2, 4, 6}, {5, 11, 13}, 10}, {{1, 3, 4, 5}, {1, 4, 5, 7}, 8}, {{5}, {9}, 4}};
  for (auto& [wt, val, W] : tests)
    cout << "W = " << W << ": memo = " << unboundedMemo(wt, val, W) << ", tab = " << unboundedTab(wt, val, W)
         << ", optimized = " << unboundedKnapsack(wt, val, W) << endl;
  // 27, 11, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: wt = [2, 4, 6], val = [5, 11, 13], W = 10   (answer = 27)
    ==========================================================================

    All weights are even, so an odd w has the same value as w - 1. Only the
    even columns are shown.

      | after item   | 0 | 2 | 4  | 6  | 8  | 10 |
      |--------------|---|---|----|----|----|----|
      | none         | 0 | 0 | 0  | 0  | 0  | 0  |
      | wt 2, val 5  | 0 | 5 | 10 | 15 | 20 | 25 |
      | wt 4, val 11 | 0 | 5 | 11 | 16 | 22 | 27 |
      | wt 6, val 13 | 0 | 5 | 11 | 16 | 22 | 27 |

    --------------------------------------------------------------------------
    item wt 2, val 5
      w = 2, 4, .. 5 + dp[w - 2]: one more item each time
    --------------------------------------------------------------------------
    item wt 4, val 11
      w = 4        max(10, 11 + dp[0]) = 11
      w = 6        max(15, 11 + dp[2]) = 16
      w = 8        max(20, 11 + dp[4]) = 22      dp[4] is already 11: used twice
      w = 10       max(25, 11 + dp[6]) = 27      4 + 4 + 2
    --------------------------------------------------------------------------
    item wt 6, val 13
      w = 6        max(16, 13 + dp[0]) = 16
      w = 8        max(22, 13 + dp[2]) = 22
      w = 10       max(27, 13 + dp[4]) = 27
    --------------------------------------------------------------------------
    RETURN dp[10] = 27
*/
