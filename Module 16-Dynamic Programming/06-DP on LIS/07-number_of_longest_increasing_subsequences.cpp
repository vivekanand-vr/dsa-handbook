#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 673) Given an integer array nums, return the number of its longest
//    strictly increasing subsequences. Different positions count as different
//    subsequences.
//
// Example:
//   nums = [1, 3, 5, 4, 7]    ->  2   (1,3,5,7 and 1,3,4,7)
//   nums = [2, 2, 2, 2, 2]    ->  5   (length 1, five positions)

/*
    Approach: LIS lengths plus a counter

    - len[i] = the length of the LIS that ends at i, as in
      01-longest_increasing_subsequence.cpp. Add count[i] = how many
      subsequences of that length end at i.
    - Every one of them has an element nums[j] just before nums[i]. Going through
      the j < i with nums[j] < nums[i]:
        len[j] + 1 > len[i]:   a longer one: everything counted so far is too
                               short. len[i] = len[j] + 1, count[i] = count[j].
        len[j] + 1 == len[i]:  more of the same length: count[i] += count[j].
      This is the same replace / add rule as for counting shortest paths.
    - The longest length may be reached at several ends, so add up count[i] over
      all i with len[i] == the maximum.

    Algorithm Steps
    ----------------
    1. len[i] = 1, count[i] = 1 for all i.
    2. For each i and each j < i with nums[j] < nums[i], apply the rule above.
    3. Return the sum of count[i] over all i with the largest len[i].

    Time Complexity: O(n^2) - all pairs (j, i)
    Space Complexity: O(n) - len and count
*/
int findNumberOfLIS(vector<int>& nums) {
  int n = nums.size(), longest = 0, total = 0;
  vector<int> len(n, 1), cnt(n, 1);
  for (int i = 0; i < n; ++i) {
    for (int j = 0; j < i; ++j) {
      if (nums[j] >= nums[i]) continue;
      if (len[j] + 1 > len[i]) {
        len[i] = len[j] + 1;
        cnt[i] = cnt[j];  // the shorter ones do not count any more
      } else if (len[j] + 1 == len[i]) {
        cnt[i] += cnt[j];
      }
    }
    if (len[i] > longest) longest = len[i], total = 0;
    if (len[i] == longest) total += cnt[i];
  }
  return total;
}

int main() {
  vector<vector<int>> tests = {{1, 3, 5, 4, 7}, {2, 2, 2, 2, 2}, {1, 2, 4, 3, 5, 4, 7, 2}};
  for (auto& nums : tests) cout << "number of LIS: " << findNumberOfLIS(nums) << endl;
  // 2, 5, 3
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [1, 3, 5, 4, 7]   (answer = 2)
    ==========================================================================

    --------------------------------------------------------------------------
    i = 0 (value 1)
      nothing before it            len = 1, count = 1
    --------------------------------------------------------------------------
    i = 1 (value 3)
      j = 0 (1)    2 > 1 -> len = 2, count = 1
    --------------------------------------------------------------------------
    i = 2 (value 5)
      j = 0 (1)    2 > 1 -> len = 2, count = 1
      j = 1 (3)    3 > 2 -> len = 3, count = 1
    --------------------------------------------------------------------------
    i = 3 (value 4)
      j = 0 (1)    2 > 1 -> len = 2, count = 1
      j = 1 (3)    3 > 2 -> len = 3, count = 1
      j = 2 (5)    not smaller
    --------------------------------------------------------------------------
    i = 4 (value 7)
      j = 0 (1)    2 > 1 -> len = 2, count = 1
      j = 1 (3)    3 > 2 -> len = 3, count = 1
      j = 2 (5)    4 > 3 -> len = 4, count = 1
      j = 3 (4)    4 == 4 -> count = 1 + 1 = 2
    --------------------------------------------------------------------------
    RETURN 2   (only i = 4 has the length 4)

      | i | nums[i] | len | count |
      |---|---------|-----|-------|
      | 0 | 1       | 1   | 1     |
      | 1 | 3       | 2   | 1     |
      | 2 | 5       | 3   | 1     |
      | 3 | 4       | 3   | 1     |
      | 4 | 7       | 4   | 2     |
*/
