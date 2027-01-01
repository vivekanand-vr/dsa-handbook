# Modular Arithmetic — Counting Modulo a Prime

> "Print the answer modulo 10⁹ + 7" appears in most counting problems. Adding, subtracting and multiplying work as usual. Division needs an inverse, exponents are reduced by p − 1 and not by p, and binomial coefficients come from two tables.

---

## Table of Contents

1. [The Rules](#1-the-rules)
2. [Fast Powers](#2-fast-powers)
3. [Dividing with an Inverse](#3-dividing-with-an-inverse)
4. [Binomial Coefficients](#4-binomial-coefficients)
5. [Counting by Multiplying](#5-counting-by-multiplying)
6. [Common Pitfalls](#6-common-pitfalls)
7. [Related Problems in This Module](#7-related-problems-in-this-module)

---

## 1. The Rules

```cpp
(a + b) % M
(a - b + M) % M        // a - b may be negative
(a * b) % M            // in long long: up to 10^18
```

Take the remainder after **every** multiplication. Dividing is not allowed: 10 / 5 = 2, but modulo 7 the 10 has become 3, and 3 / 5 means nothing.

Why 10⁹ + 7? It is prime, so inverses exist, and the product of two remainders still fits into `long long`.

---

## 2. Fast Powers

Follow the binary digits of the exponent and square the base each time:

```
2^27,  27 = 11011
digit     1    1    0    1      1
base      2    4    16   256    65536
result    2    8    8    2048   134217728
```

About log2(exponent) rounds. [Power (x to the n)](../../Module%2008-Bit%20Manipulation/03-Advanced%20Math/05-pow.cpp) is the same method without a modulus.

**Fermat's little theorem:** for a prime p and a not divisible by p,

```
a^(p-1) = 1   (mod p)
```

So exponents only matter **modulo p − 1**. That turns a tower like a^(b^c) into two ordinary powers.

→ [01-exponentiation_II.cpp](../04-Modular%20Arithmetic/01-exponentiation_II.cpp)

---

## 3. Dividing with an Inverse

The inverse of x is the number y with x · y = 1 (mod p). Dividing by x is multiplying by y. From Fermat, x · x^(p−2) = 1, so:

```cpp
long long inverse = power(x, MOD - 2);
```

Example modulo 7: the inverse of 5 is 5⁵ = 3125 = 3, and indeed 5 · 3 = 15 = 1. Then 10 / 5 becomes 3 · 3 = 9 = 2.

This needs a **prime** modulus, and x must not be a multiple of it.

---

## 4. Binomial Coefficients

C(a, b) is the number of ways to choose b things from a.

| Limits | Method |
| --- | --- |
| a up to about 5,000 | Pascal's triangle: `C[i][j] = C[i-1][j-1] + C[i-1][j]`, no inverses |
| a up to a few million, prime modulus | tables of `i!` and `1 / i!` |

For the tables, only the last inverse is computed with a power. The others follow from `1 / (i-1)! = i · 1 / i!`:

```cpp
inv[n] = power(fact[n], MOD - 2);
for (int i = n; i >= 1; --i) inv[i - 1] = inv[i] * i % MOD;
```

→ [02-binomial_coefficients.cpp](../04-Modular%20Arithmetic/02-binomial_coefficients.cpp)

---

## 5. Counting by Multiplying

Three sentences solve many counting problems:

- **Independent choices multiply.**
- **Cases that exclude each other add up.**
- **Two fixed orders of lengths l and r can be mixed in C(l + r, l) ways:** choose which places belong to the first one.

*In how many orders can numbers be inserted to get the same BST?* The root is first. The left and the right side never influence each other, so mix them: `C(l + r, l) * ways(left) * ways(right)`.

→ [03-number_of_ways_to_reorder_array_to_get_same_bst.cpp](../04-Modular%20Arithmetic/03-number_of_ways_to_reorder_array_to_get_same_bst.cpp)

---

## 6. Common Pitfalls

1. **Overflow before the remainder.** `fact[a] * inv[b] * inv[a - b] % MOD` multiplies three numbers first.
2. **Reducing an exponent modulo p.** It is p − 1.
3. **Comparing remainders.** The larger number can have the smaller remainder, so never take a minimum or maximum of reduced values.
4. **Negative results.** Add the modulus after subtracting.
5. **C(a, b) with b > a or b < 0.** The answer is 0, and the tables would be read out of bounds.

---

## 7. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Exponentiation II | Exponent modulo p − 1 | [04/01](../04-Modular%20Arithmetic/01-exponentiation_II.cpp) |
| Binomial coefficients | Factorials and their inverses | [04/02](../04-Modular%20Arithmetic/02-binomial_coefficients.cpp) |
| Ways to reorder an array for the same BST | Mix two orders | [04/03](../04-Modular%20Arithmetic/03-number_of_ways_to_reorder_array_to_get_same_bst.cpp) |

---

## Cheat Sheet

| Task | Code | Time |
| --- | --- | --- |
| Subtract | `(a - b + M) % M` | O(1) |
| Power | squaring | O(log e) |
| Inverse of x | `power(x, M - 2)` | O(log M) |
| C(a, b) after preparation | `fact[a] * inv[b] % M * inv[a - b] % M` | O(1) |
