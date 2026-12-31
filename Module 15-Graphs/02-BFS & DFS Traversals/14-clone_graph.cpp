#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 133) Given a node of a connected undirected graph, return a deep
//    copy of the whole graph: new nodes with the same values, joined the same
//    way, and none of the old nodes among them.
//
// Example:
//   edges 1-2, 2-3, 3-4, 4-1  ->  the same square made of four new nodes

/*
    Approach: DFS with a map from each node to its copy

    - The new neighbour lists must point to copies, so while copying an edge
      u - v we need the copy of v. The map answers "does v have a copy yet, and
      which one is it?"
    - The map is also the visited set. Without it a cycle would be copied again
      and again and the recursion would never end.
    - The copy goes into the map BEFORE its neighbours are visited. A neighbour
      that leads back to this node then finds the unfinished copy and links to
      it. The missing neighbours are added when the recursion comes back.

    Algorithm Steps
    ----------------
    1. If the node is nullptr, return nullptr.
    2. If the node has a copy in the map, return that copy.
    3. Create the copy and store it in the map.
    4. For every neighbour, clone it and append the result to the neighbours of
       the copy.
    5. Return the copy.

    Time Complexity:  O(V + E) - each node is copied once, each edge is followed
                      once from both ends
    Space Complexity: O(V) - the map and the recursion stack
*/
struct Node {
  int val;
  vector<Node*> neighbors;
  Node(int x) : val(x) {}
};

Node* dfs(Node* node, unordered_map<Node*, Node*>& copies) {
  if (copies.count(node)) return copies[node];
  Node* copy = new Node(node->val);
  copies[node] = copy;  // before the neighbours, because they may lead back here
  for (Node* next : node->neighbors) copy->neighbors.push_back(dfs(next, copies));
  return copy;
}

Node* cloneGraph(Node* node) {
  if (!node) return nullptr;
  unordered_map<Node*, Node*> copies;
  return dfs(node, copies);
}

void print(Node* start) {
  map<int, Node*> seen = {{start->val, start}};
  queue<Node*> q;
  q.push(start);
  while (!q.empty()) {
    Node* node = q.front();
    q.pop();
    for (Node* next : node->neighbors)
      if (seen.insert({next->val, next}).second) q.push(next);
  }
  for (auto& [val, node] : seen) {
    cout << val << ":";
    for (Node* next : node->neighbors) cout << " " << next->val;
    cout << endl;
  }
}

int main() {
  // the square 1-2, 2-3, 3-4, 4-1
  vector<Node*> nodes;
  for (int v = 1; v <= 4; ++v) nodes.push_back(new Node(v));
  vector<vector<int>> adj = {{2, 4}, {1, 3}, {2, 4}, {1, 3}};
  for (int i = 0; i < 4; ++i)
    for (int v : adj[i]) nodes[i]->neighbors.push_back(nodes[v - 1]);

  Node* copy = cloneGraph(nodes[0]);
  print(copy);
  // 1: 2 4
  // 2: 1 3
  // 3: 2 4
  // 4: 1 3
  cout << (copy != nodes[0] ? "new nodes" : "same nodes") << endl;  // new nodes
  return 0;
}

/*
    ==========================================================================
    DRY RUN: 1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [1, 3]
    ==========================================================================

    A copy is written with a mark: 1' is the copy of 1.

    --------------------------------------------------------------------------
    dfs(1)              create 1'
      dfs(2)            create 2'
        dfs(1)          has a copy -> return 1'         2': [1']
        dfs(3)          create 3'
    --------------------------------------------------------------------------
          dfs(2)        has a copy -> return 2'         3': [2']
          dfs(4)        create 4'
            dfs(1)      has a copy -> return 1'         4': [1']
            dfs(3)      has a copy -> return 3'         4': [1', 3']
          back in 3                                     3': [2', 4']
    --------------------------------------------------------------------------
        back in 2                                       2': [1', 3']
      back in 1                                         1': [2']
      dfs(4)            has a copy -> return 4'         1': [2', 4']
    --------------------------------------------------------------------------
    RETURN 1'

    4 nodes were created and 8 neighbour entries copied, two for each edge.
*/
