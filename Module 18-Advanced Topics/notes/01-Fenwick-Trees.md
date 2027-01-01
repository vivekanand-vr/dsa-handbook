# Fenwick Trees — Prefix Sums That Can Change

> Prefix sums answer in O(1) but break on every update. A Fenwick tree (binary indexed tree) stores sums of blocks whose length is the lowest set bit of their end position. Every prefix is a few blocks, and every element lies in a few blocks, so reading and updating both cost **O(log n)**.

---

## Table of Contents

1. [When You Need It](#1-when-you-need-it)
2. [Blocks and the Lowest Set Bit](#2-blocks-and-the-lowest-set-bit)
3. [The Template](#3-the-template)
4. [Counting by Value](#4-counting-by-value)
5. [Variations](#5-variations)
6. [Common Pitfalls](#6-common-pitfalls)
7. [Related Problems in This Module](#7-related-problems-in-this-module)

---

## 1. When You Need It

| Structure | Sum of a range | Change one element |
| --- | --- | --- |
| Plain array | O(n) | O(1) |
| Prefix sums | O(1) | O(n) |
| Fenwick tree | O(log n) | O(log n) |

If nothing changes between the questions, prefix sums are simpler and faster. The tree pays off when updates and questions are mixed.

---

## 2. Blocks and the Lowest Set Bit

Positions count from 1. `tree[i]` holds the sum of the `i & -i` elements that **end** at `i`.

```
i        binary   i & -i   covers
1        0001     1        1..1
2        0010     2        1..2
3        0011     1        3..3
4        0100     4        1..4
5        0101     1        5..5
6        0110     2        5..6
7        0111     1        7..7
8        1000     8        1..8
```

- **Reading a prefix** removes the lowest set bit again and again: 7 → 6 → 4 → 0, which are the blocks 7..7, 5..6 and 1..4.
- **Updating** adds the lowest set bit: 3 → 4 → 8, which are exactly the blocks that contain position 3.

A number up to n has at most log2(n) + 1 bits, and that bounds both walks.

---

## 3. The Template

```cpp
void add(int i, int delta) {
    while (i < (int)tree.size()) {
        tree[i] += delta;
        i += i & -i;
    }
}

int prefix(int i) {
    int sum = 0;
    while (i > 0) {
        sum += tree[i];
        i -= i & -i;
    }
    return sum;
}

// sum of positions l .. r, counted from 1
prefix(r) - prefix(l - 1)
```

To **set** a value, add the difference between new and old. The tree does not know the old value, so keep the array next to it.

→ [01-range_sum_query_mutable.cpp](../01-Fenwick%20Tree/01-range_sum_query_mutable.cpp)

---

## 4. Counting by Value

*For each element: how many elements to its right are smaller?*

Use the **values** as positions. `tree` then counts how often each value was seen, and "how many are smaller than x" is a prefix sum up to x − 1. Walk through the array in the direction that makes "already seen" mean what the question asks.

If values are large or negative, replace each one by its rank among the sorted different values (**coordinate compression**). Only the order matters, so the answer does not change.

→ [02-count_of_smaller_numbers_after_self.cpp](../01-Fenwick%20Tree/02-count_of_smaller_numbers_after_self.cpp)

The same idea counts inversions. [Inversion Count](../../Module%2003-Arrays/03-Hard/10-inversion_count.cpp) does it with merge sort.

---

## 5. Variations

| Question | Change |
| --- | --- |
| Add to a range, read one element | store differences: `add(l, v)`, `add(r + 1, -v)`; the element is a prefix sum |
| Two dimensions | a loop inside the loop, O(log² n) per operation |
| The k-th smallest of a changing set | walk down the powers of two instead of a binary search over `prefix` |
| XOR of a range | replace `+` and `-` by `^` |
| Minimum or maximum of a range | not possible in general, use a [segment tree](02-Segment-Trees.md) |

---

## 6. Common Pitfalls

1. **Position 0.** `0 & -0` is 0, so an update at 0 never ends. Shift everything by one.
2. **Adding the new value instead of the difference.**
3. **Overflow.** Sums of 200,000 large values need `long long`.
4. **Counting equal values.** "Smaller" stops at `rank - 1`, "smaller or equal" at `rank`.

---

## 7. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Range sum with updates | Blocks of the lowest set bit | [01/01](../01-Fenwick%20Tree/01-range_sum_query_mutable.cpp) |
| Count of smaller numbers after self | Count by rank, from the right | [01/02](../01-Fenwick%20Tree/02-count_of_smaller_numbers_after_self.cpp) |

---

## Cheat Sheet

| Task | Code | Time |
| --- | --- | --- |
| Lowest set bit | `i & -i` | O(1) |
| Update | `i += i & -i` while `i <= n` | O(log n) |
| Prefix | `i -= i & -i` while `i > 0` | O(log n) |
| Range | `prefix(r) - prefix(l - 1)` | O(log n) |
