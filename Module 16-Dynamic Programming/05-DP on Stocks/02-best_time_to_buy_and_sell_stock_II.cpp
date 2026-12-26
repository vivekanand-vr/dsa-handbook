#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 122) prices[i] is the price of a stock on day i. You may buy and
//    sell as often as you like, but hold at most one stock at a time (selling
//    and buying again on the same day is allowed). Return the largest profit.
//
// Example:
//   prices = [7, 1, 5, 3, 6, 4]   ->  7   (1 -> 5 and 3 -> 6)
//   prices = [1, 2, 3, 4, 5]      ->  4   (1 -> 5)
//   prices = [7, 6, 4, 3, 1]      ->  0

/*
    Approach: state (day, holding a stock or not)

    - What we may do on a day depends only on whether we hold a stock. Let
      best(day, hold) = the largest profit from this day to the end:
        not holding:  max(buy:  -price + best(day + 1, 1),
                          wait:          best(day + 1, 0))
        holding:      max(sell: +price + best(day + 1, 0),
                          wait:          best(day + 1, 1))
      After the last day: 0. A stock that is still held is worth nothing, so the
      max avoids that by itself.
    - Counting the money on each step (minus when buying, plus when selling) means
      the buying price does not have to be part of the state.
    - All the other stock problems in this folder are this recurrence with one
      small change.

      1. Memoization (top-down)
      2. Tabulation (bottom-up): from the last day to the first
      3. Space optimized: only the next day's two values
    - Shortcut for this version only: add up every rise prices[i] - prices[i-1] >
      0. A long rise equals the sum of its daily rises.

    Algorithm Steps (space optimized)
    ----------------
    1. free = 0, hold = 0 (after the last day).
    2. For each day from the last to the first:
         newFree = max(-price + hold, free), newHold = max(price + free, hold).
    3. Return free.

    Time Complexity:  O(n) for all three - 2 states per day
    Space Complexity: memoization O(n) - the table + recursion stack
                      tabulation  O(n) - the table
                      optimized   O(1) - two values
*/

// 1. Memoization (-1 = not computed; every value is >= 0)
int best(int day, int hold, vector<int>& prices, vector<vector<int>>& dp) {
  if (day == (int)prices.size()) return 0;
  if (dp[day][hold] != -1) return dp[day][hold];
  int wait = best(day + 1, hold, prices, dp);
  int act = hold ? prices[day] + best(day + 1, 0, prices, dp)    // sell
                 : -prices[day] + best(day + 1, 1, prices, dp);  // buy
  return dp[day][hold] = max(wait, act);
}

int maxProfitMemo(vector<int>& prices) {
  vector<vector<int>> dp(prices.size(), vector<int>(2, -1));
  return best(0, 0, prices, dp);
}

// 2. Tabulation
int maxProfitTab(vector<int>& prices) {
  int n = prices.size();
  vector<vector<int>> dp(n + 1, vector<int>(2, 0));
  for (int day = n - 1; day >= 0; --day) {
    dp[day][0] = max(-prices[day] + dp[day + 1][1], dp[day + 1][0]);
    dp[day][1] = max(prices[day] + dp[day + 1][0], dp[day + 1][1]);
  }
  return dp[0][0];
}

// 3. Space optimized: free / hold = best profit from the next day on
int maxProfit(vector<int>& prices) {
  int free = 0, hold = 0;
  for (int day = (int)prices.size() - 1; day >= 0; --day) {
    int newFree = max(-prices[day] + hold, free);
    int newHold = max(prices[day] + free, hold);
    free = newFree;
    hold = newHold;
  }
  return free;
}

int main() {
  vector<vector<int>> tests = {{7, 1, 5, 3, 6, 4}, {1, 2, 3, 4, 5}, {7, 6, 4, 3, 1}};
  for (auto& prices : tests)
    cout << "memo = " << maxProfitMemo(prices) << ", tab = " << maxProfitTab(prices)
         << ", optimized = " << maxProfit(prices) << endl;
  // 7, 4, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: prices = [7, 1, 5, 3, 6, 4]   (answer = 7)
    ==========================================================================

    free = best profit from this day on without a stock, hold = with a stock.

    Initial state (after day 5): free = 0, hold = 0

    --------------------------------------------------------------------------
    day 5: price 4
      free         max(-4 + 0, 0) = 0
      hold         max(4 + 0, 0) = 4       sell at 4
    --------------------------------------------------------------------------
    day 4: price 6
      free         max(-6 + 4, 0) = 0
      hold         max(6 + 0, 4) = 6       better to sell at 6
    --------------------------------------------------------------------------
    day 3: price 3
      free         max(-3 + 6, 0) = 3      buy at 3
      hold         max(3 + 0, 6) = 6
    --------------------------------------------------------------------------
    day 2: price 5
      free         max(-5 + 6, 3) = 3
      hold         max(5 + 3, 6) = 8       sell at 5, buy again at 3
    --------------------------------------------------------------------------
    day 1: price 1
      free         max(-1 + 8, 3) = 7      buy at 1
      hold         max(1 + 3, 8) = 8
    --------------------------------------------------------------------------
    day 0: price 7
      free         max(-7 + 8, 7) = 7
      hold         max(7 + 7, 8) = 14
    --------------------------------------------------------------------------
    RETURN free = 7

    The shortcut agrees: the rises are 1 -> 5 (+4) and 3 -> 6 (+3), total 7.
*/
