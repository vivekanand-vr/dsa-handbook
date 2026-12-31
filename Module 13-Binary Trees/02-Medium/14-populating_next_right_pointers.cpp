#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 116) In a perfect binary tree every node has two children,
//    except the leaves, which are all on the last level. Each node also has a
//    next pointer. Set it to the node directly to the right on the same level,
//    or to nullptr if there is none. Use constant extra space.
//
// Example:
//   root = [1, 2, 3, 4, 5, 6, 7]
//     1 -> nullptr
//     2 -> 3 -> nullptr
//     4 -> 5 -> 6 -> 7 -> nullptr

/*
    Approach: walk one level through its next pointers to connect the level below

    - A level order BFS solves this with a queue of O(n) nodes. But once a level
      is connected it IS a linked list, so it can replace the queue while the
      next level is being connected.
    - Every new pointer is one of two kinds:
        a. between the two children of one node:
           cur->left->next = cur->right
        b. between the children of two neighbours:
           cur->right->next = cur->next->left
      The second kind uses cur->next, which was set one level earlier.
    - The tree is perfect, so if cur has a left child it has a right one too,
      and so does cur->next.

    Algorithm Steps
    ----------------
    1. level = root.
    2. While level has a left child, walk cur along level by its next pointers:
         a. connect the two children of cur
         b. if cur has a next, connect across to its left child
    3. level = level->left, and repeat.

    Time Complexity:  O(n) - every node is passed once
    Space Complexity: O(1) - the next pointers take the place of a queue
*/
struct Node {
  int val;
  Node* left;
  Node* right;
  Node* next;
  Node(int x) : val(x), left(nullptr), right(nullptr), next(nullptr) {}
};

Node* connect(Node* root) {
  for (Node* level = root; level && level->left; level = level->left) {
    for (Node* cur = level; cur; cur = cur->next) {
      cur->left->next = cur->right;
      if (cur->next) cur->right->next = cur->next->left;  // bridge to the neighbour
    }
  }
  return root;
}

int main() {
  // [1, 2, 3, 4, 5, 6, 7]
  vector<Node*> nodes;
  for (int v = 1; v <= 7; ++v) nodes.push_back(new Node(v));
  for (int i = 0; i < 3; ++i) {
    nodes[i]->left = nodes[2 * i + 1];
    nodes[i]->right = nodes[2 * i + 2];
  }

  for (Node* level = connect(nodes[0]); level; level = level->left) {
    for (Node* cur = level; cur; cur = cur->next) cout << cur->val << " -> ";
    cout << "nullptr" << endl;
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, 6, 7]
    ==========================================================================

                1
              /   \
             2     3
            / \   / \
           4   5 6   7

    Tracked state:
      level - the leftmost node of the level that is already connected
      cur   - walks along that level

    --------------------------------------------------------------------------
    level = 1
      cur = 1     children:  2 -> 3
                  1 has no next, so there is no bridge
      result:     2 -> 3 -> nullptr
    --------------------------------------------------------------------------
    level = 2
      cur = 2     children:  4 -> 5
                  bridge:    2->next is 3, so 5 -> 6
      cur = 3     children:  6 -> 7
                  3 has no next, so there is no bridge
      result:     4 -> 5 -> 6 -> 7 -> nullptr
    --------------------------------------------------------------------------
    level = 4     has no left child -> stop
    --------------------------------------------------------------------------
    RETURN root

    The bridge 5 -> 6 is the pointer that needs help: 5 and 6 have different
    parents, and only 2 -> 3 from the level above connects them.
*/
