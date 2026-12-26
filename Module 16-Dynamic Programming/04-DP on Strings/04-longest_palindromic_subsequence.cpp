#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 516) Given a string s, return the length of its longest
//    subsequence that is a palindrome.
//
// Example:
//   s = "bbbab"   ->  4   ("bbbb")
//   s = "cbbd"    ->  2   ("bb")
//   s = "a"       ->  1

/*
    Approach: the LCS of the string and its reverse

    - A palindrome reads the same backwards. So a palindromic subsequence of s is
      also a subsequence of reverse(s): it is a common subsequence of both. The
      other direction holds for the length: the LCS of s and reverse(s) is never
      longer than the longest palindromic subsequence.
    - So the answer is LCS(s, reverse(s)), with the code of
      01-longest_common_subsequence.cpp unchanged.
    - Direct version (interval DP): lps(l, r) on the part s[l .. r]. If the two
      ends are equal they surround the best inside: 2 + lps(l + 1, r - 1).
      Otherwise drop one end: max(lps(l + 1, r), lps(l, r - 1)).

      1. Memoization: the interval version
      2. Tabulation: LCS with the reverse
      3. Space optimized: the same with two rows

    Algorithm Steps (space optimized)
    ----------------
    1. t = reverse(s).
    2. Run the two-row LCS on s and t.
    3. Return the last value.

    Time Complexity:  O(n^2) for all three - n^2 pairs of positions
    Space Complexity: memoization O(n^2) - the table + recursion stack
                      tabulation  O(n^2) - the table
                      optimized   O(n) - two rows
*/

// 1. Memoization on the part s[l .. r]
int lps(int l, int r, const string& s, vector<vector<int>>& dp) {
  if (l > r) return 0;
  if (l == r) return 1;
  if (dp[l][r] != -1) return dp[l][r];
  if (s[l] == s[r]) return dp[l][r] = 2 + lps(l + 1, r - 1, s, dp);
  return dp[l][r] = max(lps(l + 1, r, s, dp), lps(l, r - 1, s, dp));
}

int lpsMemo(const string& s) {
  vector<vector<int>> dp(s.size(), vector<int>(s.size(), -1));
  return lps(0, (int)s.size() - 1, s, dp);
}

// 2. Tabulation: LCS(s, reverse(s))
int lpsTab(const string& s) {
  string t(s.rbegin(), s.rend());
  int n = s.size();
  vector<vector<int>> dp(n + 1, vector<int>(n + 1, 0));
  for (int i = 1; i <= n; ++i)
    for (int j = 1; j <= n; ++j)
      dp[i][j] = s[i - 1] == t[j - 1] ? 1 + dp[i - 1][j - 1] : max(dp[i - 1][j], dp[i][j - 1]);
  return dp[n][n];
}

// 3. Space optimized
int longestPalindromeSubseq(const string& s) {
  string t(s.rbegin(), s.rend());
  int n = s.size();
  vector<int> prev(n + 1, 0), cur(n + 1, 0);
  for (char x : s) {
    for (int j = 1; j <= n; ++j) cur[j] = x == t[j - 1] ? 1 + prev[j - 1] : max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return prev[n];
}

int main() {
  for (string s : {"bbbab", "cbbd", "a"})
    cout << s << ": memo = " << lpsMemo(s) << ", tab = " << lpsTab(s)
         << ", optimized = " << longestPalindromeSubseq(s) << endl;
  // 4, 2, 1 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "cbbd"   (answer = 2)
    ==========================================================================

    t = reverse(s) = "dbbc"

      | i | char  | j=0 | d | b | b | c |
      |---|-------|-----|---|---|---|---|
      | 0 | empty | 0   | 0 | 0 | 0 | 0 |
      | 1 | c     | 0   | 0 | 0 | 0 | 1 |
      | 2 | b     | 0   | 0 | 1 | 1 | 1 |
      | 3 | b     | 0   | 0 | 1 | 2 | 2 |
      | 4 | d     | 0   | 1 | 1 | 2 | 2 |

    --------------------------------------------------------------------------
    i = 1, 'c'
      j = 4        equal: 1 + 0 = 1
    --------------------------------------------------------------------------
    i = 2, 'b'
      j = 2        equal: 1 + dp[1][1] = 1
      j = 3        equal: 1 + dp[1][2] = 1
      j = 4        max(above 1, left 1) = 1
    --------------------------------------------------------------------------
    i = 3, 'b'
      j = 2        equal: 1 + dp[2][1] = 1
      j = 3        equal: 1 + dp[2][2] = 2
      j = 4        max(above 1, left 2) = 2
    --------------------------------------------------------------------------
    i = 4, 'd'
      j = 1        equal: 1 + 0 = 1
      j = 2        max(above 1, left 1) = 1
      j = 3        max(above 2, left 1) = 2
      j = 4        max(above 2, left 2) = 2
    --------------------------------------------------------------------------
    RETURN dp[4][4] = 2   ("bb")

    The interval version on the same string: c != d, so max(lps("bbd"),
    lps("cbb")); each drops its odd end and finds "bb" = 2 + 0.
*/
