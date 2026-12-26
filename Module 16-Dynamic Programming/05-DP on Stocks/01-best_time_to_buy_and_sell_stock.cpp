#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 121) prices[i] is the price of a stock on day i. Buy on one day
//    and sell on a later day, at most once. Return the largest profit, or 0 if
//    no profit is possible.
//
// Example:
//   prices = [7, 1, 5, 3, 6, 4]   ->  5   (buy at 1, sell at 6)
//   prices = [7, 6, 4, 3, 1]      ->  0

/*
    Approach: for each selling day, the cheapest day before it

    - If we sell on day i, the best day to buy is the one with the lowest price
      among the days 0 .. i - 1. So for each day the best profit is
      prices[i] - (lowest price so far); the answer is the largest of these.
    - The lowest price does not have to be searched again each day: it is the
      minimum of yesterday's lowest price and yesterday's price. Remembering this
      one value is the "DP": an answer for a prefix, extended by one day.
    - Taking the overall lowest and the overall highest price is wrong: the
      highest may come before the lowest.
    - The other problems of this folder allow more transactions, and there the
      state becomes (day, holding a stock or not, ...).

    Algorithm Steps
    ----------------
    1. lowest = prices[0], profit = 0.
    2. For each later day: profit = max(profit, price - lowest), then
       lowest = min(lowest, price).
    3. Return profit.

    Time Complexity: O(n) - one pass
    Space Complexity: O(1) - two variables
*/
int maxProfit(vector<int>& prices) {
  int lowest = prices[0], profit = 0;
  for (int i = 1; i < (int)prices.size(); ++i) {
    profit = max(profit, prices[i] - lowest);  // sell today
    lowest = min(lowest, prices[i]);           // or buy today, for a later day
  }
  return profit;
}

int main() {
  vector<vector<int>> tests = {{7, 1, 5, 3, 6, 4}, {7, 6, 4, 3, 1}};
  for (auto& prices : tests) cout << "profit: " << maxProfit(prices) << endl;
  // 5, 0
  return 0;
}

/*
    ==========================================================================
    DRY RUN: prices = [7, 1, 5, 3, 6, 4]   (answer = 5)
    ==========================================================================

    Initial state: lowest = 7, profit = 0

    --------------------------------------------------------------------------
    day 1: price 1
      sell today   1 - 7 = -6             profit = 0
      lowest       min(7, 1) = 1
    --------------------------------------------------------------------------
    day 2: price 5
      sell today   5 - 1 = 4              profit = 4
      lowest       1
    --------------------------------------------------------------------------
    day 3: price 3
      sell today   3 - 1 = 2              profit = 4
      lowest       1
    --------------------------------------------------------------------------
    day 4: price 6
      sell today   6 - 1 = 5              profit = 5
      lowest       1
    --------------------------------------------------------------------------
    day 5: price 4
      sell today   4 - 1 = 3              profit = 5
      lowest       1
    --------------------------------------------------------------------------
    RETURN 5

    The highest price, 7, is on day 0 and can not be used: nothing can be bought
    before it.
*/
