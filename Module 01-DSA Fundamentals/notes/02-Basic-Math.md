# Basic Math — Digits, Divisors, Primes and Powers

> Four small tools cover almost every number question: peel digits with `% 10`, search divisors only up to `√n`, shrink a pair with Euclid's algorithm, and halve an exponent by squaring the base.

---

## Table of Contents

1. [Digit Extraction](#1-digit-extraction)
2. [Special Numbers](#2-special-numbers)
3. [Primes — Test and Sieve](#3-primes--test-and-sieve)
4. [Divisors in Pairs](#4-divisors-in-pairs)
5. [GCD and LCM — Euclid's Algorithm](#5-gcd-and-lcm--euclids-algorithm)
6. [Fast Power](#6-fast-power)
7. [Fibonacci with Two Variables](#7-fibonacci-with-two-variables)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. Digit Extraction

`n % 10` is the last digit and `n / 10` removes it. The loop runs once per digit, so it takes **O(log₁₀ n)**.

```cpp
int reversed = 0, rest = abs(n);
while (rest > 0) {
    reversed = reversed * 10 + rest % 10;   // append the digit
    rest /= 10;                             // drop it
}
```

```
n = 472    rest 472 -> digit 2 -> reversed 2
           rest 47  -> digit 7 -> reversed 27
           rest 4   -> digit 4 -> reversed 274
```

| Question | What to do with each digit `d` |
| --- | --- |
| Count | `count++` (and `n == 0` has one digit) |
| Sum / product | add / multiply |
| Reverse | `r = r * 10 + d` |
| Palindrome | reverse, then compare with the original |

→ [basic_operations.cpp](../02-Math/basic_operations.cpp)

---

## 2. Special Numbers

Each of these is digit extraction or divisor search with one extra rule:

| Name | Rule | Example |
| --- | --- | --- |
| Palindrome | equal to its reverse | 121 |
| Armstrong | sum of `digit^(number of digits)` equals the number | 153 = 1 + 125 + 27 |
| Perfect | sum of proper divisors equals the number | 28 = 1 + 2 + 4 + 7 + 14 |
| Happy | repeated sum of squared digits reaches 1 | 7 → 49 → 97 → 130 → 10 → 1 |

A number that is not happy runs into a **cycle**, so the program stores the values it has seen. Floyd's slow and fast pointers do the same in O(1) space; see [Tortoise and Hare](../../Module%2006-Linked%20List/notes/03-Tortoise-and-Hare.md).

→ [special_numbers.cpp](../02-Math/special_numbers.cpp)

---

## 3. Primes — Test and Sieve

**One number.** If `n = a · b`, the smaller factor is at most `√n`. Checking further only finds the partners again.

Every prime above 3 has the form `6k ± 1`, because the other remainders are divisible by 2 or 3. That leaves two candidates in every six numbers:

```cpp
if (n <= 1) return false;
if (n <= 3) return true;
if (n % 2 == 0 || n % 3 == 0) return false;
for (int i = 5; i * i <= n; i += 6)
    if (n % i == 0 || n % (i + 2) == 0) return false;
return true;
```

**All primes up to `n`.** Turn the question around: do not test each number, cross out the multiples of each prime.

```cpp
for (int i = 2; i <= n; i++) {
    if (!sieve[i]) continue;
    primes.push_back(i);
    for (long long j = (long long)i * i; j <= n; j += i) sieve[j] = false;
}
```

Crossing out starts at `i * i`: any smaller multiple has a smaller prime factor and is already gone. The `long long` matters because `i * i` overflows `int` for large `i`.

| Task | Time |
| --- | --- |
| Test one number | O(√n) |
| Sieve up to `n` | O(n log log n) time, O(n) space |
| Prime factors of one number | O(√n) |

[Sieve and Number Theory](../../Module%2008-Bit%20Manipulation/notes/06-Sieve-and-Number-Theory.md) continues with the smallest-prime-factor sieve.

→ [prime_operations.cpp](../02-Math/prime_operations.cpp)

---

## 4. Divisors in Pairs

Every divisor `i <= √n` has a partner `n / i`. Collect both, and take care of the square root:

```cpp
for (int i = 1; i * i <= n; i++) {
    if (n % i == 0) {
        divisors.push_back(i);
        if (i * i != n) divisors.push_back(n / i);   // 6 * 6 = 36: add 6 once
    }
}
```

The pairs come out unsorted, so sort at the end if the order matters.

---

## 5. GCD and LCM — Euclid's Algorithm

**Key fact:** `gcd(a, b) = gcd(b, a % b)`. Any common divisor of `a` and `b` also divides `a − q·b`, which is the remainder. So the pair can shrink without changing the answer.

```cpp
while (b != 0) {
    int temp = b;
    b = a % b;
    a = temp;
}
return a;
```

```
gcd(48, 18):  (48, 18) -> (18, 12) -> (12, 6) -> (6, 0)  -> 6
```

The remainder at least halves every two steps, so this takes **O(log min(a, b))**.

- **LCM** from GCD: `a / gcd(a, b) * b`. Dividing first keeps the product small.
- **Several numbers:** fold them, `gcd(gcd(a, b), c)`. The same works for LCM.

→ [gcd_lcm_operations.cpp](../02-Math/gcd_lcm_operations.cpp)

---

## 6. Fast Power

Write the exponent in binary and square the base once per bit:

```cpp
long long result = 1, b = base;
while (exp > 0) {
    if (exp % 2 == 1) result *= b;   // this bit is part of the exponent
    b *= b;                          // base^1, base^2, base^4, ...
    exp /= 2;
}
```

```
3^13, 13 = 1101b:   3^1 * 3^4 * 3^8 = 3 * 81 * 6561 = 1594323
```

This needs **O(log exp)** multiplications instead of `exp`. With a modulus, reduce after every multiplication. [Recursion Fundamentals](../../Module%2007-Recursion/notes/01-Recursion-Fundamentals.md#7-halving-the-problem--fast-exponentiation) §7 derives the recursive form.

→ [utility_operations.cpp](../02-Math/utility_operations.cpp)

---

## 7. Fibonacci with Two Variables

Each value needs only the two before it, so an array is optional:

```cpp
int a = 0, b = 1;
while (b < n) { int temp = b; b = a + b; a = temp; }
return b == n || n == 0;      // is n a Fibonacci number?
```

This "keep only what the next step reads" is exactly the space optimisation used in [DP Fundamentals](../../Module%2016-Dynamic%20Programming/notes/01-DP-Fundamentals.md#6-step-four--less-space) §6.

→ [fibonacci_operations.cpp](../02-Math/fibonacci_operations.cpp)

---

## 8. Common Pitfalls

1. **`n == 0` in digit loops.** `while (n > 0)` never runs, so 0 is reported as having no digits.
2. **Negative input.** In C++ `-47 % 10` is `-7`. Take `abs` first and restore the sign at the end.
3. **Overflow when reversing.** The reverse of a 10-digit `int` may not fit; use `long long` or check before multiplying.
4. **`a * b / gcd`** overflows although the LCM itself fits. Divide first.
5. **`i <= sqrt(n)` with doubles** can be off by one for large values. `i * i <= n` is exact as long as `i * i` fits.
6. **Treating 1 as a prime.** It is not, and neither are 0 and negative numbers.
7. **Comparing `pow` results.** `pow` returns a `double`; round it before using it as an integer.

---

## 9. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Basic operations | Digit loops | [basic_operations.cpp](../02-Math/basic_operations.cpp) |
| Special numbers | Digit and divisor rules | [special_numbers.cpp](../02-Math/special_numbers.cpp) |
| Prime operations | Trial division, sieve, factors | [prime_operations.cpp](../02-Math/prime_operations.cpp) |
| GCD LCM operations | Euclid's algorithm | [gcd_lcm_operations.cpp](../02-Math/gcd_lcm_operations.cpp) |
| Utility operations | Fast power, divisors, binary, set bits | [utility_operations.cpp](../02-Math/utility_operations.cpp) |
| Fibonacci operations | Series and membership | [fibonacci_operations.cpp](../02-Math/fibonacci_operations.cpp) |

---

## Cheat Sheet

| Task | Tool | Time |
| --- | --- | --- |
| Digits of `n` | `% 10`, `/ 10` | O(log n) |
| Is `n` prime | trial division up to `√n` | O(√n) |
| All primes `<= n` | sieve, start at `i * i` | O(n log log n) |
| All divisors | pairs `(i, n / i)` | O(√n) |
| GCD | `(a, b) -> (b, a % b)` | O(log min(a, b)) |
| `base^exp` | square and halve | O(log exp) |
