#include <bits/stdc++.h>
using namespace std;

// Q: Implement a trie that can hold the same word several times:
//    - insert(word)
//    - countWordsEqualTo(word)          how many copies of word are stored
//    - countWordsStartingWith(prefix)   how many stored words begin with prefix
//    - erase(word)                      remove one copy; nothing happens if the
//                                       word is not stored
//
// Example:
//   insert("apple"), insert("apple"), insert("app")
//   countWordsEqualTo("apple")       ->  2
//   countWordsStartingWith("app")    ->  3
//   erase("apple")
//   countWordsEqualTo("apple")       ->  1
//   countWordsStartingWith("app")    ->  2

/*
    Approach: two counters per node instead of one flag

    - 01-implement_trie.cpp stores in each node whether a word ends there. For
      copies this has to be a number: cntEndWith, the stored words that stop at
      this node.
    - To count the words with a given prefix, one could visit the whole subtree
      below it. Shorter: each word passes through every node on its path, so
      count that while inserting. cntPrefix of a node = the number of stored
      words that begin with the string of this node.
    - As in the first trie, each TrieNode has 26 links and small helpers
      (containsKey / getKey / putKey, plus one helper per counter change), so
      the Trie methods read like the steps below.
    - erase undoes an insert: lower cntPrefix along the path and cntEndWith at
      the end. It must first check that the word exists. Otherwise the counters
      of other words with the same prefix would be damaged.
    - Nodes are not deleted. A node with cntPrefix 0 simply answers every
      question with 0, and a later insert can use it again.

    Algorithm Steps
    ----------------
    1. insert: move along the letters (creating missing nodes), increasePrefix()
       on each node entered; increaseEnd() on the last one.
    2. countWordsEqualTo: walk; return 0 if a link is missing, else getEnd() of
       the last node.
    3. countWordsStartingWith: walk; return 0 if a link is missing, else
       getPrefix() of the last node.
    4. erase: if countWordsEqualTo(word) is 0, return. Otherwise walk again with
       reducePrefix() on each node, and deleteEnd() on the last one.

    Time Complexity: O(L) per operation - one or two walks along the word
    Space Complexity: O(26 * N) - N nodes, at most one per inserted letter,
                      each holding 26 links
*/
class TrieNode {
 public:
  TrieNode* links[26];  // one for each lowercase letter
  int cntEndWith;       // stored words that stop at this node
  int cntPrefix;        // stored words that pass through this node

  TrieNode() {
    for (int i = 0; i < 26; ++i) {
      links[i] = nullptr;
    }
    cntEndWith = 0;
    cntPrefix = 0;
  }

  bool containsKey(char c) { return links[c - 'a'] != nullptr; }

  TrieNode* putKey(char c, TrieNode* node) { return links[c - 'a'] = node; }

  TrieNode* getKey(char c) { return links[c - 'a']; }

  void increaseEnd() { cntEndWith++; }

  void increasePrefix() { cntPrefix++; }

  void deleteEnd() { cntEndWith--; }

  void reducePrefix() { cntPrefix--; }

  int getEnd() { return cntEndWith; }

  int getPrefix() { return cntPrefix; }
};

class Trie {
 public:
  TrieNode* root;

  Trie() { root = new TrieNode(); }

  void insert(string word) {
    TrieNode* node = root;
    for (char c : word) {
      if (!node->containsKey(c)) {
        node->putKey(c, new TrieNode());  // no word went this way yet
      }
      node = node->getKey(c);
      node->increasePrefix();  // one more word passes through here
    }
    node->increaseEnd();  // and one more word stops here
  }

  int countWordsEqualTo(string word) {
    TrieNode* node = root;
    for (char c : word) {
      if (!node->containsKey(c)) {
        return 0;  // the path breaks off: the word was never stored
      }
      node = node->getKey(c);
    }
    return node->getEnd();
  }

  // prefix must not be empty: the root itself is not counted
  int countWordsStartingWith(string prefix) {
    TrieNode* node = root;
    for (char c : prefix) {
      if (!node->containsKey(c)) {
        return 0;
      }
      node = node->getKey(c);
    }
    return node->getPrefix();
  }

  void erase(string word) {
    if (countWordsEqualTo(word) == 0) return;  // do not damage the counters of other words
    TrieNode* node = root;
    for (char c : word) {
      node = node->getKey(c);  // the path exists: the check above walked it
      node->reducePrefix();
    }
    node->deleteEnd();
  }
};

int main() {
  Trie trie;
  trie.insert("apple");
  trie.insert("apple");
  trie.insert("app");
  cout << "equal to apple:    " << trie.countWordsEqualTo("apple") << endl;       // 2
  cout << "starting with app: " << trie.countWordsStartingWith("app") << endl;  // 3

  trie.erase("apple");
  cout << "after erase(apple)" << endl;
  cout << "equal to apple:    " << trie.countWordsEqualTo("apple") << endl;       // 1
  cout << "starting with app: " << trie.countWordsStartingWith("app") << endl;  // 2

  trie.erase("appl");  // a prefix, but not a stored word
  cout << "after erase(appl)" << endl;
  cout << "starting with app: " << trie.countWordsStartingWith("app") << endl;  // 2
  return 0;
}

/*
    ==========================================================================
    DRY RUN: insert "ab", "ab", "abc", then erase "ab" and erase "a"
    ==========================================================================

    Each node is written as letter(cntPrefix, cntEndWith).

    --------------------------------------------------------------------------
    insert "ab"
      path         a(1,0) - b(1,1)
    --------------------------------------------------------------------------
    insert "ab"
      path         a(2,0) - b(2,2)
    --------------------------------------------------------------------------
    insert "abc"
      path         a(3,0) - b(3,2) - c(1,1)
    --------------------------------------------------------------------------
    questions
      equal to "ab"          getEnd() of b    = 2
      starting with "ab"     getPrefix() of b = 3
    --------------------------------------------------------------------------
    erase "ab"
      exists?      getEnd() is 2 -> yes
      path         a(2,0) - b(2,1) - c(1,1)
    --------------------------------------------------------------------------
    erase "a"
      exists?      getEnd() of a is 0 -> nothing to do
      note         without this check a would become (1,-1), although 2 words
                   still begin with "a".
    --------------------------------------------------------------------------
    RETURN equal to "ab" = 1, starting with "ab" = 2
*/
