#include <bits/stdc++.h>
using namespace std;

// Q: For a string s, z[i] is the length of the longest substring that starts
//    at i and is also a prefix of s (z[0] is 0 by convention). Compute z in
//    linear time, and use it to find the first occurrence of a pattern.
//
// Example:
//   s = "aabxaab"  ->  z = [0, 1, 0, 0, 3, 1, 0]
//   haystack = "sadbutsad", needle = "sad"  ->  0
//   haystack = "leetcode", needle = "leeto" ->  -1

/*
    Approach: Z algorithm - reuse the match that reaches furthest right

    - Keep the window [l, r) of the earlier match that ends furthest right. It
      says that s[l .. r - 1] equals s[0 .. r - l - 1].
    - For an i inside the window, position i looks just like position i - l of
      the prefix, and z[i - l] is already known. So z[i] is at least
      min(r - i, z[i - l]). The min is needed because nothing is known about
      the characters from r on.
    - Only then compare characters one by one. Every successful comparison moves
      r to the right, and r never moves back, so all comparisons together are
      O(n). Starting each z[i] from 0 instead takes O(n^2) on "aaaa...".
    - Pattern search: in needle + '#' + haystack, a position with
      z = needle.size() is a match. '#' occurs in neither string, so no match
      can run across the border.

    Algorithm Steps
    ----------------
    1. l = r = 0.
    2. For i from 1 to n - 1:
         a. if i < r, z[i] = min(r - i, z[i - l])
         b. while s[z[i]] == s[i + z[i]], ++z[i]
         c. if i + z[i] > r, the window becomes [i, i + z[i])
    3. For a search, return the first i with z[i] == needle.size(), counted
       from the start of the haystack.

    Time Complexity:  O(n) - r moves at most n times; O(n + m) for the search
    Space Complexity: O(n) - the z array
*/
vector<int> zFunction(const string& s) {
  int n = s.size();
  vector<int> z(n, 0);
  int l = 0, r = 0;  // [l, r) is the match that reaches furthest right
  for (int i = 1; i < n; ++i) {
    if (i < r) z[i] = min(r - i, z[i - l]);
    while (i + z[i] < n && s[z[i]] == s[i + z[i]]) ++z[i];
    if (i + z[i] > r) {
      l = i;
      r = i + z[i];
    }
  }
  return z;
}

int strStr(string haystack, string needle) {
  int m = needle.size();
  vector<int> z = zFunction(needle + '#' + haystack);
  for (int i = m + 1; i < (int)z.size(); ++i)
    if (z[i] == m) return i - m - 1;
  return -1;
}

int main() {
  for (int x : zFunction("aabxaab")) cout << x << " ";
  cout << endl;                                   // 0 1 0 0 3 1 0
  cout << strStr("sadbutsad", "sad") << endl;     // 0
  cout << strStr("leetcode", "leeto") << endl;    // -1
  cout << strStr("mississippi", "issip") << endl; // 4
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "aabxaab"   (answer = [0, 1, 0, 0, 3, 1, 0])
    ==========================================================================

      index:   0   1   2   3   4   5   6
      char:    a   a   b   x   a   a   b

    Tracked state:
      [l, r) - the match that reaches furthest right

    Initial state: z = [0, 0, 0, 0, 0, 0, 0], l = 0, r = 0

    --------------------------------------------------------------------------
    i = 1     outside the window, start from 0
              s[0] = a, s[1] = a -> equal, z = 1
              s[1] = a, s[2] = b -> stop
              z[1] = 1, window = [1, 2)
    --------------------------------------------------------------------------
    i = 2     s[0] = a, s[2] = b -> stop         z[2] = 0
    i = 3     s[0] = a, s[3] = x -> stop         z[3] = 0
    --------------------------------------------------------------------------
    i = 4     a = a, a = a, b = b, then the string ends
              z[4] = 3, window = [4, 7)
    --------------------------------------------------------------------------
    i = 5     inside the window: min(7 - 5, z[1]) = min(2, 1) = 1
              s[1] = a, s[6] = b -> stop         z[5] = 1
    i = 6     inside the window: min(7 - 6, z[2]) = min(1, 0) = 0
              s[0] = a, s[6] = b -> stop         z[6] = 0
    --------------------------------------------------------------------------
    RETURN [0, 1, 0, 0, 3, 1, 0]

    At i = 5 the first character was not compared again: the window already
    knew that s[5] is a copy of s[1].
*/
