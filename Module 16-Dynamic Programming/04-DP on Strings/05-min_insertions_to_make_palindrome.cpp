#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1312) Given a string s, in one step you can insert any character
//    at any position. Return the smallest number of steps that makes s a
//    palindrome.
//
// Example:
//   s = "zzazz"      ->  0
//   s = "mbadm"      ->  2   ("mbdadbm" or "mdbabdm")
//   s = "leetcode"   ->  5   ("leetcodocteel")

/*
    Approach: keep the longest palindromic subsequence, mirror the rest

    - Choose the characters that already form a palindrome and leave them alone.
      Each remaining character needs a partner on the other side: one insertion
      each. So the cost is n - (characters kept).
    - Keeping as many as possible is best: the longest palindromic subsequence.
          answer = n - LPS(s)
      and LPS(s) = LCS(s, reverse(s)), see 04-longest_palindromic_subsequence.cpp.
    - It can not be done with fewer: in the final palindrome every inserted
      character is paired with at most one old one, and the old characters that
      are paired with each other form a palindromic subsequence.
    - (The smallest number of DELETIONS is the same number.)

      1. Memoization: directly on intervals. Equal ends cost nothing, otherwise
         insert a partner for one end: 1 + min(both options).
      2. Space optimized: n - LCS(s, reverse(s)) with two rows.

    Algorithm Steps (space optimized)
    ----------------
    1. t = reverse(s); run the two-row LCS on s and t.
    2. Return n - LCS.

    Time Complexity:  O(n^2) for both - n^2 pairs of positions
    Space Complexity: memoization O(n^2) - the table + recursion stack
                      optimized   O(n) - two rows
*/

// 1. Memoization: insertions needed for s[l .. r]
int need(int l, int r, const string& s, vector<vector<int>>& dp) {
  if (l >= r) return 0;
  if (dp[l][r] != -1) return dp[l][r];
  if (s[l] == s[r]) return dp[l][r] = need(l + 1, r - 1, s, dp);
  return dp[l][r] = 1 + min(need(l + 1, r, s, dp), need(l, r - 1, s, dp));
}

int minInsertionsMemo(const string& s) {
  vector<vector<int>> dp(s.size(), vector<int>(s.size(), -1));
  return need(0, (int)s.size() - 1, s, dp);
}

// 2. Space optimized
int minInsertions(const string& s) {
  string t(s.rbegin(), s.rend());
  int n = s.size();
  vector<int> prev(n + 1, 0), cur(n + 1, 0);
  for (char x : s) {
    for (int j = 1; j <= n; ++j) cur[j] = x == t[j - 1] ? 1 + prev[j - 1] : max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return n - prev[n];
}

int main() {
  for (string s : {"zzazz", "mbadm", "leetcode"})
    cout << s << ": memo = " << minInsertionsMemo(s) << ", optimized = " << minInsertions(s) << endl;
  // 0, 2, 5 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "mbadm"   (answer = 2)
    ==========================================================================

    t = reverse(s) = "mdabm"

      | i | char  | j=0 | m | d | a | b | m |
      |---|-------|-----|---|---|---|---|---|
      | 0 | empty | 0   | 0 | 0 | 0 | 0 | 0 |
      | 1 | m     | 0   | 1 | 1 | 1 | 1 | 1 |
      | 2 | b     | 0   | 1 | 1 | 1 | 2 | 2 |
      | 3 | a     | 0   | 1 | 1 | 2 | 2 | 2 |
      | 4 | d     | 0   | 1 | 2 | 2 | 2 | 2 |
      | 5 | m     | 0   | 1 | 2 | 2 | 2 | 3 |

    --------------------------------------------------------------------------
    Result of the table
      LPS          dp[5][5] = 3    ("mbm", "mam" or "mdm")
      insertions   5 - 3 = 2
    --------------------------------------------------------------------------
    How the 2 insertions look when "mam" is kept
      s            m b a d m
      left over    b and d
      insert d     left of a, as partner of the d on the right
      insert b     right of a, as partner of the b on the left
      result       m b d a d b m
    --------------------------------------------------------------------------
    RETURN 2
*/
