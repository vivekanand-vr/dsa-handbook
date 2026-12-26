#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 416) Given an array nums of positive integers, return true if it
//    can be split into two subsets with equal sums.
//
// Example:
//   nums = [1, 5, 11, 5]   ->  true    ([1, 5, 5] and [11])
//   nums = [1, 2, 3, 5]    ->  false   (the total 11 is odd)
//   nums = [1, 2, 5]       ->  false   (total 8, but no subset gives 4)

/*
    Approach: is there a subset with half of the total?

    - If both parts have the same sum, each has total / 2. If one subset with the
      sum total / 2 exists, the rest automatically has the other half. So this is
      01-subset_sum_equal_to_target.cpp with target = total / 2.
    - An odd total can never be split into two equal integers: return false at
      once.
    - The three DP versions are exactly those of the subset sum problem; the
      space optimized one is the one worth writing.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row, t from high to low, so that each number is
         used at most once.

    Algorithm Steps (space optimized)
    ----------------
    1. If the total is odd, return false. target = total / 2.
    2. dp[0] = true. For each x, for t = target down to x: dp[t] |= dp[t - x].
    3. Return dp[target].

    Time Complexity:  O(n * total / 2) for all three - each (index, sum) state
                      once
    Space Complexity: memoization O(n * total) - the table + recursion stack
                      tabulation  O(n * total) - the table
                      optimized   O(total) - one row
*/

// 1. Memoization
bool can(int i, int t, vector<int>& nums, vector<vector<int>>& dp) {
  if (t == 0) return true;
  if (i == 0) return nums[0] == t;
  if (dp[i][t] != -1) return dp[i][t];
  bool skip = can(i - 1, t, nums, dp);
  bool take = nums[i] <= t && can(i - 1, t - nums[i], nums, dp);
  dp[i][t] = skip || take;
  return dp[i][t];
}

bool canPartitionMemo(vector<int>& nums) {
  int total = accumulate(nums.begin(), nums.end(), 0);
  if (total % 2) return false;
  vector<vector<int>> dp(nums.size(), vector<int>(total / 2 + 1, -1));
  return can(nums.size() - 1, total / 2, nums, dp);
}

// 2. Tabulation
bool canPartitionTab(vector<int>& nums) {
  int n = nums.size(), total = accumulate(nums.begin(), nums.end(), 0);
  if (total % 2) return false;
  int target = total / 2;
  vector<vector<bool>> dp(n + 1, vector<bool>(target + 1, false));  // dp[i]: first i numbers
  for (int i = 0; i <= n; ++i) dp[i][0] = true;
  for (int i = 1; i <= n; ++i)
    for (int t = 1; t <= target; ++t)
      dp[i][t] = dp[i - 1][t] || (nums[i - 1] <= t && dp[i - 1][t - nums[i - 1]]);
  return dp[n][target];
}

// 3. Space optimized
bool canPartition(vector<int>& nums) {
  int total = accumulate(nums.begin(), nums.end(), 0);
  if (total % 2) return false;  // two equal integers have an even sum
  int target = total / 2;
  vector<bool> dp(target + 1, false);
  dp[0] = true;
  for (int x : nums)
    for (int t = target; t >= x; --t)
      if (dp[t - x]) dp[t] = true;
  return dp[target];
}

int main() {
  vector<vector<int>> tests = {{1, 5, 11, 5}, {1, 2, 3, 5}, {1, 2, 5}};
  cout << boolalpha;
  for (auto& nums : tests)
    cout << "memo = " << canPartitionMemo(nums) << ", tab = " << canPartitionTab(nums)
         << ", optimized = " << canPartition(nums) << endl;
  // true, false, false (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [1, 5, 11, 5]   (answer = true)
    ==========================================================================

    total = 22, even -> target = 11.
    Instead of 12 true / false cells, the reachable sums are listed.

    Initial state: sums = {0}

    --------------------------------------------------------------------------
    x = 1
      new          0 + 1 = 1
      sums         {0, 1}
    --------------------------------------------------------------------------
    x = 5
      new          0 + 5 = 5, 1 + 5 = 6
      sums         {0, 1, 5, 6}
    --------------------------------------------------------------------------
    x = 11
      new          0 + 11 = 11   (the others pass 11)
      sums         {0, 1, 5, 6, 11}
    --------------------------------------------------------------------------
    x = 5
      new          5 + 5 = 10, and 6 + 5 = 11 again
      sums         {0, 1, 5, 6, 10, 11}
    --------------------------------------------------------------------------
    RETURN dp[11] = true

    11 was reached in two ways: as [11] alone and as [1, 5, 5]. These are the
    two halves of the partition.
*/
