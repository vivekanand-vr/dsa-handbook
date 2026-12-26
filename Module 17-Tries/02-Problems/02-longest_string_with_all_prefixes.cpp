#include <bits/stdc++.h>
using namespace std;

// Q: (Complete String) Given an array of lowercase words, a word is complete if
//    every prefix of it (also the word itself) is in the array. Return the
//    longest complete word. If several have the same length, return the
//    lexicographically smallest. If there is none, return "None".
//
// Example:
//   words = [n, ni, nin, ninj, ninja, ninga]   ->  "ninja"
//           ("ninga" fails: "ning" is missing)
//   words = [ab, abc, a, bp]                   ->  "abc"
//   words = [ab, bc]                           ->  "None"

/*
    Approach: insert all words, then every node on the path must be an end

    - The prefixes of a word are exactly the nodes on its path in the trie. A
      prefix is in the array if its node is marked as the end of a word. So a word
      is complete if ALL nodes on its path are marked.
    - One walk per word checks this in O(L). With a hash set, every prefix would
      have to be built and hashed, O(L^2) per word.
    - All words must be inserted before the first check, because the prefixes may
      come later in the array.
    - A word replaces the best one if it is longer, or equally long and smaller.

    Algorithm Steps
    ----------------
    1. Insert all words, marking the last node of each.
    2. For each word: walk along it; if some node is not an end, it is not
       complete.
    3. If it is complete and better than the best one so far, keep it.
    4. Return the best one, or "None".

    Time Complexity: O(S) - S is the total length of all words; each is walked
                     twice
    Space Complexity: O(26 * S) - at most one node per letter
*/
class TrieNode {
 public:
  TrieNode* links[26];  // one for each lowercase letter
  bool isEndOfWord;

  TrieNode() {
    for (int i = 0; i < 26; ++i) {
      links[i] = nullptr;
    }
    isEndOfWord = false;
  }

  bool containsKey(char c) { return links[c - 'a'] != nullptr; }

  TrieNode* putKey(char c, TrieNode* node) { return links[c - 'a'] = node; }

  TrieNode* getKey(char c) { return links[c - 'a']; }

  bool isEnd() { return isEndOfWord; }

  void setEnd() { isEndOfWord = true; }
};

class Trie {
 public:
  TrieNode* root;

  Trie() { root = new TrieNode(); }

  void insert(string word) {
    TrieNode* node = root;
    for (char c : word) {
      if (!node->containsKey(c)) {
        node->putKey(c, new TrieNode());
      }
      node = node->getKey(c);
    }
    node->setEnd();
  }

  // word was inserted before, so its path exists
  bool allPrefixesExist(string word) {
    TrieNode* node = root;
    for (char c : word) {
      node = node->getKey(c);
      if (!node->isEnd()) return false;  // this prefix is not a word of the list
    }
    return true;
  }
};

string completeString(vector<string>& words) {
  Trie trie;
  for (auto& w : words) trie.insert(w);

  string best;
  for (auto& w : words) {
    bool better = w.size() > best.size() || (w.size() == best.size() && w < best);
    if (better && trie.allPrefixesExist(w)) best = w;
  }
  return best.empty() ? "None" : best;
}

int main() {
  vector<vector<string>> tests = {
      {"n", "ni", "nin", "ninj", "ninja", "ninga"}, {"ab", "abc", "a", "bp"}, {"ab", "bc"}};
  for (auto& words : tests) cout << completeString(words) << endl;
  // ninja, abc, None
  return 0;
}

/*
    ==========================================================================
    DRY RUN: words = [a, ab, bc, abd, abc]   (answer = "abc")
    ==========================================================================

    The trie after all inserts (* = end of a word):

        root - a* - b* - d*
           \          \
            \          c*
             b - c*

    --------------------------------------------------------------------------
    "a"
      path         a*                    complete
      best         "a"
    --------------------------------------------------------------------------
    "ab"
      path         a* b*                 complete, longer
      best         "ab"
    --------------------------------------------------------------------------
    "bc"
      compare      same length as "ab", but not smaller -> not checked
      note         it would fail anyway: "b" is not marked
    --------------------------------------------------------------------------
    "abd"
      path         a* b* d*              complete, longer
      best         "abd"
    --------------------------------------------------------------------------
    "abc"
      path         a* b* c*              complete, same length, "abc" < "abd"
      best         "abc"
    --------------------------------------------------------------------------
    RETURN "abc"
*/
