# Advanced Topics — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 18-Advanced Topics](../). These topics appear in programming contests and rarely in interviews. Start them when the other modules feel familiar.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Fenwick Trees](01-Fenwick-Trees.md) | sums that change, the lowest set bit, counting by value, coordinate compression |
| 02 | [Segment Trees](02-Segment-Trees.md) | range minimum and sum, lazy propagation, the loop version, DP with a range maximum |
| 03 | [String Hashing](03-String-Hashing.md) | rolling hash, prefix hashes, collisions, search on the length |
| 04 | [Modular Arithmetic](04-Modular-Arithmetic.md) | fast powers, Fermat, inverses, binomial coefficients, counting by multiplying |
| 05 | [Binary Lifting](05-Binary-Lifting.md) | jump tables, k-th ancestor, LCA, distances in a tree |

---

## Which technique for which problem?

```
Questions about RANGES of an array that changes?
|
+-- sums, one element changes at a time       -> Fenwick tree               [01]
+-- how many seen values are smaller          -> Fenwick tree over ranks    [01]
+-- minimum or maximum                        -> segment tree               [02]
+-- a whole range changes at once             -> segment tree, lazy notes   [02]
+-- DP step is the best of a range of states  -> segment tree over states   [02]

Questions about SUBSTRINGS?
|
+-- which windows of one length repeat        -> rolling hash and a map     [03]
+-- the longest part that repeats             -> search length, hash        [03]
+-- compare many pairs of substrings          -> prefix hashes              [03]

How MANY ways, modulo a prime?
|
+-- choose b of a, large numbers              -> factorials and inverses    [04]
+-- two independent orders are mixed          -> binomial times both sides  [04]
+-- an exponent that is itself a power        -> reduce it modulo p - 1     [04]

MANY questions about one TREE?
|
+-- the node k steps up                       -> jump table                 [05]
+-- where do two nodes meet                   -> lift both, LCA             [05]
+-- how far apart are two nodes               -> depths and LCA             [05]
```

---

## Technique index by problem

### 01-Fenwick Tree

| Problem | Technique |
| --- | --- |
| [01 Range sum query mutable](../01-Fenwick%20Tree/01-range_sum_query_mutable.cpp) | Blocks of the lowest set bit — [Fenwick Trees](01-Fenwick-Trees.md#3-the-template) §3 |
| [02 Count of smaller numbers after self](../01-Fenwick%20Tree/02-count_of_smaller_numbers_after_self.cpp) | Count by rank, from the right — [Fenwick Trees](01-Fenwick-Trees.md#4-counting-by-value) §4 |

### 02-Segment Tree

| Problem | Technique |
| --- | --- |
| [01 Dynamic range minimum queries](../02-Segment%20Tree/01-dynamic_range_minimum_queries.cpp) | Outside, inside, partly — [Segment Trees](02-Segment-Trees.md#2-query-and-update) §2 |
| [02 Range add and range sum](../02-Segment%20Tree/02-range_add_and_range_sum.cpp) | Lazy notes — [Segment Trees](02-Segment-Trees.md#3-lazy-propagation) §3 |
| [03 Longest increasing subsequence II](../02-Segment%20Tree/03-longest_increasing_subsequence_II.cpp) | DP over values, range maximum — [Segment Trees](02-Segment-Trees.md#5-dp-with-a-range-maximum) §5 |

### 03-String Hashing

| Problem | Technique |
| --- | --- |
| [01 Repeated DNA sequences](../03-String%20Hashing/01-repeated_dna_sequences.cpp) | Window as an exact number — [String Hashing](03-String-Hashing.md#1-a-string-as-a-number) §1 |
| [02 Longest duplicate substring](../03-String%20Hashing/02-longest_duplicate_substring.cpp) | Search on the length, rolling hash — [String Hashing](03-String-Hashing.md#5-binary-search-on-the-length) §5 |

### 04-Modular Arithmetic

| Problem | Technique |
| --- | --- |
| [01 Exponentiation II](../04-Modular%20Arithmetic/01-exponentiation_II.cpp) | Exponent modulo p − 1 — [Modular Arithmetic](04-Modular-Arithmetic.md#2-fast-powers) §2 |
| [02 Binomial coefficients](../04-Modular%20Arithmetic/02-binomial_coefficients.cpp) | Factorials and inverses — [Modular Arithmetic](04-Modular-Arithmetic.md#4-binomial-coefficients) §4 |
| [03 Number of ways to reorder array to get same BST](../04-Modular%20Arithmetic/03-number_of_ways_to_reorder_array_to_get_same_bst.cpp) | Mixing two orders — [Modular Arithmetic](04-Modular-Arithmetic.md#5-counting-by-multiplying) §5 |

### 05-Binary Lifting

| Problem | Technique |
| --- | --- |
| [01 Kth ancestor of a tree node](../05-Binary%20Lifting/01-kth_ancestor_of_a_tree_node.cpp) | One jump per set bit — [Binary Lifting](05-Binary-Lifting.md#2-the-k-th-ancestor) §2 |
| [02 Company queries II](../05-Binary%20Lifting/02-company_queries_II.cpp) | LCA — [Binary Lifting](05-Binary-Lifting.md#3-lowest-common-ancestor) §3 |
| [03 Distance queries](../05-Binary%20Lifting/03-distance_queries.cpp) | Depths minus twice the LCA — [Binary Lifting](05-Binary-Lifting.md#4-distances) §4 |

---

## The one idea behind most of this module

**Prepare pieces whose sizes are powers of two.** Fenwick blocks, segments and jumps all work this way: log n sizes are enough to put together any range or any distance, and few pieces have to change when one element does.
