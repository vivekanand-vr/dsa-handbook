#include <bits/stdc++.h>
using namespace std;

// Q: Given an array arr, return the length of its longest bitonic subsequence:
//    one that is first strictly increasing and then strictly decreasing. A
//    subsequence that is only increasing or only decreasing counts as well.
//
// Example:
//   arr = [1, 11, 2, 10, 4, 5, 2, 1]   ->  6   (1, 2, 10, 4, 2, 1)
//   arr = [5, 1, 4, 2, 3, 6, 8, 7]     ->  6   (1, 2, 3, 6, 8, 7)
//   arr = [12, 11, 40, 5, 3, 1]        ->  5   (12, 11, 5, 3, 1)

/*
    Approach: choose the peak; LIS on its left, LDS on its right

    - A bitonic subsequence has one largest element, the peak. For the peak arr[i]
      the two sides do not affect each other:
        up[i]    the longest increasing subsequence that ends at i
        down[i]  the longest decreasing subsequence that starts at i
      The best one with this peak has up[i] + down[i] - 1 elements; the peak is in
      both, so subtract 1.
    - up is the array of 01-longest_increasing_subsequence.cpp. down is the same
      computation from the right: read backwards, a decreasing sequence is an
      increasing one.
    - With the peak at one end, one of the two values is 1, so purely increasing or
      decreasing sequences are included.
    - (Some versions require both sides to be non-empty. Then skip the peaks with
      up[i] == 1 or down[i] == 1.)

    Algorithm Steps
    ----------------
    1. up[i] = 1 + max(up[j]) over j < i with arr[j] < arr[i].
    2. down[i] = 1 + max(down[j]) over j > i with arr[j] < arr[i], from right to
       left.
    3. Return the largest up[i] + down[i] - 1.

    Time Complexity: O(n^2) - two LIS passes
    Space Complexity: O(n) - the arrays up and down
*/
int longestBitonicSubsequence(vector<int>& arr) {
  int n = arr.size(), best = 0;
  vector<int> up(n, 1), down(n, 1);
  for (int i = 0; i < n; ++i)
    for (int j = 0; j < i; ++j)
      if (arr[j] < arr[i]) up[i] = max(up[i], up[j] + 1);

  for (int i = n - 1; i >= 0; --i) {
    for (int j = n - 1; j > i; --j)
      if (arr[j] < arr[i]) down[i] = max(down[i], down[j] + 1);
    best = max(best, up[i] + down[i] - 1);  // the peak is counted twice
  }
  return best;
}

int main() {
  vector<vector<int>> tests = {{1, 11, 2, 10, 4, 5, 2, 1}, {5, 1, 4, 2, 3, 6, 8, 7}, {12, 11, 40, 5, 3, 1}};
  for (auto& arr : tests) cout << "longest bitonic: " << longestBitonicSubsequence(arr) << endl;
  // 6, 6, 5
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [1, 11, 2, 10, 4, 5, 2, 1]   (answer = 6)
    ==========================================================================

      | i        | 0 | 1  | 2 | 3  | 4 | 5 | 6 | 7 |
      |----------|---|----|---|----|---|---|---|---|
      | arr      | 1 | 11 | 2 | 10 | 4 | 5 | 2 | 1 |
      | up       | 1 | 2  | 2 | 3  | 3 | 4 | 2 | 1 |
      | down     | 1 | 5  | 2 | 4  | 3 | 3 | 2 | 1 |
      | sum - 1  | 1 | 6  | 3 | 6  | 5 | 6 | 3 | 1 |

    --------------------------------------------------------------------------
    Peak 11 (i = 1)
      up           1, 11                       2
      down         11, 10, 4, 2, 1             5
      total        2 + 5 - 1 = 6
    --------------------------------------------------------------------------
    Peak 10 (i = 3)
      up           1, 2, 10                    3
      down         10, 4, 2, 1                 4
      total        3 + 4 - 1 = 6
    --------------------------------------------------------------------------
    Peak 5 (i = 5)
      up           1, 2, 4, 5                  4
      down         5, 2, 1                     3
      total        4 + 3 - 1 = 6
    --------------------------------------------------------------------------
    RETURN 6

    Three different peaks reach the same length.
*/
