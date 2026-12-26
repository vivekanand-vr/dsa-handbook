#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 300) Given an integer array nums, return the length of its
//    longest strictly increasing subsequence (LIS).
//
// Example:
//   nums = [10, 9, 2, 5, 3, 7, 101, 18]   ->  4   (2, 3, 7, 18)
//   nums = [0, 1, 0, 3, 2, 3]             ->  4   (0, 1, 2, 3)
//   nums = [7, 7, 7]                      ->  1

/*
    Approach: the LIS that ends at each element

    - Take / skip recursion: go through the array and remember the index of the
      last element taken. nums[i] can be taken if it is larger than that one. The
      state is (i, last), so O(n^2) states.
    - Simpler to tabulate: let len[i] = the length of the longest increasing
      subsequence that ENDS exactly at i. Its element before nums[i] is some
      nums[j] with j < i and nums[j] < nums[i], so
          len[i] = 1 + max(len[j])  over those j   (or 1 if there is none).
      The LIS can end anywhere, so the answer is the maximum of len.
    - "Ends at i" is important: "the LIS of nums[0 .. i]" does not say which
      value it ends with, so we would not know if nums[i + 1] can follow.
    - 03-longest_increasing_subsequence_binary_search.cpp brings the time down
      to O(n log n).

      1. Memoization: (i, last), shifted by one so that last = -1 fits
      2. Tabulation: len[i]

    Algorithm Steps (tabulation)
    ----------------
    1. len[i] = 1 for all i.
    2. For each i, for each j < i with nums[j] < nums[i]:
         len[i] = max(len[i], len[j] + 1).
    3. Return the largest len[i].

    Time Complexity:  O(n^2) for both - all pairs (j, i)
    Space Complexity: memoization O(n^2) - the table + recursion stack
                      tabulation  O(n) - one array
*/

// 1. Memoization: best from index i on, last = index of the last element taken (-1: none)
int best(int i, int last, vector<int>& nums, vector<vector<int>>& dp) {
  if (i == (int)nums.size()) return 0;
  if (dp[i][last + 1] != -1) return dp[i][last + 1];
  int ans = best(i + 1, last, nums, dp);  // skip nums[i]
  if (last == -1 || nums[i] > nums[last]) ans = max(ans, 1 + best(i + 1, i, nums, dp));
  return dp[i][last + 1] = ans;
}

int lisMemo(vector<int>& nums) {
  vector<vector<int>> dp(nums.size(), vector<int>(nums.size() + 1, -1));
  return best(0, -1, nums, dp);
}

// 2. Tabulation: len[i] = longest increasing subsequence that ends at i
int lengthOfLIS(vector<int>& nums) {
  vector<int> len(nums.size(), 1);
  for (int i = 0; i < (int)nums.size(); ++i)
    for (int j = 0; j < i; ++j)
      if (nums[j] < nums[i]) len[i] = max(len[i], len[j] + 1);
  return *max_element(len.begin(), len.end());
}

int main() {
  vector<vector<int>> tests = {{10, 9, 2, 5, 3, 7, 101, 18}, {0, 1, 0, 3, 2, 3}, {7, 7, 7}};
  for (auto& nums : tests) cout << "memo = " << lisMemo(nums) << ", tab = " << lengthOfLIS(nums) << endl;
  // 4, 4, 1 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [10, 9, 2, 5, 3, 7, 101, 18]   (answer = 4)
    ==========================================================================

      | i | nums[i] | smaller values before it (len) | len[i] |
      |---|---------|--------------------------------|--------|
      | 0 | 10      | none                           | 1      |
      | 1 | 9       | none                           | 1      |
      | 2 | 2       | none                           | 1      |
      | 3 | 5       | 2 (1)                          | 2      |
      | 4 | 3       | 2 (1)                          | 2      |
      | 5 | 7       | 2 (1), 5 (2), 3 (2)            | 3      |
      | 6 | 101     | all; the best is 7 (3)         | 4      |
      | 7 | 18      | all but 101; the best is 7 (3) | 4      |

    --------------------------------------------------------------------------
    i = 5 (value 7)
      j = 0, 1     10 and 9 are not smaller
      j = 2        2 < 7 -> len = 1 + 1 = 2
      j = 3        5 < 7 -> len = 2 + 1 = 3
      j = 4        3 < 7 -> 2 + 1 = 3, no change
    --------------------------------------------------------------------------
    i = 7 (value 18)
      j = 5        7 < 18 -> len = 3 + 1 = 4
      j = 6        101 is not smaller
    --------------------------------------------------------------------------
    RETURN max(len) = 4
*/
