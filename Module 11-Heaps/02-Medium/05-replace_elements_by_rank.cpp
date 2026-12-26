#include <bits/stdc++.h>
using namespace std;

// Q: Given an array nums, replace every element by its rank. The rank of the
//    smallest value is 1, the next larger value has rank 2, and so on. Equal
//    values share the same rank.
//
// Example:
//   nums = [20, 15, 26, 2, 98, 6]   ->  [4, 3, 5, 1, 6, 2]
//   nums = [2, 2, 1, 6]             ->  [2, 2, 1, 3]

/*
    Approach: take the values out in increasing order with a min-heap

    - The rank of a value is the number of distinct values <= it. Visiting the
      elements from smallest to largest makes that easy: the rank goes up by
      one exactly when the value changes.
    - The answer has to go back to the original positions, so the heap stores
      pairs (value, index).
    - Comparing with the previously popped value handles duplicates: if it is
      equal, the rank stays the same.
    - The brute force counts the distinct smaller values for every element,
      O(n^2).

    Algorithm Steps
    ----------------
    1. Push (nums[i], i) for all i into a min-heap.
    2. rank = 0. Pop pairs until the heap is empty:
         a. If this is the first pair or its value differs from the previous
            one, rank++.
         b. ans[index] = rank.
    3. Return ans.

    Time Complexity: O(n log n) - n pushes and n pops
    Space Complexity: O(n) - the heap (and the answer)
*/
vector<int> replaceWithRank(vector<int>& nums) {
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> minHeap;
  for (int i = 0; i < (int)nums.size(); ++i) minHeap.push({nums[i], i});

  vector<int> ans(nums.size());
  int rank = 0, prev = 0;
  while (!minHeap.empty()) {
    auto [val, i] = minHeap.top();
    minHeap.pop();
    if (rank == 0 || val != prev) rank++;  // a new, larger value
    ans[i] = rank;
    prev = val;
  }
  return ans;
}

int main() {
  vector<vector<int>> tests = {{20, 15, 26, 2, 98, 6}, {2, 2, 1, 6}};
  for (auto& nums : tests) {
    vector<int> ans = replaceWithRank(nums);
    cout << "ranks: [";
    for (int i = 0; i < (int)ans.size(); ++i) cout << (i ? ", " : "") << ans[i];
    cout << "]" << endl;
  }
  // [4, 3, 5, 1, 6, 2] and [2, 2, 1, 3]
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [2, 2, 1, 6]   (answer = [2, 2, 1, 3])
    ==========================================================================

    Initial state: heap = [(1,2), (2,0), (2,1), (6,3)], rank = 0

    --------------------------------------------------------------------------
    pop (1, index 2)
      compare      first element -> rank = 1
      write        ans = [_, _, 1, _]
    --------------------------------------------------------------------------
    pop (2, index 0)
      compare      2 != 1 -> rank = 2
      write        ans = [2, _, 1, _]
    --------------------------------------------------------------------------
    pop (2, index 1)
      compare      2 == 2 -> rank stays 2
      write        ans = [2, 2, 1, _]
    --------------------------------------------------------------------------
    pop (6, index 3)
      compare      6 != 2 -> rank = 3
      write        ans = [2, 2, 1, 3]
    --------------------------------------------------------------------------
    RETURN [2, 2, 1, 3]

    Note: 6 gets rank 3, not 4. The rank counts distinct values, so the two
    2s use up only one rank.
*/
