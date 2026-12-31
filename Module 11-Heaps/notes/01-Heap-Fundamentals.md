# Heap Fundamentals — A Tree Inside an Array

> A binary heap is a **complete** binary tree in which every parent beats its children. Because the tree is complete it fits into an array without gaps, and because only the parent-child order matters, any change is repaired along a single path in **O(log n)**.

---

## Table of Contents

1. [The Two Rules](#1-the-two-rules)
2. [Index Arithmetic](#2-index-arithmetic)
3. [Sift Up and Sift Down](#3-sift-up-and-sift-down)
4. [Checking the Heap Property](#4-checking-the-heap-property)
5. [Building a Heap in O(n)](#5-building-a-heap-in-on)
6. [Heap Sort](#6-heap-sort)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. The Two Rules

1. **Shape:** every level is full except the last, which fills from the left. So the height is `⌊log₂ n⌋`.
2. **Order:** in a max-heap, `parent >= children`; in a min-heap, `parent <= children`.

The rules say nothing about siblings or cousins. A heap is **not sorted**; only the root is known to be the maximum (or minimum).

---

## 2. Index Arithmetic

```
index:     0
         /   \
        1     2          parent(i) = (i - 1) / 2
       / \   /           left(i)   = 2i + 1
      3   4 5            right(i)  = 2i + 2

array: [50, 30, 40, 10, 20, 35]
```

The last parent is at `n / 2 − 1`. Everything after it is a leaf. With 1-based indices the formulas become `i / 2`, `2i` and `2i + 1`.

---

## 3. Sift Up and Sift Down

**Sift up** — an element may be too good for its place. Swap it with its parent until it is not.

```cpp
while (i > 0 && heap[(i - 1) / 2] < heap[i]) {
    swap(heap[i], heap[(i - 1) / 2]);
    i = (i - 1) / 2;
}
```

**Sift down** — an element may be too weak for its place. Swap it with its **better** child until both children are weaker.

```cpp
while (true) {
    int largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && heap[l] > heap[largest]) largest = l;
    if (r < n && heap[r] > heap[largest]) largest = r;
    if (largest == i) return;
    swap(heap[i], heap[largest]);
    i = largest;
}
```

| Operation | How | Time |
| --- | --- | --- |
| `top` | read index 0 | O(1) |
| `push` | append, sift up | O(log n) |
| `pop` | move the last element to the root, sift down | O(log n) |
| change a value | sift up if it improved, else sift down | O(log n) |
| remove index `i` | move the last element there, sift up **and** down | O(log n) |

→ [01-priority_queue_using_binary_heap.cpp](../01-Learning/01-priority_queue_using_binary_heap.cpp)

---

## 4. Checking the Heap Property

It is enough to compare each parent with its own children; "smaller than all descendants" follows step by step. Only indices `0 .. n/2 − 1` have children, so the check is O(n).

→ [03-check_array_represents_min_heap.cpp](../01-Learning/03-check_array_represents_min_heap.cpp)

---

## 5. Building a Heap in O(n)

Pushing `n` elements one by one costs O(n log n). Sifting **down** from the last parent to the root is cheaper:

```cpp
for (int i = n / 2 - 1; i >= 0; --i) siftDown(i);
```

```
[3, 1, 6, 5, 2, 4]
i = 2:  6 vs 4       ok
i = 1:  1 vs 5, 2    swap 1 and 5   -> [3, 5, 6, 1, 2, 4]
i = 0:  3 vs 5, 6    swap 3 and 6   -> [6, 5, 3, 1, 2, 4]
        3 vs 4       swap 3 and 4   -> [6, 5, 4, 1, 2, 3]
```

**Why O(n):** half of the nodes are leaves and do nothing, a quarter move at most 1 step, an eighth at most 2, and so on. The sum `n/4·1 + n/8·2 + n/16·3 + ...` stays below `n`.

This also converts a min-heap to a max-heap: the old order gives no useful information, so build from scratch.

→ [02-min_heap_and_max_heap_implementation.cpp](../01-Learning/02-min_heap_and_max_heap_implementation.cpp), [04-convert_min_heap_to_max_heap.cpp](../01-Learning/04-convert_min_heap_to_max_heap.cpp)

---

## 6. Heap Sort

Build a max-heap. Then repeatedly swap the root with the last element of the heap, shrink the heap by one and sift the new root down. The array ends up in increasing order, in place, in **O(n log n)** for every input. It is not stable, and it jumps around in memory, so quick sort is usually faster in practice.

---

## 7. Common Pitfalls

1. **Swapping with the first larger child** instead of the larger one. The smaller child then ends up above the larger one.
2. **Reading the heap array as if it were sorted.** Only index 0 is special.
3. **Building from the front with sift down.** The children are not heaps yet; go from the last parent backwards.
4. **`pop` on a one-element heap.** After `pop_back` there is nothing left to sift.
5. **Only sifting down after removing from the middle.** The moved element may come from another branch and be too good for its new place.
6. **`std::priority_queue` is a max-heap.** A min-heap needs `greater<int>`.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Priority queue using binary heap | All operations on a max-heap | [01/01](../01-Learning/01-priority_queue_using_binary_heap.cpp) |
| Min heap and max heap implementation | Min- and max-heap in one class | [01/02](../01-Learning/02-min_heap_and_max_heap_implementation.cpp) |
| Check array represents min heap | Parent-child check | [01/03](../01-Learning/03-check_array_represents_min_heap.cpp) |
| Convert min heap to max heap | Bottom-up build | [01/04](../01-Learning/04-convert_min_heap_to_max_heap.cpp) |

---

## Cheat Sheet

| Task | Tool | Time |
| --- | --- | --- |
| Best element | index 0 | O(1) |
| Insert / remove the best | sift up / sift down | O(log n) |
| Array → heap | sift down from `n/2 − 1` to `0` | O(n) |
| Search for any other value | scan, no shortcut | O(n) |
