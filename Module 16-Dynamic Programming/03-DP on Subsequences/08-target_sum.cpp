#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 494) Given an array nums of non-negative integers and an integer
//    target, put a + or a - in front of every number and add everything up.
//    Return the number of sign choices that give target.
//
// Example:
//   nums = [1, 1, 1, 1, 1], target = 3   ->  5   (one of the five ones gets -)
//   nums = [1], target = 1               ->  1
//   nums = [0, 0, 1], target = 1         ->  4   (+0 and -0 are different)

/*
    Approach: the numbers with a minus form a subset with a fixed sum

    - Let P be the sum of the numbers with + and M the sum of those with -.
      Then P + M = total and P - M = target, so
          M = (total - target) / 2.
      Every subset with the sum M gives exactly one choice of signs. So count
      the subsets with this sum, as in
      05-count_partitions_with_given_difference.cpp.
    - target can be negative here. The formula still holds; there is no solution
      if |target| > total or if total - target is odd.
    - The direct recursion (try + and - for each number) has 2^n branches. It can
      be memoized too, but its sums can be negative and need an offset. Turning
      it into subset counting avoids that.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row, t from high to low.

    Algorithm Steps (space optimized)
    ----------------
    1. If |target| > total or total - target is odd, return 0.
    2. M = (total - target) / 2, dp[0] = 1.
    3. For each x, for t = M down to x: dp[t] += dp[t - x].
    4. Return dp[M].

    Time Complexity:  O(n * M) for all three - each state once
    Space Complexity: memoization O(n * M) - the table + recursion stack
                      tabulation  O(n * M) - the table
                      optimized   O(M) - one row
*/

// the sum of the numbers that get a minus, or -1 if there is no solution
int minusSum(vector<int>& nums, int target) {
  int total = accumulate(nums.begin(), nums.end(), 0);
  return abs(target) > total || (total - target) % 2 ? -1 : (total - target) / 2;
}

// 1. Memoization
int countWays(int i, int t, vector<int>& nums, vector<vector<int>>& dp) {
  if (i == 0) return t == 0;
  if (dp[i][t] != -1) return dp[i][t];
  int ways = countWays(i - 1, t, nums, dp);                                          // + nums[i - 1]
  if (nums[i - 1] <= t) ways += countWays(i - 1, t - nums[i - 1], nums, dp);  // - nums[i - 1]
  return dp[i][t] = ways;
}

int findTargetSumMemo(vector<int>& nums, int target) {
  int m = minusSum(nums, target);
  if (m < 0) return 0;
  vector<vector<int>> dp(nums.size() + 1, vector<int>(m + 1, -1));
  return countWays(nums.size(), m, nums, dp);
}

// 2. Tabulation
int findTargetSumTab(vector<int>& nums, int target) {
  int n = nums.size(), m = minusSum(nums, target);
  if (m < 0) return 0;
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
  dp[0][0] = 1;
  for (int i = 1; i <= n; ++i)
    for (int t = 0; t <= m; ++t) dp[i][t] = dp[i - 1][t] + (nums[i - 1] <= t ? dp[i - 1][t - nums[i - 1]] : 0);
  return dp[n][m];
}

// 3. Space optimized
int findTargetSumWays(vector<int>& nums, int target) {
  int m = minusSum(nums, target);
  if (m < 0) return 0;
  vector<int> dp(m + 1, 0);
  dp[0] = 1;
  for (int x : nums)
    for (int t = m; t >= x; --t) dp[t] += dp[t - x];
  return dp[m];
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{1, 1, 1, 1, 1}, 3}, {{1}, 1}, {{0, 0, 1}, 1}, {{1, 2, 3}, -4}};
  for (auto& [nums, target] : tests)
    cout << "target = " << target << ": memo = " << findTargetSumMemo(nums, target)
         << ", tab = " << findTargetSumTab(nums, target) << ", optimized = " << findTargetSumWays(nums, target)
         << endl;
  // 5, 1, 4, 1 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [1, 1, 1, 1, 1], target = 3   (answer = 5)
    ==========================================================================

    total = 5, total - target = 2 -> M = 1: the numbers with a minus must add
    up to 1.

      | after | dp[0] | dp[1] |
      |-------|-------|-------|
      | start | 1     | 0     |
      | 1st 1 | 1     | 1     |
      | 2nd 1 | 1     | 2     |
      | 3rd 1 | 1     | 3     |
      | 4th 1 | 1     | 4     |
      | 5th 1 | 1     | 5     |

    --------------------------------------------------------------------------
    each x = 1
      t = 1        dp[1] = dp[1] + dp[0] = dp[1] + 1
    --------------------------------------------------------------------------
    RETURN dp[1] = 5

      -1 + 1 + 1 + 1 + 1
      +1 - 1 + 1 + 1 + 1
      +1 + 1 - 1 + 1 + 1
      +1 + 1 + 1 - 1 + 1
      +1 + 1 + 1 + 1 - 1

    For [0, 0, 1] and target 1, M = 0: the subsets with the sum 0 are {}, the
    first 0, the second 0 and both, so 4. The loop reaches t = 0 for x = 0 and
    doubles dp[0] each time: 1, 2, 4.
*/
