# Recursion — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 07-Recursion](../). Each note gives the idea, the templates, decision-tree diagrams, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Recursion Fundamentals](01-Recursion-Fundamentals.md) | base case and progress, the call stack, the leap of faith, work before vs after the call, recursion on a stack (sort / reverse), fast exponentiation, the product rule, complexity recurrences |
| 02 | [Backtracking](02-Backtracking.md) | the decision tree, choose / explore / undo, the three design questions, by value vs by reference, where to save the answer, existence vs enumeration vs counting, backtracking vs DP |
| 03 | [Subsequence Patterns](03-Subsequence-Patterns.md) | take/skip vs the start-index loop, the `i` vs `i + 1` rule, why index order removes permutation duplicates, the target-sum family, counting instead of enumerating |
| 04 | [Duplicates and Pruning](04-Duplicates-and-Pruning.md) | sort + `i > ind` skip and why it is not `i > 0`, a full trace, the sorted `break`, validity before the call, tighter base cases |
| 05 | [Constrained Generation](05-Constrained-Generation.md) | building strings position by position under a rule — binary strings, valid parentheses, phone letters — state choice, edge cases, Fibonacci / Catalan counts |

---

## Which technique for which problem?

```
Problem shrinks to a smaller copy of itself, no branching?
|
+-- on a stack, with no loops / no extra container   -> pop, recurse, put back   [01 §6]
+-- exponent / size is huge (10^15)                   -> halve it: fast power     [01 §7]
+-- positions independent, only a COUNT needed        -> product rule + fast power[01 §8]

Need to LIST every answer of a fixed shape?
|
+-- choose SOME of the input elements (subset / combination)?
|      +-- each element simply in or out, running value   -> take / skip         [03 §2]
|      +-- target SUM or fixed SIZE, listed explicitly    -> start-index loop     [03 §3]
|             +-- element may repeat                      -> recurse with i       [03 §5]
|             +-- each element once                       -> recurse with i + 1   [03 §5]
|             +-- input has duplicates, output must not   -> sort + i > ind skip  [04 §3]
|             +-- all positive, sorted                    -> break on overshoot   [04 §7]
|
+-- build a STRING position by position under a rule?
       +-- rule depends on a little state (last char, counters) -> validity before the call [05 §3]
       +-- each position draws from its own set (keypad)        -> fixed-position loop      [05 §4]

Only need to know IF one exists, or HOW MANY?
+-- exists                                            -> return bool, stop at first hit [02 §9]
+-- count, depends only on min / max                  -> sort + two pointers            [03 §8]
+-- same (index, remainder) states repeat             -> memoise: dynamic programming   [02 §10]
```

---

## The five-line backtracking template

```cpp
void solve(state) {
    if (complete) { res.push_back(curr); return; }   // 1. base case: record
    for (option : options(state)) {
        if (!valid(option)) continue;                // 2. prune BEFORE the call
        curr.push_back(option);                      // 3. choose
        solve(next_state);                           // 4. explore
        curr.pop_back();                             // 5. undo
    }
}
```

Fill in the three design questions from [02 §4](02-Backtracking.md#4-the-three-design-questions) — *what is the state, what are the choices, when is it complete* — and the solution follows.

---

## Technique index by problem

### 01-Basic

| Problem | Technique |
| --- | --- |
| [01 Count good numbers](../01-Basic/01-count_good_numbers.cpp) | Product rule + binary exponentiation — [Fundamentals](01-Recursion-Fundamentals.md) §7, §8 |
| [02 Sort stack using recursion](../01-Basic/02-sort_stack_using_recursion.cpp) | Pop, recurse, `insertSorted` — [Fundamentals](01-Recursion-Fundamentals.md) §6.1 |
| [03 Reverse stack using recursion](../01-Basic/03-reverse_stack_using_recursion.cpp) | Pop, recurse, `insertAtBottom` — [Fundamentals](01-Recursion-Fundamentals.md) §6.2 |

### 02-Subsequences Pattern

| Problem | Technique |
| --- | --- |
| [01 Binary strings without consecutive 1s](../02-Subsequences%20Pattern/01-generate_binary_strings_with_1s.cpp) | Per-position choice, `'1'` only after `'0'` — [Constrained](05-Constrained-Generation.md) §2 |
| [02 Generate valid parentheses](../02-Subsequences%20Pattern/02-generate_all_valid_parenthesis.cpp) | `open < n`, `close < open` — [Constrained](05-Constrained-Generation.md) §3 |
| [03 Subsequences with sum condition](../02-Subsequences%20Pattern/03-subsequences_with_sum_condition.cpp) | Sort + two pointers + `2^(right-left)` — [Subsequences](03-Subsequence-Patterns.md) §8 |
| [04 Subsequence with sum k](../02-Subsequences%20Pattern/04-subsequences_with_sum_k.cpp) | Take / skip, existence — [Subsequences](03-Subsequence-Patterns.md) §2, [Backtracking](02-Backtracking.md) §9 |
| [05 Combination sum](../02-Subsequences%20Pattern/05-combination_sum.cpp) | Start-index loop, recurse with `i`, sorted `break` — [Subsequences](03-Subsequence-Patterns.md) §3, [Pruning](04-Duplicates-and-Pruning.md) §7 |
| [06 Combination sum II](../02-Subsequences%20Pattern/06-combination_sum_2.cpp) | `i + 1`, duplicate skip, sorted `break` — [Pruning](04-Duplicates-and-Pruning.md) §3, §7 |
| [07 Subset sum](../02-Subsequences%20Pattern/07-subset_sum.cpp) | Take / skip, collect at the leaves — [Subsequences](03-Subsequence-Patterns.md) §2 |
| [08 Subsets II](../02-Subsequences%20Pattern/08-subsets_2.cpp) | Save at every node, duplicate skip — [Backtracking](02-Backtracking.md) §7.2, [Pruning](04-Duplicates-and-Pruning.md) §5 |
| [09 Combination sum III](../02-Subsequences%20Pattern/09-combination_sum_3.cpp) | Loop over `1..9`, size + sum, tighter base case — [Pruning](04-Duplicates-and-Pruning.md) §9 |
| [10 Letter combinations of a phone number](../02-Subsequences%20Pattern/10-letter_combinations_of_phone.cpp) | One letter per digit — [Constrained](05-Constrained-Generation.md) §4 |
| [11 Distinct subsequences II](../02-Subsequences%20Pattern/11-distinct_subsequences_ii.cpp) | Take / skip, then remove repeats by last occurrence — [Subsequence Patterns](03-Subsequence-Patterns.md#2-shape-a--take-or-skip) §2 |

### 03-Try All Combos

| Problem | Technique |
| --- | --- |
| [01 Palindrome partitioning](../03-Try%20All%20Combos/01-palindrome_partitioning.cpp) | Try every prefix, recurse on the rest — [Backtracking](02-Backtracking.md) §4 |
| [02 Word search](../03-Try%20All%20Combos/02-word_search.cpp) | Grid DFS, mark the cell on the path, restore on return — [Backtracking](02-Backtracking.md) §9 |
| [03 N-Queens](../03-Try%20All%20Combos/03-n_queens.cpp) | One queen per row, `isSafe` before the call — [Backtracking](02-Backtracking.md) §4 |
| [04 Rat in a maze](../03-Try%20All%20Combos/04-rat_in_a_maze.cpp) | Four-direction DFS, temporary visited mark, undo — [Backtracking](02-Backtracking.md) §4 |
| [05 Word break (backtracking)](../03-Try%20All%20Combos/05-word_break_backtracking.cpp) | Try every prefix, existence with early `return true`; memoise to get DP — [Backtracking](02-Backtracking.md) §9, §10 |
| [06 M coloring](../03-Try%20All%20Combos/06-m_coloring.cpp) | One vertex at a time, check its neighbours, undo — [Backtracking](02-Backtracking.md#4-the-three-design-questions) §4 |
| [07 Sudoku solver](../03-Try%20All%20Combos/07-sudoku_solver.cpp) | First empty cell, try 1–9, stop at the first solution — [Backtracking](02-Backtracking.md#9-existence-enumeration-counting) §9 |
| [08 Expression add operators](../03-Try%20All%20Combos/08-expression_add_operators.cpp) | Choose the next number, then the operator — [Backtracking](02-Backtracking.md#4-the-three-design-questions) §4 |
| [09 Permutations](../03-Try%20All%20Combos/09-permutations.cpp) | Swap one value into the position, recurse, swap back — [Backtracking](02-Backtracking.md#5-choose-explore-undo--and-why-undo-exists) §5 |
| [10 Kth permutation sequence](../03-Try%20All%20Combos/10-kth_permutation_sequence.cpp) | Skip whole blocks of `(n − 1)!` permutations — [Subsequence Patterns](03-Subsequence-Patterns.md#8-dont-enumerate-when-you-only-need-a-count) §8 |
