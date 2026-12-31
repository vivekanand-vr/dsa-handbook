# Binary Search Trees — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 14-Binary Search Trees](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Search Path Patterns](01-Search-Path-Patterns.md) | the BST rule, one path instead of the whole tree, floor and ceil, predecessor and successor, LCA by splitting |
| 02 | [Inorder Patterns](02-Inorder-Patterns.md) | inorder is sorted, k-th smallest and largest, the iterator, pair sums, finding swapped nodes |
| 03 | [Building, Changing and Validating](03-Building-Changing-and-Validating.md) | insert, delete by case, range checks, construction from sorted data and from preorder, largest BST subtree |

---

## Which technique for which problem?

```
Looking for ONE value or its neighbour?
|
+-- the value itself, minimum, maximum    -> walk one path               [01]
+-- closest value >= x or <= x            -> path + best so far          [01]
+-- next / previous in sorted order       -> path + last turn            [01]
+-- where do two values part ways         -> first split is the LCA      [01]

Something about SORTED ORDER?
|
+-- k-th smallest / largest               -> inorder, stop at k          [02]
+-- values one at a time                  -> paused inorder, a stack     [02]
+-- two values with a given sum           -> hash set, or two iterators  [02]
+-- two nodes were swapped                -> look for descents           [02]

CHANGE or CHECK the tree?
|
+-- insert                                -> new leaf where search ends  [03]
+-- delete                                -> 0, 1 or 2 children         [03]
+-- is it a BST at all?                   -> pass a range down           [03]
+-- largest BST inside a tree             -> return (min, max, size) up  [03]
+-- build from sorted array / preorder    -> middle / upper bound        [03]
```

---

## Technique index by problem

### 01-Concepts

| Problem | Technique |
| --- | --- |
| [01 Search in a BST](../01-Concepts/01-search_in_a_bst.cpp) | One comparison per level — [Search Paths](01-Search-Path-Patterns.md#2-search-minimum-maximum) §2 |
| [02 Min max in a BST](../01-Concepts/02-min_max_in_a_bst.cpp) | Follow one edge to the end — [Search Paths](01-Search-Path-Patterns.md#2-search-minimum-maximum) §2 |

### 02-Medium

| Problem | Technique |
| --- | --- |
| [01 Find ceil in BST](../02-Medium/01-find_ceil_in_bst.cpp) | Remember the last value that was large enough — [Search Paths](01-Search-Path-Patterns.md#3-ceil-and-floor--remember-the-last-good-value) §3 |
| [02 Find floor in BST](../02-Medium/02-find_floor_in_bst.cpp) | Remember the last value that was small enough — [Search Paths](01-Search-Path-Patterns.md#3-ceil-and-floor--remember-the-last-good-value) §3 |
| [03 Insert into BST](../02-Medium/03-insert_into_bst.cpp) | Attach at the empty spot — [Building and Validating](03-Building-Changing-and-Validating.md#1-insert) §1 |
| [04 Delete node in a BST](../02-Medium/04-delete_node_in_a_bst.cpp) | Replace the node by a joined subtree — [Building and Validating](03-Building-Changing-and-Validating.md#2-delete) §2 |
| [05 Kth smallest in BST](../02-Medium/05-kth_smallest_in_bst.cpp) | Inorder, stop at `k` — [Inorder Patterns](02-Inorder-Patterns.md#2-k-th-smallest-and-largest) §2 |
| [06 Validate BST](../02-Medium/06-validate_bst.cpp) | Open range `(low, high)` passed down — [Building and Validating](03-Building-Changing-and-Validating.md#3-validate-with-a-range) §3 |
| [07 LCA in a BST](../02-Medium/07-lca_in_a_bst.cpp) | First node between `p` and `q` — [Search Paths](01-Search-Path-Patterns.md#5-lca-by-splitting) §5 |
| [08 BST from preorder traversal](../02-Medium/08-bst_from_preorder_traversal.cpp) | Upper bound ends the left subtree — [Building and Validating](03-Building-Changing-and-Validating.md#5-from-a-preorder) §5 |
| [09 Inorder successor](../02-Medium/09-inorder_successor.cpp) | Right subtree, or the last left turn — [Search Paths](01-Search-Path-Patterns.md#4-successor-and-predecessor) §4 |
| [10 BST iterator](../02-Medium/10-bst_iterator.cpp) | Stack with the left spine — [Inorder Patterns](02-Inorder-Patterns.md#3-the-iterator--a-paused-traversal) §3 |
| [11 Two sum IV input in BST](../02-Medium/11-two_sum_IV_input_in_bst.cpp) | Hash set of seen values — [Inorder Patterns](02-Inorder-Patterns.md#4-pair-with-a-given-sum) §4 |
| [12 Recover binary search tree](../02-Medium/12-recover_binary_search_tree.cpp) | Descents in the inorder — [Inorder Patterns](02-Inorder-Patterns.md#5-two-swapped-nodes) §5 |
| [13 Largest BST subtree](../02-Medium/13-largest_bst_subtree.cpp) | Postorder with `(min, max, size)` — [Building and Validating](03-Building-Changing-and-Validating.md#6-largest-bst-in-any-binary-tree) §6 |
| [14 Sorted array to BST](../02-Medium/14-sorted_array_to_bst.cpp) | The middle is the root — [Building and Validating](03-Building-Changing-and-Validating.md#4-from-a-sorted-array) §4 |
| [15 Kth largest in BST](../02-Medium/15-kth_largest_in_bst.cpp) | Reverse inorder, stop at `k` — [Inorder Patterns](02-Inorder-Patterns.md#2-k-th-smallest-and-largest) §2 |
| [16 Predecessor and successor in BST](../02-Medium/16-predecessor_and_successor_in_bst.cpp) | Two searches with a candidate — [Search Paths](01-Search-Path-Patterns.md#4-successor-and-predecessor) §4 |

---

## Related problems in other modules

| Problem | Connection |
| --- | --- |
| [Bounds Floor and Ceil](../../Module%2004-Binary%20Search/notes/02-Bounds-Floor-and-Ceil.md) | floor and ceil are the same search on a sorted array |
| [Traversals](../../Module%2013-Binary%20Trees/notes/01-Traversals.md) | the traversals used here |
| [C++ `std::set`](../../C%2B%2B%20Data%20Structures/09-CPP-Set-Reference.md) and [`std::map`](../../C%2B%2B%20Data%20Structures/03-CPP-Map-Reference.md) | balanced search trees with `lower_bound` built in |

---

## The one idea behind most of this module

**A BST is a sorted array with the comparisons already arranged.** One comparison discards a whole subtree, so anything about a single value takes O(h). Anything about order is an inorder walk. If a solution visits every node without using the order, check first whether one path would have been enough.
