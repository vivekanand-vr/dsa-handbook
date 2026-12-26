#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 312) n balloons stand in a row, nums[i] is the number on balloon
//    i. Bursting balloon i gives nums[left] * nums[i] * nums[right] coins, where
//    left and right are its neighbours at that moment; outside the row the number
//    is 1. Return the most coins you can get by bursting all balloons.
//
// Example:
//   nums = [3, 1, 5, 8]   ->  167   (1, 5, 3, 8: 15 + 120 + 24 + 8)
//   nums = [1, 5]         ->  10

/*
    Approach: choose the balloon that bursts LAST

    - Choosing the first balloon does not split the problem: after it is gone, its
      left and right neighbours become neighbours of each other, so the two sides
      depend on each other.
    - Choosing the LAST one does. Take the balloons strictly between the borders l
      and r, and let k be the last of them to burst. Until then k stands, so the
      balloons left of k only see the borders l and k, and those right of k only see
      k and r: two independent problems. When k bursts, everything else between l
      and r is gone, so its neighbours are exactly l and r:
          coins(l, r) = max over l < k < r of
                        coins(l, k) + a[l] * a[k] * a[r] + coins(k, r)
    - a is nums with a 1 added at each end; those two are never burst.
    - No balloon in between (r = l + 1): 0.

      1. Memoization (top-down)
      2. Tabulation (bottom-up): l from high to low, r from low to high

    Algorithm Steps (tabulation)
    ----------------
    1. a = 1, nums, 1.
    2. For l from high to low, for r = l + 2 .. n + 1: dp[l][r] = the maximum over
       all k of the formula above.
    3. Return dp[0][n + 1].

    Time Complexity:  O(n^3) for both - n^2 intervals, n choices of k each
    Space Complexity: memoization O(n^2) - the table + recursion stack
                      tabulation  O(n^2) - the table
*/

// 1. Memoization: burst everything strictly between l and r
int coins(int l, int r, vector<int>& a, vector<vector<int>>& dp) {
  if (r - l == 1) return 0;
  if (dp[l][r] != -1) return dp[l][r];
  int best = 0;
  for (int k = l + 1; k < r; ++k)  // k bursts last: its neighbours are then l and r
    best = max(best, coins(l, k, a, dp) + a[l] * a[k] * a[r] + coins(k, r, a, dp));
  return dp[l][r] = best;
}

vector<int> withBorders(vector<int> nums) {
  nums.insert(nums.begin(), 1);
  nums.push_back(1);
  return nums;
}

int maxCoinsMemo(vector<int>& nums) {
  vector<int> a = withBorders(nums);
  int m = a.size();
  vector<vector<int>> dp(m, vector<int>(m, -1));
  return coins(0, m - 1, a, dp);
}

// 2. Tabulation
int maxCoins(vector<int>& nums) {
  vector<int> a = withBorders(nums);
  int m = a.size();
  vector<vector<int>> dp(m, vector<int>(m, 0));
  for (int l = m - 2; l >= 0; --l)
    for (int r = l + 2; r < m; ++r)
      for (int k = l + 1; k < r; ++k)
        dp[l][r] = max(dp[l][r], dp[l][k] + a[l] * a[k] * a[r] + dp[k][r]);
  return dp[0][m - 1];
}

int main() {
  vector<vector<int>> tests = {{3, 1, 5, 8}, {1, 5}, {3, 1, 5}};
  for (auto& nums : tests) cout << "memo = " << maxCoinsMemo(nums) << ", tab = " << maxCoins(nums) << endl;
  // 167, 10, 35 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [3, 1, 5]   (answer = 35)
    ==========================================================================

      index:   0  1  2  3  4
      a:       1  3  1  5  1          0 and 4 are the added borders

    (l,r) means: burst everything strictly between l and r.

    --------------------------------------------------------------------------
    One balloon in between
      (0,2)        k = 1: 1 * 3 * 1 = 3
      (1,3)        k = 2: 3 * 1 * 5 = 15
      (2,4)        k = 3: 1 * 5 * 1 = 5
    --------------------------------------------------------------------------
    Two balloons in between
      (0,3)        k = 1 last: 0 + 1 * 3 * 5 + (1,3) = 15 + 15 = 30
                   k = 2 last: (0,2) + 1 * 1 * 5 + 0 = 3 + 5 = 8
                   -> 30
      (1,4)        k = 2 last: 0 + 3 * 1 * 1 + (2,4) = 3 + 5 = 8
                   k = 3 last: (1,3) + 3 * 5 * 1 + 0 = 15 + 15 = 30
                   -> 30
    --------------------------------------------------------------------------
    All three: (0,4)
      k = 1 last   0 + 1 * 3 * 1 + (1,4) = 3 + 30 = 33
      k = 2 last   (0,2) + 1 * 1 * 1 + (2,4) = 3 + 1 + 5 = 9
      k = 3 last   (0,3) + 1 * 5 * 1 + 0 = 30 + 5 = 35
      -> 35
    --------------------------------------------------------------------------
    RETURN 35

    Reading the choices back: 5 is last, before it 3 is the last on its left, so
    1 bursts first: 3*1*5 + 1*3*5 + 1*5*1 = 15 + 15 + 5 = 35.
*/
