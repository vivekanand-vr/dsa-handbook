#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 187) A DNA sequence consists of the letters A, C, G and T. Find
//    all substrings of 10 letters that occur more than once.
//
// Example:
//   s = "AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT"  ->  ["AAAAACCCCC", "CCCCCAAAAA"]
//   s = "AAAAAAAAAAAAA"                     ->  ["AAAAAAAAAA"]

/*
    Approach: a rolling code for the window

    - Putting every substring of 10 letters into a hash set copies and hashes 10
      letters at each of the n positions.
    - With 4 letters, 2 bits per letter are enough. A window of L letters becomes
      a number of 2 * L bits, 20 bits here, and two windows are equal exactly when
      their numbers are equal.
    - Moving the window by one letter does not need the other letters again. Shift
      left by 2 bits, add the new letter on the right, and cut off the old letter
      on the left with a mask. This is the idea of every rolling hash: update the
      number in O(1) instead of computing it anew.
    - For larger alphabets or longer windows the number does not fit any more.
      Then it is kept modulo a prime, and different strings can get the same
      number. See "Longest Duplicate Substring".

    Algorithm Steps
    ----------------
    1. For each letter: code = (code * 4 + digit) cut to 2 * L bits.
    2. From the L-th letter on, count how often this code was seen.
    3. When the count becomes exactly 2, add the substring to the answer, so that
       it is reported once.

    Time Complexity: O(n) - constant work per letter, O(L) per reported substring
    Space Complexity: O(n) - one counter per different window
*/
vector<string> findRepeatedDnaSequences(string s, int L = 10) {
  int mask = (1 << (2 * L)) - 1;  // keeps the last L letters
  unordered_map<int, int> seen;
  vector<string> answer;
  int code = 0;
  for (int i = 0; i < (int)s.size(); ++i) {
    int digit = string("ACGT").find(s[i]);
    code = ((code << 2) | digit) & mask;
    if (i + 1 < L) continue;  // the first window is not complete yet
    seen[code]++;
    if (seen[code] == 2) {
      answer.push_back(s.substr(i - L + 1, L));
    }
  }
  return answer;
}

int main() {
  for (string s : {"AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT", "AAAAAAAAAAAAA", "ACGT"}) {
    vector<string> answer = findRepeatedDnaSequences(s);
    cout << s << ": ";
    for (string& x : answer) cout << x << " ";
    if (answer.empty()) cout << "none";
    cout << endl;
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "ACGACGT", with windows of L = 3 letters to keep it short
    ==========================================================================

    A = 00, C = 01, G = 10, T = 11. The mask keeps 6 bits.

    --------------------------------------------------------------------------
    i = 0   A   code = 00 00 00 =  0   window not complete
    --------------------------------------------------------------------------
    i = 1   C   code = 00 00 01 =  1   window not complete
    --------------------------------------------------------------------------
    i = 2   G   code = 00 01 10 =  6   "ACG", seen 1 time
    --------------------------------------------------------------------------
    i = 3   A   code = 01 10 00 = 24   "CGA", seen 1 time
    --------------------------------------------------------------------------
    i = 4   C   shifted: 01 10 00 01, the mask cuts off the first letter
                code = 10 00 01 = 33   "GAC", seen 1 time
    --------------------------------------------------------------------------
    i = 5   G   code = 00 01 10 =  6   "ACG", seen 2 times -> add it
    --------------------------------------------------------------------------
    i = 6   T   code = 01 10 11 = 27   "CGT", seen 1 time
    --------------------------------------------------------------------------
    RETURN ["ACG"]
*/
