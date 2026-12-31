#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 46) Given an array nums of distinct integers, return all of its
//    permutations in any order.
//
// Example:
//   nums = [1, 2, 3]  ->  [1,2,3] [1,3,2] [2,1,3] [2,3,1] [3,2,1] [3,1,2]
//   nums = [0, 1]     ->  [0,1] [1,0]

/*
    Approach: fix one position at a time by swapping

    - Position ind can hold any value that is not used yet. If the used values
      are kept in nums[0 .. ind - 1], the unused ones are exactly
      nums[ind .. n - 1], so no "used" array is needed.
    - Swap each candidate into position ind, solve the rest, then swap back.
      The swap back matters: without it the next candidate would be chosen from
      a different arrangement, and permutations would repeat or go missing.
    - The other common version builds a separate list with a used[] array. It
      gives lexicographic order, but needs O(n) more space.

    Algorithm Steps
    ----------------
    1. If ind == n, every position is fixed: record nums.
    2. For i from ind to n - 1:
         a. swap nums[ind] and nums[i]
         b. solve for ind + 1
         c. swap them back

    Time Complexity:  O(n! * n) - n! permutations, O(n) to copy each
    Space Complexity: O(n) - recursion depth, not counting the output
*/
void solve(int ind, vector<int>& nums, vector<vector<int>>& res) {
  if (ind == (int)nums.size()) {
    res.push_back(nums);
    return;
  }
  for (int i = ind; i < (int)nums.size(); ++i) {
    swap(nums[ind], nums[i]);  // nums[i] takes position ind
    solve(ind + 1, nums, res);
    swap(nums[ind], nums[i]);  // undo before trying the next value
  }
}

vector<vector<int>> permute(vector<int>& nums) {
  vector<vector<int>> res;
  solve(0, nums, res);
  return res;
}

int main() {
  vector<vector<int>> tests = {{1, 2, 3}, {0, 1}, {7}};
  for (auto& nums : tests) {
    for (auto& p : permute(nums)) {
      cout << "[";
      for (int i = 0; i < (int)p.size(); ++i) cout << (i ? "," : "") << p[i];
      cout << "] ";
    }
    cout << endl;
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [1, 2, 3]   (answer = 6 permutations)
    ==========================================================================

    Tracked state:
      ind  - the position being filled
      nums - positions before ind are fixed, the rest are still free

    --------------------------------------------------------------------------
    ind = 0, i = 0: swap(0, 0) -> [1, 2, 3]
      ind = 1, i = 1: [1, 2, 3] -> ind = 3, record [1, 2, 3]
      ind = 1, i = 2: [1, 3, 2] -> record [1, 3, 2], swap back -> [1, 2, 3]
    --------------------------------------------------------------------------
    ind = 0, i = 1: swap(0, 1) -> [2, 1, 3]
      ind = 1, i = 1: [2, 1, 3] -> record [2, 1, 3]
      ind = 1, i = 2: [2, 3, 1] -> record [2, 3, 1], swap back -> [2, 1, 3]
      swap back -> [1, 2, 3]
    --------------------------------------------------------------------------
    ind = 0, i = 2: swap(0, 2) -> [3, 2, 1]
      ind = 1, i = 1: [3, 2, 1] -> record [3, 2, 1]
      ind = 1, i = 2: [3, 1, 2] -> record [3, 1, 2], swap back -> [3, 2, 1]
      swap back -> [1, 2, 3]
    --------------------------------------------------------------------------
    RETURN 6 permutations

    3 choices for position 0, 2 for position 1 and 1 for position 2 make
    3 * 2 * 1 = 6. The array ends as it began, because every swap is undone.
*/
