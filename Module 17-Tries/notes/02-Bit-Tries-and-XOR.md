# Bit Tries and XOR — Numbers as Paths

> Write every number with the same number of bits and insert it from the **highest** bit down. To maximise `x ^ y`, walk the trie and take the opposite of each bit of `x` whenever that branch exists. One query costs 31 steps instead of a scan over all numbers.

---

## Table of Contents

1. [Why the Highest Bit Decides](#1-why-the-highest-bit-decides)
2. [The Structure](#2-the-structure)
3. [The Greedy Walk](#3-the-greedy-walk)
4. [Offline Queries](#4-offline-queries)
5. [Variations](#5-variations)
6. [Common Pitfalls](#6-common-pitfalls)
7. [Related Problems in This Module](#7-related-problems-in-this-module)

---

## 1. Why the Highest Bit Decides

XOR gives 1 where two bits differ. A 1 at position `i` is worth `2^i`, more than all lower positions together (`2^i − 1`). So a difference at a higher bit is always worth taking, whatever it does to the bits below. That makes the greedy walk correct, and it is also the reason to insert from the top bit down.

---

## 2. The Structure

```cpp
class TrieNode {
 public:
  TrieNode* links[2];        // bit 0 and bit 1
  ...
};

void insert(int x) {
    TrieNode* node = root;
    for (int i = 30; i >= 0; --i) {
        int b = (x >> i) & 1;
        if (!node->containsKey(b)) node->putKey(b, new TrieNode());
        node = node->getKey(b);
    }
}
```

A non-negative `int` has bits 30 to 0, so every path has **31 steps**. No end mark is needed, because all paths have the same length. Leading zeros must be stored too; otherwise the levels would not line up.

---

## 3. The Greedy Walk

```cpp
int maxXor(int x) {
    TrieNode* node = root;
    int best = 0;
    for (int i = 30; i >= 0; --i) {
        int b = (x >> i) & 1;
        if (node->containsKey(1 - b)) {
            best |= 1 << i;                  // the bits differ
            node = node->getKey(1 - b);
        } else {
            node = node->getKey(b);          // must exist: every path is full length
        }
    }
    return best;
}
```

```
numbers 3, 10, 5, 25, 2, 8      x = 5 = 00101  (5 bits shown)
bit 4: want 1, exists (25)   -> 1
bit 3: want 1, exists        -> 1
bit 2: want 0, exists        -> 1
bit 1: want 1, missing       -> 0
bit 0: want 0, missing       -> 0
11100 = 28 = 5 ^ 25
```

For the best pair in an array, insert everything and run the walk for each number: **O(31 · n)** instead of O(n²).

→ [04-maximum_xor_of_two_numbers.cpp](../02-Problems/04-maximum_xor_of_two_numbers.cpp)

---

## 4. Offline Queries

*For each query `(x, m)`: the largest `x ^ y` over all `y <= m`.*

A trie can only grow, and the condition `y <= m` would need numbers to be removed again. So answer the queries **in increasing order of `m`**:

1. Sort the numbers. Sort the query indices by `m`.
2. For each query, insert the numbers `<= m` that are not in the trie yet.
3. If the trie is empty the answer is −1, otherwise run the walk.
4. Store the answer under the **original** index of the query.

Each number is inserted once. The total is O(n log n + q log q + 31 · (n + q)).

The same trick, "sort the queries so the structure only ever grows", appears with disjoint sets in [swim in rising water](../../Module%2015-Graphs/05-MST%20%26%20Disjoint%20Sets/10-swim_in_rising_water.cpp).

→ [05-maximum_xor_with_element_from_array.cpp](../02-Problems/05-maximum_xor_with_element_from_array.cpp)

---

## 5. Variations

| Question | Change |
| --- | --- |
| Maximum XOR of a **subarray** | insert prefix XORs; a subarray is `prefix[r] ^ prefix[l]` ([XOR Properties and Applications](../../Module%2008-Bit%20Manipulation/notes/04-XOR-Properties-and-Applications.md#5-prefix-xor--range-queries-in-o1) §5) |
| **Minimum** XOR with `x` | prefer the same bit; for one array, sorting and comparing neighbours is enough |
| Numbers may be removed | keep a counter in each node and treat a count of 0 as a missing link |
| Count pairs with XOR below `k` | walk along the bits of `k` and add the counters of the skipped branches |

---

## 6. Common Pitfalls

1. **Inserting from the lowest bit.** The greedy choice then decides about the least valuable bit first.
2. **Different path lengths.** Every number needs all 31 bits.
3. **Querying an empty trie.** The `else` branch would follow a null pointer.
4. **Forgetting the original order** of the queries after sorting.
5. **Negative numbers.** Bit 31 is the sign; this layout covers non-negative values only.

---

## 7. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Maximum XOR of two numbers | Insert all, one walk per number | [02/04](../02-Problems/04-maximum_xor_of_two_numbers.cpp) |
| Maximum XOR with element from array | Sort queries by limit, grow the trie | [02/05](../02-Problems/05-maximum_xor_with_element_from_array.cpp) |

---

## Cheat Sheet

| Task | Tool | Time |
| --- | --- | --- |
| Best XOR partner of `x` | opposite-bit walk | O(31) |
| Best pair in an array | one walk per element | O(31 · n) |
| Limit on the partner | sort queries, insert as the limit rises | O((n + q)(31 + log)) |
