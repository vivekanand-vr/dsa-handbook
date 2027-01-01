#include <bits/stdc++.h>
using namespace std;

// Q: (CSES 1135) A tree with n nodes is given by its edges. Answer up to 200,000
//    questions: how many edges are between nodes a and b?
//    Nodes are numbered from 0 here.
//
// Example:
//   n = 5, edges = [[0,1], [0,2], [2,3], [2,4]]
//   distance(0, 2)  ->  1
//   distance(1, 4)  ->  3

/*
    Approach: the path goes over the lowest common ancestor

    - Hang the tree up at node 0. The only path from a to b climbs from a to the
      lowest common ancestor and goes down to b.
    - From a up to the ancestor it is depth[a] - depth[lca] edges, and the same
      for b. Together:
          distance(a, b) = depth[a] + depth[b] - 2 * depth[lca]
    - One BFS gives parents and depths. It visits parents before their children,
      so the jump table can be filled on the way.
    - The same formula works for weighted edges if depth is replaced by the
      distance from the root.

    Algorithm Steps
    ----------------
    1. BFS from node 0: parent, depth and the jumps of each node.
    2. Find the LCA with binary lifting, as in "Company Queries II".
    3. Apply the formula.

    Time Complexity: O(n log n) to prepare, O(log n) per question
    Space Complexity: O(n log n) - the jump table
*/
class TreeDistance {
 public:
  int levels;
  vector<int> depth;
  vector<vector<int>> up;

  TreeDistance(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);
    for (auto& e : edges) {
      adj[e[0]].push_back(e[1]);
      adj[e[1]].push_back(e[0]);
    }
    levels = 1;
    while ((1 << levels) < n) levels++;
    depth.assign(n, -1);
    up.assign(levels, vector<int>(n, 0));
    queue<int> q;
    q.push(0);
    depth[0] = 0;
    while (!q.empty()) {
      int u = q.front();
      q.pop();
      for (int v : adj[u]) {
        if (depth[v] != -1) continue;  // this is the parent of u
        depth[v] = depth[u] + 1;
        up[0][v] = u;
        for (int j = 1; j < levels; ++j) up[j][v] = up[j - 1][up[j - 1][v]];
        q.push(v);
      }
    }
  }

  int lca(int a, int b) {
    if (depth[a] < depth[b]) swap(a, b);
    for (int j = levels - 1; j >= 0; --j) {
      if (depth[a] - (1 << j) >= depth[b]) a = up[j][a];
    }
    if (a == b) return a;
    for (int j = levels - 1; j >= 0; --j) {
      if (up[j][a] != up[j][b]) {
        a = up[j][a];
        b = up[j][b];
      }
    }
    return up[0][a];
  }

  int distance(int a, int b) {
    int top = lca(a, b);
    return depth[a] + depth[b] - 2 * depth[top];
  }
};

int main() {
  vector<vector<int>> edges = {{0, 1}, {0, 2}, {2, 3}, {2, 4}};
  TreeDistance t(5, edges);
  cout << "distance(0, 2) = " << t.distance(0, 2) << endl;  // 1
  cout << "distance(1, 4) = " << t.distance(1, 4) << endl;  // 3
  cout << "distance(3, 4) = " << t.distance(3, 4) << endl;  // 2
  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 6, edges = [[0,1], [1,2], [1,3], [3,4], [0,5]]
             distance(2, 4), distance(4, 5)
    ==========================================================================

              0
             / \
            1   5
           / \
          2   3
              |
              4

    --------------------------------------------------------------------------
    BFS from 0
      order        0, 1, 5, 2, 3, 4
      v:           0   1   2   3   4   5
      depth:       0   1   2   2   3   1
      parent:      0   0   1   1   3   0
    --------------------------------------------------------------------------
    distance(2, 4)
      lca          4 is deeper by 1: lift it to 3
                   2 and 3 have the same parent 1 -> lca = 1
      formula      2 + 3 - 2 * 1 = 3          (2 - 1 - 3 - 4)
    --------------------------------------------------------------------------
    distance(4, 5)
      lca          lift 4 by 2: node 1
                   1 and 5 have the same parent 0 -> lca = 0
      formula      3 + 1 - 2 * 0 = 4          (4 - 3 - 1 - 0 - 5)
    --------------------------------------------------------------------------
    RETURN 3, 4

    The part from the root down to the LCA is counted in both depths but is
    not on the path. That is why it is subtracted twice.
*/
