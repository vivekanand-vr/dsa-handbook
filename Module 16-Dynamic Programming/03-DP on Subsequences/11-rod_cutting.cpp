#include <bits/stdc++.h>
using namespace std;

// Q: A rod has the length n. price[i] is what a piece of length i + 1 sells
//    for. Cut the rod into pieces (or leave it whole) so that the total price
//    is as large as possible, and return that total.
//
// Example:
//   price = [2, 5, 7, 8, 10]           ->  12   (n = 5: lengths 2 + 3)
//   price = [1, 5, 8, 9, 10, 17, 17, 20]   ->  22   (n = 8: lengths 2 + 6)
//   price = [3]                        ->  3

/*
    Approach: an unbounded knapsack in disguise

    - Do not think about where to cut, but about which pieces to collect: the
      pieces have lengths 1 .. n, each length can be used any number of times,
      and they must add up to n. That is 10-unbounded_knapsack.cpp with weight =
      length, value = price and capacity = n.
    - The rod has to be used up completely, but that needs no extra rule: the
      length 1 always exists, so any rest can be filled (prices are not
      negative).
    - Trying every set of cut positions costs O(2^(n - 1)).

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row, lengths from low to high, so a piece length
         can be used again.

    Algorithm Steps (space optimized)
    ----------------
    1. dp[0] = 0 (nothing left to sell), all others 0.
    2. For each piece length len = 1 .. n, for rod = len .. n:
         dp[rod] = max(dp[rod], price[len - 1] + dp[rod - len]).
    3. Return dp[n].

    Time Complexity:  O(n^2) for all three - n piece lengths, n rod lengths
    Space Complexity: memoization O(n^2) - the table + recursion stack
                      tabulation  O(n^2) - the table
                      optimized   O(n) - one row
*/

// 1. Memoization: pieces of length 1 .. len, a rest of length rod
int best(int len, int rod, vector<int>& price, vector<vector<int>>& dp) {
  if (len == 0 || rod == 0) return 0;
  if (dp[len][rod] != -1) return dp[len][rod];
  int ans = best(len - 1, rod, price, dp);
  if (len <= rod) ans = max(ans, price[len - 1] + best(len, rod - len, price, dp));  // same length again
  return dp[len][rod] = ans;
}

int cutRodMemo(vector<int>& price) {
  int n = price.size();
  vector<vector<int>> dp(n + 1, vector<int>(n + 1, -1));
  return best(n, n, price, dp);
}

// 2. Tabulation
int cutRodTab(vector<int>& price) {
  int n = price.size();
  vector<vector<int>> dp(n + 1, vector<int>(n + 1, 0));
  for (int len = 1; len <= n; ++len)
    for (int rod = 1; rod <= n; ++rod) {
      dp[len][rod] = dp[len - 1][rod];
      if (len <= rod) dp[len][rod] = max(dp[len][rod], price[len - 1] + dp[len][rod - len]);
    }
  return dp[n][n];
}

// 3. Space optimized
int cutRod(vector<int>& price) {
  int n = price.size();
  vector<int> dp(n + 1, 0);
  for (int len = 1; len <= n; ++len)
    for (int rod = len; rod <= n; ++rod) dp[rod] = max(dp[rod], price[len - 1] + dp[rod - len]);
  return dp[n];
}

int main() {
  vector<vector<int>> tests = {{2, 5, 7, 8, 10}, {1, 5, 8, 9, 10, 17, 17, 20}, {3}};
  for (auto& price : tests)
    cout << "n = " << price.size() << ": memo = " << cutRodMemo(price) << ", tab = " << cutRodTab(price)
         << ", optimized = " << cutRod(price) << endl;
  // 12, 22, 3 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: price = [2, 5, 7, 8, 10]   (n = 5, answer = 12)
    ==========================================================================

      | piece         | rod 0 | rod 1 | rod 2 | rod 3 | rod 4 | rod 5 |
      |---------------|-------|-------|-------|-------|-------|-------|
      | none          | 0     | 0     | 0     | 0     | 0     | 0     |
      | len 1, 2      | 0     | 2     | 4     | 6     | 8     | 10    |
      | len 2, 5      | 0     | 2     | 5     | 7     | 10    | 12    |
      | len 3, 7      | 0     | 2     | 5     | 7     | 10    | 12    |
      | len 4, 8      | 0     | 2     | 5     | 7     | 10    | 12    |
      | len 5, 10     | 0     | 2     | 5     | 7     | 10    | 12    |

    --------------------------------------------------------------------------
    len 1, price 2
      rod = 1 .. 5   2 + dp[rod - 1]: only pieces of length 1
    --------------------------------------------------------------------------
    len 2, price 5
      rod 2        max(4, 5 + dp[0]) = 5
      rod 3        max(6, 5 + dp[1]) = 7
      rod 4        max(8, 5 + dp[2]) = 10       2 + 2
      rod 5        max(10, 5 + dp[3]) = 12      2 + 2 + 1
    --------------------------------------------------------------------------
    len 3, price 7
      rod 3        max(7, 7 + dp[0]) = 7
      rod 4        max(10, 7 + dp[1]) = 10
      rod 5        max(12, 7 + dp[2]) = 12      3 + 2, equally good
    --------------------------------------------------------------------------
    len 4, price 8, and len 5, price 10
      rod 4, 5     8 + 0, 8 + 2 and 10 + 0 improve nothing
    --------------------------------------------------------------------------
    RETURN dp[5] = 12

    Selling the rod whole would give only 10.
*/
