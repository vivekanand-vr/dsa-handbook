# Big O Basics

Big O describes how the work grows when the input grows. It does not tell you the time in seconds. It tells you what happens to that time when the input becomes 10 or 1,000 times larger.

## Why not just measure the time?

Seconds depend on the computer, the language and the input you happened to try. Growth does not. Say one program takes `100n` steps and another takes `n²` steps:

| n | 100n | n² | Fewer steps |
| --- | --- | --- | --- |
| 10 | 1,000 | 100 | n² |
| 100 | 10,000 | 10,000 | equal |
| 1,000 | 100,000 | 1,000,000 | 100n |
| 1,000,000 | 100 million | 1 trillion | 100n, by 10,000 times |

For small inputs almost anything works. For large inputs the growth decides, and that is what interviewers ask about.

## Complexity ranking

From fastest to slowest. If you learn one table by heart, learn this one.

| Rank | Complexity | Name | Typical example |
| --- | --- | --- | --- |
| 1 | O(1) | constant | read `a[i]`, push to a stack |
| 2 | O(log n) | logarithmic | binary search |
| 3 | O(√n) | square root | check if a number is prime |
| 4 | O(n) | linear | one loop over the array |
| 5 | O(n log n) | linearithmic | merge sort, `std::sort` |
| 6 | O(n²) | quadratic | two nested loops, bubble sort |
| 7 | O(n³) | cubic | three nested loops, Floyd-Warshall |
| 8 | O(2ⁿ) | exponential | try every subset |
| 9 | O(n!) | factorial | try every order |

The same ranking in numbers of steps:

| n | log n | n | n log n | n² | 2ⁿ |
| --- | --- | --- | --- | --- | --- |
| 10 | 3 | 10 | 33 | 100 | 1,024 |
| 100 | 7 | 100 | 664 | 10,000 | a number with 31 digits |
| 1,000 | 10 | 1,000 | 10,000 | 1 million | never finishes |
| 1,000,000 | 20 | 1 million | 20 million | 1 trillion | never finishes |

Two things to notice:

- `log n` hardly grows. Doubling the input adds a single step.
- `n log n` is much closer to `n` than to `n²`. That is why sorting first is often a good idea.

## Two rules for simplifying

**1. Drop the constants.** `3n` and `n/2` are both O(n). Doubling the input doubles the work in either case.

**2. Keep only the largest term.** `n² + 5n + 100` is O(n²). At n = 1,000 the `n²` part is 1,000,000 and the rest is only 5,100.

Do not drop a second *variable*. One loop over an array of size `n` and another over an array of size `m` is O(n + m), because you do not know which is larger.

## Best, average and worst case

The same code can do different amounts of work on different inputs of the same size. For linear search:

| Case | When | Cost |
| --- | --- | --- |
| Best | the value is first | O(1) |
| Average | the value is somewhere in the middle | O(n) |
| Worst | the value is last or missing | O(n) |

In an interview, give the **worst case** unless you are asked for something else. If the average is different, say both: "a hash map lookup is O(1) on average and O(n) in the worst case".

## O, Ω and Θ

| Symbol | Meaning | In plain words |
| --- | --- | --- |
| O | upper bound | grows no faster than this |
| Ω (omega) | lower bound | grows at least this fast |
| Θ (theta) | both | grows exactly this fast |

Merge sort always takes about `n log n` steps, so it is Θ(n log n). Linear search is O(n), but not Θ(n) over all inputs, because it can stop at the first element.

People say "Big O" in daily use when they mean the tight bound Θ. That is fine in interviews. Calling binary search O(n) is formally true, but the expected answer is O(log n).

These symbols are not the same as best and worst case. A *case* picks which input you look at. A *bound* describes the growth for that case.

## Use the limits to pick an algorithm

Judges and interviewers give limits on `n`, and they hint at the answer. A computer does very roughly 100 million simple steps in a second.

| n is at most | You can afford | Think of |
| --- | --- | --- |
| 10 | O(n!) | permutations |
| 20 | O(2ⁿ) | subsets, backtracking, bitmasks |
| 400 | O(n³) | interval DP, Floyd-Warshall |
| 5,000 | O(n²) | nested loops, 2D DP |
| 1,000,000 | O(n log n) or O(n) | sorting, heap, two pointers, hashing |
| larger than 100 million | O(log n) or O(1) | binary search, a formula |

If `n` is 100,000 and your idea is O(n²), that is 10 billion steps. Look for a better idea before you write any code.
