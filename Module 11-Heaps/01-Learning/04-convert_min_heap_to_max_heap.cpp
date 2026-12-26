#include <bits/stdc++.h>
using namespace std;

// Q: Given an array nums that represents a min-heap, rearrange it in place so
//    that it represents a max-heap. Any valid max-heap is accepted.
//
// Example:
//   nums = [10, 20, 30, 21, 23]    ->  [30, 23, 10, 21, 20]
//   nums = [-5, -4, -3, -2, -1]    ->  [-1, -2, -3, -4, -5] is one valid
//                                      answer; this code gives [-1, -2, -3, -5, -4]

/*
    Approach: ignore the old order and build a max-heap bottom-up

    - A min-heap's order gives no useful head start for a max-heap, so treat
      the input as any array and run the standard build-heap on it.
    - Leaves are heaps of size 1. Going from the last internal node n/2 - 1
      back to the root, sift each value down past its larger child. When node
      i is reached, both its subtrees are already max-heaps, so a single sift
      down fixes the subtree at i.
    - Popping everything from the min-heap and pushing it into a max-heap also
      works, but costs O(n log n) time and O(n) extra space.

    Algorithm Steps
    ----------------
    1. For i = n/2 - 1 down to 0, call maxHeapify(i).
    2. maxHeapify(i): pick the largest of i and its children. If it is a
       child, swap and repeat from that child.

    Time Complexity: O(n) - most nodes are near the bottom and can only move a
                     few levels; the total is at most n moves
    Space Complexity: O(1) - the heapify loop is iterative and in place
*/
void maxHeapify(vector<int>& nums, int i) {
  int n = nums.size();
  while (true) {
    int largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && nums[l] > nums[largest]) largest = l;
    if (r < n && nums[r] > nums[largest]) largest = r;
    if (largest == i) return;
    swap(nums[i], nums[largest]);
    i = largest;
  }
}

void minToMaxHeap(vector<int>& nums) {
  for (int i = (int)nums.size() / 2 - 1; i >= 0; --i) maxHeapify(nums, i);
}

int main() {
  vector<vector<int>> tests = {{10, 20, 30, 21, 23}, {-5, -4, -3, -2, -1}, {2, 6, 3, 100, 120, 4, 5}};
  for (auto& nums : tests) {
    minToMaxHeap(nums);
    cout << "max-heap: [";
    for (int i = 0; i < (int)nums.size(); ++i) cout << (i ? ", " : "") << nums[i];
    cout << "]" << endl;
  }
  // [30, 23, 10, 21, 20], [-1, -2, -3, -5, -4], [120, 100, 5, 2, 6, 4, 3]
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [10, 20, 30, 21, 23]   (answer = [30, 23, 10, 21, 20])
    ==========================================================================

           10
          /  \
        20    30
       /  \
     21    23

    n = 5, so start at i = n/2 - 1 = 1.

    --------------------------------------------------------------------------
    i = 1 (value 20)
      children     nums[3] = 21, nums[4] = 23 -> largest is 23
      swap         nums = [10, 23, 30, 21, 20]
      continue     index 4 is a leaf -> stop
    --------------------------------------------------------------------------
    i = 0 (value 10)
      children     nums[1] = 23, nums[2] = 30 -> largest is 30
      swap         nums = [30, 23, 10, 21, 20]
      continue     index 2 is a leaf -> stop
    --------------------------------------------------------------------------
    RETURN nums = [30, 23, 10, 21, 20]

           30
          /  \
        23    10
       /  \
     21    20

    Reversing the array is not a shortcut in general: a min-heap array is not
    sorted, so its reverse may still have a child above a smaller parent.
*/
