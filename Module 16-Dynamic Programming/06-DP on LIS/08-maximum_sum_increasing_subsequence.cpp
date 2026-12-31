#include <bits/stdc++.h>
using namespace std;

// Q: Given an array nums of positive integers, return the largest sum of a
//    strictly increasing subsequence.
//
// Example:
//   nums = [1, 101, 2, 3, 100, 4, 5]  ->  106   (1 + 2 + 3 + 100)
//   nums = [4, 1, 2, 3]               ->  6     (1 + 2 + 3)
//   nums = [10, 5, 4, 3]              ->  10

/*
    Approach: the best sum that ends at each element

    - This is LIS with sums in place of lengths. Let sum[i] = the largest sum of
      an increasing subsequence that ENDS at i. The element before nums[i] is
      some smaller nums[j] with j < i, so
          sum[i] = nums[i] + max(sum[j])  over those j   (or nums[i] alone).
    - The longest subsequence is not always the best one. In the first example
      1, 2, 3, 4, 5 is longer than 1, 2, 3, 100 but its sum is only 15.
    - The O(n log n) trick for LIS keeps one smallest end for each length. That
      does not carry over, because here a larger end can come with a better sum.
    - Every earlier entry can still be needed, so there is no version with less
      than O(n) space.

      1. Memoization: best sum that ends at i
      2. Tabulation: sum[i]

    Algorithm Steps (tabulation)
    ----------------
    1. sum[i] = nums[i] for all i.
    2. For each i, for each j < i with nums[j] < nums[i]:
         sum[i] = max(sum[i], sum[j] + nums[i]).
    3. Return the largest sum[i].

    Time Complexity:  O(n^2) for both - all pairs (j, i)
    Space Complexity: O(n) - one value per index (memoization also needs the
                      recursion stack)
*/

// 1. Memoization: largest sum of an increasing subsequence that ends at i
int endAt(int i, vector<int>& nums, vector<int>& dp) {
  if (dp[i] != -1) return dp[i];
  int before = 0;
  for (int j = 0; j < i; ++j)
    if (nums[j] < nums[i]) before = max(before, endAt(j, nums, dp));
  return dp[i] = nums[i] + before;
}

int maxSumMemo(vector<int>& nums) {
  vector<int> dp(nums.size(), -1);
  int ans = 0;
  for (int i = 0; i < (int)nums.size(); ++i) ans = max(ans, endAt(i, nums, dp));
  return ans;
}

// 2. Tabulation: sum[i] = largest sum that ends at i
int maxSumIS(vector<int>& nums) {
  vector<int> sum(nums);  // each element alone
  for (int i = 0; i < (int)nums.size(); ++i)
    for (int j = 0; j < i; ++j)
      if (nums[j] < nums[i]) sum[i] = max(sum[i], sum[j] + nums[i]);
  return *max_element(sum.begin(), sum.end());
}

int main() {
  vector<vector<int>> tests = {{1, 101, 2, 3, 100, 4, 5}, {4, 1, 2, 3}, {10, 5, 4, 3}};
  for (auto& nums : tests) cout << "memo = " << maxSumMemo(nums) << ", tab = " << maxSumIS(nums) << endl;
  // 106, 6, 10 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [1, 101, 2, 3, 100, 4, 5]   (answer = 106)
    ==========================================================================

      | i | nums[i] | smaller values before it (sum) | sum[i]        |
      |---|---------|--------------------------------|---------------|
      | 0 | 1       | none                           | 1             |
      | 1 | 101     | 1 (1)                          | 1 + 101 = 102 |
      | 2 | 2       | 1 (1)                          | 1 + 2 = 3     |
      | 3 | 3       | 1 (1), 2 (3)                   | 3 + 3 = 6     |
      | 4 | 100     | 1 (1), 2 (3), 3 (6)            | 6 + 100 = 106 |
      | 5 | 4       | 1 (1), 2 (3), 3 (6)            | 6 + 4 = 10    |
      | 6 | 5       | 1, 2, 3 (6), 4 (10)            | 10 + 5 = 15   |

    --------------------------------------------------------------------------
    i = 4 (value 100)
      j = 0        1 < 100   -> 1 + 100 = 101
      j = 1        101 is not smaller, so its sum of 102 cannot be used
      j = 2        2 < 100   -> 3 + 100 = 103
      j = 3        3 < 100   -> 6 + 100 = 106
    --------------------------------------------------------------------------
    RETURN max(sum) = 106

    The longest increasing subsequence ends at i = 6 with length 5, but its sum
    is only 15.
*/
