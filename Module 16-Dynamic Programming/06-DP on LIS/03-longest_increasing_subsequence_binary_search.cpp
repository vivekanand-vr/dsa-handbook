#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 300) Given an integer array nums with up to 10^5 elements, return
//    the length of its longest strictly increasing subsequence in O(n log n).
//
// Example:
//   nums = [10, 9, 2, 5, 3, 7, 101, 18]   ->  4
//   nums = [1, 7, 8, 4, 5, 6, -1, 9]      ->  5   (1, 4, 5, 6, 9)
//   nums = [7, 7, 7]                      ->  1

/*
    Approach: the smallest possible last value for each length

    - 01-longest_increasing_subsequence.cpp compares each element with all earlier
      ones. But of all increasing subsequences with the same length only one
      matters: the one with the SMALLEST last value, because whatever can follow
      another one can also follow it.
    - So keep tails[L] = the smallest last value of any increasing subsequence of
      length L + 1. This array is always strictly increasing (a longer
      subsequence contains a shorter one with a smaller last value), so it can be
      binary searched.
    - For a new number x find the first tail >= x:
        none:    x is larger than all tails, so it extends the longest one: append
        found:   x follows the tail before it, giving the same length with a
                 smaller (or equal) end: replace that tail by x
    - tails is NOT the subsequence itself: its values may come from different
      subsequences. Only its length is the answer.
    - lower_bound (first >=) is right for strictly increasing. For "non-decreasing"
      use upper_bound.

    Algorithm Steps
    ----------------
    1. tails = empty.
    2. For each x: it = lower_bound(tails, x). If it is the end, append x,
       otherwise write x there.
    3. Return the size of tails.

    Time Complexity: O(n log n) - one binary search per element
    Space Complexity: O(n) - tails
*/
int lengthOfLIS(vector<int>& nums) {
  vector<int> tails;  // tails[L] = smallest end of an increasing subsequence of length L + 1
  for (int x : nums) {
    auto it = lower_bound(tails.begin(), tails.end(), x);
    if (it == tails.end()) tails.push_back(x);  // longer than anything so far
    else *it = x;                               // same length, smaller end
  }
  return tails.size();
}

int main() {
  vector<vector<int>> tests = {{10, 9, 2, 5, 3, 7, 101, 18}, {1, 7, 8, 4, 5, 6, -1, 9}, {7, 7, 7}};
  for (auto& nums : tests) cout << "LIS length: " << lengthOfLIS(nums) << endl;
  // 4, 5, 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [1, 7, 8, 4, 5, 6, -1, 9]   (answer = 5)
    ==========================================================================

    Initial state: tails = []

    --------------------------------------------------------------------------
    x = 1, 7, 8
      append       each is larger than all tails      tails = [1, 7, 8]
    --------------------------------------------------------------------------
    x = 4
      search       first tail >= 4 is 7 (index 1)
      replace      tails = [1, 4, 8]
      note         length 2 can now end with 4 (1, 4) instead of 7
    --------------------------------------------------------------------------
    x = 5
      search       first tail >= 5 is 8 (index 2)
      replace      tails = [1, 4, 5]
    --------------------------------------------------------------------------
    x = 6
      append       tails = [1, 4, 5, 6]
      note         with the old tail 8 this would not have been possible
    --------------------------------------------------------------------------
    x = -1
      search       first tail >= -1 is 1 (index 0)
      replace      tails = [-1, 4, 5, 6]
    --------------------------------------------------------------------------
    x = 9
      append       tails = [-1, 4, 5, 6, 9]
    --------------------------------------------------------------------------
    RETURN size = 5

    tails is not a real subsequence here: -1 comes after 4, 5 and 6 in the
    array. The real LIS is 1, 4, 5, 6, 9.
*/
