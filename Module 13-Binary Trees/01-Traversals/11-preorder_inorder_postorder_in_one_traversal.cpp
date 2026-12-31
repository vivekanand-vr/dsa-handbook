#include <bits/stdc++.h>
using namespace std;

// Q: Given the root of a binary tree, produce its preorder, inorder and
//    postorder in a single traversal, without recursion.
//
// Example:
//   root = [1, 2, 3]
//     preorder  = [1, 2, 3]
//     inorder   = [2, 1, 3]
//     postorder = [2, 3, 1]

/*
    Approach: one stack that remembers how often each node was seen

    - A recursive DFS stands on every node three times: before its left
      subtree, between the two subtrees, and after its right subtree. Those are
      exactly the moments at which preorder, inorder and postorder record it.
    - Recursion keeps "where was I in this node" in the call stack. Here the
      same information is a number next to the node: 1, 2 or 3.
    - Look at the top of the stack. Record the node in the list that belongs to
      its number, raise the number, and push the child that comes next. At 3
      there is nothing left to do for the node, so it is popped.

    Algorithm Steps
    ----------------
    1. Push {root, 1}.
    2. While the stack is not empty, look at the top {node, visit}:
         visit 1: add to preorder,  set it to 2, push the left child as 1
         visit 2: add to inorder,   set it to 3, push the right child as 1
         visit 3: add to postorder, pop it

    Time Complexity:  O(n) - three visits to each node
    Space Complexity: O(h) - the stack holds one path from the root, h = height
*/
struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;
  TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

vector<vector<int>> allTraversals(TreeNode* root) {
  vector<int> preorder, inorder, postorder;
  stack<pair<TreeNode*, int>> st;
  if (root) st.push({root, 1});

  while (!st.empty()) {
    auto& [node, visit] = st.top();  // a reference: raising visit changes the entry
    if (visit == 1) {
      preorder.push_back(node->val);
      visit = 2;
      if (node->left) st.push({node->left, 1});
    } else if (visit == 2) {
      inorder.push_back(node->val);
      visit = 3;
      if (node->right) st.push({node->right, 1});
    } else {
      postorder.push_back(node->val);
      st.pop();
    }
  }
  return {preorder, inorder, postorder};
}

int main() {
  // [1, 2, 3, 4, 5]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);

  vector<string> names = {"preorder:  ", "inorder:   ", "postorder: "};
  auto lists = allTraversals(root);
  for (int i = 0; i < 3; ++i) {
    cout << names[i];
    for (int x : lists[i]) cout << x << " ";
    cout << endl;
  }
  // preorder:  1 2 4 5 3
  // inorder:   4 2 5 1 3
  // postorder: 4 5 2 3 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3]
    ==========================================================================

              1
             / \
            2   3

    Tracked state:
      st - {node, visit}, the top is on the right

    Initial state: st = {1,1}

    --------------------------------------------------------------------------
      top {1,1}   preorder  = [1]         push 2    st = {1,2} {2,1}
      top {2,1}   preorder  = [1, 2]      no left   st = {1,2} {2,2}
      top {2,2}   inorder   = [2]         no right  st = {1,2} {2,3}
      top {2,3}   postorder = [2]         pop       st = {1,2}
    --------------------------------------------------------------------------
      top {1,2}   inorder   = [2, 1]      push 3    st = {1,3} {3,1}
      top {3,1}   preorder  = [1, 2, 3]   no left   st = {1,3} {3,2}
      top {3,2}   inorder   = [2, 1, 3]   no right  st = {1,3} {3,3}
      top {3,3}   postorder = [2, 3]      pop       st = {1,3}
    --------------------------------------------------------------------------
      top {1,3}   postorder = [2, 3, 1]   pop       st = empty
    --------------------------------------------------------------------------
    RETURN [1, 2, 3], [2, 1, 3], [2, 3, 1]

    3 nodes * 3 visits = 9 steps.
*/
