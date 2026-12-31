#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 108) Given an array nums sorted in strictly increasing order,
//    build a height-balanced binary search tree from it.
//
// Example:
//   nums = [-10, -3, 0, 5, 9]  ->  [0, -10, 5, null, -3, null, 9]
//   nums = [1, 3]              ->  [1, null, 3]
//   (Other balanced trees are correct too.)

/*
    Approach: the middle element is the root

    - The inorder of a BST is its sorted order. So nums is the inorder, and any
      element could be the root: smaller values go left, larger ones right.
    - The middle element puts equally many values on both sides (they differ by
      at most one). Doing the same in each half keeps the whole tree balanced.
    - Inserting the values one by one from the left would give a chain of
      height n, because every new value is larger than all before it.
    - Only the borders lo and hi are passed on. Copying the halves would cost
      O(n log n) time and space.

    Algorithm Steps
    ----------------
    1. If lo > hi, the range is empty: return nullptr.
    2. mid = lo + (hi - lo) / 2; make a node from nums[mid].
    3. Build its left subtree from [lo, mid - 1].
    4. Build its right subtree from [mid + 1, hi].

    Time Complexity:  O(n) - one node per element
    Space Complexity: O(log n) - recursion depth, because the tree is balanced
*/
struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;
  TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* build(vector<int>& nums, int lo, int hi) {
  if (lo > hi) return nullptr;
  int mid = lo + (hi - lo) / 2;
  TreeNode* node = new TreeNode(nums[mid]);
  node->left = build(nums, lo, mid - 1);
  node->right = build(nums, mid + 1, hi);
  return node;
}

TreeNode* sortedArrayToBST(vector<int>& nums) {
  return build(nums, 0, nums.size() - 1);
}

void printLevels(TreeNode* root) {
  queue<TreeNode*> q;
  if (root) q.push(root);
  while (!q.empty()) {
    for (int size = q.size(); size > 0; --size) {
      TreeNode* node = q.front();
      q.pop();
      cout << node->val << " ";
      if (node->left) q.push(node->left);
      if (node->right) q.push(node->right);
    }
    cout << "| ";
  }
  cout << endl;
}

int main() {
  vector<vector<int>> tests = {{-10, -3, 0, 5, 9}, {1, 3}, {1, 2, 3, 4, 5, 6, 7}};
  for (auto& nums : tests) printLevels(sortedArrayToBST(nums));
  // 0 | -10 5 | -3 9 |
  // 1 | 3 |
  // 4 | 2 6 | 1 3 5 7 |
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [-10, -3, 0, 5, 9]
             (answer = [0, -10, 5, null, -3, null, 9])
    ==========================================================================

      index:    0    1   2   3   4
      value:  -10   -3   0   5   9

    --------------------------------------------------------------------------
    build(0, 4)     mid = 2 -> node 0, the root
    --------------------------------------------------------------------------
    build(0, 1)     mid = 0 -> node -10, left child of 0
      build(0, -1)  empty -> nullptr
      build(1, 1)   mid = 1 -> node -3, right child of -10
    --------------------------------------------------------------------------
    build(3, 4)     mid = 3 -> node 5, right child of 0
      build(3, 2)   empty -> nullptr
      build(4, 4)   mid = 4 -> node 9, right child of 5
    --------------------------------------------------------------------------
    RETURN node 0

                 0
               /   \
            -10     5
               \     \
               -3     9

    The height is 3 for 5 values. For a range of even length either middle
    works; this code takes the left one, so the right side is the larger half.
*/
