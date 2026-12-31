#include <bits/stdc++.h>
using namespace std;

// Q: Given an array arr and a window size k, return how many different values
//    each window of k consecutive elements contains.
//
// Example:
//   arr = [1, 2, 1, 3, 4, 3], k = 3  ->  [2, 3, 3, 2]
//   arr = [1, 1, 2, 2], k = 1        ->  [1, 1, 1, 1]

/*
    Approach: fixed window with a frequency map

    - Neighbouring windows share k - 1 elements, so do not count each one from
      zero. One value enters, one value leaves.
    - A set is not enough: when a value leaves, another copy of it may still be
      inside the window. A map from value to count knows the difference.
    - Erase a value from the map when its count reaches 0. Then freq.size() is
      always the number of different values in the window.
    - Building a set for every window takes O(n * k).

    Algorithm Steps
    ----------------
    1. For each index i: ++freq[arr[i]].
    2. If i >= k, the element arr[i - k] has left: lower its count and erase it
       at 0.
    3. If i >= k - 1, the window is full: append freq.size().

    Time Complexity:  O(n) - one map insert and one removal per element
    Space Complexity: O(k) - at most k different values at a time (one more
                      for a moment, before the old one is removed)
*/
vector<int> distinctInWindows(vector<int>& arr, int k) {
  unordered_map<int, int> freq;
  vector<int> res;
  for (int i = 0; i < (int)arr.size(); ++i) {
    ++freq[arr[i]];
    if (i >= k && --freq[arr[i - k]] == 0) freq.erase(arr[i - k]);  // last copy is gone
    if (i >= k - 1) res.push_back(freq.size());
  }
  return res;
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{1, 2, 1, 3, 4, 3}, 3}, {{1, 1, 2, 2}, 1}, {{4, 4, 4}, 2}};
  for (auto& [arr, k] : tests) {
    for (int x : distinctInWindows(arr, k)) cout << x << " ";
    cout << endl;
  }
  // 2 3 3 2
  // 1 1 1 1
  // 1 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [1, 2, 1, 3, 4, 3], k = 3   (answer = [2, 3, 3, 2])
    ==========================================================================

    Tracked state:
      freq - value: how many copies are in the window
      res  - one count for each full window

    Initial state: freq = {}, res = []

    --------------------------------------------------------------------------
    i = 0, 1     add 1, add 2              freq = {1:1, 2:1}
                 the window is not full yet
    i = 2        add 1                     freq = {1:2, 2:1}
                 window [1, 2, 1] -> 2                       res = [2]
    --------------------------------------------------------------------------
    i = 3        add 3, remove arr[0] = 1  freq = {1:1, 2:1, 3:1}
                 a copy of 1 is still inside
                 window [2, 1, 3] -> 3                       res = [2, 3]
    --------------------------------------------------------------------------
    i = 4        add 4, remove arr[1] = 2  freq = {1:1, 3:1, 4:1}
                 the count of 2 is 0 -> erased
                 window [1, 3, 4] -> 3                       res = [2, 3, 3]
    --------------------------------------------------------------------------
    i = 5        add 3, remove arr[2] = 1  freq = {3:2, 4:1}
                 window [3, 4, 3] -> 2                       res = [2, 3, 3, 2]
    --------------------------------------------------------------------------
    RETURN [2, 3, 3, 2]

    i = 3 is the step a set would get wrong: removing 1 from a set would forget
    the second 1 and report 2.
*/
