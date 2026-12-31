#include <bits/stdc++.h>
using namespace std;

// Q: Given the root of a binary tree, imagine standing on its LEFT side.
//    Return the values of the nodes you can see, from top to bottom.
//
// Example:
//   root = [1, 2, 3, null, 5, null, 4]  ->  [1, 2, 5]
//   root = [1, null, 3, 4]              ->  [1, 3, 4]
//   root = []                           ->  []

/*
    Approach: DFS that goes left first and records the first node of each depth

    - From the left, each depth shows only its leftmost node. If the traversal
      always goes left before right, the first node it reaches at a depth is
      that leftmost one.
    - "First at this depth" needs no extra bookkeeping: one value is recorded
      per depth, so the depth is new exactly when result.size() == depth.
    - The visible node is not always a left child. In the second example 3 is a
      right child, but it is alone on its level. Following only left pointers
      would miss it.
    - 11-binary_tree_right_side_view.cpp solves the mirrored problem with a
      level order BFS. Taking the first node of each level there works too, and
      going right before left here gives the right side view.

    Algorithm Steps
    ----------------
    1. Call dfs(root, 0).
    2. In dfs(node, depth): stop at nullptr.
    3. If result.size() == depth, append the value of the node.
    4. Visit the left child, then the right child, both with depth + 1.

    Time Complexity:  O(n) - every node is visited once
    Space Complexity: O(h) - recursion depth, h = height of the tree
*/
struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;
  TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

void dfs(TreeNode* node, int depth, vector<int>& result) {
  if (!node) return;
  if ((int)result.size() == depth) result.push_back(node->val);  // first one this deep
  dfs(node->left, depth + 1, result);
  dfs(node->right, depth + 1, result);
}

vector<int> leftSideView(TreeNode* root) {
  vector<int> result;
  dfs(root, 0, result);
  return result;
}

int main() {
  // [1, 2, 3, null, 5, null, 4]
  TreeNode* a = new TreeNode(1);
  a->left = new TreeNode(2);
  a->right = new TreeNode(3);
  a->left->right = new TreeNode(5);
  a->right->right = new TreeNode(4);

  // [1, null, 3, 4]
  TreeNode* b = new TreeNode(1);
  b->right = new TreeNode(3);
  b->right->left = new TreeNode(4);

  for (TreeNode* root : {a, b, (TreeNode*)nullptr}) {
    cout << "[ ";
    for (int x : leftSideView(root)) cout << x << " ";
    cout << "]" << endl;
  }
  // [ 1 2 5 ]
  // [ 1 3 4 ]
  // [ ]
  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, null, 5, null, 4]   (answer = [1, 2, 5])
    ==========================================================================

              1
             / \
            2   3
             \   \
              5   4

    Initial state: result = []

    --------------------------------------------------------------------------
      dfs(1, 0)     size 0 == depth 0 -> record 1      result = [1]
      dfs(2, 1)     size 1 == depth 1 -> record 2      result = [1, 2]
        left child is nullptr
      dfs(5, 2)     size 2 == depth 2 -> record 5      result = [1, 2, 5]
    --------------------------------------------------------------------------
      dfs(3, 1)     size 3 != depth 1 -> hidden behind 2
        left child is nullptr
      dfs(4, 2)     size 3 != depth 2 -> hidden behind 5
    --------------------------------------------------------------------------
    RETURN [1, 2, 5]

    5 is a right child and still visible, because 2 has no left child.
*/
