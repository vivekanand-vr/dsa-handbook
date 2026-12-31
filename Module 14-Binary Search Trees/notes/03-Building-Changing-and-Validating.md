# Building, Changing and Validating — Keeping the Order Intact

> Insertion and deletion must leave the BST rule intact, and validation must check exactly that rule. The rule covers whole subtrees, so the right tool is a **range**: every node must lie between the values of the ancestors it hangs under.

---

## Table of Contents

1. [Insert](#1-insert)
2. [Delete](#2-delete)
3. [Validate with a Range](#3-validate-with-a-range)
4. [From a Sorted Array](#4-from-a-sorted-array)
5. [From a Preorder](#5-from-a-preorder)
6. [Largest BST in Any Binary Tree](#6-largest-bst-in-any-binary-tree)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. Insert

Search for the value. The search ends at an empty spot, and that is the only place where a new leaf keeps the order.

```cpp
if (!root) return new TreeNode(val);
if (val < root->val) root->left  = insertIntoBST(root->left, val);
else                 root->right = insertIntoBST(root->right, val);
return root;
```

"Return the possibly new subtree root and assign it back" removes the special case of the empty tree.

→ [03-insert_into_bst.cpp](../02-Medium/03-insert_into_bst.cpp)

---

## 2. Delete

| The node has | Replace it by |
| --- | --- |
| no child | nothing |
| one child | that child |
| two children | a joined subtree, or its inorder successor |

For two children, the file **joins** the subtrees: everything on the right is larger than everything on the left, so the right subtree fits under the rightmost node of the left one.

```
delete 5:     5              3
             / \            / \
            3   6    ->    2   4
           / \   \              \
          2   4   7              6
                                  \
                                   7
```

It is short and moves no values, but it can make the tree deeper. The other method copies the successor's value into the node and deletes the successor from the right subtree; that keeps the shape closer to the original.

→ [04-delete_node_in_a_bst.cpp](../02-Medium/04-delete_node_in_a_bst.cpp)

---

## 3. Validate with a Range

Checking `left < node < right` for the direct children is **not** enough:

```
      5
     / \
    1   7
       / \
      4   8        4 < 7 is fine locally, but 4 is in the right subtree of 5
```

Pass down the open interval in which the value must lie:

```cpp
bool isValid(TreeNode* node, long long low, long long high) {
    if (!node) return true;
    if (node->val <= low || node->val >= high) return false;
    return isValid(node->left, low, node->val) && isValid(node->right, node->val, high);
}
```

Going left lowers the upper bound, going right raises the lower bound. The start is `(LLONG_MIN, LLONG_MAX)`, because the values themselves may be `INT_MIN` or `INT_MAX`.

→ [06-validate_bst.cpp](../02-Medium/06-validate_bst.cpp)

---

## 4. From a Sorted Array

Take the middle element as root and build both halves the same way. The halves differ by at most one element, so the tree is balanced with height about `log₂ n`. O(n) time, O(log n) stack.

→ [14-sorted_array_to_bst.cpp](../02-Medium/14-sorted_array_to_bst.cpp)

---

## 5. From a Preorder

The next unused value belongs into the current subtree **if it is below the bound**; otherwise the subtree is finished.

```cpp
if (index == n || preorder[index] >= bound) return nullptr;
TreeNode* node = new TreeNode(preorder[index++]);
node->left  = build(preorder, index, node->val);   // must stay below this node
node->right = build(preorder, index, bound);       // same bound as this node
```

```
[8, 5, 1, 7, 10, 12]
8 -> left (bound 8): 5 -> left (bound 5): 1
                          right (bound 8): 7
     right (no bound): 10 -> right: 12
```

One upper bound is enough. A value that is too small for the right side cannot appear there, because it would already have been used on the left. Every value is used once, so this is O(n).

→ [08-bst_from_preorder_traversal.cpp](../02-Medium/08-bst_from_preorder_traversal.cpp)

---

## 6. Largest BST in Any Binary Tree

Running the validation at every node is O(n²). Instead, let each subtree report `(min, max, size)` and decide in O(1):

- It is a BST if both sides are and `left.max < val < right.min`.
- Then return the new minimum, the new maximum and `left.size + right.size + 1`.
- If not, return a range that fails every later test, `(INT_MIN, INT_MAX)`, and the larger of the two sizes.

An empty tree returns `(INT_MAX, INT_MIN, 0)`, the range that passes every test. This is the "return more than one value" form of [Bottom-Up Recursion](../../Module%2013-Binary%20Trees/notes/02-Bottom-Up-Recursion.md#1-the-template) §1.

→ [13-largest_bst_subtree.cpp](../02-Medium/13-largest_bst_subtree.cpp)

---

## 7. Common Pitfalls

1. **Comparing only with the children** when validating.
2. **`int` bounds.** A node with `INT_MAX` then fails against an exclusive bound.
3. **Allowing equal values** when the problem demands strict order.
4. **Losing the link from the parent** on deletion. The node's parent must point to the replacement, and the root has no parent.
5. **Rounding `mid` differently** from the expected output. Both middles give a valid balanced tree.
6. **Swapping the ranges of the empty and the broken subtree** in the largest-BST problem. They are exact opposites.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Insert into BST | New leaf at the end of the search | [02/03](../02-Medium/03-insert_into_bst.cpp) |
| Delete node in a BST | Three cases, joined subtrees | [02/04](../02-Medium/04-delete_node_in_a_bst.cpp) |
| Validate BST | Range passed down | [02/06](../02-Medium/06-validate_bst.cpp) |
| BST from preorder traversal | Upper bound | [02/08](../02-Medium/08-bst_from_preorder_traversal.cpp) |
| Largest BST subtree | `(min, max, size)` passed up | [02/13](../02-Medium/13-largest_bst_subtree.cpp) |
| Sorted array to BST | Middle element as root | [02/14](../02-Medium/14-sorted_array_to_bst.cpp) |

---

## Cheat Sheet

| Task | Key step | Time |
| --- | --- | --- |
| Insert / delete | one path | O(h) |
| Validate | open range from the ancestors | O(n) |
| Sorted array → BST | middle is the root | O(n) |
| Preorder → BST | shared index + upper bound | O(n) |
| Largest BST subtree | return min, max and size | O(n) |
