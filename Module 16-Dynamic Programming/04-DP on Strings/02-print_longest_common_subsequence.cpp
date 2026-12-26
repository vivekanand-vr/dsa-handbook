#include <bits/stdc++.h>
using namespace std;

// Q: Given two strings a and b, print a longest common subsequence itself, not
//    only its length. As an extension, print ALL different longest common
//    subsequences in sorted order.
//
// Example:
//   a = "abcde", b = "bdgek"     ->  "bde"
//   a = "abaaa", b = "baabaca"   ->  one: "abaa"; all: "aaaa", "abaa", "baaa"

/*
    Approach: fill the LCS table, then walk back from the corner

    - The table of 01-longest_common_subsequence.cpp has all the information: it
      tells how each value came about. Start at dp[n][m] and undo the steps:
        a[i-1] == b[j-1]:  this character is part of the LCS; go to
                           (i - 1, j - 1).
        otherwise:         go to the neighbour with the larger value, where the
                           length came from.
    - The characters are found from last to first, so reverse at the end.
    - The full table is needed: with only two rows the way back is lost.
    - All sequences (allLCS): when both neighbours have the same value, both ways
      can lead to different strings, so follow both. Many ways give the same
      string, so collect the results per cell in a set and memoize them. There
      can be exponentially many different strings, so this is only for short
      inputs.

    Algorithm Steps
    ----------------
    1. Fill dp[i][j] for all prefixes.
    2. i = n, j = m. While i > 0 and j > 0:
         a. Equal characters: append the character, i--, j--.
         b. Otherwise, if dp[i - 1][j] >= dp[i][j - 1]: i--, else j--.
    3. Reverse the collected string.

    Time Complexity: O(n * m) - the table; the walk takes at most n + m steps
    Space Complexity: O(n * m) - the table
*/
vector<vector<int>> lcsTable(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
  for (int i = 1; i <= n; ++i)
    for (int j = 1; j <= m; ++j)
      dp[i][j] = a[i - 1] == b[j - 1] ? 1 + dp[i - 1][j - 1] : max(dp[i - 1][j], dp[i][j - 1]);
  return dp;
}

string printLCS(const string& a, const string& b) {
  auto dp = lcsTable(a, b);
  int i = a.size(), j = b.size();
  string ans;
  while (i > 0 && j > 0) {
    if (a[i - 1] == b[j - 1]) {
      ans += a[i - 1];
      i--, j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;  // the length came from above
    } else {
      j--;
    }
  }
  reverse(ans.begin(), ans.end());
  return ans;
}

// every different LCS of the first i and first j characters
const set<string>& collect(int i, int j, const string& a, const string& b, vector<vector<int>>& dp,
                           map<pair<int, int>, set<string>>& memo) {
  auto it = memo.find({i, j});
  if (it != memo.end()) return it->second;
  set<string> found;
  if (i == 0 || j == 0) {
    found.insert("");
  } else if (a[i - 1] == b[j - 1]) {
    for (const string& s : collect(i - 1, j - 1, a, b, dp, memo)) found.insert(s + a[i - 1]);
  } else {
    // follow every neighbour that keeps the length
    if (dp[i - 1][j] == dp[i][j]) found = collect(i - 1, j, a, b, dp, memo);
    if (dp[i][j - 1] == dp[i][j]) {
      const set<string>& left = collect(i, j - 1, a, b, dp, memo);
      found.insert(left.begin(), left.end());
    }
  }
  return memo[{i, j}] = found;
}

vector<string> allLCS(const string& a, const string& b) {
  auto dp = lcsTable(a, b);
  map<pair<int, int>, set<string>> memo;
  const set<string>& all = collect(a.size(), b.size(), a, b, dp, memo);
  return vector<string>(all.begin(), all.end());
}

int main() {
  vector<pair<string, string>> tests = {{"abcde", "bdgek"}, {"abaaa", "baabaca"}};
  for (auto& [a, b] : tests) {
    cout << a << ", " << b << ": one = " << printLCS(a, b) << ", all =";
    for (auto& s : allLCS(a, b)) cout << " " << s;
    cout << endl;
  }
  // one = bde, all = bde / one = abaa, all = aaaa abaa baaa
  return 0;
}

/*
    ==========================================================================
    DRY RUN: a = "abcde", b = "bdgek"   (answer = "bde")
    ==========================================================================

    The table:

      | i | char  | j=0 | b | d | g | e | k |
      |---|-------|-----|---|---|---|---|---|
      | 0 | empty | 0   | 0 | 0 | 0 | 0 | 0 |
      | 1 | a     | 0   | 0 | 0 | 0 | 0 | 0 |
      | 2 | b     | 0   | 1 | 1 | 1 | 1 | 1 |
      | 3 | c     | 0   | 1 | 1 | 1 | 1 | 1 |
      | 4 | d     | 0   | 1 | 2 | 2 | 2 | 2 |
      | 5 | e     | 0   | 1 | 2 | 2 | 3 | 3 |

    --------------------------------------------------------------------------
    (5,5): e and k
      different    above dp[4][5] = 2, left dp[5][4] = 3 -> go left
    --------------------------------------------------------------------------
    (5,4): e and e
      equal        ans = "e" -> (4,3)
    --------------------------------------------------------------------------
    (4,3): d and g
      different    above dp[3][3] = 1, left dp[4][2] = 2 -> go left
    --------------------------------------------------------------------------
    (4,2): d and d
      equal        ans = "ed" -> (3,1)
    --------------------------------------------------------------------------
    (3,1): c and b
      different    above dp[2][1] = 1, left dp[3][0] = 0 -> go up
    --------------------------------------------------------------------------
    (2,1): b and b
      equal        ans = "edb" -> (1,0), j = 0 -> stop
    --------------------------------------------------------------------------
    RETURN reverse("edb") = "bde"
*/
