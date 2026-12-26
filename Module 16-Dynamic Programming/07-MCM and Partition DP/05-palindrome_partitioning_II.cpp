#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 132) Cut a string s into pieces so that every piece is a
//    palindrome. Return the smallest number of cuts.
//
// Example:
//   s = "aab"      ->  1   ("aa" | "b")
//   s = "a"        ->  0
//   s = "ababbbabbababa"   ->  3   (a | babbbab | b | ababa)

/*
    Approach: choose the first piece, then solve the rest

    - Unlike 01-matrix_chain_multiplication.cpp, no interval with two free ends is
      needed. Choose the first piece s[i .. j] (it must be a palindrome); the rest
      is the string from j + 1 to the end, always a suffix. So one index is enough:
          pieces(i) = min over j >= i, s[i .. j] a palindrome, of
                      1 + pieces(j + 1),      pieces(n) = 0
      The number of cuts is the number of pieces minus 1.
    - Greedy (longest palindrome first) fails: in "abaab" the longest start is
      "aba", which leaves "a" and "b": 2 cuts. Starting with "a" leaves "baab": 1
      cut.
    - Testing s[i .. j] by comparing the characters costs O(n) for each pair and
      makes everything O(n^3). Compute a table first:
          pal[i][j] = s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1])

      1. Memoization (top-down)
      2. Tabulation (bottom-up): from the end of the string; pal can be filled in
         the same loops, since pal[i][j] only needs row i + 1

    Algorithm Steps (tabulation)
    ----------------
    1. dp[n] = 0.
    2. For i = n - 1 down to 0, for j = i .. n - 1: compute pal[i][j]; if it is
       true, dp[i] = min(dp[i], 1 + dp[j + 1]).
    3. Return dp[0] - 1.

    Time Complexity:  O(n^2) for both - all pairs (i, j) with O(1) work
    Space Complexity: memoization O(n^2) - the palindrome table + recursion stack
                      tabulation  O(n^2) - the palindrome table
*/

// 1. Memoization: fewest palindromic pieces for the suffix that starts at i
int pieces(int i, const string& s, vector<vector<bool>>& pal, vector<int>& dp) {
  int n = s.size();
  if (i == n) return 0;
  if (dp[i] != -1) return dp[i];
  int best = INT_MAX;
  for (int j = i; j < n; ++j)
    if (pal[i][j]) best = min(best, 1 + pieces(j + 1, s, pal, dp));
  return dp[i] = best;  // a single letter is a palindrome, so best is always set
}

int minCutMemo(const string& s) {
  int n = s.size();
  vector<vector<bool>> pal(n, vector<bool>(n, false));
  for (int i = n - 1; i >= 0; --i)
    for (int j = i; j < n; ++j) pal[i][j] = s[i] == s[j] && (j - i < 2 || pal[i + 1][j - 1]);
  vector<int> dp(n, -1);
  return pieces(0, s, pal, dp) - 1;
}

// 2. Tabulation
int minCut(const string& s) {
  int n = s.size();
  vector<vector<bool>> pal(n, vector<bool>(n, false));
  vector<int> dp(n + 1, INT_MAX);
  dp[n] = 0;
  for (int i = n - 1; i >= 0; --i)
    for (int j = i; j < n; ++j) {
      pal[i][j] = s[i] == s[j] && (j - i < 2 || pal[i + 1][j - 1]);
      if (pal[i][j]) dp[i] = min(dp[i], 1 + dp[j + 1]);
    }
  return dp[0] - 1;  // p pieces need p - 1 cuts
}

int main() {
  for (string s : {"aab", "a", "ababbbabbababa"})
    cout << s << ": memo = " << minCutMemo(s) << ", tab = " << minCut(s) << endl;
  // 1, 0, 3 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "aabab"   (answer = 1)
    ==========================================================================

      index:   0  1  2  3  4
      char:    a  a  b  a  b

    dp[i] = fewest palindromic pieces of s[i .. 4], dp[5] = 0.

    --------------------------------------------------------------------------
    i = 4
      "b"          1 + dp[5] = 1                       dp[4] = 1
    --------------------------------------------------------------------------
    i = 3
      "a"          1 + dp[4] = 2
      "ab"         no                                  dp[3] = 2
    --------------------------------------------------------------------------
    i = 2
      "b"          1 + dp[3] = 3
      "ba"         no
      "bab"        b == b and "a" inside: 1 + dp[5] = 1    dp[2] = 1
    --------------------------------------------------------------------------
    i = 1
      "a"          1 + dp[2] = 2
      "ab"         no
      "aba"        a == a and "b" inside: 1 + dp[4] = 2
      "abab"       no                                  dp[1] = 2
    --------------------------------------------------------------------------
    i = 0
      "a"          1 + dp[1] = 3
      "aa"         1 + dp[2] = 2
      "aab", "aaba", "aabab"   no                      dp[0] = 2
    --------------------------------------------------------------------------
    RETURN dp[0] - 1 = 1   ("aa" | "bab")
*/
