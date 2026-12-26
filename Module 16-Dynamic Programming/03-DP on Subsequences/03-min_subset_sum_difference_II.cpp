#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 2035) Given an array nums of 2n integers (they can be negative
//    and as large as 10^7), split it into two arrays of length n so that the
//    absolute difference of their sums is as small as possible. Return that
//    difference. (n <= 15)
//
// Example:
//   nums = [3, 9, 7, 3]           ->  2    ([3, 9] and [7, 3])
//   nums = [-36, 36]              ->  72
//   nums = [2, -1, 0, 4, -2, -9]  ->  0    ([2, 4, -9] and [-1, 0, -2])

/*
    Approach: meet in the middle

    - The table of 03-min_subset_sum_difference.cpp is not possible here: sums
      reach 1.5 * 10^8 and can be negative, and both parts need exactly n
      numbers.
    - Trying all choices of n out of 30 numbers is about 1.5 * 10^8 subsets,
      each with a sum. Instead cut the array into two halves of n numbers. Each
      half has only 2^15 = 32768 subsets.
    - A part with k numbers from the left half needs n - k from the right half.
      Group the subset sums of each half by their size: L[k] and R[n - k].
    - Let a be a sum from L[k] and b one from R[n - k]. The part has the sum
      a + b, the difference is |total - 2(a + b)|. The best b is the one closest
      to total / 2 - a: sort R[n - k] and binary search for it.
    - Only the first b with 2(a + b) >= total and the one before it can be the
      closest.

    Algorithm Steps
    ----------------
    1. For every bitmask over the left half: add its sum to L[bit count]. Same
       for the right half and R.
    2. Sort every list R[j].
    3. For k = 0 .. n and each a in L[k]: lower_bound in R[n - k] for the first b
       with 2(a + b) >= total; try that b and the one before it.
    4. Return the smallest |total - 2(a + b)|.

    Time Complexity: O(2^n * n) - 2^n subsets per half; summing, sorting and
                     searching each cost a factor n
    Space Complexity: O(2^n) - the lists of sums
*/
int minimumDifference(vector<int>& nums) {
  int n = nums.size() / 2;
  int total = accumulate(nums.begin(), nums.end(), 0);

  vector<vector<int>> L(n + 1), R(n + 1);  // sums grouped by how many numbers were taken
  for (int mask = 0; mask < (1 << n); ++mask) {
    int left = 0, right = 0, taken = 0;
    for (int i = 0; i < n; ++i) {
      if (mask >> i & 1) {
        left += nums[i];
        right += nums[n + i];
        taken++;
      }
    }
    L[taken].push_back(left);
    R[taken].push_back(right);
  }
  for (auto& list : R) sort(list.begin(), list.end());

  int best = INT_MAX;
  for (int k = 0; k <= n; ++k) {
    auto& list = R[n - k];  // k from the left half, n - k from the right half
    for (int a : L[k]) {
      // first b with 2 * (a + b) >= total
      auto it = partition_point(list.begin(), list.end(), [&](int b) { return 2 * (a + b) < total; });
      if (it != list.end()) best = min(best, abs(total - 2 * (a + *it)));
      if (it != list.begin()) best = min(best, abs(total - 2 * (a + *prev(it))));
    }
  }
  return best;
}

int main() {
  vector<vector<int>> tests = {{3, 9, 7, 3}, {-36, 36}, {2, -1, 0, 4, -2, -9}};
  for (auto& nums : tests) cout << "smallest difference: " << minimumDifference(nums) << endl;
  // 2, 72, 0
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [3, 9, 7, 3]   (answer = 2)
    ==========================================================================

    n = 2, total = 22. Left half [3, 9], right half [7, 3].

    --------------------------------------------------------------------------
    Subset sums by size
      L[0] = [0]       L[1] = [3, 9]      L[2] = [12]
      R[0] = [0]       R[1] = [3, 7]      R[2] = [10]      (sorted)
    --------------------------------------------------------------------------
    k = 0: a = 0, list R[2] = [10]
      first b >= 11    none
      before it        b = 10 -> |22 - 20| = 2             best = 2
    --------------------------------------------------------------------------
    k = 1: a = 3, list R[1] = [3, 7]
      first b >= 8     none
      before it        b = 7 -> |22 - 20| = 2              best = 2
    --------------------------------------------------------------------------
    k = 1: a = 9, list R[1] = [3, 7]
      first b >= 2     b = 3 -> |22 - 24| = 2              best = 2
      before it        nothing
    --------------------------------------------------------------------------
    k = 2: a = 12, list R[0] = [0]
      first b >= -1    b = 0 -> |22 - 24| = 2              best = 2
    --------------------------------------------------------------------------
    RETURN 2

    Every split shows up twice, once from each part's point of view: a = 0
    (take [7, 3]) and a = 12 (take [3, 9]) are the same split.
*/
