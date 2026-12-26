#include <bits/stdc++.h>
using namespace std;

// Q: Given a lowercase string s, return the number of its distinct substrings.
//    The empty substring is counted as well.
//
// Example:
//   s = "aba"    ->  6    ("", a, b, ab, ba, aba)
//   s = "abab"   ->  8    ("", a, b, ab, ba, aba, bab, abab)
//   s = "aaa"    ->  4    ("", a, aa, aaa)

/*
    Approach: insert all suffixes; every node is one distinct substring

    - Every substring is a prefix of some suffix: s[i .. j] is the beginning of
      the suffix that starts at i. So a trie of all suffixes contains every
      substring as a path from the root.
    - In a trie each string has exactly one node, and equal strings share it. So
      the number of nodes is the number of distinct substrings. The root stands
      for the empty one.
    - Nothing has to be stored about where words end: only the moments when a new
      node is created matter.
    - A set of all substrings gives the same number, but needs O(n^3) time and
      space, since each of the n^2 substrings is stored in full.
    - If the empty substring should not be counted, subtract 1.

    Algorithm Steps
    ----------------
    1. Create the root.
    2. For each start i: go back to the root; for j = i .. n - 1 follow the letter
       s[j], creating the node if it is missing.
    3. Count every node created, and return that count + 1 for the root (the
       empty substring).

    Time Complexity: O(n^2) - n suffixes with up to n letters
    Space Complexity: O(26 * n^2) - up to n(n + 1)/2 + 1 nodes, if all substrings
                      are different
*/
class TrieNode {
 public:
  TrieNode* links[26];  // one for each lowercase letter

  TrieNode() {
    for (int i = 0; i < 26; ++i) {
      links[i] = nullptr;
    }
  }

  bool containsKey(char c) { return links[c - 'a'] != nullptr; }

  TrieNode* putKey(char c, TrieNode* node) { return links[c - 'a'] = node; }

  TrieNode* getKey(char c) { return links[c - 'a']; }
};

int countDistinctSubstrings(string s) {
  TrieNode* root = new TrieNode();
  int count = 0;  // nodes created below the root

  for (int i = 0; i < (int)s.size(); ++i) {
    TrieNode* node = root;  // every suffix starts at the root
    for (int j = i; j < (int)s.size(); ++j) {
      if (!node->containsKey(s[j])) {  // s[i .. j] was never seen before
        node->putKey(s[j], new TrieNode());
        count++;
      }
      node = node->getKey(s[j]);
    }
  }
  return count + 1;  // + 1 for the empty substring, which the root stands for
}

int main() {
  for (string s : {"aba", "abab", "aaa"}) cout << s << ": " << countDistinctSubstrings(s) << endl;
  // 6, 8, 4
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "abab"   (answer = 8)
    ==========================================================================

    Initial state: only the root, 1 node (the empty substring)

    --------------------------------------------------------------------------
    i = 0: suffix "abab"
      new          a, ab, aba, abab                  nodes = 5
    --------------------------------------------------------------------------
    i = 1: suffix "bab"
      new          b, ba, bab                        nodes = 8
    --------------------------------------------------------------------------
    i = 2: suffix "ab"
      exists       a, ab                             nodes = 8
    --------------------------------------------------------------------------
    i = 3: suffix "b"
      exists       b                                 nodes = 8
    --------------------------------------------------------------------------
    RETURN 8

        root - a - b - a - b
           \
            b - a - b

    There are 4 * 5 / 2 = 10 non-empty substrings by position. a, b and ab appear
    twice, so 10 - 3 = 7 are distinct, plus the empty one.
*/
