#include <bits/stdc++.h>
using namespace std;

// Q: Implement a priority queue (largest value first) using a binary heap.
//    Support:
//    - push(x)        insert x
//    - top()          return the largest value (-1 if empty)
//    - pop()          remove and return the largest value (-1 if empty)
//    - changePriority(i, x)  set the value at heap index i to x
//    - remove(i)      delete the value at heap index i
//
// Example:
//   push 45, 31, 14, 13, 20, 7, 11, 12, 7   ->  heap = [45, 31, 14, 13, 20, 7, 11, 12, 7]
//   pop()                                   ->  45, heap = [31, 20, 14, 13, 7, 7, 11, 12]
//   changePriority(2, 49)                   ->  heap = [49, 20, 31, 13, 7, 7, 11, 12]
//   remove(3)                               ->  heap = [49, 20, 31, 12, 7, 7, 11]

/*
    Approach: a complete binary tree stored in an array, repaired along one path

    - A priority queue only ever needs its best element. A sorted array gives
      that, but inserting costs O(n). A binary MAX-heap keeps a weaker order -
      every parent >= its children - which is enough to put the largest value
      at the root and cheap to repair.
    - The tree is complete (filled level by level, left to right), so it needs
      no pointers. With 0-based indices:
          parent(i) = (i - 1) / 2,  left(i) = 2i + 1,  right(i) = 2i + 2
    - Only two repairs exist, and every operation is one of them:
        siftUp(i):    the value may be too big for its place - swap it with
                      its parent while it is larger.
        siftDown(i):  the value may be too small - swap it with its LARGER
                      child while that child is larger. Taking the larger
                      child matters: it becomes the parent of the other one.
    - push appends at the end (the only place that keeps the tree complete)
      and sifts up. pop moves the last value to the root and sifts down.
    - remove(i) puts the last value into slot i. That value comes from another
      branch, so it may need to go either way: sift up, then sift down (at
      most one of them moves anything).

    Algorithm Steps
    ----------------
    1. push(x): append x, siftUp(last index).
    2. pop(): save the root, copy the last value to the root, shrink the
       array, siftDown(0), return the saved value.
    3. changePriority(i, x): write x; siftUp(i) if it grew, else siftDown(i).
    4. remove(i): copy the last value into slot i, shrink, siftUp(i), siftDown(i).

    Time Complexity: O(log n) for push, pop, changePriority and remove - they
                     follow one root-to-leaf path; top is O(1)
    Space Complexity: O(n) - the array
*/
class PriorityQueue {
  vector<int> heap;

  void siftUp(int i) {
    while (i > 0 && heap[(i - 1) / 2] < heap[i]) {
      swap(heap[i], heap[(i - 1) / 2]);
      i = (i - 1) / 2;
    }
  }

  void siftDown(int i) {
    int n = heap.size();
    while (true) {
      int largest = i, l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && heap[l] > heap[largest]) largest = l;
      if (r < n && heap[r] > heap[largest]) largest = r;
      if (largest == i) return;  // both children are smaller: in place
      swap(heap[i], heap[largest]);
      i = largest;
    }
  }

 public:
  bool empty() { return heap.empty(); }

  int top() { return heap.empty() ? -1 : heap[0]; }

  void push(int x) {
    heap.push_back(x);
    siftUp(heap.size() - 1);
  }

  int pop() {
    if (heap.empty()) return -1;
    int best = heap[0];
    heap[0] = heap.back();
    heap.pop_back();
    if (!heap.empty()) siftDown(0);
    return best;
  }

  void changePriority(int i, int x) {
    int old = heap[i];
    heap[i] = x;
    if (x > old) siftUp(i);
    else siftDown(i);
  }

  void remove(int i) {
    heap[i] = heap.back();
    heap.pop_back();
    if (i == (int)heap.size()) return;  // it was the last slot
    siftUp(i);
    siftDown(i);
  }

  void print() {
    cout << "[";
    for (int i = 0; i < (int)heap.size(); ++i) cout << (i ? ", " : "") << heap[i];
    cout << "]" << endl;
  }
};

int main() {
  PriorityQueue pq;
  for (int x : {45, 31, 14, 13, 20, 7, 11, 12, 7}) pq.push(x);
  cout << "after pushes:           ";
  pq.print();

  cout << "pop() = " << pq.pop() << ":             ";
  pq.print();

  pq.changePriority(2, 49);
  cout << "changePriority(2, 49):  ";
  pq.print();

  pq.remove(3);
  cout << "remove(3):              ";
  pq.print();

  cout << "popping everything:     ";
  while (!pq.empty()) cout << pq.pop() << " ";  // comes out sorted, largest first
  cout << endl;
  return 0;
}

/*
    ==========================================================================
    DRY RUN: push 4, 9, 7, 10 then pop()   (answer = 10)
    ==========================================================================

    Initial state: heap = []

    --------------------------------------------------------------------------
    push 4
      append       heap = [4]            index 0 has no parent
    --------------------------------------------------------------------------
    push 9
      append       heap = [4, 9]
      siftUp(1)    parent(1) = 0: 4 < 9 -> swap      heap = [9, 4]
    --------------------------------------------------------------------------
    push 7
      append       heap = [9, 4, 7]
      siftUp(2)    parent(2) = 0: 9 < 7 ? no -> stop
    --------------------------------------------------------------------------
    push 10
      append       heap = [9, 4, 7, 10]
      siftUp(3)    parent(3) = 1: 4 < 10 -> swap     heap = [9, 10, 7, 4]
                   parent(1) = 0: 9 < 10 -> swap     heap = [10, 9, 7, 4]

                        10
                       /  \
                      9    7
                     /
                    4
    --------------------------------------------------------------------------
    pop()
      save         best = 10
      last to root heap = [4, 9, 7]
      siftDown(0)  children 9 and 7, the larger is 9 > 4 -> swap
                   heap = [9, 4, 7]
                   index 1 has no children -> stop
    --------------------------------------------------------------------------
    RETURN 10

    Note: swapping with the smaller child (7) would have put 7 above 9 and
    broken the heap. That is why siftDown always picks the larger one.
*/
