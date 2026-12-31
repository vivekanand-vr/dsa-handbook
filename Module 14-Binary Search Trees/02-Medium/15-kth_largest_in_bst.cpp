#include <bits/stdc++.h>
using namespace std;

// Q: Given the root of a binary search tree and an integer k, return the k-th
//    largest value in the tree, or -1 if it has fewer than k nodes.
//
// Example:
//   root = [5, 3, 6, 2, 4, null, null, 1], k = 3  ->  4
//   root = [4, 2, 9], k = 1                       ->  9
//   root = [4, 2, 9], k = 5                       ->  -1

/*
    Approach: reverse inorder that stops at the k-th node

    - Inorder (left, node, right) visits a BST in increasing order. Swapping
      the two sides (right, node, left) visits it in decreasing order, so the
      k-th node visited is the k-th largest.
    - With an explicit stack the walk can stop right there. The nodes that are
      smaller than the answer are never visited.
    - The other way is the (n - k + 1)-th smallest, but that needs n first,
      which costs a full traversal.
    - 05-kth_smallest_in_bst.cpp is the same code with left and right swapped.

    Algorithm Steps
    ----------------
    1. From the current node go right as far as possible, pushing every node.
    2. Pop the top: it is the largest value not visited yet. Lower k.
    3. If k is 0, return it.
    4. Continue with the left child of the popped node.
    5. If the stack is empty and there is no node, return -1.

    Time Complexity:  O(h + k) - down to the largest value, then k nodes
    Space Complexity: O(h) - the stack holds one path, h = height
*/
struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;
  TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

int kthLargest(TreeNode* root, int k) {
  stack<TreeNode*> st;
  TreeNode* node = root;
  while (node || !st.empty()) {
    while (node) {
      st.push(node);
      node = node->right;  // larger values first
    }
    node = st.top();
    st.pop();
    if (--k == 0) return node->val;
    node = node->left;
  }
  return -1;
}

int main() {
  // [5, 3, 6, 2, 4, null, null, 1]
  TreeNode* root = new TreeNode(5);
  root->left = new TreeNode(3);
  root->right = new TreeNode(6);
  root->left->left = new TreeNode(2);
  root->left->right = new TreeNode(4);
  root->left->left->left = new TreeNode(1);

  for (int k : {1, 3, 6, 7}) cout << "k = " << k << ": " << kthLargest(root, k) << endl;
  // 6, 4, 1, -1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [5, 3, 6, 2, 4, null, null, 1], k = 3   (answer = 4)
    ==========================================================================

                5
               / \
              3   6
             / \
            2   4
           /
          1

    Tracked state:
      st - nodes whose right side is being handled; the top is on the right
      k  - how many nodes are still to be counted

    Initial state: node = 5, st = [], k = 3

    --------------------------------------------------------------------------
      go right     push 5, push 6                      st = [5, 6]
      pop 6        k = 2, not 0; 6 has no left child   st = [5]
    --------------------------------------------------------------------------
      pop 5        k = 1, not 0; continue with 3       st = []
    --------------------------------------------------------------------------
      go right     push 3, push 4                      st = [3, 4]
      pop 4        k = 0 -> found
    --------------------------------------------------------------------------
    RETURN 4

    The order was 6, 5, 4: decreasing. Nodes 2 and 1 were never touched.
*/
