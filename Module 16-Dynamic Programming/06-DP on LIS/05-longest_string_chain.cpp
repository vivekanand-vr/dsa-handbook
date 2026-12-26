#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1048) Word a is a predecessor of word b if b can be made by
//    inserting exactly one letter anywhere into a, without changing the order of
//    the others. A word chain is a sequence of words in which each one is a
//    predecessor of the next. Return the length of the longest chain that can be
//    built from the given words, in any order.
//
// Example:
//   words = [a, b, ba, bca, bda, bdca]           ->  4   (a, ba, bda, bdca)
//   words = [xbc, pcxbcf, xb, cxbc, pcxbc]       ->  5
//   words = [abcd, dbqca]                        ->  1

/*
    Approach: LIS over the words sorted by length

    - In a chain each word is one letter longer than the one before. The words can
      be chosen in any order, so sort them by length; then every predecessor of a
      word comes earlier.
    - Like the LIS: chain[w] = 1 + max(chain[p]) over the predecessors p of w.
    - Comparing w with every earlier word costs O(n^2 * L). It is faster to
      generate the possible predecessors: w has only L of them, one for each
      letter that can be removed. Look each one up in a hash map.
    - A word whose predecessor is not in the list simply finds nothing in the map
      and starts a chain of length 1.

    Algorithm Steps
    ----------------
    1. Sort the words by length.
    2. For each word w: chain[w] = 1. For each position i, p = w without the
       letter i; if p is in the map, chain[w] = max(chain[w], chain[p] + 1).
    3. Return the largest value.

    Time Complexity: O(n log n + n * L^2) - L predecessors per word, each takes
                     O(L) to build and hash
    Space Complexity: O(n * L) - the map of words
*/
int longestStrChain(vector<string> words) {
  sort(words.begin(), words.end(), [](const string& a, const string& b) { return a.size() < b.size(); });
  unordered_map<string, int> chain;  // word -> longest chain that ends with it
  int best = 0;
  for (auto& w : words) {
    int len = 1;
    for (int i = 0; i < (int)w.size(); ++i) {
      string p = w.substr(0, i) + w.substr(i + 1);  // w without its letter i
      auto it = chain.find(p);
      if (it != chain.end()) len = max(len, it->second + 1);
    }
    chain[w] = len;
    best = max(best, len);
  }
  return best;
}

int main() {
  vector<vector<string>> tests = {
      {"a", "b", "ba", "bca", "bda", "bdca"}, {"xbc", "pcxbcf", "xb", "cxbc", "pcxbc"}, {"abcd", "dbqca"}};
  for (auto& words : tests) cout << "longest chain: " << longestStrChain(words) << endl;
  // 4, 5, 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: words = [a, b, ba, bca, bda, bdca]   (answer = 4)
    ==========================================================================

    They are already sorted by length.

    --------------------------------------------------------------------------
    "a"
      without a    "" not in the map          chain = 1
    --------------------------------------------------------------------------
    "b"
      without b    "" not in the map          chain = 1
    --------------------------------------------------------------------------
    "ba"
      without b    "a" (1) -> 2
      without a    "b" (1) -> 2               chain = 2
    --------------------------------------------------------------------------
    "bca"
      without b    "ca" not in the map
      without c    "ba" (2) -> 3
      without a    "bc" not in the map        chain = 3
    --------------------------------------------------------------------------
    "bda"
      without d    "ba" (2) -> 3              chain = 3
    --------------------------------------------------------------------------
    "bdca"
      without b    "dca" not in the map
      without d    "bca" (3) -> 4
      without c    "bda" (3) -> 4
      without a    "bdc" not in the map       chain = 4
    --------------------------------------------------------------------------
    RETURN 4   (for example a, ba, bda, bdca)
*/
