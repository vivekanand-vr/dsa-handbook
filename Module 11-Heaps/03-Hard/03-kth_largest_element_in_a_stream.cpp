#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 703) Design a class that finds the kth largest element in a
//    stream (kth in sorted order, not kth distinct).
//    - KthLargest(k, nums)  starts with the numbers in nums
//    - int add(val)         adds val and returns the current kth largest
//    There are always at least k elements when add returns.
//
// Example:
//   KthLargest(3, [4, 5, 8, 2])
//   add(3)   ->  4
//   add(5)   ->  5
//   add(10)  ->  5
//   add(9)   ->  8
//   add(4)   ->  8

/*
    Approach: a min-heap that keeps only the k largest values

    - The kth largest is the smallest of the k largest. Keep exactly those k in
      a min-heap, and the answer is always its top.
    - Elements are only ever added, so the kth largest never goes down. A value
      that drops out of the top k can therefore never come back, and it is
      safe to throw it away for good.
    - Re-sorting the whole stream on each add would cost O(n log n) per call.
    - The same idea on a fixed array is in 01-kth_largest_number_in_array.cpp.

    Algorithm Steps
    ----------------
    1. Constructor: call add for every starting number.
    2. add(val): push val; if the heap has more than k values, pop the
       smallest; return the top.

    Time Complexity: O(log k) per add, O(n log k) for the constructor - the
                     heap never holds more than k + 1 values
    Space Complexity: O(k) - the heap
*/
class KthLargest {
  int k;
  priority_queue<int, vector<int>, greater<int>> minHeap;

 public:
  KthLargest(int k, vector<int>& nums) : k(k) {
    for (int x : nums) add(x);
  }

  int add(int val) {
    minHeap.push(val);
    if ((int)minHeap.size() > k) minHeap.pop();  // no longer among the k largest
    return minHeap.top();
  }
};

int main() {
  vector<int> nums = {4, 5, 8, 2};
  KthLargest stream(3, nums);
  for (int x : {3, 5, 10, 9, 4}) cout << "add(" << x << ") -> " << stream.add(x) << endl;
  // 4, 5, 5, 8, 8
  return 0;
}

/*
    ==========================================================================
    DRY RUN: KthLargest(3, [4, 5, 8, 2]), then add 3, 5, 10, 9, 4
             (answers = 4, 5, 5, 8, 8)
    ==========================================================================

    The heap is written as a sorted list, smallest (the top) first.

    --------------------------------------------------------------------------
    Constructor
      add 4, 5, 8  heap = [4, 5, 8]
      add 2        heap = [2, 4, 5, 8] -> pop 2 -> [4, 5, 8]
    --------------------------------------------------------------------------
    add(3)
      push         heap = [3, 4, 5, 8] -> pop 3 -> [4, 5, 8]
      return       4
    --------------------------------------------------------------------------
    add(5)
      push         heap = [4, 5, 5, 8] -> pop 4 -> [5, 5, 8]
      return       5      (duplicates count separately)
    --------------------------------------------------------------------------
    add(10)
      push         heap = [5, 5, 8, 10] -> pop 5 -> [5, 8, 10]
      return       5
    --------------------------------------------------------------------------
    add(9)
      push         heap = [5, 8, 9, 10] -> pop 5 -> [8, 9, 10]
      return       8
    --------------------------------------------------------------------------
    add(4)
      push         heap = [4, 8, 9, 10] -> pop 4 -> [8, 9, 10]
      return       8
    --------------------------------------------------------------------------
    RETURN values in order: 4, 5, 5, 8, 8

    The returned values never decrease: adding numbers can only push the kth
    largest up.
*/
