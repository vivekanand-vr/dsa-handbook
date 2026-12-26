#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 785) An undirected graph with n nodes 0 .. n - 1 is given as an
//    adjacency list: graph[u] holds the neighbours of u. Return true if the
//    graph is bipartite: its nodes can be split into two sets so that every
//    edge connects a node of one set with a node of the other. The graph may
//    be disconnected.
//
// Example:
//   0 --- 1
//   |     |       graph = [[1,3],[0,2],[1,3],[0,2]]      ->  true
//   3 --- 2       sets {0, 2} and {1, 3}
//
//   0 --- 1
//   | \   |       graph = [[1,2,3],[0,2],[0,1,3],[0,2]]  ->  false
//   3 --- 2       (0, 1, 2 form a triangle)

/*
    Approach: colour the graph with two colours by DFS

    - "Two sets, no edge inside a set" is the same as colouring the nodes with
      two colours so that neighbours always differ.
    - Once a node has a colour, the colours of its neighbours are forced (the
      other colour), then their neighbours, and so on. There is no choice
      inside a component except which colour the first node gets, and swapping
      both colours changes nothing. So one DFS decides it, no backtracking.
    - A conflict - an edge whose ends have the same colour - means the graph
      has a cycle of odd length: alternating two colours around an odd cycle
      can not work out. Bipartite = no odd cycle.
    - The graph can have several components, so start a DFS from every node
      that has no colour yet.

    Algorithm Steps
    ----------------
    1. colour[i] = -1 for all nodes.
    2. For each node without a colour, run dfs(node, 0).
    3. dfs(u, c): set colour[u] = c. For each neighbour v:
         a. No colour yet: if dfs(v, 1 - c) fails, return false.
         b. colour[v] == c: return false.
    4. If no DFS failed, return true.

    Time Complexity: O(V + E) - each node is coloured once and each edge is
                     looked at from both ends
    Space Complexity: O(V) - the colours and the recursion stack
*/
bool dfs(int u, int c, vector<vector<int>>& graph, vector<int>& colour) {
  colour[u] = c;
  for (int v : graph[u]) {
    if (colour[v] == -1) {
      if (!dfs(v, 1 - c, graph, colour)) return false;
    } else if (colour[v] == c) {
      return false;  // both ends of this edge are in the same set
    }
  }
  return true;
}

bool isBipartite(vector<vector<int>>& graph) {
  vector<int> colour(graph.size(), -1);
  for (int i = 0; i < (int)graph.size(); ++i)
    if (colour[i] == -1 && !dfs(i, 0, graph, colour)) return false;
  return true;
}

int main() {
  vector<vector<vector<int>>> tests = {
      {{1, 3}, {0, 2}, {1, 3}, {0, 2}},        // square
      {{1, 2, 3}, {0, 2}, {0, 1, 3}, {0, 2}},  // square with a diagonal
      {{1}, {0}, {3, 4}, {2, 4}, {2, 3}}};     // an edge and a separate triangle
  for (auto& graph : tests) cout << (isBipartite(graph) ? "true" : "false") << endl;
  // true, false, false
  return 0;
}

/*
    ==========================================================================
    DRY RUN: graph = [[1,2,3],[0,2],[0,1,3],[0,2]]   (answer = false)
    ==========================================================================

      0 --- 1
      | \   |
      3 --- 2

    Initial state: colour = [-, -, -, -]

    --------------------------------------------------------------------------
    dfs(0, colour 0)
      set          colour = [0, -, -, -]
      neighbour 1  no colour -> dfs(1, 1)
    --------------------------------------------------------------------------
    dfs(1, colour 1)
      set          colour = [0, 1, -, -]
      neighbour 0  colour 0, differs from 1 -> fine
      neighbour 2  no colour -> dfs(2, 0)
    --------------------------------------------------------------------------
    dfs(2, colour 0)
      set          colour = [0, 1, 0, -]
      neighbour 0  colour 0 == 0 -> conflict, return false
    --------------------------------------------------------------------------
    RETURN false (passed up through dfs(1) and dfs(0))

    The conflict closes the cycle 0 - 1 - 2 - 0 of length 3. For the square
    without the diagonal, the cycle 0 - 1 - 2 - 3 - 0 has length 4: the colours
    0, 1, 0, 1 fit all the way round and the answer is true.
*/
