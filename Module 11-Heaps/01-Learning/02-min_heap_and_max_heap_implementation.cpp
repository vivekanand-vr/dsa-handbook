#include <bits/stdc++.h>
using namespace std;

// Q: Implement a heap that can work as a min-heap or as a max-heap, with
//    - build from an existing array
//    - insert(x), peek(), extract()
//    peek and extract refer to the smallest value of a min-heap and to the
//    largest value of a max-heap.
//
// Example:
//   nums = [5, 3, 8, 1, 9, 2]
//   min-heap: peek() = 1, extracting all gives 1 2 3 5 8 9
//   max-heap: peek() = 9, extracting all gives 9 8 5 3 2 1

/*
    Approach: one heap with a "who goes above whom" test, built bottom-up

    - Min-heap and max-heap are the same structure; only the comparison
      differs. above(a, b) says whether a must sit above b: a < b for a
      min-heap, a > b for a max-heap. Everything else is shared.
    - Building by n inserts costs O(n log n). Building in place is cheaper:
      leaves are already heaps of size 1, so call heapify (sift down) on every
      internal node from the last one, n/2 - 1, back to the root. When node i
      is processed both of its subtrees are already heaps, so one sift down
      makes the whole subtree at i a heap.
    - Why that is O(n): half of the nodes are leaves (0 steps), a quarter can
      move down 1 level, an eighth 2 levels ... n * (1/4 + 2/8 + 3/16 + ...)
      adds up to at most n.

    Algorithm Steps
    ----------------
    1. build: copy the array; for i = n/2 - 1 down to 0, heapify(i).
    2. heapify(i): find the best among i and its children; if it is not i,
       swap and continue from that child.
    3. insert(x): append x and swap it up while above(x, parent).
    4. extract(): save the root, move the last value to the root, shrink,
       heapify(0).

    Time Complexity: O(n) to build, O(log n) for insert and extract, O(1) for
                     peek - one path of the tree at most
    Space Complexity: O(n) - the array; the operations work in place
*/
class BinaryHeap {
  vector<int> a;
  bool isMin;

  bool above(int x, int y) { return isMin ? x < y : x > y; }

  void heapify(int i) {
    int n = a.size();
    while (true) {
      int best = i, l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && above(a[l], a[best])) best = l;
      if (r < n && above(a[r], a[best])) best = r;
      if (best == i) return;
      swap(a[i], a[best]);
      i = best;
    }
  }

 public:
  BinaryHeap(const vector<int>& nums, bool isMin) : a(nums), isMin(isMin) {
    // leaves are heaps already; go from the last internal node to the root
    for (int i = (int)a.size() / 2 - 1; i >= 0; --i) heapify(i);
  }

  bool empty() { return a.empty(); }
  int peek() { return a.empty() ? -1 : a[0]; }

  void insert(int x) {
    a.push_back(x);
    int i = a.size() - 1;
    while (i > 0 && above(a[i], a[(i - 1) / 2])) {
      swap(a[i], a[(i - 1) / 2]);
      i = (i - 1) / 2;
    }
  }

  int extract() {
    if (a.empty()) return -1;
    int root = a[0];
    a[0] = a.back();
    a.pop_back();
    heapify(0);
    return root;
  }
};

int main() {
  vector<int> nums = {5, 3, 8, 1, 9, 2};
  for (bool isMin : {true, false}) {
    BinaryHeap h(nums, isMin);
    cout << (isMin ? "min-heap" : "max-heap") << ": peek = " << h.peek();
    h.insert(4);
    cout << ", insert 4, extract all = ";
    while (!h.empty()) cout << h.extract() << " ";
    cout << endl;
  }
  // min-heap: peek 1, then 1 2 3 4 5 8 9
  // max-heap: peek 9, then 9 8 5 4 3 2 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: build a min-heap from [5, 3, 8, 1, 9, 2]   (root = 1)
    ==========================================================================

    n = 6, so the internal nodes are 0 .. 2 and the leaves are 3 .. 5.

             5                 index 0
           /   \
          3     8              index 1, 2
         / \   /
        1   9 2                index 3, 4, 5

    --------------------------------------------------------------------------
    i = 2 (value 8)
      child        a[5] = 2 -> best is 2, swap       a = [5, 3, 2, 1, 9, 8]
      continue     index 5 is a leaf -> stop
    --------------------------------------------------------------------------
    i = 1 (value 3)
      children     a[3] = 1, a[4] = 9 -> best is 1   a = [5, 1, 2, 3, 9, 8]
      continue     index 3 is a leaf -> stop
    --------------------------------------------------------------------------
    i = 0 (value 5)
      children     a[1] = 1, a[2] = 2 -> best is 1   a = [1, 5, 2, 3, 9, 8]
      continue     index 1: children 3 and 9 -> best is 3
                                                     a = [1, 3, 2, 5, 9, 8]
      continue     index 3 is a leaf -> stop
    --------------------------------------------------------------------------
    RETURN a = [1, 3, 2, 5, 9, 8]

             1
           /   \
          3     2
         / \   /
        5   9 8

    Only 4 swaps were needed. Going from the bottom up is essential: heapify
    is only correct when both subtrees of i are already heaps.
*/
