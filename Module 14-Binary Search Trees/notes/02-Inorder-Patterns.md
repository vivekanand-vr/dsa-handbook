# Inorder Patterns — The Tree as a Sorted Sequence

> An inorder walk of a BST yields the values in increasing order. Any problem that is easy on a sorted array can be moved to the tree: walk in order, stop early, pause, or compare each value with the one before it.

---

## Table of Contents

1. [Inorder Is Sorted](#1-inorder-is-sorted)
2. [K-th Smallest and Largest](#2-k-th-smallest-and-largest)
3. [The Iterator — a Paused Traversal](#3-the-iterator--a-paused-traversal)
4. [Pair with a Given Sum](#4-pair-with-a-given-sum)
5. [Two Swapped Nodes](#5-two-swapped-nodes)
6. [Common Pitfalls](#6-common-pitfalls)
7. [Related Problems in This Module](#7-related-problems-in-this-module)

---

## 1. Inorder Is Sorted

Left subtree (all smaller), then the node, then the right subtree (all larger). By the same argument inside each subtree, the whole output is sorted. Swap left and right and it comes out in **decreasing** order.

The converse is also useful: if the inorder is strictly increasing, the tree is a BST.

---

## 2. K-th Smallest and Largest

Use the iterative walk and count:

```cpp
while (curr || !stk.empty()) {
    while (curr) { stk.push(curr); curr = curr->left; }
    curr = stk.top(); stk.pop();
    if (--k == 0) return curr->val;     // stop here
    curr = curr->right;
}
```

O(h + k): down to the smallest value, then `k` steps. For the `k`-th **largest**, exchange left and right.

If the question is asked often while the tree changes, store the size of each subtree in its node. Then each query is one path, O(h).

→ [05-kth_smallest_in_bst.cpp](../02-Medium/05-kth_smallest_in_bst.cpp), [15-kth_largest_in_bst.cpp](../02-Medium/15-kth_largest_in_bst.cpp)

---

## 3. The Iterator — a Paused Traversal

`next()` must return one value and remember where it stopped. The stack of the loop above **is** that memory:

- The constructor pushes the left spine of the root.
- `next()` pops the top, then pushes the left spine of its right child.
- `hasNext()` asks whether the stack is non-empty.

```
     7           start: stack [7, 3]
    / \          next -> 3, stack [7]
   3   15        next -> 7, push the spine of 15: stack [15, 9]
      /  \       next -> 9 ...
     9    20
```

Each node is pushed and popped once, so `next()` is **O(1) on average**, with O(h) memory.

→ [10-bst_iterator.cpp](../02-Medium/10-bst_iterator.cpp)

---

## 4. Pair with a Given Sum

| Method | Time | Space |
| --- | --- | --- |
| Hash set of seen values, any traversal | O(n) | O(n) |
| Inorder into an array, two pointers | O(n) | O(n) |
| Forward iterator + backward iterator | O(n) | O(h) |

The file uses the hash set, which would work on any binary tree. The third method is the one that uses the order: treat the two iterators as the pointers of [Two Pointers](../../Module%2003-Arrays/notes/04-Two-Pointers.md).

→ [11-two_sum_IV_input_in_bst.cpp](../02-Medium/11-two_sum_IV_input_in_bst.cpp)

---

## 5. Two Swapped Nodes

If two values of a sorted sequence are exchanged, the sequence has one or two **descents**, places where a value is smaller than the one before.

```
neighbours swapped:   1 3 2 4        one descent:  (3, 2)
others swapped:       4 2 3 1        two descents: (4, 2) and (3, 1)
```

The first wrong node is the **larger** one of the first descent, the second wrong node is the **smaller** one of the last descent:

```cpp
if (prev && node->val < prev->val) {
    if (!first) first = prev;     // only at the first descent
    second = node;                // overwritten at the second
}
prev = node;
```

Then swap the two values. With Morris traversal ([Traversals](../../Module%2013-Binary%20Trees/notes/01-Traversals.md#6-morris-traversal) §6) this needs only O(1) space.

→ [12-recover_binary_search_tree.cpp](../02-Medium/12-recover_binary_search_tree.cpp)

---

## 6. Common Pitfalls

1. **Collecting all values first** and then indexing. It is O(n) time and space for any `k`.
2. **Decrementing `k` at the wrong place.** Count when a node is popped, not when it is pushed.
3. **Pairing a node with itself** in the sum problem. Look up first, insert afterwards.
4. **Setting `second` only once.** The non-adjacent case needs the last descent.
5. **A local `prev` in recursion.** It has to survive between calls: use a reference.

---

## 7. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Kth smallest in BST | Stop at the `k`-th node | [02/05](../02-Medium/05-kth_smallest_in_bst.cpp) |
| BST iterator | Left spine on a stack | [02/10](../02-Medium/10-bst_iterator.cpp) |
| Two sum IV input in BST | Set of seen values | [02/11](../02-Medium/11-two_sum_IV_input_in_bst.cpp) |
| Recover binary search tree | First and last descent | [02/12](../02-Medium/12-recover_binary_search_tree.cpp) |
| Kth largest in BST | Reverse inorder | [02/15](../02-Medium/15-kth_largest_in_bst.cpp) |

---

## Cheat Sheet

| Sorted array | Tree version |
| --- | --- |
| `a[k − 1]` | inorder, stop after `k` |
| `for (x : a)` | iterator with a left-spine stack |
| two pointers | forward and backward iterator |
| compare neighbours | inorder with `prev` |
