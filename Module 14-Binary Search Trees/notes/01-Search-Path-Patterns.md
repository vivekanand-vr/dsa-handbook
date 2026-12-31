# Search Path Patterns — One Comparison per Level

> In a BST, everything smaller is on the left and everything larger is on the right. So a question about one value never needs both subtrees: walk **one path** from the root, and carry the best candidate along. Time O(h), extra space O(1).

---

## Table of Contents

1. [The BST Rule](#1-the-bst-rule)
2. [Search, Minimum, Maximum](#2-search-minimum-maximum)
3. [Ceil and Floor — Remember the Last Good Value](#3-ceil-and-floor--remember-the-last-good-value)
4. [Successor and Predecessor](#4-successor-and-predecessor)
5. [LCA by Splitting](#5-lca-by-splitting)
6. [Common Pitfalls](#6-common-pitfalls)
7. [Related Problems in This Module](#7-related-problems-in-this-module)

---

## 1. The BST Rule

For **every** node: all values in the left subtree are smaller, all values in the right subtree are larger. It is a rule about whole subtrees, not only about direct children.

```
        8
      /   \
     3     10
    / \      \
   1   6      14
```

The height `h` is about `log n` in a balanced tree and `n` in a chain. Sorted input inserted one by one produces that chain, and then O(h) is O(n). `std::set` avoids it by rebalancing.

---

## 2. Search, Minimum, Maximum

```cpp
while (curr && curr->val != val)
    curr = val < curr->val ? curr->left : curr->right;
return curr;                       // the node, or nullptr
```

The minimum is the end of the left edge, the maximum the end of the right edge. The minimum need not be a leaf: it may have a right child.

→ [01-search_in_a_bst.cpp](../01-Concepts/01-search_in_a_bst.cpp), [02-min_max_in_a_bst.cpp](../01-Concepts/02-min_max_in_a_bst.cpp)

---

## 3. Ceil and Floor — Remember the Last Good Value

*Ceil of `x`: the smallest value `>= x`.*

```cpp
int ceilVal = -1;
while (curr) {
    if (curr->val == x) return x;
    if (curr->val < x) curr = curr->right;              // too small, with its left side
    else { ceilVal = curr->val; curr = curr->left; }    // good, look for a smaller one
}
```

```
ceil(5) in the tree above:
8 is good, remember 8, go left -> 3 too small, go right -> 6 is good, remember 6, go left -> end
answer 6
```

A later candidate is always better than an earlier one, so plain overwriting is right. It is binary search with "move on, but remember" ([Bounds Floor and Ceil](../../Module%2004-Binary%20Search/notes/02-Bounds-Floor-and-Ceil.md)).

| Want | Good when | After a good value |
| --- | --- | --- |
| Ceil | `val >= x` | go left |
| Floor | `val <= x` | go right |

→ [01-find_ceil_in_bst.cpp](../02-Medium/01-find_ceil_in_bst.cpp), [02-find_floor_in_bst.cpp](../02-Medium/02-find_floor_in_bst.cpp)

---

## 4. Successor and Predecessor

The **successor** is the smallest value strictly greater than `k`. There are two ways to see it:

1. If `k` has a right subtree, it is the leftmost node in there.
2. Otherwise it is the last ancestor where the path turned **left**.

The candidate walk of section 3 covers both cases at once, if equality counts as "too small":

```cpp
if (node->data > key) { succ = node->data; node = node->left; }
else                  { node = node->right; }
```

The predecessor is the mirror image. This version also works when `key` is not in the tree.

→ [09-inorder_successor.cpp](../02-Medium/09-inorder_successor.cpp), [16-predecessor_and_successor_in_bst.cpp](../02-Medium/16-predecessor_and_successor_in_bst.cpp)

---

## 5. LCA by Splitting

Walk down from the root. While both values are on the same side, follow them. The first node where they are **not** on the same side is the lowest common ancestor, including the case where the node is one of the two.

```
p = 1, q = 6 in the tree above:  at 8 both smaller -> left;  at 3 they split -> LCA is 3
```

O(h) and no recursion. The version for any binary tree ([Bottom-Up Recursion](../../Module%2013-Binary%20Trees/notes/02-Bottom-Up-Recursion.md#6-lowest-common-ancestor) §6) has to search both sides.

→ [07-lca_in_a_bst.cpp](../02-Medium/07-lca_in_a_bst.cpp)

---

## 6. Common Pitfalls

1. **Using a full traversal.** It is correct, but O(n) where O(h) was asked.
2. **Stopping at the first good candidate** for ceil or floor. A closer one may be below it.
3. **Mixing up ceil and successor.** Ceil accepts equality, the successor does not.
4. **`-1` as "not found"** when negative values are allowed.
5. **Assuming O(log n).** That needs a balanced tree.

---

## 7. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Search in a BST | Plain search | [01/01](../01-Concepts/01-search_in_a_bst.cpp) |
| Min max in a BST | End of the left / right edge | [01/02](../01-Concepts/02-min_max_in_a_bst.cpp) |
| Find ceil in BST | Candidate, then left | [02/01](../02-Medium/01-find_ceil_in_bst.cpp) |
| Find floor in BST | Candidate, then right | [02/02](../02-Medium/02-find_floor_in_bst.cpp) |
| LCA in a BST | First split | [02/07](../02-Medium/07-lca_in_a_bst.cpp) |
| Inorder successor | Two cases | [02/09](../02-Medium/09-inorder_successor.cpp) |
| Predecessor and successor in BST | Two candidate walks | [02/16](../02-Medium/16-predecessor_and_successor_in_bst.cpp) |

---

## Cheat Sheet

| Task | Candidate when | Then go |
| --- | --- | --- |
| Ceil | `val >= x` | left |
| Floor | `val <= x` | right |
| Successor | `val > x` | left |
| Predecessor | `val < x` | right |
| LCA | `p` and `q` not on one side | stop |
