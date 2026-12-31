# Longest Increasing Subsequence — Chains That End at `i`

> "The longest in the first `i` elements" is a bad state, because it does not say which value the next element must beat. **"The longest that ends exactly at `i`"** does. That change of wording solves a whole family of chain problems.

---

## Table of Contents

1. [The O(n²) DP](#1-the-on²-dp)
2. [Printing One Solution](#2-printing-one-solution)
3. [O(n log n) with Binary Search](#3-on-log-n-with-binary-search)
4. [Other Chains](#4-other-chains)
5. [Bitonic Subsequences](#5-bitonic-subsequences)
6. [Counting the Longest](#6-counting-the-longest)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. The O(n²) DP

```cpp
for (int i = 0; i < n; ++i) {
    len[i] = 1;
    for (int j = 0; j < i; ++j)
        if (nums[j] < nums[i]) len[i] = max(len[i], len[j] + 1);
}
// answer: the maximum over all i
```

```
nums  10  9  2  5  3  7  101  18
len    1  1  1  2  2  3    4   4
```

For the largest **sum**, start with `nums[i]` and add `nums[i]` instead of 1.

→ [01-longest_increasing_subsequence.cpp](../06-DP%20on%20LIS/01-longest_increasing_subsequence.cpp), [08-maximum_sum_increasing_subsequence.cpp](../06-DP%20on%20LIS/08-maximum_sum_increasing_subsequence.cpp)

---

## 2. Printing One Solution

Store for each `i` the index it was extended from. Start at the index with the longest chain, follow the links and reverse the result.

→ [02-print_longest_increasing_subsequence.cpp](../06-DP%20on%20LIS/02-print_longest_increasing_subsequence.cpp)

---

## 3. O(n log n) with Binary Search

`tails[L]` = the smallest possible last value of an increasing subsequence of length `L + 1`. A small last value is easier to extend, so nothing else needs to be kept. The array `tails` is always sorted.

```cpp
auto it = lower_bound(tails.begin(), tails.end(), x);
if (it == tails.end()) tails.push_back(x);    // longer than before
else *it = x;                                 // same length, smaller end
```

```
10 -> [10]     9 -> [9]        2 -> [2]          5 -> [2 5]
3  -> [2 3]    7 -> [2 3 7]  101 -> [2 3 7 101]  18 -> [2 3 7 18]
length 4
```

`tails` is **not** a solution in general; only its length is right. For chains that may contain equal values, use `upper_bound`.

→ [03-longest_increasing_subsequence_binary_search.cpp](../06-DP%20on%20LIS/03-longest_increasing_subsequence_binary_search.cpp)

---

## 4. Other Chains

Any relation can take the place of `<`, as long as the elements can be put into an order in which predecessors come first:

| Problem | Sort by | `j` can precede `i` if |
| --- | --- | --- |
| Largest divisible subset | value | `nums[i] % nums[j] == 0` |
| Longest string chain | length | word `i` is word `j` plus one letter |

For divisibility, sorting makes it enough to compare with the last element: if `a` divides `b` and `b` divides `c`, then `a` divides `c`.

→ [04-largest_divisible_subset.cpp](../06-DP%20on%20LIS/04-largest_divisible_subset.cpp), [05-longest_string_chain.cpp](../06-DP%20on%20LIS/05-longest_string_chain.cpp)

---

## 5. Bitonic Subsequences

*First increasing, then decreasing.* Choose the peak `i`. Its left part is the LIS that ends at `i`; its right part is the longest decreasing subsequence that starts at `i`. The peak is in both, so the length is `left[i] + right[i] − 1`.

→ [06-longest_bitonic_subsequence.cpp](../06-DP%20on%20LIS/06-longest_bitonic_subsequence.cpp)

---

## 6. Counting the Longest

Keep `cnt[i]`, the number of longest chains that end at `i`:

- A longer chain through `j`: take over `len[j] + 1` and **replace** the count by `cnt[j]`.
- An equally long one: **add** `cnt[j]`.

At the end, add `cnt[i]` for all `i` with the greatest length. Counting shortest paths in Dijkstra uses the same two rules ([Shortest Paths](../../Module%2015-Graphs/notes/03-Shortest-Paths.md#5-dijkstra-with-a-different-cost) §5).

→ [07-number_of_longest_increasing_subsequences.cpp](../06-DP%20on%20LIS/07-number_of_longest_increasing_subsequences.cpp)

---

## 7. Common Pitfalls

1. **Returning `len[n − 1]`.** The best chain can end anywhere.
2. **Printing `tails`** as the subsequence.
3. **`upper_bound` for a strictly increasing chain.** Equal values would then extend it.
4. **Forgetting to sort** in the divisibility and word problems.
5. **Counting the peak twice** in bitonic sequences.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Longest increasing subsequence | The base DP | [06/01](../06-DP%20on%20LIS/01-longest_increasing_subsequence.cpp) |
| Print longest increasing subsequence | Link to the previous element | [06/02](../06-DP%20on%20LIS/02-print_longest_increasing_subsequence.cpp) |
| Longest increasing subsequence binary search | `tails` + binary search | [06/03](../06-DP%20on%20LIS/03-longest_increasing_subsequence_binary_search.cpp) |
| Largest divisible subset | Divisibility | [06/04](../06-DP%20on%20LIS/04-largest_divisible_subset.cpp) |
| Longest string chain | One letter more | [06/05](../06-DP%20on%20LIS/05-longest_string_chain.cpp) |
| Longest bitonic subsequence | Two directions | [06/06](../06-DP%20on%20LIS/06-longest_bitonic_subsequence.cpp) |
| Number of longest increasing subsequences | Length and count | [06/07](../06-DP%20on%20LIS/07-number_of_longest_increasing_subsequences.cpp) |
| Maximum sum increasing subsequence | Sum | [06/08](../06-DP%20on%20LIS/08-maximum_sum_increasing_subsequence.cpp) |

---

## Cheat Sheet

| Task | Tool | Time |
| --- | --- | --- |
| Length only | `tails` + `lower_bound` | O(n log n) |
| One solution, sum, count | "ends at `i`" | O(n²) |
| Other relations | sort first, then the same DP | O(n²) |
| Up, then down | from both sides, `− 1` | O(n²) |
