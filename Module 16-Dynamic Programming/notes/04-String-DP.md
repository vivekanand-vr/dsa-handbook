# String DP — Two Prefixes and Their Last Characters

> `dp[i][j]` describes the first `i` characters of one string and the first `j` of the other. Compare the **last** characters: if they match, both go; if not, at least one of them has to give way. That is n · m states with O(1) work each.

---

## Table of Contents

1. [Longest Common Subsequence](#1-longest-common-subsequence)
2. [Printing the Answer](#2-printing-the-answer)
3. [Common Substring](#3-common-substring)
4. [Palindromes](#4-palindromes)
5. [Turning One String into the Other](#5-turning-one-string-into-the-other)
6. [Distinct Subsequences](#6-distinct-subsequences)
7. [Edit Distance](#7-edit-distance)
8. [Wildcard Matching](#8-wildcard-matching)
9. [Common Pitfalls](#9-common-pitfalls)
10. [Related Problems in This Module](#10-related-problems-in-this-module)

---

## 1. Longest Common Subsequence

```
a[i-1] == b[j-1]:   dp[i][j] = 1 + dp[i-1][j-1]
otherwise:          dp[i][j] = max( dp[i-1][j], dp[i][j-1] )
```

```
        ""  a  c  e
   ""    0  0  0  0
   a     0  1  1  1
   b     0  1  1  1
   c     0  1  2  2
   d     0  1  2  2
   e     0  1  2  3       LCS("abcde", "ace") = 3
```

Row 0 and column 0 stand for the empty string, so nothing needs a special case. A row reads only the row above, so two rows are enough: O(n · m) time, O(m) space.

→ [01-longest_common_subsequence.cpp](../04-DP%20on%20Strings/01-longest_common_subsequence.cpp)

---

## 2. Printing the Answer

Keep the full table and walk back from the bottom-right corner:

- Characters equal: they are part of the answer, go diagonally.
- Otherwise go to the larger of the cells above and to the left.

The characters come out backwards, so reverse them at the end.

→ [02-print_longest_common_subsequence.cpp](../04-DP%20on%20Strings/02-print_longest_common_subsequence.cpp)

---

## 3. Common Substring

A substring must be **unbroken**. So the state changes its meaning: the length of the common run that **ends** at these two characters. On a mismatch the run is over, `dp[i][j] = 0`, and the answer is the largest cell, not the last one.

→ [03-longest_common_substring.cpp](../04-DP%20on%20Strings/03-longest_common_substring.cpp)

---

## 4. Palindromes

A palindrome reads the same in both directions, therefore:

- **Longest palindromic subsequence** = `LCS(s, reverse(s))`.
- **Fewest insertions to make `s` a palindrome** = `n − LPS`. Keep the longest palindromic subsequence; every other letter needs one partner.

The trick works for subsequences only. The longest common **substring** of `s` and its reverse can be a piece that is no palindrome: for `"abacdfgdcaba"` it is `"abacd"`, because its mirror image happens to occur elsewhere in the string. For substrings, expand around the centre: [longest palindromic substring](../../Module%2005-Strings/02-Medium/07-longest_palindromic_substring.cpp).

→ [04-longest_palindromic_subsequence.cpp](../04-DP%20on%20Strings/04-longest_palindromic_subsequence.cpp), [05-min_insertions_to_make_palindrome.cpp](../04-DP%20on%20Strings/05-min_insertions_to_make_palindrome.cpp)

---

## 5. Turning One String into the Other

What both strings share can stay:

| Task | Formula |
| --- | --- |
| Insertions + deletions only | `(n − LCS) + (m − LCS)` |
| Shortest common supersequence, length | `n + m − LCS` |

To **build** the supersequence, walk back through the table as in section 2, but write every character: a shared one once, and on a mismatch the character of the string you step back in. Add the rest of whichever string is left over.

→ [06-min_insertions_deletions_to_convert.cpp](../04-DP%20on%20Strings/06-min_insertions_deletions_to_convert.cpp), [07-shortest_common_supersequence.cpp](../04-DP%20on%20Strings/07-shortest_common_supersequence.cpp)

---

## 6. Distinct Subsequences

*How often does `t` occur as a subsequence of `s`?* The last character of `s` can always be ignored; if it matches the last character of `t`, it can also be used:

```
dp[i][j] = dp[i-1][j]  +  ( s[i-1] == t[j-1] ? dp[i-1][j-1] : 0 )
```

`dp[i][0] = 1`, because the empty string occurs once in everything. With one row, run `j` from high to low, for the same reason as in 0/1 knapsack ([Subsequences and Knapsack](03-Subsequences-and-Knapsack.md#6-unbounded--the-direction-rule) §6).

→ [08-distinct_subsequences.cpp](../04-DP%20on%20Strings/08-distinct_subsequences.cpp)

---

## 7. Edit Distance

If the last characters are equal, nothing is paid. Otherwise pay 1 and choose:

| Operation on `a` | Next state |
| --- | --- |
| insert `b[j-1]` | `(i, j − 1)` |
| delete `a[i-1]` | `(i − 1, j)` |
| replace | `(i − 1, j − 1)` |

Base cases: `dp[i][0] = i` (delete everything), `dp[0][j] = j` (insert everything).

```
"horse" -> "ros":   horse -> rorse (replace) -> rose (delete) -> ros (delete)     3
```

→ [09-edit_distance.cpp](../04-DP%20on%20Strings/09-edit_distance.cpp)

---

## 8. Wildcard Matching

| Pattern character | `dp[i][j]` |
| --- | --- |
| letter or `?` | characters fit and `dp[i-1][j-1]` |
| `*` matches nothing | `dp[i][j-1]` |
| `*` matches one more character | `dp[i-1][j]` |

The last line keeps the star, so it can match any number of characters without a loop. An empty text matches only patterns made of stars.

→ [10-wildcard_matching.cpp](../04-DP%20on%20Strings/10-wildcard_matching.cpp)

---

## 9. Common Pitfalls

1. **`a[i]` instead of `a[i - 1]`** once the table has a row for the empty prefix.
2. **Returning `dp[n][m]` for the common substring.** The maximum can be anywhere.
3. **Resetting to 0 on a mismatch in the subsequence version.** Subsequences may skip.
4. **Losing the diagonal** in the one-row LCS. Two rows are simpler.
5. **Overflow while counting** distinct subsequences, even if the final answer fits.
6. **Forgetting the base row of the wildcard table.** `"***"` matches the empty string.

---

## 10. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Longest common subsequence | The base table | [04/01](../04-DP%20on%20Strings/01-longest_common_subsequence.cpp) |
| Print longest common subsequence | Walk back | [04/02](../04-DP%20on%20Strings/02-print_longest_common_subsequence.cpp) |
| Longest common substring | Run that ends here | [04/03](../04-DP%20on%20Strings/03-longest_common_substring.cpp) |
| Longest palindromic subsequence | LCS with the reverse | [04/04](../04-DP%20on%20Strings/04-longest_palindromic_subsequence.cpp) |
| Min insertions to make palindrome | `n − LPS` | [04/05](../04-DP%20on%20Strings/05-min_insertions_to_make_palindrome.cpp) |
| Min insertions deletions to convert | `n + m − 2 · LCS` | [04/06](../04-DP%20on%20Strings/06-min_insertions_deletions_to_convert.cpp) |
| Shortest common supersequence | Walk back, write everything | [04/07](../04-DP%20on%20Strings/07-shortest_common_supersequence.cpp) |
| Distinct subsequences | Use or ignore | [04/08](../04-DP%20on%20Strings/08-distinct_subsequences.cpp) |
| Edit distance | Three operations | [04/09](../04-DP%20on%20Strings/09-edit_distance.cpp) |
| Wildcard matching | Stars | [04/10](../04-DP%20on%20Strings/10-wildcard_matching.cpp) |

---

## Cheat Sheet

| Problem | Match | Mismatch | Answer |
| --- | --- | --- | --- |
| LCS | `1 + diag` | `max(up, left)` | corner |
| Common substring | `1 + diag` | `0` | maximum |
| Distinct subsequences | `up + diag` | `up` | corner |
| Edit distance | `diag` | `1 + min(up, left, diag)` | corner |
| Wildcard `*` | — | `left or up` | corner |
