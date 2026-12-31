# Sorting Algorithms — Concept Notes

Theory notes for the five classic sorts in [Module 02-Sorting Algorithms](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Simple Sorts](01-Simple-Sorts.md) | bubble, selection and insertion sort, their invariants, early exit, binary insertion, stability |
| 02 | [Divide-and-Conquer Sorts](02-Divide-and-Conquer-Sorts.md) | merge step, recursion tree, partition schemes, pivot choice, three-way quick sort, where both ideas come back |
| — | [Sorting Algorithms](../SORTING_ALGORITHMS.md) | step-by-step reference of all five, with a comparison table |
| — | [Sorting Algorithms Compared](../../Analysis%20of%20algorithms/Part_03_Sorting_Algorithms_Compared.md) | which one to choose, and interview questions |

---

## Which technique for which problem?

```
Which sort fits?
|
+-- a handful of elements, or almost sorted   -> insertion sort            [01]
+-- writes are expensive                      -> selection sort,
|                                                at most n - 1 swaps       [01]
+-- equal elements must keep their order      -> merge or insertion sort   [02]
+-- O(n log n) guaranteed                     -> merge sort                [02]
+-- in place and fast on average              -> quick sort                [02]
+-- many equal values                         -> three-way quick sort      [02]

Not sorting, but a similar shape?
|
+-- count pairs (i < j) with a[i] > a[j]      -> count during the merge    [02]
+-- k-th smallest without a full sort         -> partition, follow 1 side  [02]
+-- values are only 0, 1, 2                   -> three-way partition       [02]
```

---

## Technique index by problem

### Module root

| Problem | Technique |
| --- | --- |
| [Bubble sort](../bubble_sort.cpp) | Swap neighbours, stop after a pass without swaps — [Simple Sorts](01-Simple-Sorts.md#2-bubble-sort) §2 |
| [Insertion sort](../insertion_sort.cpp) | Shift and insert, binary search for the slot — [Simple Sorts](01-Simple-Sorts.md#4-insertion-sort) §4 |
| [Merge sort](../merge_sort.cpp) | Split in half, merge two sorted runs — [Divide and Conquer](02-Divide-and-Conquer-Sorts.md#2-merge-sort) §2 |
| [Quick sort](../quick_sort.cpp) | Partition around a pivot; Hoare and three-way versions — [Divide and Conquer](02-Divide-and-Conquer-Sorts.md#4-quick-sort-and-partitioning) §4 |
| [Selection sort](../selection_sort.cpp) | Pick the minimum, or minimum and maximum at once — [Simple Sorts](01-Simple-Sorts.md#3-selection-sort) §3 |

---

## Related problems in other modules

| Problem | Which idea |
| --- | --- |
| [Sort an array of 0's, 1's and 2's](../../Module%2003-Arrays/02-Medium/02-sort_colors.cpp) | Three-way partition — [Divide and Conquer](02-Divide-and-Conquer-Sorts.md#6-three-way-partition) §6 |
| [Sort linked list](../../Module%2006-Linked%20List/03-Medium%20Linked%20List/10-sort_linked_list.cpp) | Merge sort without an extra array |
| [Sort a K-sorted array](../../Module%2011-Heaps/02-Medium/03-sort_k_sorted_array.cpp) | Heap over a window of `k + 1` — [Top K and K-Way Merge](../../Module%2011-Heaps/notes/02-Top-K-and-K-Way-Merge.md#4-nearly-sorted-arrays) §4 |
| [Scheduling And Sequencing](../../Module%2012-Greedy%20Algorithms/notes/01-Scheduling-And-Sequencing.md) | Sorting by the right key, then one greedy pass |

---

## The one idea behind most of this module

**Every sort maintains an invariant and grows it.** "The last `i` elements are final", "the first `i` elements are sorted among themselves", "everything left of the pivot is not larger than it". Say the invariant in one sentence and the loop bounds, the base case and the stability of the algorithm all follow from it.
