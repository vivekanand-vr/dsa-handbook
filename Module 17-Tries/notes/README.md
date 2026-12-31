# Tries — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 17-Tries](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Trie Fundamentals](01-Trie-Fundamentals.md) | `TrieNode` with child pointers, insert / search / prefix, counters and erase, prefix-closed words, distinct substrings |
| 02 | [Bit Tries and XOR](02-Bit-Tries-and-XOR.md) | numbers as 31-step paths, the opposite-bit walk, offline queries with a growing trie |
| — | [C++ `std::map` / `unordered_map`](../../C%2B%2B%20Data%20Structures/03-CPP-Map-Reference.md) | the usual alternative when only whole words are looked up |

---

## Which technique for which problem?

```
Questions about WORDS?
|
+-- is this exact word stored                 -> hash set is enough
+-- does any word start with this prefix      -> trie, walk the prefix      [01]
+-- HOW MANY words equal it / start with it   -> trie with two counters     [01]
+-- words may be removed                      -> counters, not a flag       [01]
+-- every prefix of the word is stored too    -> end flag at every step     [01]
+-- count distinct substrings                 -> trie of suffixes, nodes    [01]

Questions about NUMBERS and XOR?
|
+-- largest XOR of two numbers                -> trie of bits, go opposite  [02]
+-- the same, with a limit on one number      -> sort queries, grow trie    [02]
```

---

## Technique index by problem

### 01-Theory

| Problem | Technique |
| --- | --- |
| [01 Implement trie](../01-Theory/01-implement_trie.cpp) | Child pointers + end flag — [Trie Fundamentals](01-Trie-Fundamentals.md#3-insert-search-starts-with) §3 |

### 02-Problems

| Problem | Technique |
| --- | --- |
| [01 Implement trie II](../02-Problems/01-implement_trie_II.cpp) | `cntPrefix` and `cntEndWith` per node — [Trie Fundamentals](01-Trie-Fundamentals.md#4-counters-and-erase) §4 |
| [02 Longest string with all prefixes](../02-Problems/02-longest_string_with_all_prefixes.cpp) | Every node on the path must be an end — [Trie Fundamentals](01-Trie-Fundamentals.md#5-words-whose-prefixes-are-all-words) §5 |
| [03 Number of distinct substrings](../02-Problems/03-number_of_distinct_substrings.cpp) | Insert all suffixes, count the nodes — [Trie Fundamentals](01-Trie-Fundamentals.md#6-distinct-substrings) §6 |
| [04 Maximum XOR of two numbers](../02-Problems/04-maximum_xor_of_two_numbers.cpp) | Walk towards the opposite bit — [Bit Tries](02-Bit-Tries-and-XOR.md#3-the-greedy-walk) §3 |
| [05 Maximum XOR with element from array](../02-Problems/05-maximum_xor_with_element_from_array.cpp) | Offline queries, sorted by limit — [Bit Tries](02-Bit-Tries-and-XOR.md#4-offline-queries) §4 |

---

## Related problems in other modules

| Problem | Connection |
| --- | --- |
| [Longest common prefix](../../Module%2005-Strings/01-Basic/04-longest_common_prefix.cpp) | in a trie: walk while there is a single child and no word ends |
| [Word break](../../Module%2009-Stacks%20%26%20Queues/04-Hard/03-word_break.cpp) | a trie can replace the dictionary set when testing prefixes |
| [XOR Properties and Applications](../../Module%2008-Bit%20Manipulation/notes/04-XOR-Properties-and-Applications.md) | the XOR facts used by the bit trie |

---

## The one idea behind most of this module

**Store shared prefixes once.** A node stands for a prefix, not for a word, and everything that starts with that prefix lives below it. So a question about a prefix is answered by one walk from the root, and its cost depends on the length of the query, not on how many words are stored.
