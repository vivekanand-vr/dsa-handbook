# Recursion Basics — Trust the Smaller Answer

> A recursive function answers a question about `n` by asking the same question about something smaller. It needs a **base case** that stops and a **step** that gets closer to it. This note covers the simple one-branch forms in this module; [Recursion Fundamentals](../../Module%2007-Recursion/notes/01-Recursion-Fundamentals.md) goes deeper.

---

## Table of Contents

1. [The Core Idea](#1-the-core-idea)
2. [What the Call Stack Does](#2-what-the-call-stack-does)
3. [Work Before the Call or After It](#3-work-before-the-call-or-after-it)
4. [Returning a Value](#4-returning-a-value)
5. [Recursion over an Array or String](#5-recursion-over-an-array-or-string)
6. [When One Call Becomes Two](#6-when-one-call-becomes-two)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. The Core Idea

```cpp
void printNTimes(string message, int n) {
    if (n <= 0) return;              // base case: nothing left to do
    cout << message << " ";          // one unit of work
    printNTimes(message, n - 1);     // the same job, one smaller
}
```

Three checks before running anything:

1. **Base case** — which input is answered without a call?
2. **Progress** — does every call move towards it?
3. **Combination** — if the smaller call is right, is this call right?

→ [basic_recursion.cpp](../03-Recursion/basic_recursion.cpp)

---

## 2. What the Call Stack Does

Every call waits, with its own copy of the parameters, until the call it made returns.

```
sumFirstN(3)
  3 + sumFirstN(2)
        2 + sumFirstN(1)
              1 + sumFirstN(0)
                    0          <- base case, the stack starts to unwind
              1
        3
  6
```

So `n` nested calls use **O(n) stack space**, even when the function stores nothing.

---

## 3. Work Before the Call or After It

The same two lines in a different order give opposite results:

| Order in the function | Output for `n = 3` | When the work happens |
| --- | --- | --- |
| print, then call `n - 1` | `3 2 1` | on the way down |
| call `n - 1`, then print | `1 2 3` | on the way back |

This is the difference between preorder and postorder in trees ([Traversals](../../Module%2013-Binary%20Trees/notes/01-Traversals.md#2-three-orders-one-function) §2).

→ [number_sequence_recursion.cpp](../03-Recursion/number_sequence_recursion.cpp)

---

## 4. Returning a Value

The answer for `n` is one operation away from the answer for `n − 1`:

| Function | Base case | Step |
| --- | --- | --- |
| Sum of first `n` | `0` | `n + f(n − 1)` |
| Factorial | `1` | `n * f(n − 1)` |
| Power | `1` for `exp == 0` | `base * f(exp − 1)` |
| Sum of digits | `0` for `n == 0` | `n % 10 + f(n / 10)` |

The base value is the **neutral element** of the operation: 0 for a sum, 1 for a product. The digit sum recurses O(log n) deep, because each step removes a whole digit.

→ [math_recursion.cpp](../03-Recursion/math_recursion.cpp)

---

## 5. Recursion over an Array or String

**One index** walks from left to right; reaching the end is the base case. **Two indices** move towards each other, and meeting is the base case:

```cpp
bool isPalindrome(const string& s, int start, int end) {
    if (start >= end) return true;            // met in the middle
    if (s[start] != s[end]) return false;     // stop early
    return isPalindrome(s, start + 1, end - 1);
}
```

Reversing an array is the same walk with a `swap` in place of the comparison. Reversing a string by one index uses the "after the call" order: `reverse(rest) + s[index]`.

→ [array_recursion.cpp](../03-Recursion/array_recursion.cpp), [string_recursion.cpp](../03-Recursion/string_recursion.cpp)

---

## 6. When One Call Becomes Two

`fibonacci(n)` calls `fibonacci(n - 1)` **and** `fibonacci(n - 2)`:

```
              f(5)
         f(4)      f(3)
      f(3) f(2)  f(2) f(1)
      ...
```

`f(3)` is computed twice, `f(2)` three times, and the total grows exponentially. There are two ways out:

- **Carry the state down** instead of asking twice. `printFibonacci(n, b, a + b, count + 1)` makes one call per number, so it is O(n).
- **Remember answers.** Storing `f(k)` after the first computation is memoization, the start of [DP Fundamentals](../../Module%2016-Dynamic%20Programming/notes/01-DP-Fundamentals.md).

→ [fibonacci_recursion.cpp](../03-Recursion/fibonacci_recursion.cpp)

---

## 7. Common Pitfalls

1. **No base case for the input you get.** `if (n == 0)` never stops for `n = -1`; `n <= 0` does.
2. **`arr.size() - 1` on an empty array.** `size()` is unsigned, so it wraps to a huge number. The helper functions check for an empty array first.
3. **Passing strings and vectors by value.** Each call then copies the whole thing, and an O(n) recursion becomes O(n²). Pass by reference.
4. **Deep recursion.** Each level uses stack space; around 10⁵ to 10⁶ levels can overflow it. Prefer a loop for simple chains.
5. **Ignoring the returned value.** `f(n - 1);` alone computes the answer and throws it away.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Basic recursion | One call per repetition | [basic_recursion.cpp](../03-Recursion/basic_recursion.cpp) |
| Number sequence recursion | Before vs after the call | [number_sequence_recursion.cpp](../03-Recursion/number_sequence_recursion.cpp) |
| Math recursion | Combine on the way back | [math_recursion.cpp](../03-Recursion/math_recursion.cpp) |
| Array recursion | Reverse, is-sorted, count | [array_recursion.cpp](../03-Recursion/array_recursion.cpp) |
| String recursion | Palindrome, reverse | [string_recursion.cpp](../03-Recursion/string_recursion.cpp) |
| Fibonacci recursion | Two calls vs carried state | [fibonacci_recursion.cpp](../03-Recursion/fibonacci_recursion.cpp) |

---

## Cheat Sheet

| Pattern | Base case | Time | Stack |
| --- | --- | --- | --- |
| `f(n − 1)` once | `n <= 0` | O(n) | O(n) |
| `f(n / 10)` once | `n == 0` | O(log n) | O(log n) |
| Two indices inwards | `start >= end` | O(n) | O(n) |
| `f(n − 1)` and `f(n − 2)` | `n <= 1` | O(2ⁿ) | O(n) |
