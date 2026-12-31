#include <bits/stdc++.h>
using namespace std;

// Q: Given an array arr of n integers, find for every window size w from 1 to
//    n the maximum among the minimums of all windows of size w.
//
// Example:
//   arr = [10, 20, 30, 50, 10, 70, 30]  ->  [70, 30, 20, 10, 10, 10, 10]
//   arr = [10, 20, 30]                  ->  [30, 20, 10]

/*
    Approach: how far does each element stay the minimum?

    - Turn the question around. arr[i] is the minimum of every window that
      stays between the nearest smaller element on its left and on its right.
      The longest such window has len = right - left - 1 elements, so arr[i]
      is a candidate for ans[len].
    - A monotonic stack gives both borders in one pass. The stack holds indices
      with increasing values. When arr[i] is not larger than the top, the top
      is finished: i is its right border and the index below it in the stack
      is its left border.
    - Some sizes get no candidate. But a value that is the minimum of a window
      of size w + 1 is also the minimum of a window of size w (drop an element
      at one end), so ans[w] >= ans[w + 1]. One pass from the back fills them.
    - Checking every window directly is O(n^2) at best.
    - Equal values: the earlier one is popped by the later one and gets a len
      that is too short, but the last of them gets the full length.

    Algorithm Steps
    ----------------
    1. For i from 0 to n (n acts as a wall that clears the stack):
         while the top is >= arr[i], pop it, compute
         len = i - (new top, or -1) - 1, and update ans[len].
         Push i.
    2. For w from n - 1 down to 1: ans[w] = max(ans[w], ans[w + 1]).

    Time Complexity:  O(n) - every index is pushed and popped once
    Space Complexity: O(n) - the stack
*/
vector<int> maxOfMins(vector<int>& arr) {
  int n = arr.size();
  vector<int> ans(n + 1, INT_MIN);  // ans[w] for window size w, ans[0] is unused
  stack<int> st;
  for (int i = 0; i <= n; ++i) {
    while (!st.empty() && (i == n || arr[st.top()] >= arr[i])) {
      int value = arr[st.top()];
      st.pop();
      int left = st.empty() ? -1 : st.top();
      int len = i - left - 1;
      ans[len] = max(ans[len], value);
    }
    st.push(i);
  }
  for (int w = n - 1; w >= 1; --w) ans[w] = max(ans[w], ans[w + 1]);
  return vector<int>(ans.begin() + 1, ans.end());
}

int main() {
  vector<vector<int>> tests = {{10, 20, 30, 50, 10, 70, 30}, {10, 20, 30}, {5, 5, 5}};
  for (auto& arr : tests) {
    for (int x : maxOfMins(arr)) cout << x << " ";
    cout << endl;
  }
  // 70 30 20 10 10 10 10
  // 30 20 10
  // 5 5 5
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [10, 20, 30, 50, 10, 70, 30]
             (answer = [70, 30, 20, 10, 10, 10, 10])
    ==========================================================================

      index:    0    1    2    3    4    5    6
      value:   10   20   30   50   10   70   30

    Initial state: stack = [], every ans[w] is empty

    --------------------------------------------------------------------------
    i = 0 .. 3     the values rise, so nothing is popped
                   stack = [0, 1, 2, 3]
    --------------------------------------------------------------------------
    i = 4 (10)     pop 50: left = 2,  len = 4 - 2 - 1 = 1    ans[1] = 50
                   pop 30: left = 1,  len = 4 - 1 - 1 = 2    ans[2] = 30
                   pop 20: left = 0,  len = 4 - 0 - 1 = 3    ans[3] = 20
                   pop 10: left = -1, len = 4 + 1 - 1 = 4    ans[4] = 10
                   stack = [4]
    --------------------------------------------------------------------------
    i = 5 (70)     nothing to pop                            stack = [4, 5]
    i = 6 (30)     pop 70: left = 4,  len = 6 - 4 - 1 = 1    ans[1] = 70
                   stack = [4, 6]
    --------------------------------------------------------------------------
    i = 7 (wall)   pop 30: left = 4,  len = 7 - 4 - 1 = 2    ans[2] stays 30
                   pop 10: left = -1, len = 7 + 1 - 1 = 7    ans[7] = 10
    --------------------------------------------------------------------------
    Fill from the back
      ans[6] and ans[5] are empty -> 10 (from ans[7])
      ans[4] = 10, ans[3] = 20, ans[2] = 30, ans[1] = 70 are not smaller
    --------------------------------------------------------------------------
    RETURN [70, 30, 20, 10, 10, 10, 10]

    7 pushes and 7 pops for 7 elements: that is the O(n).
*/
