# Binary Trees — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 13-Binary Trees](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Traversals](01-Traversals.md) | pre / in / post order, explicit stacks, one stack for all three, level order, Morris threads |
| 02 | [Bottom-Up Recursion](02-Bottom-Up-Recursion.md) | what a call returns vs what it records, height, balance, diameter, path sum, two trees in lockstep, LCA |
| 03 | [Level Order and Views](03-Level-Order-and-Views.md) | the level loop, zigzag, side / top / bottom / vertical views, boundary, width, next pointers |
| 04 | [Construction, Parents and Conversion](04-Construction-Parents-and-Conversion.md) | building from two traversals, serialising, parent maps and BFS outwards, flattening, doubly linked list |

---

## Which technique for which problem?

```
VISIT the nodes in some order?
|
+-- pre / in / post order                  -> recursion or explicit stack  [01]
+-- O(1) extra space                       -> Morris traversal             [01]
+-- level by level                         -> queue, read the size first   [03]

The answer for a node depends on its SUBTREES?
|
+-- height, size, sum, balanced?           -> return it, postorder         [02]
+-- best path that may bend at a node      -> return the straight part,
|                                             record the bent one           [02]
+-- are two trees equal / mirrored?        -> recurse on pairs of nodes    [02]
+-- where do two nodes meet?               -> report "found" upwards       [02]

What is SEEN from one side?
|
+-- left / right                           -> first / last of each level   [03]
+-- top / bottom / vertical                -> column number + BFS          [03]

Distance in ALL directions from a node?    -> parent map, then BFS         [04]
BUILD a tree from its traversals?          -> root splits the inorder      [04]
Turn the tree into a LIST?                 -> keep "the previous node"     [04]
```

---

## Technique index by problem

### 01-Traversals

| Problem | Technique |
| --- | --- |
| [01 Binary tree representation](../01-Traversals/01-binary_tree_representation.cpp) | Node with two pointers — [Traversals](01-Traversals.md#1-the-tree-in-memory) §1 |
| [02 Preorder traversal](../01-Traversals/02-preorder_traversal.cpp) | Work before both calls — [Traversals](01-Traversals.md#2-three-orders-one-function) §2 |
| [03 Inorder traversal](../01-Traversals/03-inorder_traversal.cpp) | Work between the calls — [Traversals](01-Traversals.md#2-three-orders-one-function) §2 |
| [04 Postorder traversal](../01-Traversals/04-postorder_traversal.cpp) | Work after both calls — [Traversals](01-Traversals.md#2-three-orders-one-function) §2 |
| [05 Iterative preorder traversal](../01-Traversals/05-iterative_preorder_traversal.cpp) | Push right, then left — [Traversals](01-Traversals.md#3-iterative-versions) §3 |
| [06 Iterative inorder traversal](../01-Traversals/06-iterative_inorder_traversal.cpp) | Left spine, pop, turn right — [Traversals](01-Traversals.md#3-iterative-versions) §3 |
| [07 Iterative postorder traversal](../01-Traversals/07-iterative_postorder_traversal.cpp) | Root-right-left, reversed — [Traversals](01-Traversals.md#3-iterative-versions) §3 |
| [08 Level order traversal](../01-Traversals/08-level_order_traversal.cpp) | Queue, one level per round — [Traversals](01-Traversals.md#5-level-order) §5 |
| [09 Morris inorder traversal](../01-Traversals/09-morris_inorder_traversal.cpp) | Threads, record on the second arrival — [Traversals](01-Traversals.md#6-morris-traversal) §6 |
| [10 Morris preorder traversal](../01-Traversals/10-morris_preorder_traversal.cpp) | Threads, record on the first arrival — [Traversals](01-Traversals.md#6-morris-traversal) §6 |
| [11 Preorder inorder postorder in one traversal](../01-Traversals/11-preorder_inorder_postorder_in_one_traversal.cpp) | `(node, visit number)` on one stack — [Traversals](01-Traversals.md#4-all-three-with-one-stack) §4 |

### 02-Medium

| Problem | Technique |
| --- | --- |
| [01 Max depth of binary tree](../02-Medium/01-max_depth_of_binary_tree.cpp) | `1 + max(left, right)` — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#2-height) §2 |
| [02 Balanced binary tree](../02-Medium/02-balanced_binary_tree.cpp) | Height with a −1 sentinel — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#3-balanced--a-sentinel-instead-of-a-second-walk) §3 |
| [03 Diameter of binary tree](../02-Medium/03-diameter_of_binary_tree.cpp) | Return height, record `left + right` — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#4-paths-that-bend) §4 |
| [04 Max path sum](../02-Medium/04-max_path_sum.cpp) | Return a gain, record the bent path — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#4-paths-that-bend) §4 |
| [05 Same tree](../02-Medium/05-same_tree.cpp) | Two nodes per call — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#5-two-trees-in-lockstep) §5 |
| [06 Zigzag level order traversal](../02-Medium/06-zigzag_level_order_traversal.cpp) | Write each level from alternating ends — [Level Order and Views](03-Level-Order-and-Views.md#2-zigzag) §2 |
| [07 Boundary traversal](../02-Medium/07-boundary_traversal.cpp) | Left side, leaves, right side — [Level Order and Views](03-Level-Order-and-Views.md#5-boundary) §5 |
| [08 Bottom view of binary tree](../02-Medium/08-bottom_view_of_binary_tree.cpp) | Column map, last one wins — [Level Order and Views](03-Level-Order-and-Views.md#4-columns--top-bottom-and-vertical-view) §4 |
| [09 Top view of binary tree](../02-Medium/09-top_view_of_binary_tree.cpp) | Column map, first one wins — [Level Order and Views](03-Level-Order-and-Views.md#4-columns--top-bottom-and-vertical-view) §4 |
| [10 Vertical order traversal](../02-Medium/10-vertical_order_traversal.cpp) | Sort by column, row, value — [Level Order and Views](03-Level-Order-and-Views.md#4-columns--top-bottom-and-vertical-view) §4 |
| [11 Binary tree right side view](../02-Medium/11-binary_tree_right_side_view.cpp) | Last node of each level — [Level Order and Views](03-Level-Order-and-Views.md#3-left-and-right-view) §3 |
| [12 Symmetric binary tree](../02-Medium/12-symmetric_binary_tree.cpp) | Left against the mirror of right — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#5-two-trees-in-lockstep) §5 |
| [13 Binary tree left side view](../02-Medium/13-binary_tree_left_side_view.cpp) | Depth-first, left first — [Level Order and Views](03-Level-Order-and-Views.md#3-left-and-right-view) §3 |
| [14 Populating next right pointers](../02-Medium/14-populating_next_right_pointers.cpp) | Use the links of the level above — [Level Order and Views](03-Level-Order-and-Views.md#7-next-pointers-without-a-queue) §7 |

### 03-Hard

| Problem | Technique |
| --- | --- |
| [01 Binary tree paths](../03-Hard/01-binary_tree_paths.cpp) | Pass the path down — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#7-passing-information-down) §7 |
| [02 LCA in a binary tree](../03-Hard/02-lca_in_a_binary_tree.cpp) | Report what was found below — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#6-lowest-common-ancestor) §6 |
| [03 Max width of binary tree](../03-Hard/03-max_width_of_binary_tree.cpp) | Positions `2i + 1`, `2i + 2` — [Level Order and Views](03-Level-Order-and-Views.md#6-width-of-a-level) §6 |
| [04 Children sum](../03-Hard/04-children_sum.cpp) | Check a node against its children — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#7-passing-information-down) §7 |
| [05 All nodes at distance K](../03-Hard/05-all_nodes_at_distance_k.cpp) | Parent map + BFS — [Construction and Conversion](04-Construction-Parents-and-Conversion.md#4-parent-map-and-bfs-outwards) §4 |
| [06 Min time to burn tree](../03-Hard/06-min_time_to_burn_tree.cpp) | Parent map + BFS, count the rounds — [Construction and Conversion](04-Construction-Parents-and-Conversion.md#4-parent-map-and-bfs-outwards) §4 |
| [07 Count complete tree nodes](../03-Hard/07-count_complete_tree_nodes.cpp) | Perfect subtrees by formula — [Bottom-Up Recursion](02-Bottom-Up-Recursion.md#8-using-the-shape--complete-trees) §8 |
| [08 Build tree from inorder and preorder](../03-Hard/08-build_tree_from_inorder_and_preorder.cpp) | Next preorder value is the root — [Construction and Conversion](04-Construction-Parents-and-Conversion.md#1-building-from-two-traversals) §1 |
| [09 Build tree from inorder and postorder](../03-Hard/09-build_tree_from_inorder_and_postorder.cpp) | Last postorder value is the root — [Construction and Conversion](04-Construction-Parents-and-Conversion.md#1-building-from-two-traversals) §1 |
| [10 Serialize and deserialize tree](../03-Hard/10-serialize_and_deserialize_tree.cpp) | Level order with null markers — [Construction and Conversion](04-Construction-Parents-and-Conversion.md#3-serialising) §3 |
| [11 Flatten binary tree to linked list](../03-Hard/11-flatten_binary_tree_to_linked_list.cpp) | Splice the left subtree in — [Construction and Conversion](04-Construction-Parents-and-Conversion.md#5-rewiring-a-tree-into-a-list) §5 |
| [12 Binary tree to doubly linked list](../03-Hard/12-binary_tree_to_doubly_linked_list.cpp) | Inorder, link to the previous node — [Construction and Conversion](04-Construction-Parents-and-Conversion.md#5-rewiring-a-tree-into-a-list) §5 |

---

## Related problems in other modules

| Problem | Connection |
| --- | --- |
| [Binary Search Trees notes](../../Module%2014-Binary%20Search%20Trees/notes/README.md) | the same traversals, plus an ordering that prunes a whole side |
| [Traversals and Grids](../../Module%2015-Graphs/notes/01-Traversals-and-Grids.md) | a tree is a graph without cycles, so BFS and DFS need no visited array |
| [Fundamentals](../../Module%2011-Heaps/notes/01-Heap-Fundamentals.md) | a complete tree stored in an array |

---

## The one idea behind most of this module

**Decide what one call returns to its parent.** Assume both children have already returned correct answers, combine them with the current node, and return the one value the parent needs. If the final answer is something else, such as a path that bends at this node, record it on the side. Nearly every O(n) solution here is that sentence with different words filled in.
