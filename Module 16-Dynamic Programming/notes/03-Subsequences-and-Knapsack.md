# Subsequences and Knapsack — Take It or Skip It

> For each element there are two choices, and the state is `(index, what is left of the target)`. Existence, counting, best value and fewest coins are the same table with a different way to combine the two choices.

---

## Table of Contents

1. [The Family](#1-the-family)
2. [Subset Sum](#2-subset-sum)
3. [Partition Problems](#3-partition-problems)
4. [Counting, and Problems in Disguise](#4-counting-and-problems-in-disguise)
5. [0/1 Knapsack](#5-01-knapsack)
6. [Unbounded — the Direction Rule](#6-unbounded--the-direction-rule)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. The Family

| Question | Combine | `dp[0][0]` | Impossible |
| --- | --- | --- | --- |
| Is there a subset with sum `t`? | or | `true` | `false` |
| How many? | `+` | 1 | 0 |
| Fewest elements | `min`, `1 +` | 0 | infinity |
| Best value within a capacity | `max`, `value +` | 0 | not needed |

There are `n · target` states with O(1) work each: **O(n · target)**. That is good when the target is small. It is not polynomial in the input length, since the target can be a huge number.

---

## 2. Subset Sum

```
dp[i][t] = dp[i-1][t]              skip element i
        or dp[i-1][t - a[i]]       take it, if a[i] <= t
```

With one row:

```cpp
dp[0] = true;
for (int x : arr)
    for (int t = k; t >= x; --t)       // high to low
        if (dp[t - x]) dp[t] = true;
```

```
arr = {1, 2, 3}, reachable sums
start  0
1      0 1
2      0 1 2 3
3      0 1 2 3 4 5 6
```

→ [01-subset_sum_equal_to_target.cpp](../03-DP%20on%20Subsequences/01-subset_sum_equal_to_target.cpp)

---

## 3. Partition Problems

- **Two equal halves:** possible only if the total is even; then ask for a subset with sum `total / 2`.
- **Smallest difference:** the last row lists *all* reachable sums `s`. The difference is `total − 2s`; take the reachable `s` nearest to half of the total.

**Meet in the middle.** With negative or very large numbers there is no usable table. If `n` is about 30, split the array into halves, list all `2^(n/2)` sums of each half **grouped by the number of elements used**, sort them, and find the best partner by binary search.

→ [02-partition_equal_subset_sum.cpp](../03-DP%20on%20Subsequences/02-partition_equal_subset_sum.cpp), [03-min_subset_sum_difference.cpp](../03-DP%20on%20Subsequences/03-min_subset_sum_difference.cpp), [03-min_subset_sum_difference_II.cpp](../03-DP%20on%20Subsequences/03-min_subset_sum_difference_II.cpp)

---

## 4. Counting, and Problems in Disguise

Counting replaces "or" by `+`. Zeros need attention: with `a[i] = 0`, taking and skipping are two different subsets with the same sum, so start the inner loop at `t = 0`, and use the empty prefix as the base case.

Two problems become subset counting after a little algebra. Let the parts be `S1 >= S2`, `S1 + S2 = total`:

| Problem | Equation | Count subsets with sum |
| --- | --- | --- |
| Partitions with difference `d` | `S1 − S2 = d` | `(total − d) / 2` |
| Target sum with `+` and `−` | `plus − minus = target` | `(total − target) / 2` for the minus group |

If the numerator is negative or odd, the answer is 0.

→ [04-count_subsets_with_sum_k.cpp](../03-DP%20on%20Subsequences/04-count_subsets_with_sum_k.cpp), [05-count_partitions_with_given_difference.cpp](../03-DP%20on%20Subsequences/05-count_partitions_with_given_difference.cpp), [08-target_sum.cpp](../03-DP%20on%20Subsequences/08-target_sum.cpp)

---

## 5. 0/1 Knapsack

`dp[i][w]` = best value from the first `i` items with capacity `w`:

```
dp[i][w] = max( dp[i-1][w],  value[i] + dp[i-1][w - weight[i]] )
```

Greedy by value per weight fails when items cannot be split. Take capacity 50 and the items (weight, value) = (10, 60), (20, 100), (30, 120). The best ratios are the first two items, together 160, but the last two are worth 220. The DP tries both choices.

→ [06-knapsack_01.cpp](../03-DP%20on%20Subsequences/06-knapsack_01.cpp)

---

## 6. Unbounded — the Direction Rule

If an element may be used again, taking it leaves you **on the same element**: `dp[i][t - x]` in place of `dp[i-1][t - x]`. With one row the only difference is the direction of the inner loop:

| Inner loop | `dp[t − x]` is | Meaning |
| --- | --- | --- |
| high → low | still from the previous row | each element **once** |
| low → high | already updated | element may **repeat** |

```
x = 2, target 4, dp[0] = true
high -> low:  t=4 reads dp[2] = false,  t=2 reads dp[0] = true      -> {0, 2}
low -> high:  t=2 reads dp[0] = true,   t=4 reads dp[2] = true      -> {0, 2, 4}
```

**Combinations or orders?** For coin change II, the coins are the **outer** loop, so each combination is counted once, in the order of the coins. With the amount outside, `1 + 2` and `2 + 1` count separately.

**Rod cutting** is an unbounded knapsack: the piece lengths are the weights, the prices are the values, and the rod length is the capacity.

→ [07-coin_change.cpp](../03-DP%20on%20Subsequences/07-coin_change.cpp), [09-coin_change_II.cpp](../03-DP%20on%20Subsequences/09-coin_change_II.cpp), [10-unbounded_knapsack.cpp](../03-DP%20on%20Subsequences/10-unbounded_knapsack.cpp), [11-rod_cutting.cpp](../03-DP%20on%20Subsequences/11-rod_cutting.cpp)

---

## 7. Common Pitfalls

1. **The wrong direction** in the one-row version. It is the most frequent bug here.
2. **Zeros when counting.** A base case like "`t == 0` returns 1" stops too early.
3. **Greedy coins.** Coins {1, 3, 4}, amount 6: greedy gives 4 + 1 + 1, the best is 3 + 3.
4. **`INT_MAX + 1`** in coin change.
5. **Negative numbers.** The sum can no longer be an index; shift it or use a map.
6. **Parity.** Check `(total − d) % 2` before dividing.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Subset sum equal to target | Existence | [03/01](../03-DP%20on%20Subsequences/01-subset_sum_equal_to_target.cpp) |
| Partition equal subset sum | Half of the total | [03/02](../03-DP%20on%20Subsequences/02-partition_equal_subset_sum.cpp) |
| Min subset sum difference | All reachable sums | [03/03](../03-DP%20on%20Subsequences/03-min_subset_sum_difference.cpp) |
| Min subset sum difference II | Halves, sorted sums | [03/03](../03-DP%20on%20Subsequences/03-min_subset_sum_difference_II.cpp) |
| Count subsets with sum K | Counting | [03/04](../03-DP%20on%20Subsequences/04-count_subsets_with_sum_k.cpp) |
| Count partitions with given difference | `(total − d) / 2` | [03/05](../03-DP%20on%20Subsequences/05-count_partitions_with_given_difference.cpp) |
| 0/1 knapsack | Each item once | [03/06](../03-DP%20on%20Subsequences/06-knapsack_01.cpp) |
| Coin change | Fewest coins | [03/07](../03-DP%20on%20Subsequences/07-coin_change.cpp) |
| Target sum | `(total − target) / 2` | [03/08](../03-DP%20on%20Subsequences/08-target_sum.cpp) |
| Coin change II | Combinations | [03/09](../03-DP%20on%20Subsequences/09-coin_change_II.cpp) |
| Unbounded knapsack | Items repeat | [03/10](../03-DP%20on%20Subsequences/10-unbounded_knapsack.cpp) |
| Rod cutting | Lengths as weights | [03/11](../03-DP%20on%20Subsequences/11-rod_cutting.cpp) |

---

## Cheat Sheet

| Problem | One-row update | Inner loop |
| --- | --- | --- |
| Subset sum | `dp[t] = dp[t] or dp[t − x]` | high → low |
| Count subsets | `dp[t] += dp[t − x]` | high → low |
| 0/1 knapsack | `dp[w] = max(dp[w], v + dp[w − wt])` | high → low |
| Coin change | `dp[t] = min(dp[t], 1 + dp[t − x])` | low → high |
| Coin change II | `dp[t] += dp[t − x]` | low → high |
| Unbounded knapsack | `dp[w] = max(dp[w], v + dp[w − wt])` | low → high |
