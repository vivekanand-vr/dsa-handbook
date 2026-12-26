#include <bits/stdc++.h>
using namespace std;

// Q: Given an undirected graph with V vertices (numbered 0 .. V - 1) as an
//    adjacency list, return true if it contains a cycle, using BFS. The graph
//    may be disconnected. (05-undirected_graph_cycle.cpp does it with DFS.)
//
// Example:
//   0 --- 1
//   |     |      V = 4, edges 0-1, 1-2, 2-3, 3-0   ->  true
//   3 --- 2
//
//   0 --- 1 --- 2     3 --- 4   ->  false

/*
    Approach: BFS that remembers which vertex each one came from

    - BFS spreads out from a start vertex. If it meets a vertex that is
      already visited, then two different paths lead there from the start, and
      together they contain a cycle.
    - One exception: in an undirected graph every edge is stored in both
      directions, so each vertex sees the vertex it was reached from. That is
      the same edge walked back, not a cycle. So the queue stores
      (vertex, parent), and a visited neighbour only counts when it is not the
      parent.
    - A vertex is marked as visited when it is pushed, not when it is popped.
      Otherwise two vertices of the same level could both push it and the
      cycle between them would be missed at that moment.
    - Run it from every unvisited vertex to cover all components.

    Algorithm Steps
    ----------------
    1. For each unvisited vertex s: mark it and push (s, -1).
    2. While the queue is not empty, pop (u, parent). For each neighbour v:
         a. Not visited: mark it and push (v, u).
         b. Visited and v != parent: return true.
    3. Return false.

    Time Complexity: O(V + E) - each vertex enters the queue once and each
                     edge is looked at from both ends
    Space Complexity: O(V) - visited and the queue
*/
bool bfsFindsCycle(int start, const vector<vector<int>>& adj, vector<bool>& visited) {
  queue<pair<int, int>> q;  // {vertex, the vertex it was reached from}
  visited[start] = true;
  q.push({start, -1});

  while (!q.empty()) {
    auto [u, parent] = q.front();
    q.pop();
    for (int v : adj[u]) {
      if (!visited[v]) {
        visited[v] = true;
        q.push({v, u});
      } else if (v != parent) {
        return true;  // reached along two different paths
      }
    }
  }
  return false;
}

bool isCycle(const vector<vector<int>>& adj) {
  vector<bool> visited(adj.size(), false);
  for (int i = 0; i < (int)adj.size(); ++i)
    if (!visited[i] && bfsFindsCycle(i, adj, visited)) return true;
  return false;
}

int main() {
  vector<vector<int>> square = {{1, 3}, {0, 2}, {1, 3}, {2, 0}};
  cout << "square: " << (isCycle(square) ? "true" : "false") << endl;  // true

  vector<vector<int>> forest = {{1}, {0, 2}, {1}, {4}, {3}};
  cout << "two paths: " << (isCycle(forest) ? "true" : "false") << endl;  // false
  return 0;
}

/*
    ==========================================================================
    DRY RUN: the square 0-1, 1-2, 2-3, 3-0   (answer = true)
    ==========================================================================

      0 --- 1        adj[0] = [1, 3]    adj[1] = [0, 2]
      |     |        adj[2] = [1, 3]    adj[3] = [2, 0]
      3 --- 2

    Initial state: visited = {0}, queue = [(0,-1)]

    --------------------------------------------------------------------------
    pop (0, parent -1)
      neighbour 1  not visited -> push (1,0)
      neighbour 3  not visited -> push (3,0)
      state        visited = {0,1,3}, queue = [(1,0), (3,0)]
    --------------------------------------------------------------------------
    pop (1, parent 0)
      neighbour 0  visited, but it is the parent -> ignore
      neighbour 2  not visited -> push (2,1)
      state        visited = {0,1,2,3}, queue = [(3,0), (2,1)]
    --------------------------------------------------------------------------
    pop (3, parent 0)
      neighbour 2  visited and 2 != 0 -> cycle
    --------------------------------------------------------------------------
    RETURN true

    Vertex 2 was reached from 1 and is now also seen from 3: the two paths
    0-1-2 and 0-3-2 meet there, which is the cycle 0-1-2-3-0.
*/
