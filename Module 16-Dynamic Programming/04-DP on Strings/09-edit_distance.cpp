#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 72) Given two strings a and b, return the smallest number of
//    operations that turn a into b. One operation inserts, deletes or replaces
//    a single character.
//
// Example:
//   a = "horse", b = "ros"             ->  3   (horse -> rorse -> rose -> ros)
//   a = "intention", b = "execution"   ->  5
//   a = "", b = "abc"                  ->  3

/*
    Approach: make the last characters fit, one of three ways

    - Let dist(i, j) = the operations needed to turn the first i characters of a
      into the first j of b. If the last characters are equal, nothing has to be
      done for them: dist(i - 1, j - 1). Otherwise one operation, and the best of
        insert   b[j-1] at the end of a:  1 + dist(i, j - 1)
        delete   a[i-1]:                  1 + dist(i - 1, j)
        replace  a[i-1] by b[j-1]:        1 + dist(i - 1, j - 1)
    - Base cases: dist(i, 0) = i (delete everything), dist(0, j) = j (insert
      everything).
    - The recursion has three branches, so without DP it is exponential.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: two rows. Column 0 is no longer constant: cur[0] = i.

    Algorithm Steps (space optimized)
    ----------------
    1. prev[j] = j.
    2. For i = 1 .. n: cur[0] = i; for j = 1 .. m:
         equal:      cur[j] = prev[j - 1]
         otherwise:  cur[j] = 1 + min(cur[j - 1], prev[j], prev[j - 1])
       then prev = cur.
    3. Return prev[m].

    Time Complexity:  O(n * m) for all three - each pair of prefixes once
    Space Complexity: memoization O(n * m) - the table + recursion stack
                      tabulation  O(n * m) - the table
                      optimized   O(m) - two rows
*/

// 1. Memoization
int dist(int i, int j, const string& a, const string& b, vector<vector<int>>& dp) {
  if (i == 0) return j;
  if (j == 0) return i;
  if (dp[i][j] != -1) return dp[i][j];
  if (a[i - 1] == b[j - 1]) return dp[i][j] = dist(i - 1, j - 1, a, b, dp);
  int ins = dist(i, j - 1, a, b, dp);
  int del = dist(i - 1, j, a, b, dp);
  int rep = dist(i - 1, j - 1, a, b, dp);
  return dp[i][j] = 1 + min({ins, del, rep});
}

int editDistanceMemo(const string& a, const string& b) {
  vector<vector<int>> dp(a.size() + 1, vector<int>(b.size() + 1, -1));
  return dist(a.size(), b.size(), a, b, dp);
}

// 2. Tabulation
int editDistanceTab(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
  for (int i = 0; i <= n; ++i) dp[i][0] = i;
  for (int j = 0; j <= m; ++j) dp[0][j] = j;
  for (int i = 1; i <= n; ++i)
    for (int j = 1; j <= m; ++j)
      dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1]
                                      : 1 + min({dp[i][j - 1], dp[i - 1][j], dp[i - 1][j - 1]});
  return dp[n][m];
}

// 3. Space optimized
int minDistance(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<int> prev(m + 1), cur(m + 1);
  iota(prev.begin(), prev.end(), 0);
  for (int i = 1; i <= n; ++i) {
    cur[0] = i;  // delete the first i characters
    for (int j = 1; j <= m; ++j)
      cur[j] = a[i - 1] == b[j - 1] ? prev[j - 1] : 1 + min({cur[j - 1], prev[j], prev[j - 1]});
    prev = cur;
  }
  return prev[m];
}

int main() {
  vector<pair<string, string>> tests = {{"horse", "ros"}, {"intention", "execution"}, {"", "abc"}};
  for (auto& [a, b] : tests)
    cout << "\"" << a << "\" -> \"" << b << "\": memo = " << editDistanceMemo(a, b)
         << ", tab = " << editDistanceTab(a, b) << ", optimized = " << minDistance(a, b) << endl;
  // 3, 5, 3 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: a = "horse", b = "ros"   (answer = 3)
    ==========================================================================

      | i | char  | j=0 | r | o | s |
      |---|-------|-----|---|---|---|
      | 0 | empty | 0   | 1 | 2 | 3 |
      | 1 | h     | 1   | 1 | 2 | 3 |
      | 2 | o     | 2   | 2 | 1 | 2 |
      | 3 | r     | 3   | 2 | 2 | 2 |
      | 4 | s     | 4   | 3 | 3 | 2 |
      | 5 | e     | 5   | 4 | 4 | 3 |

    --------------------------------------------------------------------------
    i = 1, 'h'     (no equal character)
      j = 1        1 + min(left 1, above 1, diagonal 0) = 1     replace h by r
      j = 2        1 + min(1, 2, 1) = 2
      j = 3        1 + min(2, 3, 2) = 3
    --------------------------------------------------------------------------
    i = 2, 'o'
      j = 1        1 + min(2, 1, 1) = 2
      j = 2        equal: diagonal = 1
      j = 3        1 + min(1, 3, 2) = 2
    --------------------------------------------------------------------------
    i = 3, 'r'
      j = 1        equal: diagonal = 2
      j = 2        1 + min(2, 1, 2) = 2
      j = 3        1 + min(2, 2, 1) = 2
    --------------------------------------------------------------------------
    i = 4, 's'
      j = 1        1 + min(4, 2, 3) = 3
      j = 2        1 + min(3, 2, 2) = 3
      j = 3        equal: diagonal = 2
    --------------------------------------------------------------------------
    i = 5, 'e'
      j = 1        1 + min(5, 3, 4) = 4
      j = 2        1 + min(4, 3, 3) = 4
      j = 3        1 + min(4, 2, 3) = 3                         delete e
    --------------------------------------------------------------------------
    RETURN dp[5][3] = 3   (replace h by r, delete the second r, delete e)
*/
