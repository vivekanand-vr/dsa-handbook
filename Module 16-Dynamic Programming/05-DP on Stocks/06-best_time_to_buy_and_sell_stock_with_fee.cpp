#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 714) prices[i] is the price of a stock on day i. You may make as
//    many transactions as you like, holding at most one stock at a time, but
//    each transaction costs a fee (paid once per buy + sell). Return the largest
//    profit.
//
// Example:
//   prices = [1, 3, 2, 8, 4, 9], fee = 2   ->  8   ((8 - 1 - 2) + (9 - 4 - 2))
//   prices = [1, 3, 7, 5, 10, 3], fee = 3  ->  6   (10 - 1 - 3)

/*
    Approach: pay the fee when selling

    - The recurrence is the one of 02-best_time_to_buy_and_sell_stock_II.cpp; the
      only difference is that selling brings price - fee instead of price.
        not holding:  max(-price + best(day + 1, 1), best(day + 1, 0))
        holding:      max(price - fee + best(day + 1, 0), best(day + 1, 1))
    - Taking every small rise is no longer good: each one costs a fee. The DP
      decides by itself when it is better to keep the stock through a small dip.
    - Why pay at the sale and not at the purchase: both give the same result, but
      going forwards an initial "hold = -infinite" minus a fee could overflow.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: next day's two values

    Algorithm Steps (space optimized)
    ----------------
    1. free = 0, hold = 0 (after the last day).
    2. For each day from the last to the first:
         newFree = max(-price + hold, free),
         newHold = max(price - fee + free, hold).
    3. Return free.

    Time Complexity:  O(n) for all three - 2 states per day
    Space Complexity: memoization O(n) - the table + recursion stack
                      tabulation  O(n) - the table
                      optimized   O(1) - two values
*/

// 1. Memoization
int best(int day, int hold, int fee, vector<int>& prices, vector<vector<int>>& dp) {
  if (day == (int)prices.size()) return 0;
  if (dp[day][hold] != -1) return dp[day][hold];
  int wait = best(day + 1, hold, fee, prices, dp);
  int act = hold ? prices[day] - fee + best(day + 1, 0, fee, prices, dp)
                 : -prices[day] + best(day + 1, 1, fee, prices, dp);
  return dp[day][hold] = max(wait, act);
}

int maxProfitMemo(vector<int>& prices, int fee) {
  vector<vector<int>> dp(prices.size(), vector<int>(2, -1));
  return best(0, 0, fee, prices, dp);
}

// 2. Tabulation
int maxProfitTab(vector<int>& prices, int fee) {
  int n = prices.size();
  vector<vector<int>> dp(n + 1, vector<int>(2, 0));
  for (int day = n - 1; day >= 0; --day) {
    dp[day][0] = max(-prices[day] + dp[day + 1][1], dp[day + 1][0]);
    dp[day][1] = max(prices[day] - fee + dp[day + 1][0], dp[day + 1][1]);
  }
  return dp[0][0];
}

// 3. Space optimized
int maxProfit(vector<int>& prices, int fee) {
  int free = 0, hold = 0;
  for (int day = (int)prices.size() - 1; day >= 0; --day) {
    int newFree = max(-prices[day] + hold, free);
    int newHold = max(prices[day] - fee + free, hold);
    free = newFree;
    hold = newHold;
  }
  return free;
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{1, 3, 2, 8, 4, 9}, 2}, {{1, 3, 7, 5, 10, 3}, 3}};
  for (auto& [prices, fee] : tests)
    cout << "fee = " << fee << ": memo = " << maxProfitMemo(prices, fee) << ", tab = " << maxProfitTab(prices, fee)
         << ", optimized = " << maxProfit(prices, fee) << endl;
  // 8, 6 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: prices = [1, 3, 2, 8, 4, 9], fee = 2   (answer = 8)
    ==========================================================================

    Initial state (after day 5): free = 0, hold = 0

    --------------------------------------------------------------------------
    day 5: price 9
      free         max(-9 + 0, 0) = 0
      hold         max(9 - 2 + 0, 0) = 7
    --------------------------------------------------------------------------
    day 4: price 4
      free         max(-4 + 7, 0) = 3          4 -> 9 minus the fee
      hold         max(4 - 2 + 0, 7) = 7
    --------------------------------------------------------------------------
    day 3: price 8
      free         max(-8 + 7, 3) = 3
      hold         max(8 - 2 + 3, 7) = 9       sell at 8, buy again at 4
    --------------------------------------------------------------------------
    day 2: price 2
      free         max(-2 + 9, 3) = 7
      hold         max(2 - 2 + 3, 9) = 9
    --------------------------------------------------------------------------
    day 1: price 3
      free         max(-3 + 9, 7) = 7
      hold         max(3 - 2 + 7, 9) = 9       selling at 3 gives only 8
    --------------------------------------------------------------------------
    day 0: price 1
      free         max(-1 + 9, 7) = 8          buy at 1
      hold         max(1 - 2 + 7, 9) = 9
    --------------------------------------------------------------------------
    RETURN free = 8

    Day 1 shows the effect of the fee: 1 -> 3 and 2 -> 8 rise by 8 in total but
    cost two fees (4), while holding from 1 to 8 rises by 7 with one fee (5).
*/
