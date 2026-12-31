#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 785) An undirected graph is given as an adjacency list. Return
//    true if its vertices can be split into two groups so that every edge joins
//    a vertex of one group to a vertex of the other. Use BFS.
//
// Example:
//   edges 0-1, 1-2, 2-3, 3-0       ->  true   ({0, 2} and {1, 3})
//   edges 0-1, 1-2, 2-0            ->  false

/*
    Approach: colour the graph level by level

    - Give the start colour 0. Its neighbours have to be in the other group, so
      they get colour 1, their neighbours colour 0, and so on. In BFS that means
      the colour is the parity of the level.
    - Nothing is ever chosen freely after the start. So if an edge joins two
      vertices of the same colour, no other colouring could avoid it.
    - Such an edge joins two vertices whose levels have the same parity. It
      closes a cycle of odd length, which is the only thing that stops a graph
      from being bipartite.
    - The graph may have several components, so BFS starts again from every
      vertex that has no colour yet.
    - 12-is_graph_bipartite.cpp does the same with DFS.

    Algorithm Steps
    ----------------
    1. colour[v] = -1 for all v.
    2. For each vertex without a colour: give it 0 and put it in the queue.
    3. Take u from the queue. For each neighbour v:
         a. no colour yet: colour[v] = 1 - colour[u], push v
         b. the same colour as u: return false
    4. If no edge fails, return true.

    Time Complexity:  O(V + E) - each vertex is queued once, each edge is seen
                      from both ends
    Space Complexity: O(V) - the colours and the queue
*/
bool isBipartite(vector<vector<int>>& graph) {
  int n = graph.size();
  vector<int> colour(n, -1);  // -1: not reached yet
  for (int start = 0; start < n; ++start) {
    if (colour[start] != -1) continue;
    colour[start] = 0;
    queue<int> q;
    q.push(start);
    while (!q.empty()) {
      int u = q.front();
      q.pop();
      for (int v : graph[u]) {
        if (colour[v] == -1) {
          colour[v] = 1 - colour[u];
          q.push(v);
        } else if (colour[v] == colour[u]) {
          return false;
        }
      }
    }
  }
  return true;
}

int main() {
  vector<vector<vector<int>>> tests = {
      {{1, 3}, {0, 2}, {1, 3}, {2, 0}},  // a square
      {{1, 2}, {0, 2}, {1, 0}},          // a triangle
      {{1}, {0}, {3}, {2}},              // two separate edges
  };
  for (auto& graph : tests) cout << (isBipartite(graph) ? "true" : "false") << endl;  // true, false, true
  return 0;
}

/*
    ==========================================================================
    DRY RUN: edges 0-1, 1-2, 2-3, 3-0   (answer = true)
    ==========================================================================

      graph: 0: [1, 3], 1: [0, 2], 2: [1, 3], 3: [2, 0]

    Initial state: colour = [-1, -1, -1, -1]

    --------------------------------------------------------------------------
    start = 0     colour[0] = 0                            q = [0]
    --------------------------------------------------------------------------
    u = 0         1 has no colour -> 1                     q = [1]
                  3 has no colour -> 1                     q = [1, 3]
    --------------------------------------------------------------------------
    u = 1         0 has colour 0, u has 1 -> fine
                  2 has no colour -> 0                     q = [3, 2]
    --------------------------------------------------------------------------
    u = 3         2 has colour 0, u has 1 -> fine
                  0 has colour 0, u has 1 -> fine          q = [2]
    --------------------------------------------------------------------------
    u = 2         1 and 3 have colour 1, u has 0 -> fine   q = []
    --------------------------------------------------------------------------
    start = 1, 2, 3   already coloured
    --------------------------------------------------------------------------
    RETURN true     colour = [0, 1, 0, 1]

    In the triangle 0-1-2, both 1 and 2 get colour 1 from vertex 0. The edge
    1-2 then joins two vertices of colour 1 -> false.
*/
