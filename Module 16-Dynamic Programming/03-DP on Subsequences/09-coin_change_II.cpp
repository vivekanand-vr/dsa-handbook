#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 518) Given coin values and an amount, return the number of
//    different combinations of coins that add up to the amount. Every coin can
//    be used any number of times. The order does not matter: 1 + 2 and 2 + 1
//    are the same combination.
//
// Example:
//   amount = 5, coins = [1, 2, 5]   ->  4   (5, 2+2+1, 2+1+1+1, 1+1+1+1+1)
//   amount = 3, coins = [2]         ->  0
//   amount = 10, coins = [10]       ->  1

/*
    Approach: unbounded take / skip, adding the two counts

    - Let ways(i, t) = the combinations for the amount t with the first i coin
      values. Look at the last value x:
        never use x:      ways(i - 1, t)
        use x once more:  ways(i, t - x)     still i, x can be used again
      No combination is in both groups, so add them.
    - Base case: no values left: 1 way for t = 0 (take nothing), else 0.
    - Why no combination is counted twice: the coins are handled one value after
      another, so each combination is built in one fixed order only.
    - That is also why the coin loop must be the OUTER one in the space optimized
      version. With the amounts outside and the coins inside, 1 + 2 and 2 + 1
      would both be counted (that is Combination Sum IV).

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row, amounts from low to high.

    Algorithm Steps (space optimized)
    ----------------
    1. dp[0] = 1, all others 0.
    2. For each coin x, for t = x .. amount: dp[t] += dp[t - x].
    3. Return dp[amount].

    Time Complexity:  O(n * amount) for all three - each state once
    Space Complexity: memoization O(n * amount) - the table + recursion stack
                      tabulation  O(n * amount) - the table
                      optimized   O(amount) - one row
*/

// 1. Memoization
int ways(int i, int t, vector<int>& coins, vector<vector<int>>& dp) {
  if (t == 0) return 1;
  if (i == 0) return 0;
  if (dp[i][t] != -1) return dp[i][t];
  int count = ways(i - 1, t, coins, dp);
  if (coins[i - 1] <= t) count += ways(i, t - coins[i - 1], coins, dp);
  return dp[i][t] = count;
}

int changeMemo(int amount, vector<int>& coins) {
  vector<vector<int>> dp(coins.size() + 1, vector<int>(amount + 1, -1));
  return ways(coins.size(), amount, coins, dp);
}

// 2. Tabulation (unsigned: a table cell that the answer never uses may overflow)
int changeTab(int amount, vector<int>& coins) {
  int n = coins.size();
  vector<vector<unsigned>> dp(n + 1, vector<unsigned>(amount + 1, 0));
  for (int i = 0; i <= n; ++i) dp[i][0] = 1;
  for (int i = 1; i <= n; ++i)
    for (int t = 1; t <= amount; ++t)
      dp[i][t] = dp[i - 1][t] + (coins[i - 1] <= t ? dp[i][t - coins[i - 1]] : 0);
  return dp[n][amount];
}

// 3. Space optimized
int change(int amount, vector<int>& coins) {
  vector<unsigned> dp(amount + 1, 0);
  dp[0] = 1;
  for (int x : coins)  // coins outside: combinations, not orderings
    for (int t = x; t <= amount; ++t) dp[t] += dp[t - x];
  return dp[amount];
}

int main() {
  vector<pair<int, vector<int>>> tests = {{5, {1, 2, 5}}, {3, {2}}, {10, {10}}};
  for (auto& [amount, coins] : tests)
    cout << "amount = " << amount << ": memo = " << changeMemo(amount, coins)
         << ", tab = " << changeTab(amount, coins) << ", optimized = " << change(amount, coins) << endl;
  // 4, 0, 1 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: amount = 5, coins = [1, 2, 5]   (answer = 4)
    ==========================================================================

      | after coin | 0 | 1 | 2 | 3 | 4 | 5 |
      |------------|---|---|---|---|---|---|
      | none       | 1 | 0 | 0 | 0 | 0 | 0 |
      | 1          | 1 | 1 | 1 | 1 | 1 | 1 |
      | 2          | 1 | 1 | 2 | 2 | 3 | 3 |
      | 5          | 1 | 1 | 2 | 2 | 3 | 4 |

    --------------------------------------------------------------------------
    coin 1
      t = 1 .. 5   dp[t] = 0 + dp[t - 1] = 1       only ones
    --------------------------------------------------------------------------
    coin 2
      t = 2        1 + dp[0] = 2       1+1, 2
      t = 3        1 + dp[1] = 2       1+1+1, 2+1
      t = 4        1 + dp[2] = 3       1+1+1+1, 2+1+1, 2+2
      t = 5        1 + dp[3] = 3       1+1+1+1+1, 2+1+1+1, 2+2+1
    --------------------------------------------------------------------------
    coin 5
      t = 5        3 + dp[0] = 4       and 5
    --------------------------------------------------------------------------
    RETURN dp[5] = 4
*/
