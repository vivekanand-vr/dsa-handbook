# Segment Trees — Any Range from a Few Pieces

> Cut the array in half again and again, and store one value per piece. Every range is made of at most about 2 log n pieces, and every element lies in log n + 1 pieces. Works for everything that can be **joined**: sum, minimum, maximum, gcd. With lazy notes, whole ranges can be changed as well.

---

## Table of Contents

1. [The Tree](#1-the-tree)
2. [Query and Update](#2-query-and-update)
3. [Lazy Propagation](#3-lazy-propagation)
4. [The Version Without Recursion](#4-the-version-without-recursion)
5. [DP with a Range Maximum](#5-dp-with-a-range-maximum)
6. [Which Structure for Which Range Question](#6-which-structure-for-which-range-question)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. The Tree

The root covers the whole array, its children the two halves, the leaves single elements. Node `i` has the children `2i` and `2i + 1`, so no pointers are needed. An array of `4 * n` is always large enough.

```
arr = 5 2 6 3, minimum

            [0..3] 2
          /          \
     [0..1] 2       [2..3] 3
     /     \        /     \
   [0] 5  [1] 2   [2] 6  [3] 3
```

A node needs two things: a **join** (how do two halves give the whole?) and a **neutral value** for pieces outside the range.

| Question | Join | Neutral value |
| --- | --- | --- |
| Sum | `a + b` | 0 |
| Minimum | `min(a, b)` | infinity |
| Maximum | `max(a, b)` | −infinity |
| gcd | `gcd(a, b)` | 0 |

---

## 2. Query and Update

A query meets three kinds of nodes:

```cpp
int query(int node, int lo, int hi, int a, int b) {
    if (b < lo || hi < a) return INT_MAX;       // outside
    if (a <= lo && hi <= b) return tree[node];  // inside: stop here
    int mid = (lo + hi) / 2;                    // partly: ask both
    return min(query(2 * node, lo, mid, a, b),
               query(2 * node + 1, mid + 1, hi, a, b));
}
```

On each level at most two nodes are only **partly** inside, one at each end of the range. That is why the whole query is O(log n), although it branches.

An update goes down to one leaf and recomputes the join on the way back.

→ [01-dynamic_range_minimum_queries.cpp](../02-Segment%20Tree/01-dynamic_range_minimum_queries.cpp)

---

## 3. Lazy Propagation

*Add v to all elements from p to q.*

Going down to every leaf would be O(n). Instead, stop at nodes completely inside the range, correct their value, and leave a **note** for the children:

```cpp
void apply(int node, int lo, int hi, long long v) {
    tree[node] += v * (hi - lo + 1);   // the value is right at once
    lazy[node] += v;                   // the children do not know yet
}
```

Before any function goes below a node, it delivers the note to both children (`push`) and clears it. So nobody ever reads a value that misses a note from above.

Two questions decide whether an operation can be lazy:

1. Can the stored value be corrected **without** looking at the elements? Adding v to a sum: yes, it grows by v × length. For a minimum it grows by v.
2. Can two waiting notes be **combined** into one? Two additions: add them. "Set to x" replaces whatever was waiting.

→ [02-range_add_and_range_sum.cpp](../02-Segment%20Tree/02-range_add_and_range_sum.cpp)

---

## 4. The Version Without Recursion

If ranges are only read and single elements only written, a loop from the leaves up is enough. The leaves lie at `size .. 2 * size - 1`, the parent of `i` is `i / 2`. The range is `[l, r)`, without the right end:

```cpp
for (l += size, r += size; l < r; l /= 2, r /= 2) {
    if (l % 2 == 1) best = max(best, tree[l++]);   // right child: take it alone
    if (r % 2 == 1) best = max(best, tree[--r]);   // the piece before r is a left child
}
```

It is shorter and faster than the recursive one. For lazy notes the recursive version is easier to get right.

---

## 5. DP with a Range Maximum

Many DP recurrences look like "1 + the best over a range of earlier states". Put the states into a segment tree and each step costs O(log n) instead of O(n).

*Longest increasing subsequence in which neighbours differ by at most k:* store for each **value** the best length that ends with it, and ask for the maximum over the values `x - k .. x - 1`.

→ [03-longest_increasing_subsequence_II.cpp](../02-Segment%20Tree/03-longest_increasing_subsequence_II.cpp)

---

## 6. Which Structure for Which Range Question

| Situation | Structure |
| --- | --- |
| Sums, nothing changes | prefix sums |
| Sums, single elements change | [Fenwick tree](01-Fenwick-Trees.md) |
| Minimum or maximum, nothing changes | sparse table, O(1) per question |
| Minimum or maximum, single elements change | segment tree |
| Whole ranges change | segment tree with lazy notes |
| The range is a window that only moves right | [monotonic deque](../../Module%2009-Stacks%20%26%20Queues/notes/05-Monotonic-Deque.md) |

Take the simplest one that fits. A segment tree solves every row of this table, but it is the longest to write.

---

## 7. Common Pitfalls

1. **Too little memory.** `2 * n` is not enough for the recursive version unless n is a power of two.
2. **Forgetting `push`** in one of the two functions. Both need it before going down.
3. **Wrong neutral value.** 0 as the answer for "outside" breaks a minimum.
4. **Not recomputing** the node after the children changed.
5. **Overflow** in `v * (hi - lo + 1)`. Use `long long`.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Dynamic range minimum queries | Outside, inside, partly | [02/01](../02-Segment%20Tree/01-dynamic_range_minimum_queries.cpp) |
| Range add and range sum | Lazy notes | [02/02](../02-Segment%20Tree/02-range_add_and_range_sum.cpp) |
| Longest increasing subsequence II | DP over values, range maximum | [02/03](../02-Segment%20Tree/03-longest_increasing_subsequence_II.cpp) |

---

## Cheat Sheet

| Task | Time |
| --- | --- |
| Build | O(n) |
| Query | O(log n) |
| Change one element | O(log n) |
| Change a range, with lazy notes | O(log n) |
