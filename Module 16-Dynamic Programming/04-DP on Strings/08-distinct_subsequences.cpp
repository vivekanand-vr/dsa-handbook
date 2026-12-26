#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 115) Given two strings s and t, return in how many ways t can be
//    chosen as a subsequence of s. Different positions count as different ways.
//    The answer fits in a 32-bit integer.
//
// Example:
//   s = "rabbbit", t = "rabbit"   ->  3   (which one of the three b is left out)
//   s = "babgbag", t = "bag"      ->  5
//   s = "abc", t = "abcd"         ->  0

/*
    Approach: use the last character of s, or do not

    - Let ways(i, j) = in how many ways the first j characters of t can be chosen
      from the first i characters of s. For the character s[i-1]:
        do not use it:  ways(i - 1, j)
        use it:         only if it equals t[j-1]: ways(i - 1, j - 1)
      The two groups have nothing in common, so add them.
    - Unlike the LCS, a match must not simply be taken: skipping it can lead to
      other ways that count too.
    - Base cases: ways(i, 0) = 1 (an empty t can be chosen in one way), and
      ways(0, j) = 0 for j > 0.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: one row. ways(i, j) needs j and j - 1 of the row above,
         so go through j from high to low.

    Algorithm Steps (space optimized)
    ----------------
    1. dp[0] = 1, all others 0.
    2. For each character x of s, for j = m down to 1:
         if x == t[j - 1], dp[j] += dp[j - 1].
    3. Return dp[m].

    Time Complexity:  O(n * m) for all three - each pair of prefixes once
    Space Complexity: memoization O(n * m) - the table + recursion stack
                      tabulation  O(n * m) - the table
                      optimized   O(m) - one row
*/

// unsigned long long: cells that the answer never uses may be very large and wrap around
typedef unsigned long long ull;

// 1. Memoization
int ways(int i, int j, const string& s, const string& t, vector<vector<int>>& dp) {
  if (j == 0) return 1;
  if (i < j) return 0;  // too few characters left (includes i == 0)
  if (dp[i][j] != -1) return dp[i][j];
  int count = ways(i - 1, j, s, t, dp);
  if (s[i - 1] == t[j - 1]) count += ways(i - 1, j - 1, s, t, dp);
  return dp[i][j] = count;
}

int numDistinctMemo(const string& s, const string& t) {
  vector<vector<int>> dp(s.size() + 1, vector<int>(t.size() + 1, -1));
  return ways(s.size(), t.size(), s, t, dp);
}

// 2. Tabulation
int numDistinctTab(const string& s, const string& t) {
  int n = s.size(), m = t.size();
  vector<vector<ull>> dp(n + 1, vector<ull>(m + 1, 0));
  for (int i = 0; i <= n; ++i) dp[i][0] = 1;
  for (int i = 1; i <= n; ++i)
    for (int j = 1; j <= m; ++j) dp[i][j] = dp[i - 1][j] + (s[i - 1] == t[j - 1] ? dp[i - 1][j - 1] : 0);
  return dp[n][m];
}

// 3. Space optimized
int numDistinct(const string& s, const string& t) {
  int m = t.size();
  vector<ull> dp(m + 1, 0);
  dp[0] = 1;
  for (char x : s)
    for (int j = m; j >= 1; --j)  // high to low: x is used for one position only
      if (x == t[j - 1]) dp[j] += dp[j - 1];
  return dp[m];
}

int main() {
  vector<pair<string, string>> tests = {{"rabbbit", "rabbit"}, {"babgbag", "bag"}, {"abc", "abcd"}};
  for (auto& [s, t] : tests)
    cout << s << ", " << t << ": memo = " << numDistinctMemo(s, t) << ", tab = " << numDistinctTab(s, t)
         << ", optimized = " << numDistinct(s, t) << endl;
  // 3, 5, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "babgbag", t = "bag"   (answer = 5)
    ==========================================================================

    dp[j] = ways to choose the first j characters of "bag" so far.

      | read  | "" | "b" | "ba" | "bag" |
      |-------|----|-----|------|-------|
      | start | 1  | 0   | 0    | 0     |
      | b     | 1  | 1   | 0    | 0     |
      | a     | 1  | 1   | 1    | 0     |
      | b     | 1  | 2   | 1    | 0     |
      | g     | 1  | 2   | 1    | 1     |
      | b     | 1  | 3   | 1    | 1     |
      | a     | 1  | 3   | 4    | 1     |
      | g     | 1  | 3   | 4    | 5     |

    --------------------------------------------------------------------------
    read b, a
      b            dp[1] = 0 + dp[0] = 1
      a            dp[2] = 0 + dp[1] = 1
    --------------------------------------------------------------------------
    read b, g
      b            dp[1] = 1 + dp[0] = 2
      g            dp[3] = 0 + dp[2] = 1        the first "bag"
    --------------------------------------------------------------------------
    read b, a
      b            dp[1] = 2 + dp[0] = 3
      a            dp[2] = 1 + dp[1] = 4        3 new: each b with this a
    --------------------------------------------------------------------------
    read g
      g            dp[3] = 1 + dp[2] = 5
    --------------------------------------------------------------------------
    RETURN dp[3] = 5
*/
