#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 309) prices[i] is the price of a stock on day i. You may make as
//    many transactions as you like, holding at most one stock at a time, but
//    after selling you can not buy on the next day (one day of cooldown). Return
//    the largest profit.
//
// Example:
//   prices = [1, 2, 3, 0, 2]   ->  3   (buy, sell, cooldown, buy, sell)
//   prices = [1]               ->  0

/*
    Approach: after selling, continue two days later

    - The recurrence is the one of 02-best_time_to_buy_and_sell_stock_II.cpp with
      a single change: selling on a day means the next purchase is possible from
      day + 2 on.
        not holding:  max(-price + best(day + 1, 1), best(day + 1, 0))
        holding:      max(+price + best(day + 2, 0), best(day + 1, 1))
    - day + 2 can be past the end: treat every day >= n as 0.
    - The sum-of-rises shortcut does not work any more, since neighbouring rises
      can not always be combined.

      1. Memoization (top-down)
      2. Tabulation (bottom-up): two extra rows of zeros
      3. Space optimized: next day's two values, plus "free" of the day after
         that.

    Algorithm Steps (space optimized)
    ----------------
    1. free1 = hold1 = 0 (next day), free2 = 0 (the day after it).
    2. For each day from the last to the first:
         free = max(-price + hold1, free1), hold = max(price + free2, hold1);
         then shift: free2 = free1, free1 = free, hold1 = hold.
    3. Return free1.

    Time Complexity:  O(n) for all three - 2 states per day
    Space Complexity: memoization O(n) - the table + recursion stack
                      tabulation  O(n) - the table
                      optimized   O(1) - three values
*/

// 1. Memoization
int best(int day, int hold, vector<int>& prices, vector<vector<int>>& dp) {
  if (day >= (int)prices.size()) return 0;  // >= : selling jumps two days
  if (dp[day][hold] != -1) return dp[day][hold];
  int wait = best(day + 1, hold, prices, dp);
  int act = hold ? prices[day] + best(day + 2, 0, prices, dp)  // the next day is the cooldown
                 : -prices[day] + best(day + 1, 1, prices, dp);
  return dp[day][hold] = max(wait, act);
}

int maxProfitMemo(vector<int>& prices) {
  vector<vector<int>> dp(prices.size(), vector<int>(2, -1));
  return best(0, 0, prices, dp);
}

// 2. Tabulation
int maxProfitTab(vector<int>& prices) {
  int n = prices.size();
  vector<vector<int>> dp(n + 2, vector<int>(2, 0));
  for (int day = n - 1; day >= 0; --day) {
    dp[day][0] = max(-prices[day] + dp[day + 1][1], dp[day + 1][0]);
    dp[day][1] = max(prices[day] + dp[day + 2][0], dp[day + 1][1]);
  }
  return dp[0][0];
}

// 3. Space optimized: 1 = tomorrow, 2 = the day after tomorrow
int maxProfit(vector<int>& prices) {
  int free1 = 0, hold1 = 0, free2 = 0;
  for (int day = (int)prices.size() - 1; day >= 0; --day) {
    int free = max(-prices[day] + hold1, free1);
    int hold = max(prices[day] + free2, hold1);
    free2 = free1;
    free1 = free;
    hold1 = hold;
  }
  return free1;
}

int main() {
  vector<vector<int>> tests = {{1, 2, 3, 0, 2}, {1}, {6, 1, 3, 2, 4, 7}};
  for (auto& prices : tests)
    cout << "memo = " << maxProfitMemo(prices) << ", tab = " << maxProfitTab(prices)
         << ", optimized = " << maxProfit(prices) << endl;
  // 3, 0, 6 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: prices = [1, 2, 3, 0, 2]   (answer = 3)
    ==========================================================================

    Initial state (after day 4): free1 = 0, hold1 = 0, free2 = 0

    --------------------------------------------------------------------------
    day 4: price 2
      free         max(-2 + 0, 0) = 0
      hold         max(2 + 0, 0) = 2
    --------------------------------------------------------------------------
    day 3: price 0
      free         max(-0 + 2, 0) = 2      buy at 0, sell at 2
      hold         max(0 + 0, 2) = 2
    --------------------------------------------------------------------------
    day 2: price 3
      free         max(-3 + 2, 2) = 2
      hold         max(3 + 0, 2) = 3       sell at 3, but then day 3 is the
                                           cooldown: only free(4) = 0 is left
    --------------------------------------------------------------------------
    day 1: price 2
      free         max(-2 + 3, 2) = 2
      hold         max(2 + 2, 3) = 4       sell at 2, skip day 2, buy on day 3
    --------------------------------------------------------------------------
    day 0: price 1
      free         max(-1 + 4, 2) = 3      buy at 1
      hold         max(1 + 2, 4) = 4
    --------------------------------------------------------------------------
    RETURN 3   (1 -> 2, cooldown, 0 -> 2)

      | day | price | free | hold |
      |-----|-------|------|------|
      | 4   | 2     | 0    | 2    |
      | 3   | 0     | 2    | 2    |
      | 2   | 3     | 2    | 3    |
      | 1   | 2     | 2    | 4    |
      | 0   | 1     | 3    | 4    |

    Without the cooldown the answer would be 4 (1 -> 3 and 0 -> 2).
*/
