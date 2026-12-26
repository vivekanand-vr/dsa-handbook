#include <bits/stdc++.h>
using namespace std;

// Q: Given an array nums, return true if it represents a binary min-heap
//    (the value of every node is <= the values of its children), otherwise
//    return false.
//
// Example:
//   nums = [10, 20, 30, 21, 23]  ->  true
//             10
//           /    \       (10 <= 20 and 30)
//         20      30
//        /  \             (20 <= 21 and 23)
//      21    23
//
//   nums = [10, 20, 30, 25, 15]  ->  false   (15 is below 20)

/*
    Approach: check each internal node against its children

    - An array is always a complete binary tree when index i has children
      2i + 1 and 2i + 2, so the shape needs no check - only the order does.
    - Checking each parent against its direct children is enough. If every
      parent <= child holds, then by following the links down, every node is
      <= all of its descendants.
    - Leaves have nothing to check. The last node with a child is the parent
      of the last index: (n - 1 - 1) / 2 = n/2 - 1.

    Algorithm Steps
    ----------------
    1. For i = 0 .. n/2 - 1:
         a. If nums[2i + 1] < nums[i], return false.
         b. If 2i + 2 < n and nums[2i + 2] < nums[i], return false.
    2. Return true.

    Time Complexity: O(n) - n/2 nodes with two comparisons each
    Space Complexity: O(1) - only the index
*/
bool isMinHeap(vector<int>& nums) {
  int n = nums.size();
  for (int i = 0; i <= n / 2 - 1; ++i) {
    if (nums[2 * i + 1] < nums[i]) return false;  // an internal node always has a left child
    if (2 * i + 2 < n && nums[2 * i + 2] < nums[i]) return false;
  }
  return true;
}

int main() {
  vector<vector<int>> tests = {{10, 20, 30, 21, 23}, {10, 20, 30, 25, 15}, {7}};
  for (auto& nums : tests) {
    cout << "nums = [";
    for (int i = 0; i < (int)nums.size(); ++i) cout << (i ? "," : "") << nums[i];
    cout << "]: " << (isMinHeap(nums) ? "true" : "false") << endl;
  }
  // true, false, true
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [10, 20, 30, 25, 15]   (answer = false)
    ==========================================================================

      index:   0    1    2    3    4
      value:  10   20   30   25   15

    n = 5, internal nodes: 0 .. n/2 - 1 = 0 .. 1

    --------------------------------------------------------------------------
    i = 0 (value 10)
      left         nums[1] = 20 < 10 ? no
      right        nums[2] = 30 < 10 ? no
    --------------------------------------------------------------------------
    i = 1 (value 20)
      left         nums[3] = 25 < 20 ? no
      right        nums[4] = 15 < 20 ? yes -> not a heap
    --------------------------------------------------------------------------
    RETURN false

    Note: 15 is larger than the root 10, so comparing with the root alone
    would miss this. Each node has to be compared with its own parent.
*/
