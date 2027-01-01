#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1483) A tree with n nodes 0 .. n - 1 is given by parent[i], and
//    node 0 is the root. Answer up to 50,000 questions:
//    getKthAncestor(node, k)   the node reached after k steps towards the root,
//                              or -1 if there is none
//
// Example:
//   parent = [-1, 0, 0, 1, 1, 2, 2]
//   getKthAncestor(3, 1)  ->  1
//   getKthAncestor(5, 2)  ->  0
//   getKthAncestor(6, 3)  ->  -1

/*
    Approach: binary lifting - store the jumps of length 1, 2, 4, 8 ...

    - Walking k steps one by one is O(k) per question, and in a tree that is one
      long chain k can be n.
    - Storing all ancestors of every node would take O(n^2) memory.
    - Middle way: up[j][v] is the node 2^j steps above v. Every k is a sum of
      powers of two, so k steps are at most log2(k) + 1 jumps. For k = 13 these
      are jumps of 8, 4 and 1.
    - The table fills itself: 2^j steps are two times 2^(j-1) steps, so
          up[j][v] = up[j - 1][ up[j - 1][v] ]
    - -1 means "above the root". Once there, it stays -1.

    Algorithm Steps
    ----------------
    1. up[0] = parent.
    2. For j = 1, 2, ...: combine two jumps of half the length.
    3. Question: for every set bit j of k, jump: node = up[j][node]. Stop at -1.

    Time Complexity: O(n log n) to prepare, O(log k) per question
    Space Complexity: O(n log n) - the table
*/
class TreeAncestor {
 public:
  vector<vector<int>> up;  // up[j][v] = the node 2^j steps above v, or -1

  TreeAncestor(int n, vector<int>& parent) {
    int levels = 1;
    while ((1 << levels) < n) levels++;
    up.assign(levels, vector<int>(n, -1));
    up[0] = parent;
    for (int j = 1; j < levels; ++j) {
      for (int v = 0; v < n; ++v) {
        int half = up[j - 1][v];
        if (half != -1) up[j][v] = up[j - 1][half];  // half the way, twice
      }
    }
  }

  int getKthAncestor(int node, int k) {
    for (int j = 0; (1 << j) <= k; ++j) {
      if (!(k >> j & 1)) continue;  // this power of two is not part of k
      if (j >= (int)up.size()) return -1;
      node = up[j][node];
      if (node == -1) return -1;  // walked past the root
    }
    return node;
  }
};

int main() {
  vector<int> parent = {-1, 0, 0, 1, 1, 2, 2};
  TreeAncestor tree(7, parent);
  cout << tree.getKthAncestor(3, 1) << endl;  // 1
  cout << tree.getKthAncestor(5, 2) << endl;  // 0
  cout << tree.getKthAncestor(6, 3) << endl;  // -1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: a chain 0 - 1 - 2 - 3 - 4 - 5 with root 0, and 6 below 2
             parent = [-1, 0, 1, 2, 3, 4, 2]
    ==========================================================================

    The table:

      v:              0    1    2    3    4    5    6
      up[0] (1):     -1    0    1    2    3    4    2
      up[1] (2):     -1   -1    0    1    2    3    1
      up[2] (4):     -1   -1   -1   -1    0    1   -1

      for example up[1][5] = up[0][ up[0][5] ] = up[0][4] = 3
                  up[2][5] = up[1][ up[1][5] ] = up[1][3] = 1

    --------------------------------------------------------------------------
    getKthAncestor(5, 5)          5 = 101 in binary: jumps of 1 and 4
      j = 0        up[0][5] = 4
      j = 1        not part of 5
      j = 2        up[2][4] = 0
      answer       0
    --------------------------------------------------------------------------
    getKthAncestor(6, 4)          4 = 100: one jump of 4
      j = 2        up[2][6] = -1
      answer       -1, because 6 has only 3 ancestors
    --------------------------------------------------------------------------
    RETURN 0, -1
*/
