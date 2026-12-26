#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1043) Split an array arr into neighbouring parts of length at most
//    k. Then every element of a part becomes the largest value of that part.
//    Return the largest possible sum after that.
//
// Example:
//   arr = [1, 15, 7, 9, 2, 5, 10], k = 3   ->  84
//         ([15, 15, 15, 9, 10, 10, 10])
//   arr = [1, 4, 1, 5, 7, 3, 6, 1, 9, 9, 3], k = 4   ->  83
//   arr = [1], k = 1                       ->  1

/*
    Approach: choose the length of the first part, then solve the rest

    - As in 05-palindrome_partitioning_II.cpp, what is left after the first part is
      a suffix, so the state is one index:
          best(i) = max over len = 1 .. k of
                    len * max(arr[i .. i + len - 1]) + best(i + len),
          best(n) = 0
    - The largest value does not have to be searched each time: when the part grows
      by one element, update the maximum with it.
    - Greedy (put the large values into long parts) fails, because large values
      compete for the same small neighbours.

      1. Memoization (top-down)
      2. Tabulation (bottom-up): from the end of the array

    Algorithm Steps (tabulation)
    ----------------
    1. dp[n] = 0.
    2. For i = n - 1 down to 0: largest = 0; for len = 1 .. k with i + len <= n:
         largest = max(largest, arr[i + len - 1]),
         dp[i] = max(dp[i], len * largest + dp[i + len]).
    3. Return dp[0].

    Time Complexity:  O(n * k) for both - k lengths per start
    Space Complexity: memoization O(n) - the array + recursion stack
                      tabulation  O(n) - the array
*/

// 1. Memoization
int best(int i, int k, vector<int>& arr, vector<int>& dp) {
  int n = arr.size();
  if (i == n) return 0;
  if (dp[i] != -1) return dp[i];
  int ans = 0, largest = 0;
  for (int len = 1; len <= k && i + len <= n; ++len) {
    largest = max(largest, arr[i + len - 1]);
    ans = max(ans, len * largest + best(i + len, k, arr, dp));
  }
  return dp[i] = ans;
}

int maxSumMemo(vector<int>& arr, int k) {
  vector<int> dp(arr.size(), -1);
  return best(0, k, arr, dp);
}

// 2. Tabulation
int maxSumAfterPartitioning(vector<int>& arr, int k) {
  int n = arr.size();
  vector<int> dp(n + 1, 0);
  for (int i = n - 1; i >= 0; --i) {
    int largest = 0;
    for (int len = 1; len <= k && i + len <= n; ++len) {
      largest = max(largest, arr[i + len - 1]);  // the part grew by this element
      dp[i] = max(dp[i], len * largest + dp[i + len]);
    }
  }
  return dp[0];
}

int main() {
  vector<pair<vector<int>, int>> tests = {
      {{1, 15, 7, 9, 2, 5, 10}, 3}, {{1, 4, 1, 5, 7, 3, 6, 1, 9, 9, 3}, 4}, {{1}, 1}};
  for (auto& [arr, k] : tests)
    cout << "k = " << k << ": memo = " << maxSumMemo(arr, k) << ", tab = " << maxSumAfterPartitioning(arr, k) << endl;
  // 84, 83, 1 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [1, 15, 7, 9, 2, 5, 10], k = 3   (answer = 84)
    ==========================================================================

    dp[7] = 0. Each line shows len * largest + dp[i + len].

    --------------------------------------------------------------------------
    i = 6 (10)
      len 1        1 * 10 + 0 = 10                     dp[6] = 10
    --------------------------------------------------------------------------
    i = 5 (5)
      len 1        1 * 5 + 10 = 15
      len 2        2 * 10 + 0 = 20                     dp[5] = 20
    --------------------------------------------------------------------------
    i = 4 (2)
      len 1        1 * 2 + 20 = 22
      len 2        2 * 5 + 10 = 20
      len 3        3 * 10 + 0 = 30                     dp[4] = 30
    --------------------------------------------------------------------------
    i = 3 (9)
      len 1        1 * 9 + 30 = 39
      len 2        2 * 9 + 20 = 38
      len 3        3 * 9 + 10 = 37                     dp[3] = 39
    --------------------------------------------------------------------------
    i = 2 (7)
      len 1        1 * 7 + 39 = 46
      len 2        2 * 9 + 30 = 48
      len 3        3 * 9 + 20 = 47                     dp[2] = 48
    --------------------------------------------------------------------------
    i = 1 (15)
      len 1        1 * 15 + 48 = 63
      len 2        2 * 15 + 39 = 69
      len 3        3 * 15 + 30 = 75                    dp[1] = 75
    --------------------------------------------------------------------------
    i = 0 (1)
      len 1        1 * 1 + 75 = 76
      len 2        2 * 15 + 48 = 78
      len 3        3 * 15 + 39 = 84                    dp[0] = 84
    --------------------------------------------------------------------------
    RETURN 84   (parts [1,15,7] [9] [2,5,10]: 45 + 9 + 30)
*/
