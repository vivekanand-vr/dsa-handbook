#include <bits/stdc++.h>
using namespace std;

// Q: (0/1 Knapsack) There are n items; item i has the weight wt[i] and the
//    value val[i]. A bag can carry a total weight of at most W. Each item is
//    either taken once or not at all. Return the largest total value.
//
// Example:
//   wt = [1, 2, 4, 5], val = [5, 4, 8, 6], W = 5   ->  13   (weights 1 and 4)
//   wt = [3, 4, 5], val = [30, 50, 60], W = 8      ->  90   (weights 3 and 5)
//   wt = [4], val = [10], W = 3                    ->  0

/*
    Approach: take or skip each item, state (items, capacity left)

    - Greedy by value per weight works only when items can be cut
      (02-fractional_knapsack.cpp in the Greedy module). Here it can leave
      unused space: for wt [3,4,5] and W = 8, item 4 has the best ratio (12.5)
      but taking it leaves room only for 3: 80 instead of 90.
    - Let best(i, w) = the largest value from the first i items with the
      capacity w. For the last item:
        skip it:  best(i - 1, w)
        take it:  val + best(i - 1, w - wt), if it fits
      and the larger one counts. No items: 0.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row, capacities from HIGH to LOW. Then
         dp[w - wt] still belongs to the items before this one, so no item is
         used twice. (Low to high gives the unbounded knapsack, see
         10-unbounded_knapsack.cpp.)

    Algorithm Steps (space optimized)
    ----------------
    1. dp[w] = 0 for all w.
    2. For each item, for w = W down to wt: dp[w] = max(dp[w], val + dp[w - wt]).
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
  int ans = best(i - 1, w, wt, val, dp);  // skip item i - 1
  if (wt[i - 1] <= w) ans = max(ans, val[i - 1] + best(i - 1, w - wt[i - 1], wt, val, dp));
  return dp[i][w] = ans;
}

int knapsackMemo(vector<int>& wt, vector<int>& val, int W) {
  vector<vector<int>> dp(wt.size() + 1, vector<int>(W + 1, -1));
  return best(wt.size(), W, wt, val, dp);
}

// 2. Tabulation
int knapsackTab(vector<int>& wt, vector<int>& val, int W) {
  int n = wt.size();
  vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));
  for (int i = 1; i <= n; ++i)
    for (int w = 0; w <= W; ++w) {
      dp[i][w] = dp[i - 1][w];
      if (wt[i - 1] <= w) dp[i][w] = max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]]);
    }
  return dp[n][W];
}

// 3. Space optimized
int knapsack(vector<int>& wt, vector<int>& val, int W) {
  vector<int> dp(W + 1, 0);
  for (int i = 0; i < (int)wt.size(); ++i)
    for (int w = W; w >= wt[i]; --w) dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);
  return dp[W];
}

int main() {
  vector<tuple<vector<int>, vector<int>, int>> tests = {
      {{1, 2, 4, 5}, {5, 4, 8, 6}, 5}, {{3, 4, 5}, {30, 50, 60}, 8}, {{4}, {10}, 3}};
  for (auto& [wt, val, W] : tests)
    cout << "W = " << W << ": memo = " << knapsackMemo(wt, val, W) << ", tab = " << knapsackTab(wt, val, W)
         << ", optimized = " << knapsack(wt, val, W) << endl;
  // 13, 90, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: wt = [1, 2, 4, 5], val = [5, 4, 8, 6], W = 5   (answer = 13)
    ==========================================================================

      | after item   | w=0 | w=1 | w=2 | w=3 | w=4 | w=5 |
      |--------------|-----|-----|-----|-----|-----|-----|
      | none         | 0   | 0   | 0   | 0   | 0   | 0   |
      | wt 1, val 5  | 0   | 5   | 5   | 5   | 5   | 5   |
      | wt 2, val 4  | 0   | 5   | 5   | 9   | 9   | 9   |
      | wt 4, val 8  | 0   | 5   | 5   | 9   | 9   | 13  |
      | wt 5, val 6  | 0   | 5   | 5   | 9   | 9   | 13  |

    --------------------------------------------------------------------------
    item wt 1, val 5
      w = 5 .. 1   max(0, 5 + 0) = 5
      note         from low to high, dp[2] would read the new dp[1] = 5 and
                   become 10: the item used twice.
    --------------------------------------------------------------------------
    item wt 2, val 4
      w = 5, 4, 3  max(5, 4 + 5) = 9
      w = 2        max(5, 4 + 0) = 5
    --------------------------------------------------------------------------
    item wt 4, val 8
      w = 5        max(9, 8 + dp[1]) = max(9, 13) = 13
      w = 4        max(9, 8 + dp[0]) = 9
    --------------------------------------------------------------------------
    item wt 5, val 6
      w = 5        max(13, 6 + dp[0]) = 13
    --------------------------------------------------------------------------
    RETURN dp[5] = 13   (weights 1 + 4, values 5 + 8)
*/
