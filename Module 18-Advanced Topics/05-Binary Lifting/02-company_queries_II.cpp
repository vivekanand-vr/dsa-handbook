#include <bits/stdc++.h>
using namespace std;

// Q: (CSES 1688) A company has n employees. Number 1 is the director, and every
//    other employee has one boss. Answer up to 200,000 questions: who is the
//    lowest common boss of employees a and b? An employee counts as their own
//    boss here. Employees are numbered from 0 in this file, and a boss always
//    has a smaller number.
//
// Example (numbered from 0):
//   boss = [-1, 0, 0, 2, 2]
//   lca(3, 4)  ->  2
//   lca(1, 3)  ->  0
//   lca(2, 4)  ->  2

/*
    Approach: lowest common ancestor (LCA) with binary lifting

    - Two walks are needed. First bring both nodes to the same depth. Then move
      both up together until they meet.
    - Both walks can be done in jumps of powers of two, with the table up[j][v]
      from "Kth Ancestor of a Tree Node".
    - The second walk is the clever part. From the large jumps to the small ones:
      jump only if the two nodes would still be DIFFERENT afterwards. If they
      would be equal, the jump may have gone too far: that node is a common
      ancestor, but perhaps not the lowest.
    - In the end both stand directly below the meeting point, so the answer is the
      parent of either one.
    - The walk over the recursion tree, as in "LCA in a Binary Tree", answers one
      question in O(n). For 200,000 questions that is too slow.

    Algorithm Steps
    ----------------
    1. depth[v] = depth[boss[v]] + 1, and fill the jump table. The root points to
       itself, so jumps past the top stay there.
    2. Lift the deeper node by the difference in depth.
    3. If the nodes are equal now, this is the answer.
    4. For j from large to small: if up[j][a] != up[j][b], jump with both.
    5. Return up[0][a].

    Time Complexity: O(n log n) to prepare, O(log n) per question
    Space Complexity: O(n log n) - the table
*/
class Company {
 public:
  int levels;
  vector<int> depth;
  vector<vector<int>> up;  // up[j][v] = the node 2^j steps above v

  Company(vector<int>& boss) {
    int n = boss.size();
    levels = 1;
    while ((1 << levels) < n) levels++;
    depth.assign(n, 0);
    up.assign(levels, vector<int>(n, 0));
    for (int v = 1; v < n; ++v) {
      depth[v] = depth[boss[v]] + 1;  // the boss has a smaller number
      up[0][v] = boss[v];
      for (int j = 1; j < levels; ++j) up[j][v] = up[j - 1][up[j - 1][v]];
    }
  }

  int lca(int a, int b) {
    if (depth[a] < depth[b]) swap(a, b);
    int diff = depth[a] - depth[b];
    for (int j = 0; j < levels; ++j) {
      if (diff >> j & 1) a = up[j][a];  // bring a to the depth of b
    }
    if (a == b) return a;
    for (int j = levels - 1; j >= 0; --j) {
      if (up[j][a] != up[j][b]) {  // still below the meeting point
        a = up[j][a];
        b = up[j][b];
      }
    }
    return up[0][a];
  }
};

int main() {
  vector<int> boss = {-1, 0, 0, 2, 2};
  Company c(boss);
  cout << "lca(3, 4) = " << c.lca(3, 4) << endl;  // 2
  cout << "lca(1, 3) = " << c.lca(1, 3) << endl;  // 0
  cout << "lca(2, 4) = " << c.lca(2, 4) << endl;  // 2
  return 0;
}

/*
    ==========================================================================
    DRY RUN: boss = [-1, 0, 0, 1, 3, 4, 3], lca(5, 6), lca(5, 2)
    ==========================================================================

              0
             / \
            1   2
            |
            3
           / \
          4   6
          |
          5

      v:            0   1   2   3   4   5   6
      depth:        0   1   1   2   3   4   3
      up[0] (1):    0   0   0   1   3   4   3
      up[1] (2):    0   0   0   0   1   3   1
      up[2] (4):    0   0   0   0   0   0   0

    --------------------------------------------------------------------------
    lca(5, 6)
      depths       4 and 3, diff = 1 -> lift 5 by 1: a = 4
      a != b       4 and 6
      j = 2        0 and 0: equal, would go too far, do not jump
      j = 1        1 and 1: equal, do not jump
      j = 0        3 and 3: equal, do not jump
      answer       up[0][4] = 3
    --------------------------------------------------------------------------
    lca(5, 2)
      depths       4 and 1, diff = 3 = 11 in binary
                   lift by 1: a = 4, lift by 2: a = 1
      a != b       1 and 2
      j = 2, 1, 0  0 and 0 each time: do not jump
      answer       up[0][1] = 0
    --------------------------------------------------------------------------
    RETURN 3, 0
*/
