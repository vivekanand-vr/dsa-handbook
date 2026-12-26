#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 123) prices[i] is the price of a stock on day i. Return the
//    largest profit with at most TWO transactions (a buy and a later sell each).
//    You can hold at most one stock at a time.
//
// Example:
//   prices = [3, 3, 5, 0, 0, 3, 1, 4]   ->  6   (0 -> 3 and 1 -> 4)
//   prices = [1, 2, 3, 4, 5]            ->  4   (one transaction is enough)
//   prices = [7, 6, 4, 3, 1]            ->  0

/*
    Approach: add "transactions left" to the state

    - The recurrence is the one of 02-best_time_to_buy_and_sell_stock_II.cpp. What
      we may do now also depends on how many transactions are left, so the state
      is (day, hold, left). A transaction is used up when SELLING:
        not holding:  max(-price + best(day + 1, 1, left), best(day + 1, 0, left))
        holding:      max(+price + best(day + 1, 0, left - 1),
                          best(day + 1, 1, left))
      left = 0 gives 0, and so does the end of the array.
    - Taking the two best single transactions greedily does not work: they may
      overlap, and splitting one long rise into two can be better.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: at most two transactions are only four numbers, going
         through the days forwards:
           buy1   the most money after the first purchase      (starts at -inf)
           sell1  the most money after the first sale
           buy2   the most money after the second purchase
           sell2  the most money after the second sale

    Algorithm Steps (space optimized)
    ----------------
    1. buy1 = buy2 = minus infinite, sell1 = sell2 = 0.
    2. For each price: buy1 = max(buy1, -price); sell1 = max(sell1, buy1 + price);
       buy2 = max(buy2, sell1 - price); sell2 = max(sell2, buy2 + price).
    3. Return sell2.

    Time Complexity:  O(n) for all three - 2 * 2 states per day
    Space Complexity: memoization O(n) - the table + recursion stack
                      tabulation  O(n) - the table
                      optimized   O(1) - four values
*/

// 1. Memoization
int best(int day, int hold, int left, vector<int>& prices, vector<vector<vector<int>>>& dp) {
  if (day == (int)prices.size() || left == 0) return 0;
  if (dp[day][hold][left] != -1) return dp[day][hold][left];
  int wait = best(day + 1, hold, left, prices, dp);
  int act = hold ? prices[day] + best(day + 1, 0, left - 1, prices, dp)  // selling ends a transaction
                 : -prices[day] + best(day + 1, 1, left, prices, dp);
  return dp[day][hold][left] = max(wait, act);
}

int maxProfitMemo(vector<int>& prices) {
  vector<vector<vector<int>>> dp(prices.size(), vector<vector<int>>(2, vector<int>(3, -1)));
  return best(0, 0, 2, prices, dp);
}

// 2. Tabulation
int maxProfitTab(vector<int>& prices) {
  int n = prices.size();
  vector<vector<vector<int>>> dp(n + 1, vector<vector<int>>(2, vector<int>(3, 0)));
  for (int day = n - 1; day >= 0; --day)
    for (int left = 1; left <= 2; ++left) {
      dp[day][0][left] = max(-prices[day] + dp[day + 1][1][left], dp[day + 1][0][left]);
      dp[day][1][left] = max(prices[day] + dp[day + 1][0][left - 1], dp[day + 1][1][left]);
    }
  return dp[0][0][2];
}

// 3. Space optimized
int maxProfit(vector<int>& prices) {
  int buy1 = INT_MIN, sell1 = 0, buy2 = INT_MIN, sell2 = 0;
  for (int price : prices) {
    buy1 = max(buy1, -price);
    sell1 = max(sell1, buy1 + price);
    buy2 = max(buy2, sell1 - price);  // the first profit pays for the second stock
    sell2 = max(sell2, buy2 + price);
  }
  return sell2;
}

int main() {
  vector<vector<int>> tests = {{3, 3, 5, 0, 0, 3, 1, 4}, {1, 2, 3, 4, 5}, {7, 6, 4, 3, 1}};
  for (auto& prices : tests)
    cout << "memo = " << maxProfitMemo(prices) << ", tab = " << maxProfitTab(prices)
         << ", optimized = " << maxProfit(prices) << endl;
  // 6, 4, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: prices = [3, 3, 5, 0, 0, 3, 1, 4]   (answer = 6)
    ==========================================================================

      | day | price | buy1 | sell1 | buy2 | sell2 |
      |-----|-------|------|-------|------|-------|
      | -   | -     | -inf | 0     | -inf | 0     |
      | 0   | 3     | -3   | 0     | -3   | 0     |
      | 1   | 3     | -3   | 0     | -3   | 0     |
      | 2   | 5     | -3   | 2     | -3   | 2     |
      | 3   | 0     | 0    | 2     | 2    | 2     |
      | 4   | 0     | 0    | 2     | 2    | 2     |
      | 5   | 3     | 0    | 3     | 2    | 5     |
      | 6   | 1     | 0    | 3     | 2    | 5     |
      | 7   | 4     | 0    | 4     | 2    | 6     |

    --------------------------------------------------------------------------
    day 2: price 5
      sell1        -3 + 5 = 2              3 -> 5
      buy2         max(-3, 2 - 5) = -3
    --------------------------------------------------------------------------
    day 3: price 0
      buy1         max(-3, 0) = 0          a cheaper first purchase
      buy2         max(-3, 2 - 0) = 2      keep the 2 and buy for 0
    --------------------------------------------------------------------------
    day 5: price 3
      sell1        max(2, 0 + 3) = 3       0 -> 3
      sell2        max(2, 2 + 3) = 5       3 -> 5 and 0 -> 3
    --------------------------------------------------------------------------
    day 6: price 1
      buy2         max(2, 3 - 1) = 2       now equally good: 0 -> 3, buy at 1
    --------------------------------------------------------------------------
    day 7: price 4
      sell2        max(5, 2 + 4) = 6
    --------------------------------------------------------------------------
    RETURN sell2 = 6

    Two plans give 6: 3 -> 5 and 0 -> 4, or 0 -> 3 and 1 -> 4.
*/
