# Partition DP — Choosing Where to Split

> If the **order** of operations is free, guess which operation comes last (or first). It separates the range into two parts that no longer influence each other. Try every position and keep the best.

---

## Table of Contents

1. [The Interval Template](#1-the-interval-template)
2. [Matrix Chain Multiplication](#2-matrix-chain-multiplication)
3. [Cutting a Stick](#3-cutting-a-stick)
4. [Burst Balloons — Think of the Last One](#4-burst-balloons--think-of-the-last-one)
5. [Boolean Expressions](#5-boolean-expressions)
6. [Front Partition](#6-front-partition)
7. [Egg Drop — Turning the Question Around](#7-egg-drop--turning-the-question-around)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. The Interval Template

```cpp
int solve(int i, int j) {
    if (/* nothing to split */) return 0;
    int best = INF;
    for (int k = i; k < j; ++k)
        best = min(best, solve(i, k) + solve(k + 1, j) + cost(i, k, j));
    return dp[i][j] = best;
}
```

There are O(n²) ranges with O(n) splits each: **O(n³)** time and O(n²) space. A range reads shorter ranges only, so tabulate with `i` going down and `j` going up.

---

## 2. Matrix Chain Multiplication

Matrix `i` has the size `dims[i-1] × dims[i]`. If the **last** multiplication joins `i..k` and `k+1..j`, it costs `dims[i-1] · dims[k] · dims[j]`.

```
dims 10, 30, 5, 60       A: 10x30   B: 30x5   C: 5x60
(AB)C:  10*30*5  + 10*5*60  = 1500 + 3000  =  4500
A(BC):  30*5*60  + 10*30*60 = 9000 + 18000 = 27000
```

→ [01-matrix_chain_multiplication.cpp](../07-MCM%20and%20Partition%20DP/01-matrix_chain_multiplication.cpp)

---

## 3. Cutting a Stick

Every cut costs the length of the piece being cut. Add 0 and `n` to the positions and sort them. The state is a piece between two positions, and its **first** cut `k` costs the full length, whatever `k` is:

```
cost(l, r) = pos[r] - pos[l] + min over k of ( cost(l, k) + cost(k, r) )
```

→ [02-minimum_cost_to_cut_a_stick.cpp](../07-MCM%20and%20Partition%20DP/02-minimum_cost_to_cut_a_stick.cpp)

---

## 4. Burst Balloons — Think of the Last One

Bursting `k` **first** makes its two neighbours adjacent, so the parts still influence each other. Choose the balloon that bursts **last** in the open range `(l, r)`. At that moment only the borders `l` and `r` are left:

```
coins(l, r) = max over k of   coins(l, k) + a[l] * a[k] * a[r] + coins(k, r)
```

A border of value 1 on each side removes the special cases. For `[3, 1, 5, 8]` the result is 167.

**Rule:** if "first" leaves two dependent parts, try "last".

→ [03-burst_balloons.cpp](../07-MCM%20and%20Partition%20DP/03-burst_balloons.cpp)

---

## 5. Boolean Expressions

*In how many ways can brackets make the expression true?* Split at the operator that is applied **last**. The parts need both numbers, the ways to be **true** and to be **false**, because `true | false` is also true:

| Operator | Ways to be true |
| --- | --- |
| `&` | `LT · RT` |
| `\|` | `LT · RT + LT · RF + LF · RT` |
| `^` | `LT · RF + LF · RT` |

The other boolean problem in this section has its brackets already given. Nothing is free to choose, so it is not a DP: a stack evaluates each group when its bracket closes.

→ [04-evaluate_boolean_expression_to_true.cpp](../07-MCM%20and%20Partition%20DP/04-evaluate_boolean_expression_to_true.cpp), [04-parsing_a_boolean_expression.cpp](../07-MCM%20and%20Partition%20DP/04-parsing_a_boolean_expression.cpp)

---

## 6. Front Partition

If the parts are only **consecutive** pieces of an array, one index is enough. Choose the first piece and let the function solve the rest:

```
best(i) = combine over j of   value(i..j) + best(j + 1)
```

- **Palindrome partitioning II:** a piece must be a palindrome and costs 1. `p` pieces need `p − 1` cuts. Fill a table `pal[i][j]` first, or each test costs O(n).
- **Partition for maximum sum:** a piece of length up to `k` is worth `length × maximum`. Update the maximum while the piece grows.

→ [05-palindrome_partitioning_II.cpp](../07-MCM%20and%20Partition%20DP/05-palindrome_partitioning_II.cpp), [06-partition_array_for_maximum_sum.cpp](../07-MCM%20and%20Partition%20DP/06-partition_array_for_maximum_sum.cpp)

---

## 7. Egg Drop — Turning the Question Around

The direct state "fewest moves for `k` eggs and `n` floors" tries every floor. The better question is: **how many floors can `m` moves and `k` eggs cover?**

```
reach(m, k) = reach(m-1, k-1)  +  reach(m-1, k)  +  1
              egg breaks:         egg survives:     this
              floors below        floors above      floor
```

Increase `m` until `reach(m, k) >= n`. That takes O(k) per move and only a few moves.

```
k = 2:  m = 1 -> 1    2 -> 3    3 -> 6    4 -> 10       so 10 floors need 4 moves
```

→ [07-super_egg_drop.cpp](../07-MCM%20and%20Partition%20DP/07-super_egg_drop.cpp)

---

## 8. Common Pitfalls

1. **Loop order.** With `i` going up, `dp[k + 1][j]` is not filled yet.
2. **Choosing "first" where the parts stay connected** (balloons).
3. **Forgetting to sort the cuts**, or the positions 0 and `n`.
4. **Counting only "true"** in the boolean problem.
5. **Returning pieces instead of cuts.**
6. **Using an interval DP where one index is enough.** O(n³) in place of O(n²).

---

## 9. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Matrix chain multiplication | Last multiplication | [07/01](../07-MCM%20and%20Partition%20DP/01-matrix_chain_multiplication.cpp) |
| Minimum cost to cut a stick | First cut | [07/02](../07-MCM%20and%20Partition%20DP/02-minimum_cost_to_cut_a_stick.cpp) |
| Burst balloons | Last balloon | [07/03](../07-MCM%20and%20Partition%20DP/03-burst_balloons.cpp) |
| Evaluate boolean expression to true | Last operator | [07/04](../07-MCM%20and%20Partition%20DP/04-evaluate_boolean_expression_to_true.cpp) |
| Parsing a boolean expression | Stack, not a DP | [07/04](../07-MCM%20and%20Partition%20DP/04-parsing_a_boolean_expression.cpp) |
| Palindrome partitioning II | First palindrome | [07/05](../07-MCM%20and%20Partition%20DP/05-palindrome_partitioning_II.cpp) |
| Partition array for maximum sum | First part up to length `k` | [07/06](../07-MCM%20and%20Partition%20DP/06-partition_array_for_maximum_sum.cpp) |
| Super egg drop | Floors covered by `m` moves | [07/07](../07-MCM%20and%20Partition%20DP/07-super_egg_drop.cpp) |

---

## Cheat Sheet

| Shape | State | Time |
| --- | --- | --- |
| Free order of operations | range `(i, j)`, split at `k` | O(n³) |
| Consecutive pieces | start index `i` | O(n²) or O(n · k) |
| Few moves, many floors | `(moves, eggs)` → floors | O(k · moves) |
