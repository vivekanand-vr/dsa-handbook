# Construction, Parents and Conversion — Changing the Shape

> The other notes read a tree. Here a tree is **built** from sequences, extended with links back to the parents, or **rewired** into a list. The recurring question is which node is the root of the current piece, or which node came just before this one.

---

## Table of Contents

1. [Building from Two Traversals](#1-building-from-two-traversals)
2. [Which Pairs Are Enough?](#2-which-pairs-are-enough)
3. [Serialising](#3-serialising)
4. [Parent Map and BFS Outwards](#4-parent-map-and-bfs-outwards)
5. [Rewiring a Tree into a List](#5-rewiring-a-tree-into-a-list)
6. [Common Pitfalls](#6-common-pitfalls)
7. [Related Problems in This Module](#7-related-problems-in-this-module)

---

## 1. Building from Two Traversals

- **Preorder** begins with the root; **postorder** ends with it.
- The root's position in the **inorder** separates the left subtree from the right one.

```
preorder  3 9 20 15 7        inorder  9 | 3 | 15 20 7
root 3: left part {9}, right part {15, 20, 7}
next preorder value 9: root of the left part
next preorder value 20: root of the right part, splits 15 | 20 | 7
```

```cpp
TreeNode* node = new TreeNode(preorder[preIndex++]);
int mid = inIndex[node->val];                 // from a hash map, O(1)
node->left  = build(..., inLeft, mid - 1);    // preorder: left part comes next
node->right = build(..., mid + 1, inRight);
```

The hash map turns the search for the root into O(1), and the whole build into **O(n)**. Passing index ranges avoids copying sub-arrays.

If a shared index walks through the **postorder** from the back, the values arrive as root, right, left, so the **right** subtree must be built first.

→ [08-build_tree_from_inorder_and_preorder.cpp](../03-Hard/08-build_tree_from_inorder_and_preorder.cpp), [09-build_tree_from_inorder_and_postorder.cpp](../03-Hard/09-build_tree_from_inorder_and_postorder.cpp)

---

## 2. Which Pairs Are Enough?

| Given | Unique tree? |
| --- | --- |
| Inorder + preorder | yes |
| Inorder + postorder | yes |
| Inorder + level order | yes |
| Preorder + postorder | no: with one child, left and right look the same |

All values must be distinct, or the root's position in the inorder is ambiguous. For a **BST**, the preorder alone is enough, because sorting it gives the inorder: [BST from preorder](../../Module%2014-Binary%20Search%20Trees/02-Medium/08-bst_from_preorder_traversal.cpp).

---

## 3. Serialising

One traversal is enough if the **empty places** are written as well. Level order with `null` markers:

```
    1
   / \        ->   1,2,3,null,null,4,5,null,null,null,null
  2   3
     / \
    4   5
```

To read it back, keep a queue of nodes that still wait for their children. Every node takes the next two entries. Trailing `null`s may be dropped. Values need a separator, and negative numbers must survive the parsing.

→ [10-serialize_and_deserialize_tree.cpp](../03-Hard/10-serialize_and_deserialize_tree.cpp)

---

## 4. Parent Map and BFS Outwards

"All nodes at distance `k`" and "time to burn the tree" move **up** as well as down, and a tree node has no pointer to its parent. So:

1. Walk the tree once and store `parent[child]` in a hash map.
2. Run BFS from the start node over three neighbours: left, right, parent.
3. Keep a `visited` set, because the tree has become an undirected graph.

| Problem | Read off |
| --- | --- |
| Distance `k` | the queue after `k` rounds |
| Burning time | the number of rounds that reach a new node |

O(n) time and space. This is ordinary graph BFS, see [Traversals and Grids](../../Module%2015-Graphs/notes/01-Traversals-and-Grids.md#3-bfs) §3.

→ [05-all_nodes_at_distance_k.cpp](../03-Hard/05-all_nodes_at_distance_k.cpp), [06-min_time_to_burn_tree.cpp](../03-Hard/06-min_time_to_burn_tree.cpp)

---

## 5. Rewiring a Tree into a List

**Inorder to a doubly linked list.** Keep `prev`, the node visited just before. At each node, link both ways:

```cpp
if (!prev) head = node;                       // leftmost node
else { prev->right = node; node->left = prev; }
prev = node;
```

The left link of `node` can be overwritten because its left subtree is already finished.

**Preorder to a chain of right pointers.** In preorder, the right subtree comes after the last node of the left subtree. So splice it in there:

```
at curr with a left child:
  last = rightmost node of curr->left
  last->right = curr->right
  curr->right = curr->left,  curr->left = null
```

This is the Morris idea ([Traversals](01-Traversals.md#6-morris-traversal) §6) with permanent links: O(n) time and O(1) space.

→ [12-binary_tree_to_doubly_linked_list.cpp](../03-Hard/12-binary_tree_to_doubly_linked_list.cpp), [11-flatten_binary_tree_to_linked_list.cpp](../03-Hard/11-flatten_binary_tree_to_linked_list.cpp)

---

## 6. Common Pitfalls

1. **Searching the inorder linearly** for every root: O(n²) on a chain.
2. **Building left before right from a postorder** that is read backwards.
3. **Duplicate values** in a construction problem.
4. **Forgetting `visited`** in the outward BFS. The parent sends you back at once.
5. **Leaving `curr->left` set** after flattening. The result must be a pure right chain.
6. **Passing `prev` by value.** The recursion then forgets it; use a reference.
7. **Reading `node->right` after rewiring it.** In a preorder conversion, save it first.

---

## 7. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| All nodes at distance K | Parent map, BFS for `k` rounds | [03/05](../03-Hard/05-all_nodes_at_distance_k.cpp) |
| Min time to burn tree | Parent map, count the rounds | [03/06](../03-Hard/06-min_time_to_burn_tree.cpp) |
| Build tree from inorder and preorder | Preorder index from the front | [03/08](../03-Hard/08-build_tree_from_inorder_and_preorder.cpp) |
| Build tree from inorder and postorder | Root is the last postorder value | [03/09](../03-Hard/09-build_tree_from_inorder_and_postorder.cpp) |
| Serialize and deserialize tree | Level order with markers | [03/10](../03-Hard/10-serialize_and_deserialize_tree.cpp) |
| Flatten binary tree to linked list | Splice, O(1) space | [03/11](../03-Hard/11-flatten_binary_tree_to_linked_list.cpp) |
| Binary tree to doubly linked list | Inorder with `prev` | [03/12](../03-Hard/12-binary_tree_to_doubly_linked_list.cpp) |

---

## Cheat Sheet

| Task | Key step | Time |
| --- | --- | --- |
| Two traversals → tree | root splits the inorder range | O(n) with a map |
| Tree ↔ string | write the nulls | O(n) |
| Distance in all directions | parent map + BFS | O(n) |
| Tree → list | link with the previous node | O(n) |
