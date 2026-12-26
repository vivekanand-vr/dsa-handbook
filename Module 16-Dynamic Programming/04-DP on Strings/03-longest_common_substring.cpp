#include <bits/stdc++.h>
using namespace std;

// Q: Given two strings a and b, return the length of their longest common
//    SUBSTRING: the characters must be next to each other in both strings.
//
// Example:
//   a = "abcde", b = "abfce"     ->  2   ("ab")
//   a = "abcdxyz", b = "xyzabcd" ->  4   ("abcd")
//   a = "abc", b = "xyz"         ->  0

/*
    Approach: length of the common run that ENDS at each pair

    - With subsequences a mismatch could be skipped. A substring may not have
      gaps, so a mismatch ends the run.
    - Let run(i, j) = the length of the longest common substring that ends
      exactly at a[i-1] and b[j-1]:
          equal:      run(i, j) = 1 + run(i - 1, j - 1)
          different:  run(i, j) = 0
    - The best substring can end anywhere, so the answer is the maximum over the
      whole table, not the last cell.
    - Trying all start pairs and extending them costs O(n * m * min(n, m)).

      1. Tabulation: the full table
      2. Space optimized: only the diagonal value of the row above is needed.
         With one row, go through j from high to low, so row[j - 1] is still
         from the row above.

    Algorithm Steps (space optimized)
    ----------------
    1. row = zeros, best = 0.
    2. For each character of a, for j = m down to 1:
         row[j] = (equal) ? 1 + row[j - 1] : 0; best = max(best, row[j]).
    3. Return best.

    Time Complexity:  O(n * m) for both - each pair of positions once
    Space Complexity: tabulation O(n * m) - the table
                      optimized  O(m) - one row
*/

// 1. Tabulation
int lcSubstringTab(const string& a, const string& b) {
  int n = a.size(), m = b.size(), best = 0;
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
  for (int i = 1; i <= n; ++i)
    for (int j = 1; j <= m; ++j)
      if (a[i - 1] == b[j - 1]) best = max(best, dp[i][j] = 1 + dp[i - 1][j - 1]);
  return best;
}

// 2. Space optimized
int longestCommonSubstring(const string& a, const string& b) {
  int m = b.size(), best = 0;
  vector<int> row(m + 1, 0);
  for (char x : a) {
    for (int j = m; j >= 1; --j) {  // high to low: row[j - 1] is from the row above
      row[j] = x == b[j - 1] ? 1 + row[j - 1] : 0;
      best = max(best, row[j]);
    }
  }
  return best;
}

int main() {
  vector<pair<string, string>> tests = {{"abcde", "abfce"}, {"abcdxyz", "xyzabcd"}, {"abc", "xyz"}};
  for (auto& [a, b] : tests)
    cout << a << ", " << b << ": tab = " << lcSubstringTab(a, b) << ", optimized = " << longestCommonSubstring(a, b)
         << endl;
  // 2, 4, 0 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: a = "abcde", b = "abfce"   (answer = 2)
    ==========================================================================

      | i | char | a | b | f | c | e | best |
      |---|------|---|---|---|---|---|------|
      | 1 | a    | 1 | 0 | 0 | 0 | 0 | 1    |
      | 2 | b    | 0 | 2 | 0 | 0 | 0 | 2    |
      | 3 | c    | 0 | 0 | 0 | 1 | 0 | 2    |
      | 4 | d    | 0 | 0 | 0 | 0 | 0 | 2    |
      | 5 | e    | 0 | 0 | 0 | 0 | 1 | 2    |

    --------------------------------------------------------------------------
    i = 1, 'a'
      match with j = 1: 1 + 0 = 1                       best = 1
    --------------------------------------------------------------------------
    i = 2, 'b'
      match with j = 2: 1 + run(1,1) = 2                best = 2
      note         the run "ab" continues along the diagonal
    --------------------------------------------------------------------------
    i = 3, 'c'
      match with j = 4: 1 + run(2,3) = 1
      note         before the two c there are b and f: a new run starts
    --------------------------------------------------------------------------
    i = 4, 'd'
      no match, the whole row is 0
    --------------------------------------------------------------------------
    i = 5, 'e'
      match with j = 5: 1 + run(4,4) = 1
    --------------------------------------------------------------------------
    RETURN best = 2

    The last cell is 1, not the answer. As a subsequence, "abce" would give 4.
*/
