#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 307) An integer array nums is given. Support two operations, in
//    any order and up to 30,000 times:
//    - update(index, val)      set nums[index] to val
//    - sumRange(left, right)   the sum of nums[left .. right]
//
// Example:
//   nums = [1, 3, 5]
//   sumRange(0, 2)  ->  9
//   update(1, 2)        nums = [1, 2, 5]
//   sumRange(0, 2)  ->  8

/*
    Approach: Fenwick tree (binary indexed tree)

    - A plain array updates in O(1) but sums in O(n). Prefix sums answer in O(1)
      but one update changes O(n) of them. A Fenwick tree does both in O(log n).
    - Positions are numbered from 1. tree[i] holds the sum of a block that ENDS
      at i and is as long as the lowest set bit of i: tree[6] covers 5..6
      (6 = 110, lowest bit 2), tree[8] covers 1..8.
    - i & -i gives this lowest set bit.
    - Prefix sum up to i: take tree[i], then jump to the position just before its
      block, i - (i & -i). Each jump removes one set bit, so there are at most
      log2(n) + 1 jumps.
    - Adding to position i: exactly the blocks that contain i must change. They
      are found by i + (i & -i), again and again, up to n.
    - The sum of a range is the difference of two prefix sums. This needs an
      operation that can be undone. Sums and XOR can, minimum and maximum can
      not: those need a segment tree.

    Algorithm Steps
    ----------------
    1. Constructor: start with zeros and add every number.
    2. update: work out the change, store the new value, add the change.
    3. sumRange: prefix(right + 1) - prefix(left).

    Time Complexity: O(log n) per operation, O(n log n) to build
    Space Complexity: O(n) - the tree and a copy of the array
*/
class NumArray {
 public:
  vector<int> nums;
  vector<int> tree;  // tree[i] = sum of the (i & -i) numbers that end at i

  NumArray(vector<int>& values) {
    nums = values;
    tree.assign(nums.size() + 1, 0);
    for (int i = 0; i < (int)nums.size(); ++i) {
      add(i + 1, nums[i]);
    }
  }

  // adds delta at position i, counted from 1
  void add(int i, int delta) {
    while (i < (int)tree.size()) {
      tree[i] += delta;
      i += i & -i;  // the next larger block that contains i
    }
  }

  // sum of the first i numbers
  int prefix(int i) {
    int sum = 0;
    while (i > 0) {
      sum += tree[i];
      i -= i & -i;  // the position just before this block
    }
    return sum;
  }

  void update(int index, int val) {
    int delta = val - nums[index];
    nums[index] = val;
    add(index + 1, delta);
  }

  int sumRange(int left, int right) {
    return prefix(right + 1) - prefix(left);
  }
};

int main() {
  vector<int> nums = {1, 3, 5};
  NumArray a(nums);
  cout << "sumRange(0, 2) = " << a.sumRange(0, 2) << endl;  // 9
  a.update(1, 2);
  cout << "after update(1, 2): " << a.sumRange(0, 2) << endl;  // 8
  cout << "sumRange(1, 1) = " << a.sumRange(1, 1) << endl;     // 2
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [3, 2, 5, 1, 4, 6], sumRange(1, 4), update(2, 7),
             sumRange(1, 4)
    ==========================================================================

    The tree after the constructor:

      position i:    1     2     3     4     5     6
      i & -i:        1     2     1     4     1     2
      covers:       1..1  1..2  3..3  1..4  5..5  5..6
      tree[i]:       3     5     5    11     4    10

    --------------------------------------------------------------------------
    sumRange(1, 4) = prefix(5) - prefix(1)
      prefix(5)    i = 5: sum = 4      next i = 5 - 1 = 4
                   i = 4: sum = 15     next i = 4 - 4 = 0
      prefix(1)    i = 1: sum = 3      next i = 0
      answer       15 - 3 = 12         (2 + 5 + 1 + 4)
    --------------------------------------------------------------------------
    update(2, 7)
      delta        7 - 5 = 2, position 3
      i = 3        tree[3] = 5 + 2 = 7       next i = 3 + 1 = 4
      i = 4        tree[4] = 11 + 2 = 13     next i = 4 + 4 = 8, past the end
    --------------------------------------------------------------------------
    sumRange(1, 4) = prefix(5) - prefix(1)
      prefix(5)    4 + 13 = 17
      prefix(1)    3
      answer       17 - 3 = 14
    --------------------------------------------------------------------------
    RETURN 12, 14

    The update changed 2 of 6 blocks. tree[5] and tree[6] do not contain
    position 3 and were never touched.
*/
