# Dynamic Programming — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 16-Dynamic Programming](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [DP Fundamentals](01-DP-Fundamentals.md) | state, choice, base case; recursion → memo → table → less space; choosing the loop order |
| 02 | [Linear and Grid DP](02-Linear-and-Grid-DP.md) | stairs, robber, weighted jobs, paths in a grid, two walkers, largest squares and rectangles |
| 03 | [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md) | take or skip, subset sums, 0/1 vs unbounded, the direction of the inner loop, target sum |
| 04 | [String DP](04-String-DP.md) | LCS and its relatives, printing the answer, palindromes, edit distance, wildcards |
| 05 | [Stock Trading](05-Stock-Trading.md) | the state (day, holding, transactions left), cooldown, fee |
| 06 | [Longest Increasing Subsequence](06-Longest-Increasing-Subsequence.md) | "ends at `i`", printing and counting, the `O(n log n)` version, chains, bitonic |
| 07 | [Partition DP](07-Partition-DP.md) | intervals and the last operation, burst balloons, front partition, egg drop |

---

## Which technique for which problem?

```
ONE sequence, decide element by element?
|
+-- only the last one or two results matter    -> linear DP                 [02]
+-- choose a subset with a target or capacity  -> take / skip               [03]
|     +-- each element once                    -> inner loop high to low
|     +-- elements may repeat                  -> inner loop low to high
+-- longest / best chain in order              -> "best that ends at i"     [06]
+-- cut into consecutive parts                 -> choose the first part     [07]
+-- buy and sell with rules                    -> state machine             [05]

TWO strings?
|
+-- common part, insertions, deletions         -> compare last characters   [04]
+-- pattern with wildcards                     -> prefixes match or not     [04]
+-- one string, palindromes                    -> LCS with its reverse      [04]

A GRID?
|
+-- paths that move down / right               -> from above and the left   [02]
+-- two walkers                                -> move them together        [02]
+-- largest square / rectangle of ones         -> by bottom-right corner    [02]

The order of OPERATIONS is free?
|
+-- merge, multiply, cut, burst                -> interval, split at k      [07]
```

---

## Technique index by problem

### 01-1D DP

| Problem | Technique |
| --- | --- |
| [01 Climbing stairs](../01-1D%20DP/01-climbing_stairs.cpp) | Last step was 1 or 2 — [DP Fundamentals](01-DP-Fundamentals.md#2-step-one--the-recursion) §2 |
| [02 Frog jump](../01-1D%20DP/02-frog_jump.cpp) | Cheaper of the last two positions — [Linear and Grid DP](02-Linear-and-Grid-DP.md#1-frog-jumps) §1 |
| [03 Frog jump K distances](../01-1D%20DP/03-frog_jump_k_distances.cpp) | Cheapest of the last `k` positions — [Linear and Grid DP](02-Linear-and-Grid-DP.md#1-frog-jumps) §1 |
| [04 House robber](../01-1D%20DP/04-house_robber.cpp) | Pick or skip, two variables — [Linear and Grid DP](02-Linear-and-Grid-DP.md#2-house-robber--pick-or-skip) §2 |
| [05 House robber II](../01-1D%20DP/05-house_robber_II.cpp) | Two lines: without the first, without the last — [Linear and Grid DP](02-Linear-and-Grid-DP.md#2-house-robber--pick-or-skip) §2 |
| [06 Maximum profit in job scheduling](../01-1D%20DP/06-maximum_profit_in_job_scheduling.cpp) | Take or skip, binary search for the next job — [Linear and Grid DP](02-Linear-and-Grid-DP.md#3-weighted-jobs) §3 |

### 02-2D DP and Grids

| Problem | Technique |
| --- | --- |
| [01 Ninja's training](../02-2D%20DP%20and%20Grids/01-ninjas_training.cpp) | State: day and last activity — [Linear and Grid DP](02-Linear-and-Grid-DP.md#4-when-the-last-choice-matters) §4 |
| [02 Unique paths](../02-2D%20DP%20and%20Grids/02-unique_paths.cpp) | From above plus from the left — [Linear and Grid DP](02-Linear-and-Grid-DP.md#5-paths-in-a-grid) §5 |
| [03 Unique paths II](../02-2D%20DP%20and%20Grids/03-unique_paths_II.cpp) | Obstacles have 0 ways — [Linear and Grid DP](02-Linear-and-Grid-DP.md#5-paths-in-a-grid) §5 |
| [04 Minimum path sum](../02-2D%20DP%20and%20Grids/04-minimum_path_sum.cpp) | Cheaper way in, plus the cell — [Linear and Grid DP](02-Linear-and-Grid-DP.md#5-paths-in-a-grid) §5 |
| [05 Triangle](../02-2D%20DP%20and%20Grids/05-triangle.cpp) | From the bottom row upwards — [Linear and Grid DP](02-Linear-and-Grid-DP.md#5-paths-in-a-grid) §5 |
| [06 Minimum falling path sum](../02-2D%20DP%20and%20Grids/06-minimum_falling_path_sum.cpp) | Best of three cells above — [Linear and Grid DP](02-Linear-and-Grid-DP.md#5-paths-in-a-grid) §5 |
| [07 Ninja and his friends](../02-2D%20DP%20and%20Grids/07-ninja_and_his_friends.cpp) | Row and two columns — [Linear and Grid DP](02-Linear-and-Grid-DP.md#6-two-walkers-at-once) §6 |

### 03-DP on Subsequences

| Problem | Technique |
| --- | --- |
| [01 Subset sum equal to target](../03-DP%20on%20Subsequences/01-subset_sum_equal_to_target.cpp) | Take or skip, "or" — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#2-subset-sum) §2 |
| [02 Partition equal subset sum](../03-DP%20on%20Subsequences/02-partition_equal_subset_sum.cpp) | Subset with half of the total — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#3-partition-problems) §3 |
| [03 Min subset sum difference](../03-DP%20on%20Subsequences/03-min_subset_sum_difference.cpp) | All reachable sums, nearest to half — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#3-partition-problems) §3 |
| [03 Min subset sum difference II](../03-DP%20on%20Subsequences/03-min_subset_sum_difference_II.cpp) | Meet in the middle — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#3-partition-problems) §3 |
| [04 Count subsets with sum K](../03-DP%20on%20Subsequences/04-count_subsets_with_sum_k.cpp) | Take or skip, "plus" — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#4-counting-and-problems-in-disguise) §4 |
| [05 Count partitions with given difference](../03-DP%20on%20Subsequences/05-count_partitions_with_given_difference.cpp) | Difference turned into a sum — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#4-counting-and-problems-in-disguise) §4 |
| [06 0/1 knapsack](../03-DP%20on%20Subsequences/06-knapsack_01.cpp) | Best value for a capacity — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#5-01-knapsack) §5 |
| [07 Coin change](../03-DP%20on%20Subsequences/07-coin_change.cpp) | Fewest coins, coins repeat — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#6-unbounded--the-direction-rule) §6 |
| [08 Target sum](../03-DP%20on%20Subsequences/08-target_sum.cpp) | Signs turned into a subset — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#4-counting-and-problems-in-disguise) §4 |
| [09 Coin change II](../03-DP%20on%20Subsequences/09-coin_change_II.cpp) | Number of combinations — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#6-unbounded--the-direction-rule) §6 |
| [10 Unbounded knapsack](../03-DP%20on%20Subsequences/10-unbounded_knapsack.cpp) | Best value, items repeat — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#6-unbounded--the-direction-rule) §6 |
| [11 Rod cutting](../03-DP%20on%20Subsequences/11-rod_cutting.cpp) | Lengths as weights — [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#6-unbounded--the-direction-rule) §6 |

### 04-DP on Strings

| Problem | Technique |
| --- | --- |
| [01 Longest common subsequence](../04-DP%20on%20Strings/01-longest_common_subsequence.cpp) | Compare the last characters — [String DP](04-String-DP.md#1-longest-common-subsequence) §1 |
| [02 Print longest common subsequence](../04-DP%20on%20Strings/02-print_longest_common_subsequence.cpp) | Walk back through the table — [String DP](04-String-DP.md#2-printing-the-answer) §2 |
| [03 Longest common substring](../04-DP%20on%20Strings/03-longest_common_substring.cpp) | Common run that ends here — [String DP](04-String-DP.md#3-common-substring) §3 |
| [04 Longest palindromic subsequence](../04-DP%20on%20Strings/04-longest_palindromic_subsequence.cpp) | LCS with the reverse — [String DP](04-String-DP.md#4-palindromes) §4 |
| [05 Min insertions to make palindrome](../04-DP%20on%20Strings/05-min_insertions_to_make_palindrome.cpp) | `n` − longest palindromic subsequence — [String DP](04-String-DP.md#4-palindromes) §4 |
| [06 Min insertions deletions to convert](../04-DP%20on%20Strings/06-min_insertions_deletions_to_convert.cpp) | `n + m − 2 · LCS` — [String DP](04-String-DP.md#5-turning-one-string-into-the-other) §5 |
| [07 Shortest common supersequence](../04-DP%20on%20Strings/07-shortest_common_supersequence.cpp) | Write the LCS once — [String DP](04-String-DP.md#5-turning-one-string-into-the-other) §5 |
| [08 Distinct subsequences](../04-DP%20on%20Strings/08-distinct_subsequences.cpp) | Use the character or not — [String DP](04-String-DP.md#6-distinct-subsequences) §6 |
| [09 Edit distance](../04-DP%20on%20Strings/09-edit_distance.cpp) | Insert, delete, replace — [String DP](04-String-DP.md#7-edit-distance) §7 |
| [10 Wildcard matching](../04-DP%20on%20Strings/10-wildcard_matching.cpp) | The star eats nothing or one more — [String DP](04-String-DP.md#8-wildcard-matching) §8 |

### 05-DP on Stocks

| Problem | Technique |
| --- | --- |
| [01 Best time to buy and sell stock](../05-DP%20on%20Stocks/01-best_time_to_buy_and_sell_stock.cpp) | Cheapest day so far — [Stock Trading](05-Stock-Trading.md#1-one-transaction) §1 |
| [02 Best time to buy and sell stock II](../05-DP%20on%20Stocks/02-best_time_to_buy_and_sell_stock_II.cpp) | Day and holding — [Stock Trading](05-Stock-Trading.md#2-the-state-machine) §2 |
| [03 Best time to buy and sell stock III](../05-DP%20on%20Stocks/03-best_time_to_buy_and_sell_stock_III.cpp) | Two transactions — [Stock Trading](05-Stock-Trading.md#3-a-limited-number-of-transactions) §3 |
| [04 Best time to buy and sell stock IV](../05-DP%20on%20Stocks/04-best_time_to_buy_and_sell_stock_IV.cpp) | `k` transactions — [Stock Trading](05-Stock-Trading.md#3-a-limited-number-of-transactions) §3 |
| [05 Best time to buy and sell stock with cooldown](../05-DP%20on%20Stocks/05-best_time_to_buy_and_sell_stock_with_cooldown.cpp) | Continue two days later — [Stock Trading](05-Stock-Trading.md#4-cooldown-and-fee) §4 |
| [06 Best time to buy and sell stock with fee](../05-DP%20on%20Stocks/06-best_time_to_buy_and_sell_stock_with_fee.cpp) | Pay when selling — [Stock Trading](05-Stock-Trading.md#4-cooldown-and-fee) §4 |

### 06-DP on LIS

| Problem | Technique |
| --- | --- |
| [01 Longest increasing subsequence](../06-DP%20on%20LIS/01-longest_increasing_subsequence.cpp) | Best that ends at `i` — [LIS](06-Longest-Increasing-Subsequence.md#1-the-on²-dp) §1 |
| [02 Print longest increasing subsequence](../06-DP%20on%20LIS/02-print_longest_increasing_subsequence.cpp) | Remember the previous index — [LIS](06-Longest-Increasing-Subsequence.md#2-printing-one-solution) §2 |
| [03 Longest increasing subsequence binary search](../06-DP%20on%20LIS/03-longest_increasing_subsequence_binary_search.cpp) | Smallest end for each length — [LIS](06-Longest-Increasing-Subsequence.md#3-on-log-n-with-binary-search) §3 |
| [04 Largest divisible subset](../06-DP%20on%20LIS/04-largest_divisible_subset.cpp) | Sort, then "divides" — [LIS](06-Longest-Increasing-Subsequence.md#4-other-chains) §4 |
| [05 Longest string chain](../06-DP%20on%20LIS/05-longest_string_chain.cpp) | Sort by length, then "one letter more" — [LIS](06-Longest-Increasing-Subsequence.md#4-other-chains) §4 |
| [06 Longest bitonic subsequence](../06-DP%20on%20LIS/06-longest_bitonic_subsequence.cpp) | Increasing to the peak, decreasing after — [LIS](06-Longest-Increasing-Subsequence.md#5-bitonic-subsequences) §5 |
| [07 Number of longest increasing subsequences](../06-DP%20on%20LIS/07-number_of_longest_increasing_subsequences.cpp) | Length and count — [LIS](06-Longest-Increasing-Subsequence.md#6-counting-the-longest) §6 |
| [08 Maximum sum increasing subsequence](../06-DP%20on%20LIS/08-maximum_sum_increasing_subsequence.cpp) | Sum instead of length — [LIS](06-Longest-Increasing-Subsequence.md#1-the-on²-dp) §1 |

### 07-MCM and Partition DP

| Problem | Technique |
| --- | --- |
| [01 Matrix chain multiplication](../07-MCM%20and%20Partition%20DP/01-matrix_chain_multiplication.cpp) | Last multiplication — [Partition DP](07-Partition-DP.md#2-matrix-chain-multiplication) §2 |
| [02 Minimum cost to cut a stick](../07-MCM%20and%20Partition%20DP/02-minimum_cost_to_cut_a_stick.cpp) | First cut, borders added — [Partition DP](07-Partition-DP.md#3-cutting-a-stick) §3 |
| [03 Burst balloons](../07-MCM%20and%20Partition%20DP/03-burst_balloons.cpp) | Balloon that bursts last — [Partition DP](07-Partition-DP.md#4-burst-balloons--think-of-the-last-one) §4 |
| [04 Evaluate boolean expression to true](../07-MCM%20and%20Partition%20DP/04-evaluate_boolean_expression_to_true.cpp) | Last operator, count true and false — [Partition DP](07-Partition-DP.md#5-boolean-expressions) §5 |
| [04 Parsing a boolean expression](../07-MCM%20and%20Partition%20DP/04-parsing_a_boolean_expression.cpp) | Stack of open groups (not a DP) — [Partition DP](07-Partition-DP.md#5-boolean-expressions) §5 |
| [05 Palindrome partitioning II](../07-MCM%20and%20Partition%20DP/05-palindrome_partitioning_II.cpp) | First palindrome, then the rest — [Partition DP](07-Partition-DP.md#6-front-partition) §6 |
| [06 Partition array for maximum sum](../07-MCM%20and%20Partition%20DP/06-partition_array_for_maximum_sum.cpp) | Length of the first part — [Partition DP](07-Partition-DP.md#6-front-partition) §6 |
| [07 Super egg drop](../07-MCM%20and%20Partition%20DP/07-super_egg_drop.cpp) | Floors that `m` moves can cover — [Partition DP](07-Partition-DP.md#7-egg-drop--turning-the-question-around) §7 |

### 08-DP on Squares

| Problem | Technique |
| --- | --- |
| [01 Maximal rectangle](../08-DP%20on%20Squares/01-maximal_rectangle.cpp) | Height, left limit, right limit per cell — [Linear and Grid DP](02-Linear-and-Grid-DP.md#8-rectangles) §8 |
| [02 Count square submatrices](../08-DP%20on%20Squares/02-count_square_submatrices.cpp) | Squares by their bottom-right corner — [Linear and Grid DP](02-Linear-and-Grid-DP.md#7-squares-by-their-corner) §7 |

---

## Related problems in other modules

| Problem | Connection |
| --- | --- |
| [Subsequence Patterns](../../Module%2007-Recursion/notes/03-Subsequence-Patterns.md) | the same take / skip tree without memory |
| [Kadanes Algorithm](../../Module%2003-Arrays/notes/03-Kadanes-Algorithm.md) | Kadane is the DP "best sum that ends at `i`" |
| [Shortest Paths](../../Module%2015-Graphs/notes/03-Shortest-Paths.md#8-floyd-warshall) §8 | Floyd-Warshall is a DP over allowed middle vertices |
| [Count palindromic subsequences](../../Module%2005-Strings/03-Hard/07-count_palindromic_subsequences.cpp) | interval DP on a string |
| [Maximal rectangle with a stack](../../Module%2009-Stacks%20%26%20Queues/03-Monotonic%20Stack%20%26%20Queue/11-maximal_rectangle.cpp) | the other solution of the rectangle problem |

---

## The one idea behind most of this module

**Define in one full sentence what `dp[...]` means.** "The fewest coins that make amount `t` using the first `i` coins" already contains the state, the base case and the final answer. The transition then follows from one question: what was the **last** decision, and which smaller sentence does it leave behind?
