#include <bits/stdc++.h>
using namespace std;

// Q: Given a text and a pattern of lowercase letters, return every index at
//    which the pattern occurs in the text. Use the Rabin-Karp algorithm.
//
// Example:
//   text = "abcab", pattern = "ab"  ->  [0, 3]
//   text = "aaaa",  pattern = "aa"  ->  [0, 1, 2]
//   text = "abc",   pattern = "d"   ->  []

/*
    Approach: Rabin-Karp - compare a rolling hash instead of the letters

    - Read a string as a number in base 31, with a = 1, b = 2, and so on.
      "ab" is 1 * 31 + 2 = 33. Two equal strings always have equal hashes, so a
      window with a different hash cannot be a match.
    - The next window differs by one letter at each end. Take away the first
      letter times 31^(m - 1), multiply by 31 and add the new letter. That is
      O(1) for each window instead of O(m).
    - The numbers are kept modulo a large prime. Different strings can then get
      the same hash (a collision), so equal hashes are confirmed letter by
      letter. This keeps the answer exact, not just probable.
    - The letters start at 1 and not at 0. With a = 0, "a" and "aa" would both
      hash to 0.
    - KMP and the Z algorithm are O(n + m) even in the worst case. Rabin-Karp
      is the one that extends to many patterns of one length and to 2D grids.

    Algorithm Steps
    ----------------
    1. Hash the pattern and the first m letters of the text, and compute
       power = 31^(m - 1).
    2. For each window start i:
         a. if the hashes are equal and the letters are equal, record i
         b. roll the hash on to the window that starts at i + 1

    Time Complexity:  O(n + m) on average. O(n * m) if every window matches or
                      collides, because each one is then compared in full
    Space Complexity: O(1) - not counting the output
*/
vector<int> rabinKarp(string text, string pattern) {
  const long long BASE = 31, MOD = 1000000007;
  int n = text.size(), m = pattern.size();
  vector<int> res;
  if (m > n) return res;

  long long want = 0, have = 0, power = 1;  // power = BASE^(m - 1)
  for (int i = 0; i < m; ++i) {
    want = (want * BASE + (pattern[i] - 'a' + 1)) % MOD;
    have = (have * BASE + (text[i] - 'a' + 1)) % MOD;
    if (i > 0) power = power * BASE % MOD;
  }

  for (int i = 0; i + m <= n; ++i) {
    if (have == want && text.compare(i, m, pattern) == 0) res.push_back(i);
    if (i + m < n) {
      have = (have - (text[i] - 'a' + 1) * power % MOD + MOD) % MOD;  // drop text[i]
      have = (have * BASE + (text[i + m] - 'a' + 1)) % MOD;           // add text[i + m]
    }
  }
  return res;
}

int main() {
  vector<pair<string, string>> tests = {{"abcab", "ab"}, {"aaaa", "aa"}, {"abc", "d"}};
  for (auto& [text, pattern] : tests) {
    cout << pattern << " in " << text << ": ";
    for (int i : rabinKarp(text, pattern)) cout << i << " ";
    cout << endl;
  }
  // ab in abcab: 0 3
  // aa in aaaa: 0 1 2
  // d in abc:
  return 0;
}

/*
    ==========================================================================
    DRY RUN: text = "abcab", pattern = "ab"   (answer = [0, 3])
    ==========================================================================

      a = 1, b = 2, c = 3     BASE = 31, power = 31^1 = 31

    Tracked state:
      want - hash of the pattern:  1 * 31 + 2 = 33
      have - hash of the current window

    Initial state: have = hash("ab") = 33, res = []

    --------------------------------------------------------------------------
    i = 0  "ab"    have = 33 == want -> letters are equal -> res = [0]
                   roll: (33 - 1 * 31) * 31 + 3 = 65
    --------------------------------------------------------------------------
    i = 1  "bc"    have = 65 != 33 -> not a match, no letter is compared
                   roll: (65 - 2 * 31) * 31 + 1 = 94
    --------------------------------------------------------------------------
    i = 2  "ca"    have = 94 != 33 -> not a match
                   roll: (94 - 3 * 31) * 31 + 2 = 33
    --------------------------------------------------------------------------
    i = 3  "ab"    have = 33 == want -> letters are equal -> res = [0, 3]
    --------------------------------------------------------------------------
    RETURN [0, 3]

    4 windows needed 4 hash comparisons, and letters were compared only at the
    two real matches. The "+ MOD" in the code keeps the difference from going
    negative once the hashes are large enough to wrap around.
*/
