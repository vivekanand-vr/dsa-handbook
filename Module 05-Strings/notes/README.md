# Strings — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 05-Strings](../). The note gives the idea, the templates, worked traces and pitfalls; this page shows which technique belongs to which problem file.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [KMP and the LPS Array](01-KMP-and-LPS.md) | prefix-function construction, linear pattern search, periods and borders, shortest palindrome, happy prefix |
| — | [C++ `std::string`](../../C%2B%2B%20Data%20Structures/02-CPP-String-Reference.md) | member functions, conversions, pitfalls |

---

## Which technique for which problem?

```
Is it about the LETTERS, not their order?
|
+-- same letters, most frequent letter      -> count into an array of 26 / 256
+-- one-to-one renaming                     -> two lookup tables, both ways

BRACKETS and depth, one kind of bracket?    -> a single balance counter

READ the string piece by piece?
|
+-- numbers, versions, words                -> index loop, stop at separators
+-- a number that may not fit               -> test for overflow BEFORE adding
+-- symbol values that depend on the next   -> look one character ahead

FIND a pattern in a text?
|
+-- worst case must be linear               -> KMP                          [01]
+-- match length at every position          -> Z function
+-- many candidates, compare fast           -> rolling hash (Rabin-Karp)
+-- is it a rotation?                       -> search in s + s

PALINDROMES?
|
+-- longest substring                       -> expand around each centre
+-- complete it at the front                -> LPS of s + '#' + reverse(s)  [01]
+-- count distinct subsequences             -> interval DP

SUBSTRINGS that satisfy a count?
|
+-- exactly k distinct                      -> atMost(k) - atMost(k - 1)
+-- a value for every substring             -> fix the left end, extend right
```

---

## Technique index by problem

### 01-Basic

| Problem | Technique |
| --- | --- |
| [01 Remove outermost parentheses](../01-Basic/01-remove_outermost_parentheses.cpp) | Balance counter, skip depth 0 |
| [02 Reverse words](../01-Basic/02-reverse_words.cpp) | Read the words from right to left |
| [03 Largest odd number](../01-Basic/03-largest_odd_number.cpp) | Drop even digits from the end |
| [04 Longest common prefix](../01-Basic/04-longest_common_prefix.cpp) | Compare column by column |
| [05 Isomorphic strings](../01-Basic/05-isomorphic_strings.cpp) | Two lookup tables, one per direction |
| [06 Rotate string](../01-Basic/06-rotate_string.cpp) | Search in `s + s`; linear with [KMP and LPS](01-KMP-and-LPS.md#6-the-search-loop) §6 |
| [07 Valid anagram](../01-Basic/07-valid_angram.cpp) | Letter counts |

### 02-Medium

| Problem | Technique |
| --- | --- |
| [01 Sort characters by frequency](../02-Medium/01-sort_characters_by_frequency.cpp) | Count, then sort the distinct letters |
| [02 Max depth of parentheses](../02-Medium/02-max_depth_of_paranthesis.cpp) | Largest value of the balance counter |
| [03 Roman to integer](../02-Medium/03-roman_to_integer.cpp) | Subtract if the next symbol is larger |
| [05 Subarrays with K different integers](../02-Medium/05-subarrays_with_k_different_integers.cpp) | `atMost(k) − atMost(k − 1)` — see [Sliding Window](../../Module%2010-Sliding%20Window%20%26%20Two%20Pointers/notes/01-Sliding-Window.md) |
| [06 Atoi](../02-Medium/06-atoi.cpp) | Guarded parse, overflow check inside the loop |
| [07 Longest palindromic substring](../02-Medium/07-longest_palindromic_substring.cpp) | Expand around `2n − 1` centres |
| [08 Beauty sum](../02-Medium/08-beauty_sum.cpp) | Fix the left end, carry the counts along |
| [09 Compare version numbers](../02-Medium/09-compare_version_numbers.cpp) | Read one number from each version at a time |

### 03-Hard

| Problem | Technique |
| --- | --- |
| [01 Min add brackets](../03-Hard/01-min_add_brackets.cpp) | Balance counter, add when it would drop below 0 |
| [02 Count and say](../03-Hard/02-count_and_say.cpp) | Run-length encoding, repeated |
| [03 Index of first occurring string](../03-Hard/03-index_of_first_occuring_string.cpp) | Prefix function — [KMP and LPS](01-KMP-and-LPS.md#6-the-search-loop) §6 |
| [04 Repeated string match](../03-Hard/04-repeated_string_match.cpp) | Repeat `⌈m / n⌉` or one more time — [KMP and LPS](01-KMP-and-LPS.md#87-repeated-string-match) §8.7 |
| [05 Shortest palindrome](../03-Hard/05-shortest_palindrome.cpp) | LPS of `s + '#' + reverse(s)` — [KMP and LPS](01-KMP-and-LPS.md#86-shortest-palindrome-leetcode-214) §8.6 |
| [06 Longest happy prefix](../03-Hard/06-longest_happy_prefix.cpp) | The last LPS value — [KMP and LPS](01-KMP-and-LPS.md#83-longest-happy-prefix-leetcode-1392) §8.3 |
| [07 Count palindromic subsequences](../03-Hard/07-count_palindromic_subsequences.cpp) | Interval DP that removes duplicates |
| [08 Z function](../03-Hard/08-z_function.cpp) | Reuse the match that reaches furthest right |
| [09 Rabin Karp](../03-Hard/09-rabin_karp.cpp) | Rolling hash, verify on a hit |

---

## Patterns to note

| Pattern | Idea | Watch out for |
| --- | --- | --- |
| **Counting array** | `cnt[c - 'a']++` replaces a map | the alphabet: upper case, digits and spaces need 128 or 256 slots |
| **Balance counter** | `+1` on `(`, `−1` on `)`; the string is valid if it never drops below 0 and ends at 0 | several kinds of brackets need a stack |
| **Expand around the centre** | a palindrome is symmetric around a letter or a gap | the even-length centres |
| **Prefix function** | how much of the match survives a mismatch | the separator must not occur in the text |
| **Z function** | `z[i]` = length of the common prefix of `s` and `s[i..]` | reuse the window only while `i < r` |
| **Rolling hash** | remove the left letter, add the right one | equal hashes do not prove equal strings |

**Three linear matchers.** KMP and Z are O(n + m) in the worst case. Rabin-Karp is O(n + m) on average, and O(n · m) if every window has to be verified, but it extends easily to several patterns of the same length.

---

## Related problems in other modules

| Problem | Connection |
| --- | --- |
| [Sliding Window](../../Module%2010-Sliding%20Window%20%26%20Two%20Pointers/notes/01-Sliding-Window.md) | longest or shortest substring under a condition |
| [String DP](../../Module%2016-Dynamic%20Programming/notes/04-String-DP.md) | two strings compared letter by letter: LCS, edit distance |
| [Trie Fundamentals](../../Module%2017-Tries/notes/01-Trie-Fundamentals.md) | many words that share prefixes |
| [Constrained Generation](../../Module%2007-Recursion/notes/05-Constrained-Generation.md) | generating strings under a rule |
| [Stack Matching and Auxiliary Stacks](../../Module%2009-Stacks%20%26%20Queues/notes/02-Stack-Matching-and-Auxiliary-Stacks.md) | several kinds of brackets |

---

## The one idea behind most of this module

**Carry a small summary instead of rereading the string.** A balance, 26 counts, an LPS value or a hash each describe everything that matters about the characters seen so far. If the summary can be updated in O(1) when one character enters or leaves, the whole solution is linear.
