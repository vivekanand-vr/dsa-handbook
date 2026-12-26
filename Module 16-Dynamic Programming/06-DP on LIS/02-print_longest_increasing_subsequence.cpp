#include <bits/stdc++.h>
using namespace std;

// Q: Given an integer array arr, return a longest strictly increasing
//    subsequence itself. If there are several, return the one whose list of
//    indices is lexicographically smallest.
//
// Example:
//   arr = [10, 22, 9, 33, 21, 50, 41, 60, 80]   ->  [10, 22, 33, 50, 60, 80]
//   arr = [1, 3, 2, 4]                          ->  [1, 3, 4]   (not [1, 2, 4])

/*
    Approach: remember which element each one came after

    - 01-longest_increasing_subsequence.cpp computes len[i], the LIS length ending
      at i. If we also store WHO gave the best value, the sequence can be read
      off: from[i] = the index of the element before nums[i] (or i itself for a
      start). Then follow from[] back from the end and reverse.
    - For the smallest list of indices it is easiest to go the other way round:
      let len[i] be the longest increasing subsequence that STARTS at i, and
      next[i] the element after it. Going forwards, the first index is as small as
      possible, then the second one, and so on - exactly the required order.
    - Ties: among all j > i with the best len, take the smallest j; among all
      starts with the best len, take the smallest one.

    Algorithm Steps
    ----------------
    1. For i = n - 1 down to 0: len[i] = 1, next[i] = -1. For j = i + 1 .. n - 1
       with arr[j] > arr[i]: if len[j] + 1 > len[i] (strictly), set
       len[i] = len[j] + 1 and next[i] = j.
    2. start = the smallest i with the largest len[i].
    3. Follow next[] from start and collect the values.

    Time Complexity: O(n^2) - all pairs (i, j)
    Space Complexity: O(n) - len, next and the answer
*/
vector<int> longestIncreasingSubsequence(vector<int>& arr) {
  int n = arr.size(), start = 0;
  vector<int> len(n, 1), nxt(n, -1);
  for (int i = n - 1; i >= 0; --i)
    for (int j = i + 1; j < n; ++j)
      if (arr[j] > arr[i] && len[j] + 1 > len[i]) {  // strictly better: keeps the smallest j
        len[i] = len[j] + 1;
        nxt[i] = j;
      }

  for (int i = 0; i < n; ++i)
    if (len[i] > len[start]) start = i;

  vector<int> ans;
  for (int i = start; i != -1; i = nxt[i]) ans.push_back(arr[i]);
  return ans;
}

int main() {
  vector<vector<int>> tests = {{10, 22, 9, 33, 21, 50, 41, 60, 80}, {1, 3, 2, 4}, {5, 4, 3}};
  for (auto& arr : tests) {
    cout << "LIS:";
    for (int x : longestIncreasingSubsequence(arr)) cout << " " << x;
    cout << endl;
  }
  // 10 22 33 50 60 80 / 1 3 4 / 5
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [1, 3, 2, 4]   (answer = [1, 3, 4])
    ==========================================================================

    len[i] = longest increasing subsequence that starts at i.

    --------------------------------------------------------------------------
    i = 3 (value 4)
      nothing after it          len = 1, next = -1
    --------------------------------------------------------------------------
    i = 2 (value 2)
      j = 3        4 > 2, 1 + 1 > 1 -> len = 2, next = 3
    --------------------------------------------------------------------------
    i = 1 (value 3)
      j = 2        2 is not larger
      j = 3        4 > 3 -> len = 2, next = 3
    --------------------------------------------------------------------------
    i = 0 (value 1)
      j = 1        3 > 1, 2 + 1 > 1 -> len = 3, next = 1
      j = 2        2 > 1, but 2 + 1 > 3 ? no -> keep next = 1
      j = 3        1 + 1 > 3 ? no
    --------------------------------------------------------------------------
    Follow next from start = 0
      0 (1) -> 1 (3) -> 3 (4) -> -1
    --------------------------------------------------------------------------
    RETURN [1, 3, 4]

    [1, 2, 4] is just as long, but its indices (0, 2, 3) come after (0, 1, 3).
    The strict > at j = 2 is what decides this.
*/
