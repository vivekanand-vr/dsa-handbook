#include <bits/stdc++.h>
using namespace std;

// Q: Given the root of a binary search tree and a key, return the inorder
//    predecessor (the largest value smaller than key) and the inorder
//    successor (the smallest value larger than key). Use -1 for one that does
//    not exist. The key itself does not have to be in the tree.
//
// Example:
//   root = [50, 30, 70, 20, 40, 60, 80]
//     key = 65  ->  60 and 70
//     key = 50  ->  40 and 60
//     key = 20  ->  -1 and 30

/*
    Approach: two searches that remember the last good value

    - Successor: if a node is larger than key, it is a candidate, and any better
      one is smaller, so it can only be in its left subtree. If it is not larger,
      it and its whole left subtree are too small, so go right.
    - Predecessor is the mirror image: a node smaller than key is a candidate,
      and anything better is to its right.
    - Each later candidate is closer to key than the one before, so remembering
      only the last one is enough.
    - A full inorder traversal also finds both, but visits all n nodes.
    - 09-inorder_successor.cpp has the successor alone, for a given node.

    Algorithm Steps
    ----------------
    1. Walk down from the root. If node > key, save it as the successor and go
       left, otherwise go right.
    2. Walk down from the root again. If node < key, save it as the predecessor
       and go right, otherwise go left.
    3. Return both.

    Time Complexity:  O(h) - two paths from the root, h = height of the tree
    Space Complexity: O(1)
*/
struct Node {
  int data;
  Node* left;
  Node* right;
  Node(int x) : data(x), left(nullptr), right(nullptr) {}
};

pair<int, int> predecessorSuccessor(Node* root, int key) {
  int pred = -1, succ = -1;

  for (Node* node = root; node;) {
    if (node->data > key) {
      succ = node->data;  // a better one can only be smaller
      node = node->left;
    } else {
      node = node->right;
    }
  }

  for (Node* cur = root; cur;) {
    if (cur->data < key) {
      pred = cur->data;  // a better one can only be larger
      cur = cur->right;
    } else {
      cur = cur->left;
    }
  }
  return {pred, succ};
}

int main() {
  // [50, 30, 70, 20, 40, 60, 80]
  Node* root = new Node(50);
  root->left = new Node(30);
  root->right = new Node(70);
  root->left->left = new Node(20);
  root->left->right = new Node(40);
  root->right->left = new Node(60);
  root->right->right = new Node(80);

  for (int key : {65, 50, 20, 80}) {
    auto [pred, succ] = predecessorSuccessor(root, key);
    cout << "key = " << key << ": " << pred << " and " << succ << endl;
  }
  // 60 and 70, 40 and 60, -1 and 30, 70 and -1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [50, 30, 70, 20, 40, 60, 80], key = 65
             (answer = 60 and 70)
    ==========================================================================

                 50
               /    \
             30      70
            /  \    /  \
          20   40  60   80

    Initial state: pred = -1, succ = -1

    --------------------------------------------------------------------------
    SUCCESSOR
      node = 50     50 > 65? no  -> too small, go right
      node = 70     70 > 65? yes -> succ = 70, go left
      node = 60     60 > 65? no  -> go right
      nullptr       -> succ = 70
    --------------------------------------------------------------------------
    PREDECESSOR
      cur = 50      50 < 65? yes -> pred = 50, go right
      cur = 70      70 < 65? no  -> go left
      cur = 60      60 < 65? yes -> pred = 60, go right
      nullptr       -> pred = 60
    --------------------------------------------------------------------------
    RETURN {60, 70}

    Equal values go right in the first walk and left in the second, so a key
    that is in the tree is never reported as its own neighbour.
*/
