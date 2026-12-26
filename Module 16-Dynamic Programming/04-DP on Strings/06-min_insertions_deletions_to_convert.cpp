#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 583) Given two strings a and b, return the smallest number of
//    single-character deletions and insertions that turn a into b. (Same number
//    as deleting characters from both strings until they are equal.)
//
// Example:
//   a = "sea", b = "eat"         ->  2   (delete s, insert t)
//   a = "leetcode", b = "etco"   ->  4
//   a = "abc", b = "abc"         ->  0

/*
    Approach: keep the longest common subsequence

    - The characters that are never touched appear in both strings in the same
      order: they are a common subsequence. Everything else in a has to be
      deleted, everything else in b has to be inserted.
    - To touch as few as possible, keep the longest one:
          deletions  = |a| - LCS
          insertions = |b| - LCS
          answer     = |a| + |b| - 2 * LCS
    - The LCS part is the code of 01-longest_common_subsequence.cpp.
    - Replacing a character is not allowed here. With replacements it becomes
      09-edit_distance.cpp, and the LCS trick no longer works.

      1. Tabulation: the full LCS table
      2. Space optimized: two rows

    Algorithm Steps (space optimized)
    ----------------
    1. Run the two-row LCS on a and b.
    2. Return |a| + |b| - 2 * LCS.

    Time Complexity:  O(n * m) for both - each pair of prefixes once
    Space Complexity: tabulation O(n * m) - the table
                      optimized  O(m) - two rows
*/

// 1. Tabulation
int minStepsTab(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
  for (int i = 1; i <= n; ++i)
    for (int j = 1; j <= m; ++j)
      dp[i][j] = a[i - 1] == b[j - 1] ? 1 + dp[i - 1][j - 1] : max(dp[i - 1][j], dp[i][j - 1]);
  return n + m - 2 * dp[n][m];
}

// 2. Space optimized
int minDistance(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<int> prev(m + 1, 0), cur(m + 1, 0);
  for (char x : a) {
    for (int j = 1; j <= m; ++j) cur[j] = x == b[j - 1] ? 1 + prev[j - 1] : max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return n + m - 2 * prev[m];
}

int main() {
  vector<pair<string, string>> tests = {{"sea", "eat"}, {"leetcode", "etco"}, {"abc", "abc"}};
  for (auto& [a, b] : tests)
    cout << a << " -> " << b << ": tab = " << minStepsTab(a, b) << ", optimized = " << minDistance(a, b) << endl;
  // 2, 4, 0 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: a = "sea", b = "eat"   (answer = 2)
    ==========================================================================

      | i | char  | j=0 | e | a | t |
      |---|-------|-----|---|---|---|
      | 0 | empty | 0   | 0 | 0 | 0 |
      | 1 | s     | 0   | 0 | 0 | 0 |
      | 2 | e     | 0   | 1 | 1 | 1 |
      | 3 | a     | 0   | 1 | 2 | 2 |

    --------------------------------------------------------------------------
    i = 1, 's'
      no match     0 0 0
    --------------------------------------------------------------------------
    i = 2, 'e'
      j = 1        equal: 1 + 0 = 1, then carried on to the right
    --------------------------------------------------------------------------
    i = 3, 'a'
      j = 2        equal: 1 + dp[2][1] = 2, then carried on
    --------------------------------------------------------------------------
    Result
      LCS          2   ("ea")
      deletions    3 - 2 = 1    (s)
      insertions   3 - 2 = 1    (t)
    --------------------------------------------------------------------------
    RETURN 3 + 3 - 2 * 2 = 2
*/
