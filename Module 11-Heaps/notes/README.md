# Heaps — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 11-Heaps](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Heap Fundamentals](01-Heap-Fundamentals.md) | array layout, sift up and sift down, `O(n)` build, heap property check, heap sort |
| 02 | [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md) | the "opposite" heap of size `k`, k-th element in a stream, one front per list, best-first search on a sorted grid |
| 03 | [Two Heaps and Greedy Heaps](03-Two-Heaps-and-Greedy-Heaps.md) | median of a stream, "always take the best next" problems, cooldown queues, stale entries |
| — | [C++ `std::priority_queue`](../../C%2B%2B%20Data%20Structures/08-CPP-Priority-Queue-Reference.md) | min-heap syntax, comparators, pitfalls |

---

## Which technique for which problem?

```
BUILD or repair a heap by hand?
|
+-- one element changed                  -> sift up or sift down           [01]
+-- a whole array                        -> sift down from the last parent [01]

"k largest / smallest / most frequent"?
|
+-- k LARGEST                            -> MIN-heap of size k             [02]
+-- k SMALLEST                           -> MAX-heap of size k             [02]
+-- values keep arriving                 -> keep that same heap alive      [02]
+-- k best sums of two sorted arrays     -> best-first on the index grid   [02]

Several SORTED sources?
|
+-- merge k lists or arrays              -> heap with one front per source [02]
+-- newest items of several feeds        -> the same, from the newest end  [02]
+-- each element at most k places off    -> heap over a window of k + 1    [02]

"Always take the best one next", and the set changes?
|
+-- combine the two cheapest             -> min-heap, push the result back [03]
+-- the item comes back later            -> heap + waiting queue           [03]

The MIDDLE of the data?                  -> two heaps                      [03]
```

---

## Technique index by problem

### 01-Learning

| Problem | Technique |
| --- | --- |
| [01 Priority queue using binary heap](../01-Learning/01-priority_queue_using_binary_heap.cpp) | Sift up, sift down, change and remove — [Fundamentals](01-Heap-Fundamentals.md#3-sift-up-and-sift-down) §3 |
| [02 Min heap and max heap implementation](../01-Learning/02-min_heap_and_max_heap_implementation.cpp) | One heap class with a comparison, bottom-up build — [Fundamentals](01-Heap-Fundamentals.md#5-building-a-heap-in-on) §5 |
| [03 Check array represents min heap](../01-Learning/03-check_array_represents_min_heap.cpp) | Compare every parent with its children — [Fundamentals](01-Heap-Fundamentals.md#4-checking-the-heap-property) §4 |
| [04 Convert min heap to max heap](../01-Learning/04-convert_min_heap_to_max_heap.cpp) | Ignore the old order, build again — [Fundamentals](01-Heap-Fundamentals.md#5-building-a-heap-in-on) §5 |

### 02-Medium

| Problem | Technique |
| --- | --- |
| [01 Kth largest number in array](../02-Medium/01-kth_largest_number_in_array.cpp) | Min-heap of size `k` — [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md#1-top-k-with-the-opposite-heap) §1 |
| [02 Kth smallest number in array](../02-Medium/02-kth_smallest_number_in_array.cpp) | Max-heap of size `k` — [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md#1-top-k-with-the-opposite-heap) §1 |
| [03 Sort K sorted array](../02-Medium/03-sort_k_sorted_array.cpp) | Window of `k + 1` elements — [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md#4-nearly-sorted-arrays) §4 |
| [04 Merge K sorted lists](../02-Medium/04-merge_k_sorted_lists.cpp) | One node per list in the heap — [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md#3-k-way-merge) §3 |
| [05 Replace elements by rank](../02-Medium/05-replace_elements_by_rank.cpp) | Pop in increasing order, rank grows on a new value — [Two Heaps and Greedy](03-Two-Heaps-and-Greedy-Heaps.md#5-order-without-rearranging) §5 |
| [06 Task scheduler](../02-Medium/06-task_scheduler.cpp) | Max-heap + cooldown queue — [Two Heaps and Greedy](03-Two-Heaps-and-Greedy-Heaps.md#4-cooldowns--heap-plus-queue) §4 |
| [07 Hand of straights](../02-Medium/07-hand_of_straights.cpp) | The smallest card must start a group — [Two Heaps and Greedy](03-Two-Heaps-and-Greedy-Heaps.md#3-always-take-the-smallest) §3 |
| [08 Merge K sorted arrays](../02-Medium/08-merge_k_sorted_arrays.cpp) | One element per array in the heap — [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md#3-k-way-merge) §3 |

### 03-Hard

| Problem | Technique |
| --- | --- |
| [01 Design Twitter](../03-Hard/01-design_twitter.cpp) | K-way merge from the newest end — [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md#3-k-way-merge) §3 |
| [02 Connect N ropes with min cost](../03-Hard/02-connect_n_ropes_with_min_cost.cpp) | Join the two shortest, push the sum — [Two Heaps and Greedy](03-Two-Heaps-and-Greedy-Heaps.md#3-always-take-the-smallest) §3 |
| [03 Kth largest element in a stream](../03-Hard/03-kth_largest_element_in_a_stream.cpp) | Min-heap of size `k`, kept between calls — [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md#2-streams-and-frequencies) §2 |
| [04 Maximum sum combinations](../03-Hard/04-maximum_sum_combinations.cpp) | Best-first search with a visited set — [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md#5-best-first-search-on-a-sorted-grid) §5 |
| [05 Find median from data stream](../03-Hard/05-find_median_from_data_stream.cpp) | Two heaps — [Two Heaps and Greedy](03-Two-Heaps-and-Greedy-Heaps.md#1-two-heaps-for-the-median) §1 |
| [06 Top K frequent elements](../03-Hard/06-top_k_frequent_elements.cpp) | Count, then min-heap of size `k`, or buckets — [Top K and K-Way Merge](02-Top-K-and-K-Way-Merge.md#2-streams-and-frequencies) §2 |

---

## Related problems in other modules

| Problem | Role of the heap |
| --- | --- |
| [Dijkstra's algorithm](../../Module%2015-Graphs/04-Shortest%20Path%20Algorithms/03-dijkstras_algorithm.cpp) | the closest unsettled vertex — [Shortest Paths](../../Module%2015-Graphs/notes/03-Shortest-Paths.md#4-dijkstra) §4 |
| [Prim's algorithm](../../Module%2015-Graphs/05-MST%20%26%20Disjoint%20Sets/01-mst_prims_algorithm.cpp) | the cheapest edge leaving the tree — [Spanning Trees and DSU](../../Module%2015-Graphs/notes/04-Spanning-Trees-and-Disjoint-Sets.md#2-prim--grow-one-tree) §2 |
| [Task scheduler (formula)](../../Module%2012-Greedy%20Algorithms/02-Medium/07-task_scheduler.cpp) | the same problem without a heap |
| [Sliding window maximum](../../Module%2009-Stacks%20%26%20Queues/04-Hard/01-sliding_window_maximum.cpp) | a deque beats a heap here: O(n) against O(n log n) |

---

## The one idea behind most of this module

**A heap knows only its best element, and that is all these problems ask for.** It is cheaper than sorting because it leaves everything below the top in partial order. Whenever a solution repeats "find the best, remove it, maybe add something", replace the search by a heap and O(n) per step becomes O(log n).
