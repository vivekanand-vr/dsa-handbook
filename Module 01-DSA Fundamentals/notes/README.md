# DSA Fundamentals — Concept Notes

Theory notes for the building blocks behind the programs in [Module 01-DSA Fundamentals](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Loops and Patterns](01-Loops-and-Patterns.md) | rows and columns, spaces + symbols, mirrored halves, hollow shapes from a border condition, running values |
| 02 | [Basic Math](02-Basic-Math.md) | digit extraction, divisors in `O(√n)`, primes and the sieve, Euclid's GCD, fast power, Fibonacci |
| 03 | [Recursion Basics](03-Recursion-Basics.md) | base case and progress, work before vs after the call, two-pointer recursion, reading the call stack |
| — | [C++ `std::vector`](../../C%2B%2B%20Data%20Structures/01-CPP-Vector-Reference.md) | the container used by most programs here |
| — | [C++ `std::string`](../../C%2B%2B%20Data%20Structures/02-CPP-String-Reference.md) | member functions, conversions, pitfalls |

---

## Which technique for which problem?

```
PRINT a shape?
|
+-- filled triangle / pyramid        -> count spaces and symbols per row  [01]
+-- diamond                          -> two halves, the middle row once   [01]
+-- hollow shape                     -> loop the full box, print on a
|                                       border condition only              [01]
+-- numbers that keep growing        -> one counter outside both loops    [01]

A question about ONE number?
|
+-- its digits                       -> n % 10 and n / 10                 [02]
+-- its divisors / is it prime       -> test up to sqrt(n), in pairs      [02]
+-- every prime up to n              -> sieve of Eratosthenes             [02]
+-- common divisor or multiple       -> Euclid's algorithm                [02]
+-- a large power                    -> square the base, halve the power  [02]

The answer for n follows from the answer for n - 1?
|
+-- print on the way down            -> work BEFORE the recursive call    [03]
+-- print / combine on the way back  -> work AFTER the recursive call     [03]
+-- compare both ends of a sequence  -> recursion with two indices        [03]
```

---

## Technique index by problem

### 01-Patterns

| Problem | Technique |
| --- | --- |
| [Number patterns](../01-Patterns/number_patterns.cpp) | Triangles and Floyd's running counter, Pascal's row formula — [Patterns](01-Loops-and-Patterns.md#6-running-values--floyd-and-pascal) §6 |
| [Square patterns](../01-Patterns/square_patterns.cpp) | Border conditions on a full `n × n` box — [Patterns](01-Loops-and-Patterns.md#5-hollow-shapes--one-condition-for-the-border) §5 |
| [Star patterns](../01-Patterns/star_patterns.cpp) | Spaces + stars per row, mirrored halves — [Patterns](01-Loops-and-Patterns.md#3-spaces-and-symbols) §3 |
| [Triangular patterns](../01-Patterns/triangular_patterns.cpp) | Hollow triangles: first and last column of each row — [Patterns](01-Loops-and-Patterns.md#5-hollow-shapes--one-condition-for-the-border) §5 |

### 02-Math

| Problem | Technique |
| --- | --- |
| [Basic operations](../02-Math/basic_operations.cpp) | Reverse, count, add and multiply digits — [Basic Math](02-Basic-Math.md#1-digit-extraction) §1 |
| [Fibonacci operations](../02-Math/fibonacci_operations.cpp) | Two running values — [Basic Math](02-Basic-Math.md#7-fibonacci-with-two-variables) §7 |
| [GCD LCM operations](../02-Math/gcd_lcm_operations.cpp) | Euclid's algorithm, folding over an array — [Basic Math](02-Basic-Math.md#5-gcd-and-lcm--euclids-algorithm) §5 |
| [Prime operations](../02-Math/prime_operations.cpp) | `6k ± 1` test, sieve, prime factors — [Basic Math](02-Basic-Math.md#3-primes--test-and-sieve) §3 |
| [Special numbers](../02-Math/special_numbers.cpp) | Armstrong, perfect, happy, palindrome checks — [Basic Math](02-Basic-Math.md#2-special-numbers) §2 |
| [Utility operations](../02-Math/utility_operations.cpp) | Fast power, divisors, binary, set bits — [Basic Math](02-Basic-Math.md#6-fast-power) §6 |

### 03-Recursion

| Problem | Technique |
| --- | --- |
| [Array recursion](../03-Recursion/array_recursion.cpp) | Two indices moving inwards, index + 1 — [Recursion Basics](03-Recursion-Basics.md#5-recursion-over-an-array-or-string) §5 |
| [Basic recursion](../03-Recursion/basic_recursion.cpp) | One call per repetition — [Recursion Basics](03-Recursion-Basics.md#1-the-core-idea) §1 |
| [Fibonacci recursion](../03-Recursion/fibonacci_recursion.cpp) | Two calls, and the version that carries its state — [Recursion Basics](03-Recursion-Basics.md#6-when-one-call-becomes-two) §6 |
| [Math recursion](../03-Recursion/math_recursion.cpp) | Combine on the way back — [Recursion Basics](03-Recursion-Basics.md#4-returning-a-value) §4 |
| [Number sequence recursion](../03-Recursion/number_sequence_recursion.cpp) | Work before vs after the call — [Recursion Basics](03-Recursion-Basics.md#3-work-before-the-call-or-after-it) §3 |
| [String recursion](../03-Recursion/string_recursion.cpp) | Two indices, build on the way back — [Recursion Basics](03-Recursion-Basics.md#5-recursion-over-an-array-or-string) §5 |

---

## Where these ideas go next

| Idea here | Continues in |
| --- | --- |
| Recursion on one index | [Recursion notes](../../Module%2007-Recursion/notes/README.md) — subsequences, backtracking, pruning |
| Primes, sieves, set bits | [Sieve and Number Theory](../../Module%2008-Bit%20Manipulation/notes/06-Sieve-and-Number-Theory.md), [Counting Set Bits](../../Module%2008-Bit%20Manipulation/notes/03-Counting-Set-Bits.md) |
| Triangular loops over pairs `(i, j)` | [Subarrays](../../Module%2003-Arrays/notes/01-Subarrays.md) — every subarray is one such pair |
| Pascal's triangle | [Pascal's triangle in Arrays](../../Module%2003-Arrays/03-Hard/01-pascals_triangle.cpp) and the grid paths of [Linear and Grid DP](../../Module%2016-Dynamic%20Programming/notes/02-Linear-and-Grid-DP.md) |

---

## The one idea behind most of this module

**Describe step `i` before writing the loop.** How many spaces does row `i` have? Which digit does this round remove? What does the call for `n` do with the answer for `n − 1`? Once a single step is written as a formula, the loop or the recursion around it is the easy part.
