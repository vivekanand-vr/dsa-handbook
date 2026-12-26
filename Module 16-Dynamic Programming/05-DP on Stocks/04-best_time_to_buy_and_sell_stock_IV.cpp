#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 188) prices[i] is the price of a stock on day i. Return the
//    largest profit with at most k transactions (a buy and a later sell each).
//    You can hold at most one stock at a time.
//
// Example:
//   k = 2, prices = [2, 4, 1]            ->  2   (2 -> 4)
//   k = 2, prices = [3, 2, 6, 5, 0, 3]   ->  7   (2 -> 6 and 0 -> 3)

/*
    Approach: the state of version III with k instead of 2

    - The state (day, hold, left) and its recurrence from
      03-best_time_to_buy_and_sell_stock_III.cpp do not depend on the number 2, so
      only the size of the last dimension changes.
    - Selling uses up a transaction: from "holding, left" we go to "not holding,
      left - 1".
    - Space optimized: instead of the four variables buy1, sell1, buy2, sell2 use
      two arrays: buy[t] / sell[t] = the most money after the t-th purchase /
      sale. sell[0] = 0 means "nothing sold yet".

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: two arrays of length k + 1

    Algorithm Steps (space optimized)
    ----------------
    1. buy[t] = minus infinite, sell[t] = 0.
    2. For each price, for t = 1 .. k:
         buy[t] = max(buy[t], sell[t - 1] - price)
         sell[t] = max(sell[t], buy[t] + price)
    3. Return sell[k].

    Time Complexity:  O(n * k) for all three - 2 * k states per day
    Space Complexity: memoization O(n * k) - the table + recursion stack
                      tabulation  O(n * k) - the table
                      optimized   O(k) - two arrays
*/

// 1. Memoization
int best(int day, int hold, int left, vector<int>& prices, vector<vector<vector<int>>>& dp) {
  if (day == (int)prices.size() || left == 0) return 0;
  if (dp[day][hold][left] != -1) return dp[day][hold][left];
  int wait = best(day + 1, hold, left, prices, dp);
  int act = hold ? prices[day] + best(day + 1, 0, left - 1, prices, dp)
                 : -prices[day] + best(day + 1, 1, left, prices, dp);
  return dp[day][hold][left] = max(wait, act);
}

int maxProfitMemo(int k, vector<int>& prices) {
  vector<vector<vector<int>>> dp(prices.size(), vector<vector<int>>(2, vector<int>(k + 1, -1)));
  return best(0, 0, k, prices, dp);
}

// 2. Tabulation
int maxProfitTab(int k, vector<int>& prices) {
  int n = prices.size();
  vector<vector<vector<int>>> dp(n + 1, vector<vector<int>>(2, vector<int>(k + 1, 0)));
  for (int day = n - 1; day >= 0; --day)
    for (int left = 1; left <= k; ++left) {
      dp[day][0][left] = max(-prices[day] + dp[day + 1][1][left], dp[day + 1][0][left]);
      dp[day][1][left] = max(prices[day] + dp[day + 1][0][left - 1], dp[day + 1][1][left]);
    }
  return dp[0][0][k];
}

// 3. Space optimized
int maxProfit(int k, vector<int>& prices) {
  vector<int> buy(k + 1, INT_MIN), sell(k + 1, 0);
  for (int price : prices)
    for (int t = 1; t <= k; ++t) {
      buy[t] = max(buy[t], sell[t - 1] - price);
      sell[t] = max(sell[t], buy[t] + price);
    }
  return sell[k];
}

int main() {
  vector<pair<int, vector<int>>> tests = {{2, {2, 4, 1}}, {2, {3, 2, 6, 5, 0, 3}}, {1, {3, 2, 6, 5, 0, 3}}};
  for (auto& [k, prices] : tests)
    cout << "k = " << k << ": memo = " << maxProfitMemo(k, prices) << ", tab = " << maxProfitTab(k, prices)
         << ", optimized = " << maxProfit(k, prices) << endl;
  // 2, 7, 4 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: k = 2, prices = [3, 2, 6, 5, 0, 3]   (answer = 7)
    ==========================================================================

      | day | price | buy[1] | sell[1] | buy[2] | sell[2] |
      |-----|-------|--------|---------|--------|---------|
      | -   | -     | -inf   | 0       | -inf   | 0       |
      | 0   | 3     | -3     | 0       | -3     | 0       |
      | 1   | 2     | -2     | 0       | -2     | 0       |
      | 2   | 6     | -2     | 4       | -2     | 4       |
      | 3   | 5     | -2     | 4       | -1     | 4       |
      | 4   | 0     | 0      | 4       | 4      | 4       |
      | 5   | 3     | 0      | 4       | 4      | 7       |

    --------------------------------------------------------------------------
    day 1: price 2
      buy[1]       max(-3, 0 - 2) = -2     cheaper than 3
    --------------------------------------------------------------------------
    day 2: price 6
      sell[1]      max(0, -2 + 6) = 4      2 -> 6
    --------------------------------------------------------------------------
    day 3: price 5
      buy[2]       max(-2, 4 - 5) = -1     buy again with the 4 earned
    --------------------------------------------------------------------------
    day 4: price 0
      buy[1]       max(-2, 0) = 0
      buy[2]       max(-1, 4 - 0) = 4      much better: buy at 0
    --------------------------------------------------------------------------
    day 5: price 3
      sell[2]      max(4, 4 + 3) = 7       0 -> 3 on top of the 4
    --------------------------------------------------------------------------
    RETURN sell[2] = 7
*/
