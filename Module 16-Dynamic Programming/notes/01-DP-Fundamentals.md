# DP Fundamentals — From Recursion to a Table

> Dynamic programming is recursion that never solves the same subproblem twice. Write the recursion first. Then store its answers (memoization), fill the same table with loops (tabulation), and finally keep only the rows that are still needed.

---

## Table of Contents

1. [When Is It DP?](#1-when-is-it-dp)
2. [Step One — the Recursion](#2-step-one--the-recursion)
3. [Step Two — Memoization](#3-step-two--memoization)
4. [Step Three — Tabulation](#4-step-three--tabulation)
5. [The Loop Order](#5-the-loop-order)
6. [Step Four — Less Space](#6-step-four--less-space)
7. [Shifting the Index](#7-shifting-the-index)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. When Is It DP?

Two properties are needed:

1. **Overlapping subproblems.** The recursion meets the same arguments again. Without this, memory does not help (merge sort).
2. **Optimal substructure.** The best answer is made of best answers to smaller problems.

Typical wording: *how many ways*, *minimum or maximum cost*, *longest*, *is it possible*, together with choices whose effect reaches into the future. If one choice is provably always right, a greedy solution is simpler ([Greedy Algorithms notes](../../Module%2012-Greedy%20Algorithms/notes/README.md)).

---

## 2. Step One — the Recursion

*Climbing stairs: 1 or 2 steps at a time. In how many ways can step `n` be reached?*

- **State:** what does a call need to know? Here only the current step `n`.
- **Choice:** the last move came from `n − 1` or from `n − 2`.
- **Combination:** counting adds, minimum takes `min`, possibility takes "or".
- **Base case:** the smallest states, answered directly.

```cpp
int ways(int n) {
    if (n <= 1) return 1;
    return ways(n - 1) + ways(n - 2);      // O(2^n)
}
```

→ [01-climbing_stairs.cpp](../01-1D%20DP/01-climbing_stairs.cpp)

---

## 3. Step Two — Memoization

The function depends only on its arguments, so store the result under them:

```cpp
if (dp[n] != -1) return dp[n];
return dp[n] = ways(n - 1) + ways(n - 2);
```

```
ways(5) -> ways(4) -> ways(3) -> ways(2) -> ways(1), ways(0)
                                 every other call is a lookup
```

**Time = number of states × work per state.** Here `n` states with O(1) work: O(n). This formula gives the complexity of almost every DP.

The marker for "not computed" must not be a possible answer. −1 works for counts and lengths, but not for sums that can be negative.

---

## 4. Step Three — Tabulation

Replace the calls by table cells and the recursion by loops:

1. The table has one dimension per argument.
2. Base cases become the initial cells.
3. Loop so that every cell read is **already filled**.

```cpp
dp[0] = dp[1] = 1;
for (int i = 2; i <= n; ++i) dp[i] = dp[i - 1] + dp[i - 2];
```

| | Memoization | Tabulation |
| --- | --- | --- |
| Direction | from the question down | from the base cases up |
| Computes | only the states it meets | all states |
| Risk | deep recursion | wrong loop order |
| Space can shrink | no | yes |

---

## 5. The Loop Order

Read it off the transition:

| The cell reads | Loop |
| --- | --- |
| `dp[i − 1][...]` | `i` upwards |
| `dp[i + 1][...]` | `i` downwards |
| `dp[i][k]` and `dp[k + 1][j]` (intervals) | `i` downwards, `j` upwards, or by length |

---

## 6. Step Four — Less Space

If row `i` reads only row `i − 1`, two rows are enough. If a cell reads only the last two values, two variables are enough:

```cpp
int prev2 = 1, prev1 = 1;
for (int i = 2; i <= n; ++i) {
    int cur = prev1 + prev2;
    prev2 = prev1;
    prev1 = cur;
}
```

With **one** row, the direction of the inner loop decides whether you read the old or the new value; [Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#6-unbounded--the-direction-rule) §6 depends on it. The price is that the choices are gone, so keep the full table if the solution itself must be printed.

---

## 7. Shifting the Index

Negative indices such as "no elements left" are awkward in a table. Let `dp[i]` mean "the first `i` elements", so `dp[0]` is the empty prefix. The element that belongs to `dp[i]` is then `a[i - 1]`. Most files in this module do this.

---

## 8. Common Pitfalls

1. **A state that forgets something.** If two calls with equal arguments could need different answers, a parameter is missing.
2. **Passing the memo by value.** Every call then writes to its own copy.
3. **`INT_MAX` as infinity** followed by `+ 1`. Use `1e9`.
4. **Adding a parameter that does not matter.** It multiplies the number of states for nothing.
5. **Starting with the table.** Without the recursion, the base cases are guesswork.
6. **Checking the memo after the recursive calls.** Then nothing is saved.

---

## 9. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Climbing stairs | The smallest complete example | [01/01](../01-1D%20DP/01-climbing_stairs.cpp) |
| Frog jump | The same shape with `min` | [01/02](../01-1D%20DP/02-frog_jump.cpp) |
| House robber | The same shape with `max` and a skip | [01/04](../01-1D%20DP/04-house_robber.cpp) |

---

## Cheat Sheet

| Step | Question |
| --- | --- |
| State | What must a call know? |
| Choice | What was the last decision? |
| Combine | sum, min, max or "or"? |
| Base | Which states need no choice? |
| Order | Which cells does a cell read? |
| Space | How far back does it read? |
| Time | states × work per state |
