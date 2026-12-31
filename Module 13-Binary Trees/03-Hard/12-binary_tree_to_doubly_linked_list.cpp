#include <bits/stdc++.h>
using namespace std;

// Q: Convert a binary tree into a doubly linked list in place. The list has
//    the nodes in inorder; left becomes the previous pointer and right becomes
//    the next pointer. Return the head of the list.
//
// Example:
//   root = [10, 12, 15, 25, 30, 36]  ->  25 <-> 12 <-> 30 <-> 10 <-> 36 <-> 15
//   root = [1, 3, 2]                 ->  3 <-> 1 <-> 2

/*
    Approach: inorder traversal that links each node to the one before it

    - The list order is the inorder, so during an inorder traversal the nodes
      arrive in exactly the order in which they have to be linked.
    - Remember the node visited last in prev. When the next one arrives, link
      the two in both directions. The first node ever visited has no prev and
      is the head.
    - Is it safe to overwrite pointers while the tree is still being walked?
      Yes. node->left is overwritten only after the left subtree is finished,
      and prev->right only after the traversal has left prev for good.
    - prev and head are passed by reference, because every call has to see the
      last change.
    - Collecting the nodes in a vector first is simpler, but takes O(n) space.

    Algorithm Steps
    ----------------
    1. Convert the left subtree.
    2. If prev is nullptr, this node is the head. Otherwise set
       prev->right = node and node->left = prev.
    3. prev = node.
    4. Convert the right subtree.

    Time Complexity:  O(n) - every node is visited once
    Space Complexity: O(h) - recursion depth, h = height of the tree
*/
struct Node {
  int data;
  Node* left;
  Node* right;
  Node(int x) : data(x), left(nullptr), right(nullptr) {}
};

void convert(Node* node, Node*& prev, Node*& head) {
  if (!node) return;
  convert(node->left, prev, head);

  if (!prev) {
    head = node;  // the leftmost node starts the list
  } else {
    prev->right = node;
    node->left = prev;
  }
  prev = node;

  convert(node->right, prev, head);
}

Node* treeToList(Node* root) {
  Node* prev = nullptr;
  Node* head = nullptr;
  convert(root, prev, head);
  return head;
}

int main() {
  // [10, 12, 15, 25, 30, 36]
  Node* root = new Node(10);
  root->left = new Node(12);
  root->right = new Node(15);
  root->left->left = new Node(25);
  root->left->right = new Node(30);
  root->right->left = new Node(36);

  Node* tail = nullptr;
  cout << "forward:  ";
  for (Node* p = treeToList(root); p; p = p->right) {
    cout << p->data << " ";
    tail = p;
  }
  cout << endl << "backward: ";
  for (Node* p = tail; p; p = p->left) cout << p->data << " ";
  cout << endl;
  // forward:  25 12 30 10 36 15
  // backward: 15 36 10 30 12 25
  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [10, 12, 15, 25, 30, 36]
             (answer = 25 <-> 12 <-> 30 <-> 10 <-> 36 <-> 15)
    ==========================================================================

                10
               /  \
             12    15
            /  \   /
          25   30 36

    Tracked state:
      prev - the last node of the list so far
      head - the first node of the list

    Initial state: prev = nullptr, head = nullptr

    --------------------------------------------------------------------------
      visit 25     prev is nullptr -> head = 25                prev = 25
      visit 12     25->right = 12, 12->left = 25               prev = 12
      visit 30     12->right = 30, 30->left = 12               prev = 30
    --------------------------------------------------------------------------
      visit 10     30->right = 10, 10->left = 30               prev = 10
    --------------------------------------------------------------------------
      visit 36     10->right = 36, 36->left = 10               prev = 36
      visit 15     36->right = 15, 15->left = 36               prev = 15
    --------------------------------------------------------------------------
    RETURN head = 25

    At "visit 10" the pointer 10->left is overwritten. It used to lead to 12,
    but the whole subtree of 12 is already in the list by then.
*/
