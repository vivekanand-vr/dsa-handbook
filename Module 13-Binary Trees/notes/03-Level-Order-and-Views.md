# Level Order and Views — Rows, Columns and Sides

> A breadth-first walk hands out the nodes row by row, left to right. Give each node a **row** or **column** number and every "view" problem becomes: which node do I keep for each number, the first or the last?

---

## Table of Contents

1. [The Level Loop](#1-the-level-loop)
2. [Zigzag](#2-zigzag)
3. [Left and Right View](#3-left-and-right-view)
4. [Columns — Top, Bottom and Vertical View](#4-columns--top-bottom-and-vertical-view)
5. [Boundary](#5-boundary)
6. [Width of a Level](#6-width-of-a-level)
7. [Next Pointers Without a Queue](#7-next-pointers-without-a-queue)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. The Level Loop

```cpp
while (!q.empty()) {
    int levelSize = q.size();
    for (int i = 0; i < levelSize; ++i) {
        TreeNode* node = q.front(); q.pop();
        // i == 0             : first node of this level
        // i == levelSize - 1 : last node of this level
        if (node->left) q.push(node->left);
        if (node->right) q.push(node->right);
    }
}
```

Most of this note is this loop with one line added.

---

## 2. Zigzag

Do not change the traversal. Walk every level from left to right and **write** to position `levelSize − 1 − i` on every second level. Reversing the row afterwards also works; pushing children in another order does not.

→ [06-zigzag_level_order_traversal.cpp](../02-Medium/06-zigzag_level_order_traversal.cpp)

---

## 3. Left and Right View

| View | With BFS | With DFS |
| --- | --- | --- |
| Right | last node of each level | right child first, keep the first node of each depth |
| Left | first node of each level | left child first, keep the first node of each depth |

The DFS version recognises a new depth by `depth == result.size()`. It uses O(h) space instead of O(w).

→ [11-binary_tree_right_side_view.cpp](../02-Medium/11-binary_tree_right_side_view.cpp), [13-binary_tree_left_side_view.cpp](../02-Medium/13-binary_tree_left_side_view.cpp)

---

## 4. Columns — Top, Bottom and Vertical View

Give the root column 0, the left child `col − 1`, the right child `col + 1`.

```
          1 (0)
        /       \
     2 (-1)     3 (1)          column -1: 2
        \       /              column  0: 1, 5, 6
       5 (0)  6 (0)            column  1: 3

top view     2 1 3
bottom view  2 6 3
```

| View | Rule for each column | In code |
| --- | --- | --- |
| Top | the first node BFS meets | insert only if the column is new |
| Bottom | the last node BFS meets | always overwrite |
| Vertical order | all nodes, by row, then by value | sort `(column, row, value)` |

BFS matters for the first two: it reaches upper rows first. With DFS a deep node may arrive before a higher one, so the row must be stored and compared.

→ [08-bottom_view_of_binary_tree.cpp](../02-Medium/08-bottom_view_of_binary_tree.cpp), [09-top_view_of_binary_tree.cpp](../02-Medium/09-top_view_of_binary_tree.cpp), [10-vertical_order_traversal.cpp](../02-Medium/10-vertical_order_traversal.cpp)

---

## 5. Boundary

Three separate walks, joined together:

1. **Left boundary** from the top down, without leaves: go left, or right if there is no left child.
2. **All leaves** from left to right, by DFS.
3. **Right boundary** from the bottom up, without leaves: collect it from the top down and reverse it.

Leaving the leaves out of 1 and 3 is what prevents duplicates at the corners.

→ [07-boundary_traversal.cpp](../02-Medium/07-boundary_traversal.cpp)

---

## 6. Width of a Level

The gaps count, so number the nodes as in a heap: children of `i` are `2i + 1` and `2i + 2`. The width is `last − first + 1`.

In a deep tree these numbers double with every level and overflow. Subtract the first index of each level before computing the children; only differences matter.

→ [03-max_width_of_binary_tree.cpp](../03-Hard/03-max_width_of_binary_tree.cpp)

---

## 7. Next Pointers Without a Queue

In a perfect tree, a finished level is already a linked list. Walk along it to connect the level below:

```cpp
cur->left->next = cur->right;                          // same parent
if (cur->next) cur->right->next = cur->next->left;     // across the gap
```

The `next` pointers replace the queue, so the extra space is O(1).

→ [14-populating_next_right_pointers.cpp](../02-Medium/14-populating_next_right_pointers.cpp)

---

## 8. Common Pitfalls

1. **Calling `q.size()` in the loop condition** while pushing children.
2. **DFS for the top view without rows.** The first arrival is not always the highest.
3. **Forgetting that ties in the vertical order are sorted by value.**
4. **Overflow in the width problem**, even with `long long`, if the numbers are never re-based.
5. **A single node in the boundary problem.** It is root and leaf at once; list it once.
6. **Using "first and last node" on a level without checking that it exists.**

---

## 9. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Level order traversal | The plain level loop | [01/08](../01-Traversals/08-level_order_traversal.cpp) |
| Zigzag level order traversal | Alternate the writing direction | [02/06](../02-Medium/06-zigzag_level_order_traversal.cpp) |
| Boundary traversal | Left side, leaves, right side | [02/07](../02-Medium/07-boundary_traversal.cpp) |
| Bottom view of binary tree | Last per column | [02/08](../02-Medium/08-bottom_view_of_binary_tree.cpp) |
| Top view of binary tree | First per column | [02/09](../02-Medium/09-top_view_of_binary_tree.cpp) |
| Vertical order traversal | Sort by column, row, value | [02/10](../02-Medium/10-vertical_order_traversal.cpp) |
| Binary tree right side view | Last per level | [02/11](../02-Medium/11-binary_tree_right_side_view.cpp) |
| Binary tree left side view | First per depth, by DFS | [02/13](../02-Medium/13-binary_tree_left_side_view.cpp) |
| Populating next right pointers | Reuse the level above | [02/14](../02-Medium/14-populating_next_right_pointers.cpp) |
| Max width of binary tree | Heap positions, re-based | [03/03](../03-Hard/03-max_width_of_binary_tree.cpp) |

---

## Cheat Sheet

| View | Key | Keep |
| --- | --- | --- |
| Left / right | row | first / last |
| Top / bottom | column | first / last in BFS order |
| Vertical | column, then row, then value | everything |
| Width | heap index within the level | first and last |
