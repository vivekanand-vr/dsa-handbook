# String Hashing — Comparing Strings as Numbers

> Turn a string into a number so that equal strings get equal numbers. Moving a window by one letter changes the number in O(1), so all windows of a length can be compared in O(n). Different strings can share a number, and you have to decide how to deal with that.

---

## Table of Contents

1. [A String as a Number](#1-a-string-as-a-number)
2. [Rolling the Window](#2-rolling-the-window)
3. [Any Substring in O(1)](#3-any-substring-in-o1)
4. [Collisions](#4-collisions)
5. [Binary Search on the Length](#5-binary-search-on-the-length)
6. [Hashing or Something Else?](#6-hashing-or-something-else)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. A String as a Number

Read the letters as digits in some base B:

```
hash("ban") = b * B^2 + a * B + n        (mod M)
```

With a small alphabet and a short window the number fits completely, and no modulus is needed. DNA has 4 letters, so 10 letters are 20 bits. Then equal numbers **guarantee** equal strings.

→ [01-repeated_dna_sequences.cpp](../03-String%20Hashing/01-repeated_dna_sequences.cpp)

---

## 2. Rolling the Window

From "ban" to "ana" in "banana":

```
take away the front letter:   hash - b * B^2     "an"
move up and append:           (...) * B + a      "ana"
```

Two multiplications per step, however long the window is. `B^(L-1)` is computed once.

---

## 3. Any Substring in O(1)

To compare arbitrary substrings and not just one window length, store the hash of every prefix and the powers of B:

```cpp
// h[i] = hash of the first i letters, pw[i] = B^i
h[i + 1] = (h[i] * B + s[i]) % M;

// hash of s[l .. r-1]
(h[r] - h[l] * pw[r - l] % M + M) % M
```

This is a prefix sum with a shift. Two substrings of the same length are compared in O(1). With binary search on top you also get the longest common beginning of two suffixes, and so their alphabetical order, in O(log n).

---

## 4. Collisions

With a modulus M, two different strings get the same number with a probability of about 1/M. That sounds rare, but in a set of n hashes there are n²/2 pairs. For n = 100,000 and M ≈ 10⁹ you should expect about **five** collisions.

| Remedy | Cost |
| --- | --- |
| Compare the letters when hashes agree | always correct, extra time only on a match |
| Two different moduli, compare pairs | n²/2 pairs against 10¹⁸ |
| One modulus of 2⁶¹ − 1 | needs 128-bit products |

In contests with hacking, such as Codeforces, a **fixed** base can be attacked with a prepared input. Choose the base at random when the program starts.

---

## 5. Binary Search on the Length

*The longest substring that occurs twice.* If length L works, L − 1 works too. So search for the largest L that works, and check each L with one rolling pass:

```
n = 6, lengths 1..5
L = 3 works      -> try longer
L = 4 fails      -> shorter: the answer is 3
```

O(n log n) in total. The same plan finds the longest common substring of two strings.

→ [02-longest_duplicate_substring.cpp](../03-String%20Hashing/02-longest_duplicate_substring.cpp)

---

## 6. Hashing or Something Else?

| Question | Good choice |
| --- | --- |
| Find one pattern in a text | [KMP](../../Module%2005-Strings/notes/01-KMP-and-LPS.md), no collisions |
| Many patterns of the same length | rolling hash and a set |
| Many words, questions about prefixes | [trie](../../Module%2017-Tries/notes/01-Trie-Fundamentals.md) |
| Repeats of unknown length | binary search and rolling hash |
| Compare many pairs of substrings | prefix hashes |

---

## 7. Common Pitfalls

1. **Negative remainders.** After a subtraction add M before taking `%`.
2. **Overflow.** Products reach M², so use `long long` with M ≈ 10⁹.
3. **A letter with value 0.** If `a` counts as 0, then "a" and "aa" get the same hash. Use the character code or start at 1.
4. **Comparing windows of different lengths** by hash alone.
5. **Trusting one 32-bit hash** in a large set, see section 4.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Repeated DNA sequences | Exact code of 2 bits per letter | [03/01](../03-String%20Hashing/01-repeated_dna_sequences.cpp) |
| Longest duplicate substring | Length by binary search, hash with check | [03/02](../03-String%20Hashing/02-longest_duplicate_substring.cpp) |

---

## Cheat Sheet

| Task | Time |
| --- | --- |
| Hash of the first window | O(L) |
| Move the window | O(1) |
| Prefix hashes | O(n) |
| Hash of any substring | O(1) |
| Longest repeat | O(n log n) expected |
