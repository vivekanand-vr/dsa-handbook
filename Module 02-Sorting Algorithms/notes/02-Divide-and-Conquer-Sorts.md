# Divide-and-Conquer Sorts — Merge Sort and Quick Sort

> Both split the array and recurse on the parts. Merge sort splits blindly and does its work when **combining**. Quick sort does its work when **splitting**, and then has nothing to combine.

---

## Table of Contents

1. [Two Ways to Divide](#1-two-ways-to-divide)
2. [Merge Sort](#2-merge-sort)
3. [Why It Is n log n](#3-why-it-is-n-log-n)
4. [Quick Sort and Partitioning](#4-quick-sort-and-partitioning)
5. [Choosing the Pivot](#5-choosing-the-pivot)
6. [Three-Way Partition](#6-three-way-partition)
7. [The Same Ideas Elsewhere](#7-the-same-ideas-elsewhere)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. Two Ways to Divide

| | Merge sort | Quick sort |
| --- | --- | --- |
| Split | in the middle, O(1) | around a pivot, O(n) |
| Combine | merge, O(n) | nothing |
| Depth | always `log n` | `log n` on average, `n` at worst |
| Extra space | O(n) | O(log n) stack on average |
| Stable | yes | no |

---

## 2. Merge Sort

Two sorted runs can be merged in one pass, because the smallest remaining element is always at one of the two fronts.

```cpp
void mergeSort(int arr[], int left, int right) {
    if (left >= right) return;             // 0 or 1 element
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);          // copy both halves, write back the smaller front
}
```

```
left [2, 5, 8]   right [1, 5, 9]
take 1, 2, 5(left), 5(right), 8, 9        <= prefers the left run: stable
```

Two cheap improvements are in the file: use insertion sort below about 10 elements, and skip the merge when `arr[mid] <= arr[mid + 1]`, which makes sorted input O(n).

→ [merge_sort.cpp](../merge_sort.cpp)

---

## 3. Why It Is n log n

Draw the recursion as levels:

```
level 0:   1 range  of n        -> merging costs n
level 1:   2 ranges of n/2      -> n
level 2:   4 ranges of n/4      -> n
...
log n levels                    -> n log n in total
```

For quick sort the same picture holds only if the pivot lands near the middle. If it is always the smallest element, the ranges have sizes `n, n − 1, n − 2, ...` and the sum is O(n²).

---

## 4. Quick Sort and Partitioning

After partitioning, the pivot is in its **final** place, and the two sides never have to look at each other again.

```cpp
int pivot = arr[low], i = low, j = high;
while (i < j) {
    while (i <= high && arr[i] <= pivot) i++;   // first element too big for the left
    while (j >= low && arr[j] > pivot) j--;     // last element too small for the right
    if (i < j) swap(arr[i], arr[j]);
}
swap(arr[low], arr[j]);                         // arr[j] is the last one <= pivot
return j;
```

```
[4, 6, 2, 5, 7, 9, 1, 3]    pivot 4
 swap 6 and 3   ->  [4, 3, 2, 5, 7, 9, 1, 6]
 swap 5 and 1   ->  [4, 3, 2, 1, 7, 9, 5, 6]
 i and j cross  ->  swap pivot with arr[3]
                    [1, 3, 2, 4, 7, 9, 5, 6]
                              ^ final place
```

**Hoare's scheme** stops both pointers on elements equal to the pivot. It returns a *boundary*, not the pivot's place, so the recursion is `(low, j)` and `(j + 1, high)`.

→ [quick_sort.cpp](../quick_sort.cpp)

---

## 5. Choosing the Pivot

| Pivot | Worst case |
| --- | --- |
| First or last element | already sorted input, the most common real case |
| Random element | possible, but no particular input causes it |
| Median of first, middle, last | sorted input becomes the best case |

Whatever the choice, the chosen value has to be moved to **the slot the partition function reads as its pivot**. The partition above reads `arr[low]`, so the file swaps the median there. Leaving it anywhere else would make the extra work useless.

**Stack depth.** Recurse into the smaller side and loop on the larger one. The recursive call then handles at most half of the range, so the stack stays O(log n) even when the time is quadratic.

---

## 6. Three-Way Partition

With many equal values, a two-way partition keeps moving the duplicates through every level. Split into three parts instead:

```
[ < pivot | == pivot | not seen yet | > pivot ]
          lt         i              gt
```

- `arr[i] < pivot`: swap with `lt`, advance both.
- `arr[i] > pivot`: swap with `gt`, move `gt` only. The element that arrived has not been looked at.
- equal: advance `i`.

The middle block is finished, so an array of equal values takes O(n). With pivot 1 on an array of 0, 1 and 2 this *is* the Dutch national flag problem: [sort 0s, 1s and 2s](../../Module%2003-Arrays/02-Medium/02-sort_colors.cpp).

---

## 7. The Same Ideas Elsewhere

| Idea | Used for |
| --- | --- |
| Merge two sorted runs | merge sorted arrays or lists, [Top K and K-Way Merge](../../Module%2011-Heaps/notes/02-Top-K-and-K-Way-Merge.md#3-k-way-merge) §3 |
| Count while merging | [inversion count](../../Module%2003-Arrays/03-Hard/10-inversion_count.cpp): when a right element goes first, every element left in the left run is larger |
| Partition, follow one side | quickselect: the `k`-th smallest in O(n) on average |
| Halve and combine | [Recursion Fundamentals](../../Module%2007-Recursion/notes/01-Recursion-Fundamentals.md#7-halving-the-problem--fast-exponentiation) §7, segment trees |

---

## 8. Common Pitfalls

1. **`<` instead of `<=` in the merge** loses stability.
2. **Forgetting the leftovers.** One run ends first; the rest of the other must still be copied.
3. **`(left + right) / 2`** can overflow; use `left + (right - left) / 2`.
4. **Using Hoare's return value as the pivot's position.** Recursing on `(low, j - 1)` drops an element.
5. **Advancing `i` after a swap with `gt`** in the three-way version. That element is still unchecked.
6. **Partition loops without bounds.** With the first element as pivot, `i` can run past `high` when the pivot is the maximum.

---

## 9. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Merge sort | Plain, and with cut-off and skipped merges | [merge_sort.cpp](../merge_sort.cpp) |
| Quick sort | First-element pivot, Hoare, small-side recursion, three-way | [quick_sort.cpp](../quick_sort.cpp) |

---

## Cheat Sheet

| Need | Choose |
| --- | --- |
| Guaranteed O(n log n), stable | merge sort |
| In place, fast on average | quick sort with a random or median pivot |
| Many duplicates | three-way partition |
| Linked list | merge sort: no random access needed |
| Only the `k`-th element | quickselect, or a heap of size `k` |
