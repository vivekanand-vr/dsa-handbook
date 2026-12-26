#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1192) n servers 0 .. n - 1 are connected by undirected
//    connections[i] = [a, b], and every server can reach every other. A
//    connection is critical (a bridge) if removing it cuts some server off
//    from another. Return all critical connections, in any order.
//
// Example:
//   0 --- 1 --- 3
//    \   /          n = 4, connections = [[0,1],[1,2],[2,0],[1,3]]   ->  [[1,3]]
//      2            (3 hangs on 1; the triangle 0-1-2 survives any one cut)
//   n = 2, connections = [[0,1]]   ->  [[0,1]]

/*
    Approach: Tarjan's algorithm - how far back can a subtree reach?

    - Brute force: remove each edge and test connectivity, O(E * (V + E)).
    - A single DFS is enough. It builds a tree; every other edge of an
      undirected graph is a "back edge" to an ancestor. A tree edge u - v (u is
      the parent) is a bridge exactly when nothing in v's subtree has a back
      edge to u or above: then the edge is the only connection.
    - Two numbers per node make this checkable:
        tin[u]  the time the DFS first visited u (ancestors have smaller ones)
        low[u]  the smallest tin reachable from u's subtree using tree edges
                downwards and at most one back edge
    - After finishing the child v:  low[v] > tin[u]  means v's subtree can not
      even reach u without this edge -> bridge. If low[v] == tin[u] there is a
      back edge to u itself, so the edge lies on a cycle.
    - The edge back to the parent must be ignored: it is the edge under test,
      not a second way up. (Skipping by the parent's number is fine because
      there are no parallel connections.)

    Algorithm Steps
    ----------------
    1. dfs(u, parent): tin[u] = low[u] = timer++.
    2. For each neighbour v != parent:
         a. Visited: low[u] = min(low[u], tin[v]).
         b. Not visited: dfs(v, u); low[u] = min(low[u], low[v]); if
            low[v] > tin[u], record the bridge [u, v].

    Time Complexity: O(V + E) - one DFS
    Space Complexity: O(V + E) - the adjacency list, tin, low and the recursion
*/
class Solution {
  int timer = 0;
  vector<int> tin, low;  // tin = -1: not visited
  vector<vector<int>> adj, bridges;

  void dfs(int u, int parent) {
    tin[u] = low[u] = timer++;
    for (int v : adj[u]) {
      if (v == parent) continue;
      if (tin[v] != -1) {
        low[u] = min(low[u], tin[v]);  // back edge
      } else {
        dfs(v, u);
        low[u] = min(low[u], low[v]);
        if (low[v] > tin[u]) bridges.push_back({u, v});  // no other way up from v
      }
    }
  }

 public:
  vector<vector<int>> criticalConnections(int n, vector<vector<int>>& connections) {
    timer = 0;
    tin.assign(n, -1);
    low.assign(n, -1);
    adj.assign(n, {});
    bridges.clear();
    for (auto& c : connections) {
      adj[c[0]].push_back(c[1]);
      adj[c[1]].push_back(c[0]);
    }
    for (int i = 0; i < n; ++i)
      if (tin[i] == -1) dfs(i, -1);
    return bridges;
  }
};

int main() {
  vector<pair<int, vector<vector<int>>>> tests = {
      {4, {{0, 1}, {1, 2}, {2, 0}, {1, 3}}},
      {2, {{0, 1}}},
      {6, {{0, 1}, {1, 2}, {2, 0}, {2, 3}, {3, 4}, {4, 5}, {5, 3}}}};
  for (auto& [n, edges] : tests) {
    cout << "bridges:";
    for (auto& b : Solution().criticalConnections(n, edges)) cout << " " << b[0] << "-" << b[1];
    cout << endl;
  }
  // 1-3 / 0-1 / 2-3
  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 4, connections = [[0,1],[1,2],[2,0],[1,3]]
             (answer = [[1,3]])
    ==========================================================================

      adj[0] = [1, 2]   adj[1] = [0, 2, 3]   adj[2] = [1, 0]   adj[3] = [1]

    --------------------------------------------------------------------------
    dfs(0, parent -1)
      set          tin[0] = low[0] = 0
      neighbour 1  not visited -> go down
    --------------------------------------------------------------------------
    dfs(1, parent 0)
      set          tin[1] = low[1] = 1
      neighbour 0  parent -> skip
      neighbour 2  not visited -> go down
    --------------------------------------------------------------------------
    dfs(2, parent 1)
      set          tin[2] = low[2] = 2
      neighbour 1  parent -> skip
      neighbour 0  visited -> low[2] = min(2, tin[0]) = 0
    --------------------------------------------------------------------------
    back in dfs(1), child 2 finished
      update       low[1] = min(1, low[2]) = 0
      test 1-2     low[2] = 0 > tin[1] = 1 ? no -> not a bridge
      neighbour 3  not visited -> go down
    --------------------------------------------------------------------------
    dfs(3, parent 1)
      set          tin[3] = low[3] = 3
      neighbour 1  parent -> skip
    --------------------------------------------------------------------------
    back in dfs(1), child 3 finished
      update       low[1] = min(0, 3) = 0
      test 1-3     low[3] = 3 > tin[1] = 1 ? yes -> bridge [1, 3]
    --------------------------------------------------------------------------
    back in dfs(0), child 1 finished
      update       low[0] = min(0, 0) = 0
      test 0-1     low[1] = 0 > tin[0] = 0 ? no -> not a bridge
      neighbour 2  visited -> low[0] = min(0, tin[2]) = 0
    --------------------------------------------------------------------------
    RETURN [[1, 3]]

    | node | tin | low |
    |------|-----|-----|
    | 0    | 0   | 0   |
    | 1    | 1   | 0   |
    | 2    | 2   | 0   |
    | 3    | 3   | 3   |
*/
