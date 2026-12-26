#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1092) Given two strings a and b, return the shortest string that
//    has both a and b as subsequences. If there are several, return any.
//
// Example:
//   a = "abac", b = "cab"   ->  "cabac"
//   a = "brute", b = "groot"  ->  a string of length 8, such as "bgruoote"
//   a = "aaa", b = "aaa"    ->  "aaa"

/*
    Approach: write the LCS once, everything else as well

    - Writing a and then b works, but shared characters can be written once for
      both. The most that can be shared, in order, is the longest common
      subsequence. So the length is |a| + |b| - LCS.
    - To build the string, walk back through the LCS table as in
      02-print_longest_common_subsequence.cpp, but write EVERY character on the
      way, not only the matches:
        equal:           write it once, go diagonally
        going up:        a[i-1] is used by a only: write it
        going left:      b[j-1] is used by b only: write it
    - When one string is used up, the rest of the other one still has to be
      written.
    - The string is built from the end, so reverse it.

    Algorithm Steps
    ----------------
    1. Fill the LCS table for a and b.
    2. From (n, m), while i > 0 and j > 0: write a character and move as above.
    3. Write the rest of a, or the rest of b.
    4. Reverse.

    Time Complexity: O(n * m) - the table; the walk takes at most n + m steps
    Space Complexity: O(n * m) - the full table is needed for the walk
*/
string shortestCommonSupersequence(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
  for (int i = 1; i <= n; ++i)
    for (int j = 1; j <= m; ++j)
      dp[i][j] = a[i - 1] == b[j - 1] ? 1 + dp[i - 1][j - 1] : max(dp[i - 1][j], dp[i][j - 1]);

  string ans;
  int i = n, j = m;
  while (i > 0 && j > 0) {
    if (a[i - 1] == b[j - 1]) {
      ans += a[i - 1];  // shared: written once
      i--, j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      ans += a[--i];
    } else {
      ans += b[--j];
    }
  }
  while (i > 0) ans += a[--i];
  while (j > 0) ans += b[--j];
  reverse(ans.begin(), ans.end());
  return ans;
}

int main() {
  vector<pair<string, string>> tests = {{"abac", "cab"}, {"brute", "groot"}, {"aaa", "aaa"}};
  for (auto& [a, b] : tests) {
    string s = shortestCommonSupersequence(a, b);
    cout << a << ", " << b << ": " << s << " (length " << s.size() << ")" << endl;
  }
  // lengths 5, 8, 3
  return 0;
}

/*
    ==========================================================================
    DRY RUN: a = "abac", b = "cab"   (answer = "cabac")
    ==========================================================================

      | i | char  | j=0 | c | a | b |
      |---|-------|-----|---|---|---|
      | 0 | empty | 0   | 0 | 0 | 0 |
      | 1 | a     | 0   | 0 | 1 | 1 |
      | 2 | b     | 0   | 0 | 1 | 2 |
      | 3 | a     | 0   | 0 | 1 | 2 |
      | 4 | c     | 0   | 1 | 1 | 2 |

    LCS = 2 ("ab"), so the length will be 4 + 3 - 2 = 5.

    --------------------------------------------------------------------------
    (4,3): c and b
      different    above dp[3][3] = 2 >= left dp[4][2] = 1 -> write c, go up
      ans          "c"
    --------------------------------------------------------------------------
    (3,3): a and b
      different    above dp[2][3] = 2 >= left dp[3][2] = 1 -> write a, go up
      ans          "ca"
    --------------------------------------------------------------------------
    (2,3): b and b
      equal        write b once, go to (1,2)
      ans          "cab"
    --------------------------------------------------------------------------
    (1,2): a and a
      equal        write a once, go to (0,1)
      ans          "caba"
    --------------------------------------------------------------------------
    a is used up, j = 1
      rest of b    write c
      ans          "cabac"
    --------------------------------------------------------------------------
    RETURN reverse("cabac") = "cabac"

    (It happens to be a palindrome.) Check: a = _abac, b = cab__.
*/
