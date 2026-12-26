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
    - A path that exists is not enough to know that a word was inserted: "app" is
      on the way to "apple". So each node has a flag isEnd, set where an inserted
      word stops. search needs the path AND the flag, startsWith only the path.
    - A hash set can do insert and search, but for startsWith it would have to
      look at every word. In a trie the cost depends only on the length of the
      prefix, not on the number of words.
    - All nodes are kept in one vector, and a child is stored as an index into it.
      The root is node 0 and is nobody's child, so 0 can mean "no child". This
      avoids new / delete.

    Algorithm Steps
    ----------------
    1. insert: start at the root; for each letter create the child if it is
       missing, then move to it. Mark the last node as an end.
    2. walk(s): follow the letters of s; return -1 if a child is missing,
       otherwise the last node.
    3. search: walk found a node and it is an end. startsWith: walk found a node.

    Time Complexity: O(L) per operation - one step per letter of the argument
    Space Complexity: O(26 * N) - N nodes, at most one per inserted letter
*/
class Trie {
  struct Node {
    int child[26] = {};  // 0 = no child
    bool isEnd = false;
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
  Trie() : nodes(1) {}  // node 0 is the root

  void insert(const string& word) {
    int cur = 0;
    for (char c : word) {
      if (nodes[cur].child[c - 'a'] == 0) {
        nodes[cur].child[c - 'a'] = nodes.size();
        nodes.push_back(Node());
      }
      cur = nodes[cur].child[c - 'a'];
    }
    nodes[cur].isEnd = true;
  }

  bool search(const string& word) {
    int node = walk(word);
    return node != -1 && nodes[node].isEnd;
  }

  bool startsWith(const string& prefix) { return walk(prefix) != -1; }
};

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

    A * marks a node with isEnd = true.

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
      walk         root -> 1 -> 2
      isEnd        false -> not a word
    --------------------------------------------------------------------------
    startsWith "ap"
      walk         reaches node 2 -> true
    --------------------------------------------------------------------------
    search "bad"
      walk         root -> 5 -> 6, no child d -> -1
    --------------------------------------------------------------------------
    RETURN false, true, false

    9 letters were inserted, but only 7 nodes were created: "ap" is shared.
*/
