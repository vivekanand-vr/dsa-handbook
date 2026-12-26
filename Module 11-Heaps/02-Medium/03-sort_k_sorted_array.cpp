#include <bits/stdc++.h>
using namespace std;

// Q: Given an array nums in which every element is at most k positions away
//    from its place in the sorted order, sort the array.
//
// Example:
//   nums = [6, 5, 3, 2, 8, 10, 9], k = 3   ->  [2, 3, 5, 6, 8, 9, 10]
//   nums = [2, 1, 4, 3], k = 1             ->  [1, 2, 3, 4]

/*
    Approach: a min-heap over a window of k + 1 elements

    - Where can the smallest element be? At most k positions from index 0, so
      among nums[0 .. k]. Once it is placed, the next smallest must be among
      nums[0 .. k + 1], minus the one already used - and so on. The next
      output is always within a window of k + 1 candidates.
    - A min-heap of those k + 1 candidates gives the smallest in O(log k),
      instead of sorting everything in O(n log n) and ignoring the hint.
    - Writing back into nums is safe: position "write" is only filled after
      index write + k has been read, so no unread value is overwritten.

    Algorithm Steps
    ----------------
    1. write = 0. For each index i: push nums[i].
    2. If the heap holds more than k elements, pop the smallest into
       nums[write] and advance write.
    3. After the scan, pop the rest into nums in order.

    Time Complexity: O(n log k) - one push and one pop per element on a heap
                     of at most k + 1 elements
    Space Complexity: O(k) - the heap
*/
void sortKSorted(vector<int>& nums, int k) {
  priority_queue<int, vector<int>, greater<int>> minHeap;
  int write = 0;

  for (int i = 0; i < (int)nums.size(); ++i) {
    minHeap.push(nums[i]);
    if ((int)minHeap.size() > k) {  // k + 1 candidates: the smallest is final
      nums[write++] = minHeap.top();
      minHeap.pop();
    }
  }
  while (!minHeap.empty()) {
    nums[write++] = minHeap.top();
    minHeap.pop();
  }
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{6, 5, 3, 2, 8, 10, 9}, 3}, {{2, 1, 4, 3}, 1}};
  for (auto& [nums, k] : tests) {
    sortKSorted(nums, k);
    cout << "k = " << k << ": [";
    for (int i = 0; i < (int)nums.size(); ++i) cout << (i ? ", " : "") << nums[i];
    cout << "]" << endl;
  }
  // [2, 3, 5, 6, 8, 9, 10] and [1, 2, 3, 4]
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [6, 5, 3, 2, 8, 10, 9], k = 3
             (answer = [2, 3, 5, 6, 8, 9, 10])
    ==========================================================================

    The heap is written as a sorted list, smallest (the top) first.

    --------------------------------------------------------------------------
    i = 0, 1, 2: push 6, 5, 3
      heap         [3, 5, 6]      size 3 > 3 ? no
    --------------------------------------------------------------------------
    i = 3: push 2
      heap         [2, 3, 5, 6]   size 4 > 3 -> pop 2 into nums[0]
    --------------------------------------------------------------------------
    i = 4: push 8
      heap         [3, 5, 6, 8]   pop 3 into nums[1]
    --------------------------------------------------------------------------
    i = 5: push 10
      heap         [5, 6, 8, 10]  pop 5 into nums[2]
    --------------------------------------------------------------------------
    i = 6: push 9
      heap         [6, 8, 9, 10]  pop 6 into nums[3]
    --------------------------------------------------------------------------
    End of the scan: empty the heap
      heap         [8, 9, 10]     -> nums[4] = 8, nums[5] = 9, nums[6] = 10
    --------------------------------------------------------------------------
    RETURN nums = [2, 3, 5, 6, 8, 9, 10]

    | i | pushed | heap after push | written |
    |---|--------|-----------------|---------|
    | 0 | 6      | [6]             | -       |
    | 1 | 5      | [5, 6]          | -       |
    | 2 | 3      | [3, 5, 6]       | -       |
    | 3 | 2      | [2, 3, 5, 6]    | 2       |
    | 4 | 8      | [3, 5, 6, 8]    | 3       |
    | 5 | 10     | [5, 6, 8, 10]   | 5       |
    | 6 | 9      | [6, 8, 9, 10]   | 6       |

    Each write happens k positions behind the read, which is why the array can
    be reused for the output.
*/
