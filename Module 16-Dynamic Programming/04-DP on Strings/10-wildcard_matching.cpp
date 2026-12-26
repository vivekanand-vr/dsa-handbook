#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 44) Given a string s and a pattern p, return true if p matches
//    the whole string. '?' matches any single character, '*' matches any
//    sequence of characters, also the empty one.
//
// Example:
//   s = "aa", p = "a"          ->  false
//   s = "aa", p = "*"          ->  true
//   s = "cb", p = "?a"         ->  false
//   s = "adceb", p = "*a*b"    ->  true   (first * empty, second * = "dce")

/*
    Approach: match prefixes; a star eats nothing or one more character

    - Let ok(i, j) = "the first j characters of p match the first i of s".
        p[j-1] is a letter:  ok(i - 1, j - 1), if it equals s[i-1]
        p[j-1] is '?':       ok(i - 1, j - 1)
        p[j-1] is '*':       ok(i, j - 1)     the star is empty
                          or ok(i - 1, j)     the star takes s[i-1] and stays
    - The star could take 0, 1, 2, ... characters. Instead of a loop over all
      lengths, "take one and stay" covers them in O(1) per state.
    - Base cases: ok(0, 0) = true. An empty pattern matches only the empty string.
      An empty string is matched only by a pattern made of stars.

      1. Memoization (top-down)
      2. Tabulation (bottom-up)
      3. Space optimized: two rows

    Algorithm Steps (space optimized)
    ----------------
    1. prev[0] = true; prev[j] = prev[j - 1] and p[j - 1] == '*'.
    2. For each character of s: cur[0] = false; for j = 1 .. m:
         '*':                    cur[j] = cur[j - 1] or prev[j]
         '?' or equal letters:   cur[j] = prev[j - 1]
         otherwise:              cur[j] = false
       then prev = cur.
    3. Return prev[m].

    Time Complexity:  O(n * m) for all three - each pair of prefixes once
    Space Complexity: memoization O(n * m) - the table + recursion stack
                      tabulation  O(n * m) - the table
                      optimized   O(m) - two rows
*/

// 1. Memoization (-1 = not computed)
bool ok(int i, int j, const string& s, const string& p, vector<vector<int>>& dp) {
  if (j == 0) return i == 0;
  if (dp[i][j] != -1) return dp[i][j];
  bool ans;
  if (p[j - 1] == '*') ans = ok(i, j - 1, s, p, dp) || (i > 0 && ok(i - 1, j, s, p, dp));
  else ans = i > 0 && (p[j - 1] == '?' || p[j - 1] == s[i - 1]) && ok(i - 1, j - 1, s, p, dp);
  dp[i][j] = ans;
  return ans;
}

bool isMatchMemo(const string& s, const string& p) {
  vector<vector<int>> dp(s.size() + 1, vector<int>(p.size() + 1, -1));
  return ok(s.size(), p.size(), s, p, dp);
}

// 2. Tabulation
bool isMatchTab(const string& s, const string& p) {
  int n = s.size(), m = p.size();
  vector<vector<bool>> dp(n + 1, vector<bool>(m + 1, false));
  dp[0][0] = true;
  for (int j = 1; j <= m; ++j) dp[0][j] = dp[0][j - 1] && p[j - 1] == '*';
  for (int i = 1; i <= n; ++i)
    for (int j = 1; j <= m; ++j) {
      if (p[j - 1] == '*') dp[i][j] = dp[i][j - 1] || dp[i - 1][j];
      else if (p[j - 1] == '?' || p[j - 1] == s[i - 1]) dp[i][j] = dp[i - 1][j - 1];
    }
  return dp[n][m];
}

// 3. Space optimized
bool isMatch(const string& s, const string& p) {
  int m = p.size();
  vector<bool> prev(m + 1, false), cur(m + 1, false);
  prev[0] = true;
  for (int j = 1; j <= m; ++j) prev[j] = prev[j - 1] && p[j - 1] == '*';
  for (char x : s) {
    cur[0] = false;  // an empty pattern does not match a non-empty string
    for (int j = 1; j <= m; ++j) {
      if (p[j - 1] == '*') cur[j] = cur[j - 1] || prev[j];
      else cur[j] = (p[j - 1] == '?' || p[j - 1] == x) && prev[j - 1];
    }
    prev = cur;
  }
  return prev[m];
}

int main() {
  vector<pair<string, string>> tests = {{"aa", "a"}, {"aa", "*"}, {"cb", "?a"}, {"adceb", "*a*b"}, {"", "**"}};
  cout << boolalpha;
  for (auto& [s, p] : tests)
    cout << "\"" << s << "\", \"" << p << "\": memo = " << isMatchMemo(s, p) << ", tab = " << isMatchTab(s, p)
         << ", optimized = " << isMatch(s, p) << endl;
  // false, true, false, true, true (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "adceb", p = "*a*b"   (answer = true)
    ==========================================================================

      | i | char  | j=0 | * | a | * | b |
      |---|-------|-----|---|---|---|---|
      | 0 | empty | T   | T | F | F | F |
      | 1 | a     | F   | T | T | T | F |
      | 2 | d     | F   | T | F | T | F |
      | 3 | c     | F   | T | F | T | F |
      | 4 | e     | F   | T | F | T | F |
      | 5 | b     | F   | T | F | T | T |

    --------------------------------------------------------------------------
    i = 0 (empty string)
      j = 1, *     the star is empty -> T
      j = 2, a     a letter needs a character -> F, and so are the rest
    --------------------------------------------------------------------------
    i = 1, 'a'
      j = 1, *     above is T: the star takes a -> T
      j = 2, a     equal, diagonal (0,1) is T -> T
      j = 3, *     left (1,2) is T: the star is empty -> T
      j = 4, b     a != b -> F
    --------------------------------------------------------------------------
    i = 2, 3, 4: 'd', 'c', 'e'
      j = 1, *     takes one more character -> T
      j = 2, a     not equal -> F
      j = 3, *     above is T: takes one more character -> T
      j = 4, b     not equal -> F
    --------------------------------------------------------------------------
    i = 5, 'b'
      j = 3, *     above is T -> T
      j = 4, b     equal, diagonal (4,3) is T -> T
    --------------------------------------------------------------------------
    RETURN dp[5][4] = true

    Column 3 shows the star at work: once it is T it stays T going down, one
    character per row.
*/
