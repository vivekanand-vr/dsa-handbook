#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1044) Find a longest substring of s that occurs at least twice.
//    The two occurrences may overlap. Return "" if there is none.
//    s has up to 30,000 lowercase letters.
//
// Example:
//   s = "banana"  ->  "ana"
//   s = "abcd"    ->  ""

/*
    Approach: binary search on the length, rolling hash for the check

    - If some substring of length L occurs twice, then so does one of length
      L - 1: just leave out the last letter. So the lengths go "yes, yes, yes,
      no, no", and the last yes can be found by binary search.
    - The check for one length L: do two windows of L letters agree? Comparing all
      of them directly is O(n * L). Instead, each window gets a number:
          hash = s[i] * B^(L-1) + s[i+1] * B^(L-2) + ... + s[i+L-1]   (mod M)
      Moving on by one letter: remove the front letter's part, multiply by B, add
      the new letter. That is O(1).
    - Equal windows always have equal hashes. The reverse is not certain: two
      different windows can collide. Therefore each candidate with the same hash
      is compared letter by letter before it counts. The hash only decides what
      is worth comparing.
    - M is a large prime, so collisions are rare. Products reach M * M, which
      needs long long.

    Algorithm Steps
    ----------------
    1. Binary search for L between 1 and n - 1.
    2. findRepeat(L): hash the first window, then roll through the others. For
       each window look up earlier ones with the same hash and compare.
    3. Found: remember the substring and try longer ones. Not found: shorter.

    Time Complexity: O(n log n) expected - log n checks of O(n) each
    Space Complexity: O(n) - the hashes of one length
*/
const long long MOD = 1000000007, BASE = 131;

// start of a window of length len that has occurred before, or -1
int findRepeat(const string& s, int len) {
  long long hash = 0, top = 1;  // top = BASE^(len - 1), the weight in front
  for (int i = 0; i < len; ++i) {
    hash = (hash * BASE + s[i]) % MOD;
    if (i > 0) top = top * BASE % MOD;
  }
  unordered_map<long long, vector<int>> seen;  // hash -> starts of windows
  seen[hash].push_back(0);
  for (int i = 1; i + len <= (int)s.size(); ++i) {
    hash = (hash - s[i - 1] * top % MOD + MOD) % MOD;  // drop the front letter
    hash = (hash * BASE + s[i + len - 1]) % MOD;       // append the next one
    for (int j : seen[hash]) {
      if (s.compare(i, len, s, j, len) == 0) return i;  // equal, not a collision
    }
    seen[hash].push_back(i);
  }
  return -1;
}

string longestDupSubstring(string s) {
  int lo = 1, hi = (int)s.size() - 1;
  string answer = "";
  while (lo <= hi) {
    int len = (lo + hi) / 2;
    int start = findRepeat(s, len);
    if (start >= 0) {
      answer = s.substr(start, len);
      lo = len + 1;  // it works, try a longer one
    } else {
      hi = len - 1;
    }
  }
  return answer;
}

int main() {
  for (string s : {"banana", "abcd", "aaaaa", "mississippi"}) {
    cout << s << ": \"" << longestDupSubstring(s) << "\"" << endl;
  }
  // banana: "ana", abcd: "", aaaaa: "aaaa", mississippi: "issi"
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "banana"
    ==========================================================================

    Letter codes: a = 97, b = 98, n = 110. BASE = 131, MOD = 1000000007.

    Initial state: lo = 1, hi = 5, answer = ""
    --------------------------------------------------------------------------
    len = 3, top = 131 * 131 = 17161
      "ban"   98 * 17161 + 97 * 131 + 110  = 1694595    new
      "ana"   97 * 17161 + 110 * 131 + 97  = 1679124    new
      "nan"   110 * 17161 + 97 * 131 + 110 = 1900527    new
      "ana"   1679124, same hash as start 1
              compared letter by letter: equal -> return 3
      answer = "ana", lo = 4
    --------------------------------------------------------------------------
    len = 4
      "bana", "anan", "nana": three different hashes -> return -1
      hi = 3
    --------------------------------------------------------------------------
    lo = 4 > hi = 3, stop

    RETURN "ana"

    How the hash rolls from "ban" to "ana":
      1694595 - 98 * 17161 = 12817             "an" is left
      12817 * 131 + 97     = 1679124           append "a"
*/
