#include <bits/stdc++.h>
using namespace std;

// Q: Given an undirected graph with V vertices (numbered 0 .. V - 1) as an
//    adjacency list, return all articulation points in increasing order: the
//    vertices whose removal (with their edges) increases the number of
//    connected components. If there are none, return [-1].
//
// Example:
//   0 --- 1 --- 4 --- 2     edges 0-1, 1-4, 4-2, 4-3, 2-3   ->  [1, 4]
//               |    /
//               3 --+
//   triangle 0-1, 1-2, 2-0   ->  [-1]

/*
    Approach: Tarjan's low times, with a different test than for bridges

    - tin[u] is the DFS visiting time, low[u] the smallest visiting time that
      u's subtree can reach (see 01-bridges_in_graph.cpp).
    - Let v be a DFS child of u. If u is removed, v's subtree stays connected to
      the rest only if it has a back edge to a vertex ABOVE u. So u is an
      articulation point if some child has  low[v] >= tin[u].
      Bridges needed > ; here a back edge to u itself does not help, since u is
      gone, so equality counts too.
    - low must use tin[v] on a back edge, not low[v]. low[v] may lead through v
      to somewhere higher, but v itself could be the removed vertex.
    - The root has nothing above it, so the test would always be true. The root
      is an articulation point exactly when it has two or more DFS children:
      there are no edges between different subtrees of the root in an
      undirected DFS.
    - A vertex can pass the test for several children, so mark it in an array
      instead of appending it to a list.

    Algorithm Steps
    ----------------
    1. dfs(u, parent): tin[u] = low[u] = timer++, children = 0.
    2. For each neighbour v != parent:
         a. Visited: low[u] = min(low[u], tin[v]).
         b. Not visited: dfs(v, u); low[u] = min(low[u], low[v]); if u is not
            the root and low[v] >= tin[u], mark u; children++.
    3. If u is the root and children > 1, mark u.
    4. Return the marked vertices, or [-1].

    Time Complexity: O(V + E) - one DFS
    Space Complexity: O(V) - tin, low, the marks and the recursion
*/
class Solution {
  int timer = 0;
  vector<int> tin, low;  // tin = -1: not visited
  vector<bool> isPoint;

  void dfs(int u, int parent, vector<vector<int>>& adj) {
    tin[u] = low[u] = timer++;
    int children = 0;
    for (int v : adj[u]) {
      if (v == parent) continue;
      if (tin[v] != -1) {
        low[u] = min(low[u], tin[v]);  // back edge
      } else {
        dfs(v, u, adj);
        low[u] = min(low[u], low[v]);
        if (parent != -1 && low[v] >= tin[u]) isPoint[u] = true;  // v can not get above u
        children++;
      }
    }
    if (parent == -1 && children > 1) isPoint[u] = true;  // the root joins its subtrees
  }

 public:
  vector<int> articulationPoints(vector<vector<int>>& adj) {
    int n = adj.size();
    timer = 0;
    tin.assign(n, -1);
    low.assign(n, -1);
    isPoint.assign(n, false);
    for (int i = 0; i < n; ++i)
      if (tin[i] == -1) dfs(i, -1, adj);

    vector<int> ans;
    for (int i = 0; i < n; ++i)
      if (isPoint[i]) ans.push_back(i);
    return ans.empty() ? vector<int>{-1} : ans;
  }
};

int main() {
  vector<vector<vector<int>>> tests = {{{1}, {0, 4}, {4, 3}, {4, 2}, {1, 2, 3}},
                                       {{1, 2}, {0, 2}, {1, 0}},
                                       {{1, 2}, {0}, {0}}};
  for (auto& adj : tests) {
    cout << "articulation points:";
    for (int x : Solution().articulationPoints(adj)) cout << " " << x;
    cout << endl;
  }
  // 1 4 / -1 / 0
  return 0;
}

/*
    ==========================================================================
    DRY RUN: edges 0-1, 1-4, 4-2, 4-3, 2-3   (answer = [1, 4])
    ==========================================================================

      0 --- 1 --- 4 --- 2
                  |    /
                  3 --+

      adj[0] = [1]      adj[1] = [0, 4]   adj[2] = [4, 3]
      adj[3] = [4, 2]   adj[4] = [1, 2, 3]

    --------------------------------------------------------------------------
    Going down
      dfs(0)       tin = low = 0
      dfs(1)       tin = low = 1       neighbour 0 is the parent
      dfs(4)       tin = low = 2       neighbour 1 is the parent
      dfs(2)       tin = low = 3       neighbour 4 is the parent
      dfs(3)       tin = low = 4
    --------------------------------------------------------------------------
    In dfs(3), parent 2
      neighbour 4  visited -> low[3] = min(4, tin[4]) = 2
    --------------------------------------------------------------------------
    Back in dfs(2), child 3
      low[2]       min(3, 2) = 2
      test         low[3] = 2 >= tin[2] = 3 ? no -> 2 is not a point
    --------------------------------------------------------------------------
    Back in dfs(4), child 2
      low[4]       min(2, 2) = 2
      test         low[2] = 2 >= tin[4] = 2 ? yes -> mark 4
      neighbour 3  visited -> low[4] = min(2, tin[3]) = 2
    --------------------------------------------------------------------------
    Back in dfs(1), child 4
      low[1]       min(1, 2) = 1
      test         low[4] = 2 >= tin[1] = 1 ? yes -> mark 1
    --------------------------------------------------------------------------
    Back in dfs(0), child 1
      root         1 child only -> 0 is not a point
    --------------------------------------------------------------------------
    RETURN [1, 4]

    Vertex 4 is the case of equality: 2 and 3 reach back to 4 but not above it.
    So 4 is an articulation point although neither 4-2 nor 4-3 is a bridge.
*/
