#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 295) Design a class that supports
//    - addNum(num)         add a number from the stream
//    - double findMedian() the median of all numbers so far: the middle value
//                          in sorted order, or the average of the two middle
//                          values if their count is even
//
// Example:
//   addNum(1), addNum(2)   findMedian()  ->  1.5
//   addNum(3)              findMedian()  ->  2.0

/*
    Approach: two heaps that meet in the middle

    - The median only needs the middle of the sorted order. Split the numbers
      into a lower half and an upper half: the median is made of the largest
      of the lower half and the smallest of the upper half.
        low:   max-heap with the smaller half  -> its top is the left middle
        high:  min-heap with the larger half   -> its top is the right middle
    - Two rules must hold after every add:
        order:  every value in low <= every value in high
        size:   low has as many values as high, or exactly one more
    - Keeping the order rule: push the number into low, then move low's
      largest to high. Whatever was added, the value crossing over is the
      largest of the lower half, so the order holds.
    - Keeping the size rule: if high is now larger, move its smallest back.
    - Inserting into a sorted array would also work, but costs O(n) per add.

    Algorithm Steps
    ----------------
    1. addNum(num): push num to low; move low.top() to high; if high has more
       values than low, move high.top() to low.
    2. findMedian(): if low has one more value, return low.top(); otherwise
       return the average of the two tops.

    Time Complexity: O(log n) for addNum - at most five heap operations;
                     O(1) for findMedian
    Space Complexity: O(n) - every number is in one of the heaps
*/
class MedianFinder {
  priority_queue<int> low;                              // smaller half, largest on top
  priority_queue<int, vector<int>, greater<int>> high;  // larger half, smallest on top

 public:
  void addNum(int num) {
    low.push(num);
    high.push(low.top());  // keeps every value in low <= every value in high
    low.pop();
    if (high.size() > low.size()) {
      low.push(high.top());
      high.pop();
    }
  }

  double findMedian() {
    if (low.size() > high.size()) return low.top();
    return ((double)low.top() + high.top()) / 2;  // double first: the int sum could overflow
  }
};

int main() {
  MedianFinder mf;
  for (int x : {5, 2, 8, 1}) {
    mf.addNum(x);
    cout << "add " << x << " -> median " << mf.findMedian() << endl;
  }
  // 5, 3.5, 5, 3.5
  return 0;
}

/*
    ==========================================================================
    DRY RUN: add 5, 2, 8, 1   (medians = 5, 3.5, 5, 3.5)
    ==========================================================================

    low is written in ascending order (top = last), high in ascending order
    (top = first), so together they read as the sorted sequence.

    --------------------------------------------------------------------------
    add 5
      push to low  low = [5], high = []
      move max     low = [], high = [5]
      rebalance    high is larger -> low = [5], high = []
      median       low has one more -> 5
    --------------------------------------------------------------------------
    add 2
      push to low  low = [2, 5], high = []
      move max     low = [2], high = [5]
      rebalance    equal sizes, nothing to do
      median       (2 + 5) / 2 = 3.5
    --------------------------------------------------------------------------
    add 8
      push to low  low = [2, 8], high = [5]
      move max     low = [2], high = [5, 8]
      rebalance    high is larger -> low = [2, 5], high = [8]
      median       low has one more -> 5
      note         8 went into low first, but crossed over at once.
    --------------------------------------------------------------------------
    add 1
      push to low  low = [1, 2, 5], high = [8]
      move max     low = [1, 2], high = [5, 8]
      rebalance    equal sizes, nothing to do
      median       (2 + 5) / 2 = 3.5
    --------------------------------------------------------------------------
    RETURN medians 5, 3.5, 5, 3.5

    | added | low       | high   | median |
    |-------|-----------|--------|--------|
    | 5     | [5]       | []     | 5      |
    | 2     | [2]       | [5]    | 3.5    |
    | 8     | [2, 5]    | [8]    | 5      |
    | 1     | [1, 2]    | [5, 8] | 3.5    |
*/
