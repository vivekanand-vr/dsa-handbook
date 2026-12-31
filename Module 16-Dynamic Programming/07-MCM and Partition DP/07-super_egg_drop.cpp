#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 887) You have k identical eggs and a building with n floors. An
//    egg breaks if it is dropped from above some unknown floor f (0 <= f <= n)
//    and survives otherwise. A broken egg is gone, a whole one can be used
//    again. Return the smallest number of moves that always finds f.
//
// Example:
//   k = 1, n = 2   ->  2
//   k = 2, n = 6   ->  3
//   k = 3, n = 14  ->  4

/*
    Approach: how many floors can m moves cover?

    - Direct recursion: drop from floor x. If the egg breaks, x - 1 floors below
      remain with k - 1 eggs, otherwise n - x floors above remain with k eggs.
      The worst of the two counts, and we pick the best x:
          moves(k, n) = 1 + min over x of max(moves(k-1, x-1), moves(k, n-x)).
    - The first part grows with x and the second one shrinks, so the best x is
      where they cross. Binary search finds it.
    - Now turn the question around. Let reach(m, k) = the largest number of
      floors that m moves and k eggs can always decide. The first drop decides
      its own floor, plus reach(m-1, k-1) floors below if the egg breaks, plus
      reach(m-1, k) floors above if it does not:
          reach(m, k) = reach(m-1, k-1) + reach(m-1, k) + 1.
      The answer is the first m with reach(m, k) >= n. There is no x to try.
    - Binary search over the floors alone is wrong with few eggs. With one egg
      the only safe way is floor by floor from the bottom.

      1. Memoization: moves(k, n) with a binary search for x
      2. Tabulation: reach[m][j]
      3. Space optimized: one row, updated from the right

    Algorithm Steps (space optimized)
    ----------------
    1. reach[j] = 0 for all j, m = 0.
    2. While reach[k] < n: ++m, and for j from k down to 1:
         reach[j] = reach[j] + reach[j - 1] + 1.
    3. Return m.

    Time Complexity:  memoization O(k * n * log n), tabulation and space
                      optimized O(k * m), where m <= n is the answer
    Space Complexity: memoization O(k * n), tabulation O(k * m),
                      space optimized O(k)
*/

// 1. Memoization: fewest moves for k eggs and n floors
int moves(int k, int n, vector<vector<int>>& dp) {
  if (n == 0 || k == 1) return n;
  if (dp[k][n] != -1) return dp[k][n];
  int lo = 1, hi = n, best = n;
  while (lo <= hi) {
    int x = lo + (hi - lo) / 2;
    int breaks = moves(k - 1, x - 1, dp), survives = moves(k, n - x, dp);
    best = min(best, 1 + max(breaks, survives));
    if (breaks < survives) lo = x + 1;
    else hi = x - 1;
  }
  return dp[k][n] = best;
}

int eggDropMemo(int k, int n) {
  vector<vector<int>> dp(k + 1, vector<int>(n + 1, -1));
  return moves(k, n, dp);
}

// 2. Tabulation: reach[m][j] = floors that m moves and j eggs can decide
int eggDropTab(int k, int n) {
  vector<vector<int>> reach(1, vector<int>(k + 1, 0));
  while (reach.back()[k] < n) {
    vector<int> row(k + 1, 0);
    for (int j = 1; j <= k; ++j) row[j] = reach.back()[j - 1] + reach.back()[j] + 1;
    reach.push_back(row);
  }
  return reach.size() - 1;
}

// 3. Space optimized: a row needs only the row before it
int superEggDrop(int k, int n) {
  vector<int> reach(k + 1, 0);
  int m = 0;
  while (reach[k] < n) {
    ++m;
    for (int j = k; j >= 1; --j) reach[j] += reach[j - 1] + 1;  // reach[j - 1] is still the old one
  }
  return m;
}

int main() {
  vector<pair<int, int>> tests = {{1, 2}, {2, 6}, {3, 14}, {2, 100}};
  for (auto& [k, n] : tests)
    cout << "memo = " << eggDropMemo(k, n) << ", tab = " << eggDropTab(k, n) << ", space = " << superEggDrop(k, n) << endl;
  // 2, 3, 4, 14 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: k = 2, n = 6   (space optimized, answer = 3)
    ==========================================================================

    Tracked state:
      m        - moves so far
      reach[j] - floors that m moves and j eggs can decide

    Initial state: m = 0, reach = [0, 0, 0]

    --------------------------------------------------------------------------
    m = 1     reach[2] = 0 + 0 + 1 = 1
              reach[1] = 0 + 0 + 1 = 1       reach = [0, 1, 1], 1 < 6
    --------------------------------------------------------------------------
    m = 2     reach[2] = 1 + 1 + 1 = 3
              reach[1] = 1 + 0 + 1 = 2       reach = [0, 2, 3], 3 < 6
    --------------------------------------------------------------------------
    m = 3     reach[2] = 3 + 2 + 1 = 6
              reach[1] = 2 + 0 + 1 = 3       reach = [0, 3, 6], 6 >= 6 -> stop
    --------------------------------------------------------------------------
    RETURN 3

    What the plan looks like: 2 moves with 1 egg cover 2 floors, so the first
    drop is from floor 3. If it breaks, try floors 1 and 2 in order. If not,
    drop from floor 5, then from 4 or 6.
*/
