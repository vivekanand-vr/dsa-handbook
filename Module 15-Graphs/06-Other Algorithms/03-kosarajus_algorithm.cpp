#include <bits/stdc++.h>
using namespace std;

// Q: Given a directed graph with V vertices (numbered 0 .. V - 1) as an
//    adjacency list, find its strongly connected components (SCCs): the
//    largest groups in which every vertex can reach every other one. Return
//    the components (their number is the usual question).
//
// Example:
//   0 -> 2 -> 1 -> 0          (a cycle)
//   0 -> 3 -> 4
//   ->  3 components: {0, 1, 2} {3} {4}

/*
    Approach: Kosaraju - finishing order, then DFS on the reversed graph

    - Treat every SCC as one node. The graph between them has no cycle (a cycle
      would merge them into one SCC), so it is a DAG.
    - A DFS started in the LAST component of that DAG can not leave it, so it
      visits exactly one SCC. The same for the next one once that is marked. So
      the components have to be processed in the right order.
    - Reversing all edges keeps the SCCs the same (a cycle stays a cycle) but
      turns the edges between them around: now a DFS from the FIRST component
      can not leave it.
    - To find a vertex in the first component, run a DFS and note the order in
      which vertices finish. The vertex that finishes last is always in a
      component that no other one leads into. A stack of the finishing order
      gives the components first to last.

    Algorithm Steps
    ----------------
    1. DFS over the whole graph; push each vertex on a stack when it finishes.
    2. Build the reversed graph.
    3. Pop the vertices from the stack. If a vertex is not visited, a DFS from
       it in the reversed graph collects exactly one SCC.

    Time Complexity: O(V + E) - two DFS runs and one pass to reverse the edges
    Space Complexity: O(V + E) - the reversed graph, the stack and visited
*/
void finishOrder(int u, vector<vector<int>>& adj, vector<bool>& visited, stack<int>& finished) {
  visited[u] = true;
  for (int v : adj[u])
    if (!visited[v]) finishOrder(v, adj, visited, finished);
  finished.push(u);  // everything reachable from u is done
}

void collect(int u, vector<vector<int>>& rev, vector<bool>& visited, vector<int>& component) {
  visited[u] = true;
  component.push_back(u);
  for (int v : rev[u])
    if (!visited[v]) collect(v, rev, visited, component);
}

vector<vector<int>> kosaraju(vector<vector<int>>& adj) {
  int n = adj.size();
  vector<bool> visited(n, false);
  stack<int> finished;
  for (int i = 0; i < n; ++i)
    if (!visited[i]) finishOrder(i, adj, visited, finished);

  vector<vector<int>> rev(n);
  for (int u = 0; u < n; ++u)
    for (int v : adj[u]) rev[v].push_back(u);

  visited.assign(n, false);
  vector<vector<int>> components;
  while (!finished.empty()) {
    int u = finished.top();
    finished.pop();
    if (visited[u]) continue;
    components.push_back({});
    collect(u, rev, visited, components.back());
  }
  return components;
}

int main() {
  vector<vector<vector<int>>> tests = {{{2, 3}, {0}, {1}, {4}, {}}, {{1}, {2}, {0}}, {{1}, {2}, {}}};
  for (auto& adj : tests) {
    auto components = kosaraju(adj);
    cout << components.size() << " components:";
    for (auto& comp : components) {
      sort(comp.begin(), comp.end());
      cout << " {";
      for (int i = 0; i < (int)comp.size(); ++i) cout << (i ? "," : "") << comp[i];
      cout << "}";
    }
    cout << endl;
  }
  // 3: {0,1,2} {3} {4}   1: {0,1,2}   3: {0} {1} {2}
  return 0;
}

/*
    ==========================================================================
    DRY RUN: 0->2, 0->3, 1->0, 2->1, 3->4   (answer = 3 components)
    ==========================================================================

      1 --> 0 --> 3 --> 4
      ^     |
      |     v
      +---- 2

      adj[0] = [2, 3]   adj[1] = [0]   adj[2] = [1]   adj[3] = [4]   adj[4] = []

    --------------------------------------------------------------------------
    Step 1: finishing order
      dfs(0)       -> dfs(2) -> dfs(1): 0 is already visited, 1 finishes
      finish       1, then 2
      dfs(0)       continues with 3 -> dfs(4): 4 finishes, then 3
      finish       0 last
      stack        (top) 0, 3, 4, 2, 1 (bottom)
    --------------------------------------------------------------------------
    Step 2: reversed graph
      rev[0] = [1]   rev[1] = [2]   rev[2] = [0]   rev[3] = [0]   rev[4] = [3]
    --------------------------------------------------------------------------
    Step 3: pop 0
      collect      0 -> 1 -> 2 -> (0 visited)
      component    {0, 1, 2}
      note         the edge 0 -> 3 now points from 3 to 0, so the DFS can not
                   leave the component.
    --------------------------------------------------------------------------
    pop 3
      collect      3 -> (0 visited)
      component    {3}
    --------------------------------------------------------------------------
    pop 4
      collect      4 -> (3 visited)
      component    {4}
    --------------------------------------------------------------------------
    pop 2, then 1
      visited      skip both
    --------------------------------------------------------------------------
    RETURN 3 components: {0,1,2} {3} {4}

    On the original graph a DFS from 0 would have visited all 5 vertices and
    mixed the three components together.
*/
