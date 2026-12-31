# Top K and K-Way Merge — Small Heaps over Big Data

> Neither pattern puts all the data into the heap. **Top K** keeps the `k` winners so far, with the weakest winner on top. **K-way merge** keeps one candidate per sorted source. Both turn `log n` into `log k`.

---

## Table of Contents

1. [Top K with the Opposite Heap](#1-top-k-with-the-opposite-heap)
2. [Streams and Frequencies](#2-streams-and-frequencies)
3. [K-Way Merge](#3-k-way-merge)
4. [Nearly Sorted Arrays](#4-nearly-sorted-arrays)
5. [Best-First Search on a Sorted Grid](#5-best-first-search-on-a-sorted-grid)
6. [Common Pitfalls](#6-common-pitfalls)
7. [Related Problems in This Module](#7-related-problems-in-this-module)

---

## 1. Top K with the Opposite Heap

To keep the `k` **largest** elements, use a **min**-heap. The question for each new element is "does it beat the weakest one I keep?", so the weakest must be on top.

```cpp
priority_queue<int, vector<int>, greater<int>> minHeap;
for (int x : nums) {
    minHeap.push(x);
    if ((int)minHeap.size() > k) minHeap.pop();   // drop the smallest of k + 1
}
return minHeap.top();                             // the k-th largest
```

```
nums = [3, 2, 1, 5, 6, 4], k = 2
3 -> {3}    2 -> {2,3}    1 -> {2,3}    5 -> {3,5}    6 -> {5,6}    4 -> {5,6}
answer: 5
```

| Want | Heap | Top is |
| --- | --- | --- |
| `k` largest | min-heap | the `k`-th largest |
| `k` smallest | max-heap | the `k`-th smallest |

O(n log k) time, O(k) space. Quickselect does the single-query version in O(n) on average, but it needs the whole array at once.

→ [01-kth_largest_number_in_array.cpp](../02-Medium/01-kth_largest_number_in_array.cpp), [02-kth_smallest_number_in_array.cpp](../02-Medium/02-kth_smallest_number_in_array.cpp)

---

## 2. Streams and Frequencies

**Stream.** The heap of size `k` *is* the state. Each `add` is one push and at most one pop, so the `k`-th largest is ready after every value without looking at old ones.

**Frequency.** Count first, then run Top K on pairs `{count, value}`. A pair compares by its first field, so the count goes first.

Counts are at most `n`, so an array of buckets indexed by count also works and is O(n): walk it from the highest count down.

→ [03-kth_largest_element_in_a_stream.cpp](../03-Hard/03-kth_largest_element_in_a_stream.cpp), [06-top_k_frequent_elements.cpp](../03-Hard/06-top_k_frequent_elements.cpp)

---

## 3. K-Way Merge

The next element of the merged output is one of the `k` fronts. Keep exactly those in a min-heap; when one leaves, its successor from the same source enters.

```cpp
for (auto& source : sources)
    if (!source.empty()) heap.push(front of source);
while (!heap.empty()) {
    take the smallest; append it to the output;
    if (its source has a next element) heap.push(that element);
}
```

```
[1, 4, 7]  [2, 5]  [3]
heap {1,2,3} -> 1, push 4     heap {2,3,4} -> 2, push 5
heap {3,4,5} -> 3             heap {4,5}   -> 4, push 7 ...
```

With `N` elements in total: **O(N log k)** time, O(k) heap. The heap entry must remember where it came from: a list node knows its `next`, while an array element needs `(value, array, index)`.

**News feed.** Each user's tweets are already sorted by time, so the feed is a k-way merge from the *newest* end, stopped after 10 items. Old tweets are never touched.

→ [04-merge_k_sorted_lists.cpp](../02-Medium/04-merge_k_sorted_lists.cpp), [08-merge_k_sorted_arrays.cpp](../02-Medium/08-merge_k_sorted_arrays.cpp), [01-design_twitter.cpp](../03-Hard/01-design_twitter.cpp)

---

## 4. Nearly Sorted Arrays

If every element is at most `k` places from its sorted position, the smallest element is among the first `k + 1`. Keep a min-heap of that window: pop one to the output, push the next one. O(n log k), which beats a full sort when `k` is small.

→ [03-sort_k_sorted_array.cpp](../02-Medium/03-sort_k_sorted_array.cpp)

---

## 5. Best-First Search on a Sorted Grid

*The `k` largest sums `A[i] + B[j]`.* Sort both arrays in decreasing order. Then the sums form a grid that falls to the right and downwards, and `(0, 0)` is the best.

After taking `(i, j)`, the only new candidates are `(i + 1, j)` and `(i, j + 1)`. Every cell can be reached in two ways, so a `set` of visited cells prevents duplicates.

```
A = [4, 2], B = [5, 1]        5   1
                          4   9   5
                          2   7   3
take 9, push 7 and 5  ->  take 7, push 3  ->  take 5 ...
```

O(n log n + k log k). The same search is Dijkstra on an implicit graph.

→ [04-maximum_sum_combinations.cpp](../03-Hard/04-maximum_sum_combinations.cpp)

---

## 6. Common Pitfalls

1. **A max-heap for the `k` largest.** It works only with all `n` elements inside, and costs more.
2. **Popping before pushing** when the heap is full. The new element may be the one that should go.
3. **Pushing empty sources.** Check before reading a front.
4. **Losing the origin.** A bare value cannot tell which list to advance.
5. **No visited set in the grid search.** Sums are then reported twice.
6. **Comparator direction.** For `priority_queue`, `return a > b` gives a *min*-heap.

---

## 7. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Kth largest number in array | Min-heap of size `k` | [02/01](../02-Medium/01-kth_largest_number_in_array.cpp) |
| Kth smallest number in array | Max-heap of size `k` | [02/02](../02-Medium/02-kth_smallest_number_in_array.cpp) |
| Sort K sorted array | Window of `k + 1` | [02/03](../02-Medium/03-sort_k_sorted_array.cpp) |
| Merge K sorted lists | One node per list | [02/04](../02-Medium/04-merge_k_sorted_lists.cpp) |
| Merge K sorted arrays | `(value, array, index)` entries | [02/08](../02-Medium/08-merge_k_sorted_arrays.cpp) |
| Design Twitter | Merge from the newest end | [03/01](../03-Hard/01-design_twitter.cpp) |
| Kth largest element in a stream | Heap kept between calls | [03/03](../03-Hard/03-kth_largest_element_in_a_stream.cpp) |
| Maximum sum combinations | Best-first with a visited set | [03/04](../03-Hard/04-maximum_sum_combinations.cpp) |
| Top K frequent elements | Counts, heap or buckets | [03/06](../03-Hard/06-top_k_frequent_elements.cpp) |

---

## Cheat Sheet

| Task | Heap holds | Time |
| --- | --- | --- |
| `k`-th largest | the `k` largest, min on top | O(n log k) |
| `k`-th largest of a stream | the same, between calls | O(log k) per value |
| Top `k` frequent | `{count, value}`, or buckets | O(n log k) / O(n) |
| Merge `k` sorted sources | one front per source | O(N log k) |
| Sort a `k`-sorted array | the next `k + 1` elements | O(n log k) |
| `k` best pair sums | the frontier of the grid | O(n log n + k log k) |
