#include <bits/stdc++.h>
using namespace std;

// Q: Given two arrays A and B of the same length n and an integer k, form sums
//    by adding one element of A and one element of B. Return the k largest
//    sums (over all n * n index pairs) in descending order.
//
// Example:
//   A = [3, 2], B = [1, 4], k = 2              ->  [7, 6]        (3+4, 2+4)
//   A = [1, 4, 2, 3], B = [2, 5, 1, 6], k = 4  ->  [10, 9, 9, 8]

/*
    Approach: best-first search over the sorted index grid

    - All n * n sums are too many when n is large. Sort both arrays in
      descending order. Then the pair (0, 0) is the largest sum, and moving
      either index forward can only make the sum smaller or equal.
    - So the next largest sum is always next to a pair already taken: after
      taking (i, j), the only new candidates are (i + 1, j) and (i, j + 1). A
      max-heap of the candidates gives the best one.
    - Most pairs can be reached twice: (1, 1) comes from (0, 1) and from
      (1, 0). Without a "seen" set the same pair would be output twice.
    - Nothing is missed: before (i, j) can be the best remaining pair, the
      pair (i - 1, j) or (i, j - 1), which is at least as large, has been
      taken, and that pushed (i, j).

    Algorithm Steps
    ----------------
    1. Sort A and B in descending order.
    2. Push (A[0] + B[0], 0, 0) and mark (0, 0) as seen.
    3. k times: pop the largest (sum, i, j) and output sum. Push (i + 1, j) and
       (i, j + 1) if they are inside the arrays and not seen yet.

    Time Complexity: O(n log n + k log k) - sorting, plus k pops and at most
                     2k pushes
    Space Complexity: O(k) - the heap and the seen set
*/
vector<int> maxCombinations(vector<int> A, vector<int> B, int k) {
  sort(A.rbegin(), A.rend());
  sort(B.rbegin(), B.rend());
  int n = A.size();

  priority_queue<tuple<int, int, int>> maxHeap;  // {sum, i, j}
  set<pair<int, int>> seen;
  maxHeap.push({A[0] + B[0], 0, 0});
  seen.insert({0, 0});

  vector<int> ans;
  while (k-- > 0 && !maxHeap.empty()) {
    auto [sum, i, j] = maxHeap.top();
    maxHeap.pop();
    ans.push_back(sum);
    if (i + 1 < n && seen.insert({i + 1, j}).second) maxHeap.push({A[i + 1] + B[j], i + 1, j});
    if (j + 1 < n && seen.insert({i, j + 1}).second) maxHeap.push({A[i] + B[j + 1], i, j + 1});
  }
  return ans;
}

int main() {
  auto show = [](const vector<int>& v) {
    cout << "[";
    for (int i = 0; i < (int)v.size(); ++i) cout << (i ? ", " : "") << v[i];
    cout << "]" << endl;
  };
  show(maxCombinations({3, 2}, {1, 4}, 2));              // [7, 6]
  show(maxCombinations({1, 4, 2, 3}, {2, 5, 1, 6}, 4));  // [10, 9, 9, 8]
  return 0;
}

/*
    ==========================================================================
    DRY RUN: A = [1, 4, 2, 3], B = [2, 5, 1, 6], k = 4
             (answer = [10, 9, 9, 8])
    ==========================================================================

    Sorted: A = [4, 3, 2, 1], B = [6, 5, 2, 1]

      A + B | 6    5    2    1
      ------+-------------------
        4   | 10   9    6    5
        3   |  9   8    5    4
        2   |  8   7    4    3
        1   |  7   6    3    2

    Initial state: heap = [10 (0,0)]

    --------------------------------------------------------------------------
    pop 10 (0,0)
      output       [10]
      push         (1,0) = 3 + 6 = 9 and (0,1) = 4 + 5 = 9
      heap         [9 (1,0), 9 (0,1)]
    --------------------------------------------------------------------------
    pop 9 (1,0)
      output       [10, 9]
      push         (2,0) = 2 + 6 = 8 and (1,1) = 3 + 5 = 8
      heap         [9 (0,1), 8 (2,0), 8 (1,1)]
    --------------------------------------------------------------------------
    pop 9 (0,1)
      output       [10, 9, 9]
      (1,1)        already seen -> not pushed again
      push         (0,2) = 4 + 2 = 6
      heap         [8 (2,0), 8 (1,1), 6 (0,2)]
    --------------------------------------------------------------------------
    pop 8 (2,0)
      output       [10, 9, 9, 8]         k = 4 sums found
    --------------------------------------------------------------------------
    RETURN [10, 9, 9, 8]

    Only 4 of the 16 pairs were taken and a few more pushed. The seen set
    mattered at the third pop, where (1,1) would have entered the heap twice.
*/
