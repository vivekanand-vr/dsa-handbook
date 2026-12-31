# Simple Sorts — Bubble, Selection and Insertion

> All three keep a sorted part and an unsorted part and move one element per round. They cost **O(n²)**, but insertion sort is close to linear on nearly sorted input, which is why fast library sorts switch to it for small ranges.

---

## Table of Contents

1. [Three Invariants](#1-three-invariants)
2. [Bubble Sort](#2-bubble-sort)
3. [Selection Sort](#3-selection-sort)
4. [Insertion Sort](#4-insertion-sort)
5. [Stability](#5-stability)
6. [Recursive Forms](#6-recursive-forms)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. Three Invariants

| Sort | After round `i` | Are those elements final? |
| --- | --- | --- |
| Bubble | the largest `i` elements stand at the end | yes |
| Selection | the smallest `i` elements stand at the front | yes |
| Insertion | the first `i + 1` elements are sorted **among themselves** | no, a later small element still moves them |

---

## 2. Bubble Sort

Compare neighbours and swap them when they are out of order. One pass carries the maximum to the end.

```cpp
for (int i = 0; i < n - 1; i++) {
    bool swapped = false;
    for (int j = 0; j < n - i - 1; j++) {      // the last i are final
        if (arr[j] > arr[j + 1]) {
            swap(arr[j], arr[j + 1]);
            swapped = true;
        }
    }
    if (!swapped) break;                       // already sorted
}
```

```
[5, 1, 4, 2]
pass 1:  1 5 4 2 -> 1 4 5 2 -> 1 4 2 5
pass 2:  1 4 2 5 -> 1 2 4 5
pass 3:  no swap -> stop
```

The `swapped` flag gives the best case **O(n)**. Each swap removes exactly one inversion (a pair in the wrong order), so the number of swaps equals the number of inversions.

→ [bubble_sort.cpp](../bubble_sort.cpp)

---

## 3. Selection Sort

Find the minimum of the unsorted part and swap it to the front of that part.

```cpp
for (int i = 0; i < n - 1; i++) {
    int minIndex = i;
    for (int j = i + 1; j < n; j++)
        if (arr[j] < arr[minIndex]) minIndex = j;
    if (minIndex != i) swap(arr[i], arr[minIndex]);
}
```

It always makes `n(n − 1) / 2` comparisons, sorted or not, but at most **n − 1 swaps**.

**Two-sided version.** One scan finds minimum and maximum, and both go to their ends. There is a trap: if the maximum stood at `left`, the first swap has just moved it to `minIndex`, so `maxIndex` must be updated before the second swap.

→ [selection_sort.cpp](../selection_sort.cpp)

---

## 4. Insertion Sort

Take the next element, shift every larger one a step to the right, and put it into the gap.

```cpp
for (int i = 1; i < n; i++) {
    int key = arr[i], j = i - 1;
    while (j >= 0 && arr[j] > key) {   // strictly greater: equal ones stay in order
        arr[j + 1] = arr[j];
        j--;
    }
    arr[j + 1] = key;
}
```

```
[7, 3, 5, 2]
key 3:  [3, 7, 5, 2]
key 5:  [3, 5, 7, 2]
key 2:  [2, 3, 5, 7]
```

The running time is **O(n + inversions)**. If no element is more than `k` places from its position, that is O(n·k).

**Binary insertion** finds the slot in O(log n) comparisons, but the shifts still cost O(n), so the total stays O(n²). It helps only when comparisons are much more expensive than moves.

→ [insertion_sort.cpp](../insertion_sort.cpp)

---

## 5. Stability

A sort is **stable** when equal elements keep their original order. It matters when sorting records by one key after another.

| Sort | Stable | Why |
| --- | --- | --- |
| Bubble | yes | equal neighbours are never swapped |
| Insertion | yes | the shift stops at an equal element |
| Selection | no | the long swap can jump over an equal element |

```
selection sort on [2a, 2b, 1]:  swap 2a with 1  ->  [1, 2b, 2a]     order of the 2s is lost
```

---

## 6. Recursive Forms

Each loop round becomes one call:

- **Bubble:** do one pass, then recurse on `n − 1` elements (work *before* the call).
- **Insertion:** sort the first `n − 1`, then insert the last (work *after* the call).
- **Selection:** place index `i`, then recurse from `i + 1`.

They are good practice, but they add O(n) stack for no gain. See [Recursion Basics](../../Module%2001-DSA%20Fundamentals/notes/03-Recursion-Basics.md#3-work-before-the-call-or-after-it) §3.

---

## 7. Common Pitfalls

1. **Inner bound `j < n - i`** in bubble sort reads `arr[j + 1]` past the end. It is `n - i - 1`.
2. **`>=` instead of `>`** makes bubble and insertion sort unstable, and slower on equal values.
3. **Testing `arr[j] > key && j >= 0`** reads `arr[-1]`. The index check comes first.
4. **Expecting an early exit from selection sort.** It cannot know that the array is sorted.
5. **Calling binary insertion sort O(n log n).** Only the comparisons are; the shifts are not.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Bubble sort | Plain, early exit, recursive | [bubble_sort.cpp](../bubble_sort.cpp) |
| Selection sort | Plain, two-sided, recursive | [selection_sort.cpp](../selection_sort.cpp) |
| Insertion sort | Plain, binary, recursive | [insertion_sort.cpp](../insertion_sort.cpp) |

---

## Cheat Sheet

| Sort | Best | Worst | Swaps / moves | Stable |
| --- | --- | --- | --- | --- |
| Bubble (with flag) | O(n) | O(n²) | one per inversion | yes |
| Selection | O(n²) | O(n²) | at most `n − 1` swaps | no |
| Insertion | O(n) | O(n²) | one shift per inversion | yes |
