#include <bits/stdc++.h>
using namespace std;

// Q: Given an array arr of non-negative integers, split it into two subsets
//    (one may be empty) so that the absolute difference of their sums is as
//    small as possible. Return that difference.
//
// Example:
//   arr = [1, 6, 11, 5]   ->  1    ([1, 5, 6] = 12 and [11])
//   arr = [1, 2, 7]       ->  4    ([1, 2] = 3 and [7])
//   arr = [8, 6, 5]       ->  3    ([8] and [6, 5])

/*
    Approach: find all possible subset sums, then take the one nearest to half

    - If one subset has the sum s, the other one has total - s, and the
      difference is |total - 2s|. So the question is only which sums s are
      possible.
    - That is what the subset sum table already knows: after the last row,
      dp[t] is true for every t some subset can reach. One run answers all
      targets at once (01-subset_sum_equal_to_target.cpp).
    - One of the two sums is always <= total / 2, so it is enough to look at
      s = 0 .. total / 2 and to take the largest possible one.
    - This DP needs small non-negative sums. With negative or huge numbers and
      two parts of equal length, see 03-min_subset_sum_difference_II.cpp.

      1. Tabulation: dp[i][t] = can the first i numbers reach t?
      2. Space optimized: one row, t from high to low.

    Algorithm Steps (space optimized)
    ----------------
    1. half = total / 2. dp[0] = true.
    2. For each x, for t = half down to x: dp[t] |= dp[t - x].
    3. For s = half down to 0: at the first s with dp[s] true, return
       total - 2s.

    Time Complexity:  O(n * total) for both - each (index, sum) state once
    Space Complexity: tabulation O(n * total) - the table
                      optimized  O(total) - one row
*/

// 1. Tabulation
int minDifferenceTab(vector<int>& arr) {
  int n = arr.size(), total = accumulate(arr.begin(), arr.end(), 0), half = total / 2;
  vector<vector<bool>> dp(n + 1, vector<bool>(half + 1, false));
  dp[0][0] = true;
  for (int i = 1; i <= n; ++i)
    for (int t = 0; t <= half; ++t)
      dp[i][t] = dp[i - 1][t] || (arr[i - 1] <= t && dp[i - 1][t - arr[i - 1]]);
  int s = half;
  while (!dp[n][s]) s--;  // stops at 0 at the latest
  return total - 2 * s;
}

// 2. Space optimized
int minDifference(vector<int>& arr) {
  int total = accumulate(arr.begin(), arr.end(), 0), half = total / 2;
  vector<bool> dp(half + 1, false);
  dp[0] = true;
  for (int x : arr)
    for (int t = half; t >= x; --t)
      if (dp[t - x]) dp[t] = true;
  int s = half;
  while (!dp[s]) s--;
  return total - 2 * s;
}

int main() {
  vector<vector<int>> tests = {{1, 6, 11, 5}, {1, 2, 7}, {8, 6, 5}};
  for (auto& arr : tests)
    cout << "tab = " << minDifferenceTab(arr) << ", optimized = " << minDifference(arr) << endl;
  // 1, 4, 3 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [8, 6, 5]   (answer = 3)
    ==========================================================================

    total = 19, half = 9. The reachable sums up to 9 are listed.

    Initial state: sums = {0}

    --------------------------------------------------------------------------
    x = 8
      new          0 + 8 = 8
      sums         {0, 8}
    --------------------------------------------------------------------------
    x = 6
      new          0 + 6 = 6    (8 + 6 = 14 is over 9)
      sums         {0, 6, 8}
    --------------------------------------------------------------------------
    x = 5
      new          0 + 5 = 5    (6 + 5 and 8 + 5 are over 9)
      sums         {0, 5, 6, 8}
    --------------------------------------------------------------------------
    Search from half = 9 downwards
      s = 9        not reachable
      s = 8        reachable -> difference 19 - 2 * 8 = 3
    --------------------------------------------------------------------------
    RETURN 3   ([8] against [6, 5] = 11)

    The sum 11 was dropped because it is over half, but nothing is lost: its
    partner 8 stands for the same split.
*/
