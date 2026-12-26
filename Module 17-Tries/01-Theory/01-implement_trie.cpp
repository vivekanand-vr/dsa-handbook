#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 208) Implement a trie (prefix tree) for lowercase words:
//    - insert(word)
//    - search(word)        true if exactly this word was inserted
//    - startsWith(prefix)  true if some inserted word begins with prefix
//
// Example:
//   insert("apple")
//   search("apple")    ->  true
//   search("app")      ->  false   (only a prefix so far)
//   startsWith("app")  ->  true
//   insert("app")
//   search("app")      ->  true

/*
    Approach: a tree of letters in which words share their prefixes

    - Every edge is a letter, and every node stands for the string spelled on the
      way from the root. Words with the same beginning use the same nodes, so
      "apple" and "app" need only 5 nodes together.
    - Each TrieNode has 26 links, one per lowercase letter: links[c - 'a'] is
      the child reached by letter c, or nullptr if no stored word continues
      with c. The small helpers containsKey / getKey / putKey hide the index
      arithmetic, so insert and search read like the idea itself.
    - A path that exists is not enough to know that a word was inserted: "app" is
      on the way to "apple". So each node has a flag isEndOfWord, set where an
      inserted word stops. search needs the path AND the flag, startsWith only
      the path.
    - A hash set can do insert and search, but for startsWith it would have to
      look at every word. In a trie the cost depends only on the length of the
      prefix, not on the number of words.
    - Alternative (not applied here): keep all nodes in one vector and store a
      child as an index into it, with the root at 0 meaning "no child". That
      avoids new and makes freeing the trie free.

    Algorithm Steps
    ----------------
    1. insert: start at the root; for each letter, if the link is missing put a
       new node there; move to the child. Mark the last node with setEnd().
    2. search: start at the root; for each letter, if the link is missing return
       false; move to the child. At the end return isEnd() of the last node.
    3. startsWith: the same walk as search, but return true once every letter
       of the prefix was found.

    Time Complexity: O(L) per operation - one step per letter of the argument
    Space Complexity: O(26 * N) - N nodes, at most one per inserted letter,
                      each holding 26 links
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
        node->putKey(c, new TrieNode());  // no word went this way yet
      }
      node = node->getKey(c);
    }
    node->setEnd();  // a word stops here
  }

  bool search(string word) {
    TrieNode* node = root;
    for (char c : word) {
      if (!node->containsKey(c)) {
        return false;  // the path breaks off: nothing stored starts like this
      }
      node = node->getKey(c);
    }
    return node->isEnd();  // the path exists, but did a word stop here?
  }

  bool startsWith(string prefix) {
    TrieNode* node = root;
    for (char c : prefix) {
      if (!node->containsKey(c)) {
        return false;
      }
      node = node->getKey(c);
    }
    return true;  // the whole prefix is a path: some word continues it
  }
};

/**
 * Your Trie object will be instantiated and called as such:
 * Trie* obj = new Trie();
 * obj->insert(word);
 * bool param_2 = obj->search(word);
 * bool param_3 = obj->startsWith(prefix);
 */

int main() {
  Trie trie;
  cout << boolalpha;
  trie.insert("apple");
  cout << "search(apple):   " << trie.search("apple") << endl;    // true
  cout << "search(app):     " << trie.search("app") << endl;      // false
  cout << "startsWith(app): " << trie.startsWith("app") << endl;  // true
  trie.insert("app");
  cout << "search(app):     " << trie.search("app") << endl;  // true
  return 0;
}

/*
    ==========================================================================
    DRY RUN: insert "app", "apt", "bat", then search and startsWith
    ==========================================================================

    A * marks a node with isEndOfWord = true.

    --------------------------------------------------------------------------
    insert "app"
      a            missing -> create node 1
      p            missing -> create node 2
      p            missing -> create node 3, mark as end

        root - a - p - p*
    --------------------------------------------------------------------------
    insert "apt"
      a, p         exist -> nodes 1 and 2 are shared
      t            missing -> create node 4, mark as end

        root - a - p - p*
                     \
                      t*
    --------------------------------------------------------------------------
    insert "bat"
      b, a, t      all missing -> nodes 5, 6, 7, mark 7 as end

        root - a - p - p*
           \         \
            \         t*
             b - a - t*
    --------------------------------------------------------------------------
    search "ap"
      follow a, p  root -> 1 -> 2
      isEnd()      false -> not a word
    --------------------------------------------------------------------------
    startsWith "ap"
      follow a, p  every link exists -> true
    --------------------------------------------------------------------------
    search "bad"
      follow b, a  root -> 5 -> 6
      d            containsKey('d') is false -> return false
    --------------------------------------------------------------------------
    RETURN false, true, false

    9 letters were inserted, but only 7 nodes were created: "ap" is shared.
*/
