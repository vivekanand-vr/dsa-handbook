#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 322) Given coin values and an amount, return the fewest coins
//    that add up to exactly that amount, or -1 if it is impossible. Every coin
//    can be used any number of times.
//
// Example:
//   coins = [1, 2, 5], amount = 11   ->  3    (5 + 5 + 1)
//   coins = [2], amount = 3          ->  -1
//   coins = [1], amount = 0          ->  0
//   coins = [1, 3, 4], amount = 6    ->  2    (3 + 3; greedy takes 4 + 1 + 1)

/*
    Approach: take or skip each coin, but stay on the coin after taking it

    - Greedy (largest coin first) fails for coins like [1, 3, 4]: the amount 6
      becomes 4 + 1 + 1 instead of 3 + 3.
    - Let fewest(i, t) = the fewest coins for the amount t using the first i coin
      values. For the last value x:
        skip it:  fewest(i - 1, t)          never use x again
        take it:  1 + fewest(i, t - x)      still i, not i - 1: x may be used
                                            again
      That one index is the whole difference to the 0/1 knapsack.
    - Base case: no coin values left: 0 coins for t = 0, impossible (infinite)
      otherwise.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row, amounts from LOW to HIGH. dp[t - x] then
         already includes the coin x, which is what we want here.

    Algorithm Steps (space optimized)
    ----------------
    1. dp[0] = 0, all others infinite.
    2. For each coin x, for t = x .. amount: dp[t] = min(dp[t], 1 + dp[t - x]).
    3. Return dp[amount], or -1 if it is infinite.

    Time Complexity:  O(n * amount) for all three - each state once
    Space Complexity: memoization O(n * amount) - the table + recursion stack
                      tabulation  O(n * amount) - the table
                      optimized   O(amount) - one row
*/
const int INF = 1e9;  // INF + 1 still fits in an int

// 1. Memoization
int fewest(int i, int t, vector<int>& coins, vector<vector<int>>& dp) {
  if (t == 0) return 0;
  if (i == 0) return INF;
  if (dp[i][t] != -1) return dp[i][t];
  int ans = fewest(i - 1, t, coins, dp);
  if (coins[i - 1] <= t) ans = min(ans, 1 + fewest(i, t - coins[i - 1], coins, dp));  // i: usable again
  return dp[i][t] = ans;
}

int coinChangeMemo(vector<int>& coins, int amount) {
  vector<vector<int>> dp(coins.size() + 1, vector<int>(amount + 1, -1));
  int ans = fewest(coins.size(), amount, coins, dp);
  return ans >= INF ? -1 : ans;
}

// 2. Tabulation
int coinChangeTab(vector<int>& coins, int amount) {
  int n = coins.size();
  vector<vector<int>> dp(n + 1, vector<int>(amount + 1, INF));
  for (int i = 0; i <= n; ++i) dp[i][0] = 0;
  for (int i = 1; i <= n; ++i)
    for (int t = 1; t <= amount; ++t) {
      dp[i][t] = dp[i - 1][t];
      if (coins[i - 1] <= t) dp[i][t] = min(dp[i][t], 1 + dp[i][t - coins[i - 1]]);
    }
  return dp[n][amount] >= INF ? -1 : dp[n][amount];
}

// 3. Space optimized
int coinChange(vector<int>& coins, int amount) {
  vector<int> dp(amount + 1, INF);
  dp[0] = 0;
  for (int x : coins)
    for (int t = x; t <= amount; ++t) dp[t] = min(dp[t], 1 + dp[t - x]);  // low to high: reuse x
  return dp[amount] >= INF ? -1 : dp[amount];
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{1, 2, 5}, 11}, {{2}, 3}, {{1}, 0}, {{1, 3, 4}, 6}};
  for (auto& [coins, amount] : tests)
    cout << "amount = " << amount << ": memo = " << coinChangeMemo(coins, amount)
         << ", tab = " << coinChangeTab(coins, amount) << ", optimized = " << coinChange(coins, amount) << endl;
  // 3, -1, 0, 2 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: coins = [1, 3, 4], amount = 6   (answer = 2)
    ==========================================================================

      | after coin | 0 | 1   | 2   | 3   | 4   | 5   | 6   |
      |------------|---|-----|-----|-----|-----|-----|-----|
      | none       | 0 | inf | inf | inf | inf | inf | inf |
      | 1          | 0 | 1   | 2   | 3   | 4   | 5   | 6   |
      | 3          | 0 | 1   | 2   | 1   | 2   | 3   | 2   |
      | 4          | 0 | 1   | 2   | 1   | 1   | 2   | 2   |

    --------------------------------------------------------------------------
    coin 1
      t = 1 .. 6   1 + dp[t - 1], one more coin each time
    --------------------------------------------------------------------------
    coin 3
      t = 3        min(3, 1 + dp[0]) = 1
      t = 4        min(4, 1 + dp[1]) = 2
      t = 5        min(5, 1 + dp[2]) = 3
      t = 6        min(6, 1 + dp[3]) = 2     dp[3] already uses a 3: 3 + 3
    --------------------------------------------------------------------------
    coin 4
      t = 4        min(2, 1 + dp[0]) = 1
      t = 5        min(3, 1 + dp[1]) = 2
      t = 6        min(2, 1 + dp[2]) = 2     4 + 1 + 1 would need 3 coins
    --------------------------------------------------------------------------
    RETURN dp[6] = 2
*/
