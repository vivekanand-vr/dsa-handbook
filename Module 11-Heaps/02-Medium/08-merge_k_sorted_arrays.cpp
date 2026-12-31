#include <bits/stdc++.h>
using namespace std;

// Q: Given k arrays, each sorted in ascending order, merge them into one
//    sorted array. The arrays may have different lengths.
//
// Example:
//   [[1, 4, 7], [2, 5], [3, 6, 9]]  ->  [1, 2, 3, 4, 5, 6, 7, 9]
//   [[5], [], [1, 2]]               ->  [1, 2, 5]

/*
    Approach: a min-heap holding the front element of every array

    - The next value of the result is the smallest among the k fronts. A
      min-heap finds it in O(log k) instead of O(k).
    - A value alone does not say what comes after it. So the heap stores
      {value, row, column}, and when an entry is popped, the element at
      column + 1 of the same row takes its place.
    - An array can only offer its front, because everything behind it is at
      least as large. That is why k entries are enough at any time.
    - Putting everything together and sorting costs O(N log N) and ignores that
      the arrays are already sorted.
    - 04-merge_k_sorted_lists.cpp is the same idea with linked lists, where the
      node itself knows its successor.

    Algorithm Steps
    ----------------
    1. Push {first value, row, 0} for every array that is not empty.
    2. While the heap is not empty: pop the smallest entry, append its value,
       and push the next element of its row if there is one.

    Time Complexity:  O(N log k) - N elements in total, each is pushed and
                      popped once from a heap of at most k entries
    Space Complexity: O(k) - the heap, not counting the output
*/
vector<int> mergeKArrays(vector<vector<int>>& arrays) {
  priority_queue<array<int, 3>, vector<array<int, 3>>, greater<>> pq;  // {value, row, column}
  for (int row = 0; row < (int)arrays.size(); ++row)
    if (!arrays[row].empty()) pq.push({arrays[row][0], row, 0});

  vector<int> res;
  while (!pq.empty()) {
    auto [value, row, col] = pq.top();
    pq.pop();
    res.push_back(value);
    if (col + 1 < (int)arrays[row].size()) pq.push({arrays[row][col + 1], row, col + 1});
  }
  return res;
}

int main() {
  vector<vector<vector<int>>> tests = {{{1, 4, 7}, {2, 5}, {3, 6, 9}}, {{5}, {}, {1, 2}}, {{1, 1}, {1}}};
  for (auto& arrays : tests) {
    for (int x : mergeKArrays(arrays)) cout << x << " ";
    cout << endl;
  }
  // 1 2 3 4 5 6 7 9
  // 1 2 5
  // 1 1 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: [[1, 4, 7], [2, 5], [3, 6, 9]]   (answer = 1 2 3 4 5 6 7 9)
    ==========================================================================

    Tracked state:
      heap - {value, row, column}, smallest first
      res  - the merged values so far

    Initial state: heap = {1,0,0} {2,1,0} {3,2,0}, res = []

    --------------------------------------------------------------------------
      pop 1 (row 0)     push 4     heap = 2 3 4     res = 1
      pop 2 (row 1)     push 5     heap = 3 4 5     res = 1 2
      pop 3 (row 2)     push 6     heap = 4 5 6     res = 1 2 3
    --------------------------------------------------------------------------
      pop 4 (row 0)     push 7     heap = 5 6 7     res = 1 2 3 4
      pop 5 (row 1)     row 1 is finished, nothing to push
                                   heap = 6 7       res = 1 2 3 4 5
      pop 6 (row 2)     push 9     heap = 7 9       res = 1 2 3 4 5 6
    --------------------------------------------------------------------------
      pop 7 (row 0)     row 0 is finished
                                   heap = 9         res = 1 2 3 4 5 6 7
      pop 9 (row 2)     row 2 is finished
                                   heap = empty     res = 1 2 3 4 5 6 7 9
    --------------------------------------------------------------------------
    RETURN [1, 2, 3, 4, 5, 6, 7, 9]

    The heap never held more than k = 3 entries, one for each array.
*/
