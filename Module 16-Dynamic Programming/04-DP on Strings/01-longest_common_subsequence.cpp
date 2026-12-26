#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1143) Given two strings a and b, return the length of their
//    longest common subsequence (LCS), or 0 if there is none. A subsequence
//    keeps the order of the characters but may skip some.
//
// Example:
//   a = "abcde", b = "ace"   ->  3   ("ace")
//   a = "abc", b = "abc"     ->  3
//   a = "abc", b = "def"     ->  0

/*
    Approach: compare the last characters of two prefixes

    - Let lcs(i, j) = the LCS length of the first i characters of a and the first
      j characters of b.
        a[i-1] == b[j-1]:  use this pair: 1 + lcs(i - 1, j - 1). Matching the two
                           last characters is never worse than leaving one of
                           them for an earlier partner.
        otherwise:         at least one of the two characters is not in the LCS:
                           max(lcs(i - 1, j), lcs(i, j - 1)).
    - Base case: an empty prefix has nothing in common with anything: 0. Using
      prefix LENGTHS instead of last indices makes this row 0 and column 0, so
      there are no negative indices.
    - Comparing all subsequences would be O(2^n).

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: row i reads row i - 1 (at j and j - 1) and itself (at
         j - 1), so two rows are enough.

    Algorithm Steps (space optimized)
    ----------------
    1. prev = zeros (the empty prefix of a).
    2. For i = 1 .. n, for j = 1 .. m:
         equal characters: cur[j] = 1 + prev[j - 1]
         otherwise:        cur[j] = max(prev[j], cur[j - 1])
       then prev = cur.
    3. Return prev[m].

    Time Complexity:  O(n * m) for all three - each pair of prefixes once
    Space Complexity: memoization O(n * m) - the table + recursion stack
                      tabulation  O(n * m) - the table
                      optimized   O(m) - two rows
*/

// 1. Memoization
int lcs(int i, int j, const string& a, const string& b, vector<vector<int>>& dp) {
  if (i == 0 || j == 0) return 0;
  if (dp[i][j] != -1) return dp[i][j];
  if (a[i - 1] == b[j - 1]) return dp[i][j] = 1 + lcs(i - 1, j - 1, a, b, dp);
  return dp[i][j] = max(lcs(i - 1, j, a, b, dp), lcs(i, j - 1, a, b, dp));
}

int lcsMemo(const string& a, const string& b) {
  vector<vector<int>> dp(a.size() + 1, vector<int>(b.size() + 1, -1));
  return lcs(a.size(), b.size(), a, b, dp);
}

// 2. Tabulation
int lcsTab(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
  for (int i = 1; i <= n; ++i)
    for (int j = 1; j <= m; ++j)
      dp[i][j] = a[i - 1] == b[j - 1] ? 1 + dp[i - 1][j - 1] : max(dp[i - 1][j], dp[i][j - 1]);
  return dp[n][m];
}

// 3. Space optimized
int longestCommonSubsequence(const string& a, const string& b) {
  int m = b.size();
  vector<int> prev(m + 1, 0), cur(m + 1, 0);
  for (char x : a) {
    for (int j = 1; j <= m; ++j) cur[j] = x == b[j - 1] ? 1 + prev[j - 1] : max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return prev[m];
}

int main() {
  vector<pair<string, string>> tests = {{"abcde", "ace"}, {"abc", "abc"}, {"abc", "def"}};
  for (auto& [a, b] : tests)
    cout << a << ", " << b << ": memo = " << lcsMemo(a, b) << ", tab = " << lcsTab(a, b)
         << ", optimized = " << longestCommonSubsequence(a, b) << endl;
  // 3, 3, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: a = "abcde", b = "ace"   (answer = 3)
    ==========================================================================

    dp[i][j] = LCS of the first i characters of a and the first j of b.

      | i | char  | j=0 | a | c | e |
      |---|-------|-----|---|---|---|
      | 0 | empty | 0   | 0 | 0 | 0 |
      | 1 | a     | 0   | 1 | 1 | 1 |
      | 2 | b     | 0   | 1 | 1 | 1 |
      | 3 | c     | 0   | 1 | 2 | 2 |
      | 4 | d     | 0   | 1 | 2 | 2 |
      | 5 | e     | 0   | 1 | 2 | 3 |

    --------------------------------------------------------------------------
    i = 1, 'a'
      j = 1, 'a'   equal: 1 + dp[0][0] = 1
      j = 2, 3     different: max(above 0, left 1) = 1
    --------------------------------------------------------------------------
    i = 2, 'b'
      no match     the row above is copied: 1 1 1
    --------------------------------------------------------------------------
    i = 3, 'c'
      j = 2, 'c'   equal: 1 + dp[2][1] = 2
      j = 3        max(above 1, left 2) = 2
    --------------------------------------------------------------------------
    i = 4, 'd'
      no match     the row above is copied: 1 2 2
    --------------------------------------------------------------------------
    i = 5, 'e'
      j = 3, 'e'   equal: 1 + dp[4][2] = 3
    --------------------------------------------------------------------------
    RETURN dp[5][3] = 3
*/
