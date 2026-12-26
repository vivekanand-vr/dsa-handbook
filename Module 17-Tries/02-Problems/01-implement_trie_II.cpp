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
      copies this has to be a number, endCount.
    - To count the words with a given prefix, one could visit the whole subtree
      below it. Shorter: each word passes through every node on its path, so
      count that while inserting. passCount of a node = the number of stored
      words that begin with the string of this node.
    - erase undoes an insert: lower passCount along the path and endCount at the
      end. It must first check that the word exists. Otherwise the counters of
      other words with the same prefix would be damaged.
    - Nodes are not deleted. A node with passCount 0 simply answers every question
      with 0, and a later insert can use it again.

    Algorithm Steps
    ----------------
    1. insert: move along the letters (creating missing nodes), passCount++ on each
       node entered; endCount++ on the last one.
    2. countWordsEqualTo: walk; return endCount of the last node, or 0.
    3. countWordsStartingWith: walk; return passCount of the last node, or 0.
    4. erase: if countWordsEqualTo(word) is 0, return. Otherwise walk again with
       passCount-- on each node, and endCount-- on the last one.

    Time Complexity: O(L) per operation - one or two walks along the word
    Space Complexity: O(26 * N) - N nodes, at most one per inserted letter
*/
class Trie {
  struct Node {
    int child[26] = {};  // 0 = no child
    int passCount = 0;   // stored words that go through this node
    int endCount = 0;    // stored words that stop here
  };
  vector<Node> nodes;

  int walk(const string& s) {
    int cur = 0;
    for (char c : s) {
      cur = nodes[cur].child[c - 'a'];
      if (cur == 0) return -1;
    }
    return cur;
  }

 public:
  Trie() : nodes(1) {}

  void insert(const string& word) {
    int cur = 0;
    for (char c : word) {
      if (nodes[cur].child[c - 'a'] == 0) {
        nodes[cur].child[c - 'a'] = nodes.size();
        nodes.push_back(Node());
      }
      cur = nodes[cur].child[c - 'a'];
      nodes[cur].passCount++;
    }
    nodes[cur].endCount++;
  }

  int countWordsEqualTo(const string& word) {
    int node = walk(word);
    return node == -1 ? 0 : nodes[node].endCount;
  }

  // prefix must not be empty: the root itself is not counted
  int countWordsStartingWith(const string& prefix) {
    int node = walk(prefix);
    return node == -1 ? 0 : nodes[node].passCount;
  }

  void erase(const string& word) {
    if (countWordsEqualTo(word) == 0) return;  // do not damage the counters of other words
    int cur = 0;
    for (char c : word) {
      cur = nodes[cur].child[c - 'a'];
      nodes[cur].passCount--;
    }
    nodes[cur].endCount--;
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

    Each node is written as letter(passCount, endCount).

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
      equal to "ab"          endCount of b  = 2
      starting with "ab"     passCount of b = 3
    --------------------------------------------------------------------------
    erase "ab"
      exists?      endCount 2 -> yes
      path         a(2,0) - b(2,1) - c(1,1)
    --------------------------------------------------------------------------
    erase "a"
      exists?      endCount of a is 0 -> nothing to do
      note         without this check a would become (1,-1), although 2 words
                   still begin with "a".
    --------------------------------------------------------------------------
    RETURN equal to "ab" = 1, starting with "ab" = 2
*/
