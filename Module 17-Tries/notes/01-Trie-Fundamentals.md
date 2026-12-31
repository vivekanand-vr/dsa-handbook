# Trie Fundamentals — One Node per Prefix

> A trie is a tree of letters. Each edge is one character, each node is the prefix spelled on the way to it. Insert, search and prefix lookup all take **O(length of the word)**, no matter how many words are stored.

---

## Table of Contents

1. [The Core Idea](#1-the-core-idea)
2. [The Node](#2-the-node)
3. [Insert, Search, Starts With](#3-insert-search-starts-with)
4. [Counters and Erase](#4-counters-and-erase)
5. [Words Whose Prefixes Are All Words](#5-words-whose-prefixes-are-all-words)
6. [Distinct Substrings](#6-distinct-substrings)
7. [Trie or Hash Set?](#7-trie-or-hash-set)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. The Core Idea

```
words: "app", "apple", "bat"

          (root)
          /    \
         a      b
         |      |
         p      a
         |      |
         p*     t*          * = a word ends here
         |
         l
         |
         e*
```

"app" and "apple" share three nodes. The mark `*` is needed because "app" is a word while "ap" is only a prefix.

---

## 2. The Node

```cpp
class TrieNode {
 public:
  TrieNode* links[26];   // one pointer per letter, nullptr = no such way
  bool isEndOfWord;
  ...
  bool containsKey(char c) { return links[c - 'a'] != nullptr; }
  TrieNode* getKey(char c) { return links[c - 'a']; }
};
```

The letter itself is not stored. It is given by **which** link is used. For a large alphabet, replace the array by `unordered_map<char, TrieNode*>`: less memory for sparse nodes, but slower steps.

---

## 3. Insert, Search, Starts With

All three are the same walk. They differ only in what happens at a missing link and at the end.

| Operation | Link missing | Walk finished |
| --- | --- | --- |
| `insert` | create the node | set the end mark |
| `search` | return `false` | return the end mark |
| `startsWith` | return `false` | return `true` |

```cpp
void insert(string word) {
    TrieNode* node = root;
    for (char c : word) {
        if (!node->containsKey(c)) node->putKey(c, new TrieNode());
        node = node->getKey(c);
    }
    node->setEnd();
}
```

`startsWith` can return `true` at once because nodes are only created for words, so some word continues below every node.

→ [01-implement_trie.cpp](../01-Theory/01-implement_trie.cpp)

---

## 4. Counters and Erase

A flag cannot say how many copies of a word exist, and it cannot tell whether a node is still needed after a removal. Two counters can:

| Counter | Meaning | Changed by `insert` |
| --- | --- | --- |
| `cntPrefix` | words that pass through this node | `+1` on every node of the path |
| `cntEndWith` | words that stop at this node | `+1` on the last node |

- `countWordsEqualTo(w)` is `cntEndWith` at the last node.
- `countWordsStartingWith(p)` is `cntPrefix` at the last node.
- `erase(w)` walks the path and subtracts. Check first that the word is present, or the counters of other words are damaged.

```
insert "app", "apple", "app"
node "app":    cntPrefix 3, cntEndWith 2
node "apple":  cntPrefix 1, cntEndWith 1
erase "app" -> node "app": cntPrefix 2, cntEndWith 1
```

→ [01-implement_trie_II.cpp](../02-Problems/01-implement_trie_II.cpp)

---

## 5. Words Whose Prefixes Are All Words

Insert every word. A word qualifies when **every** node on its path is an end. Compare lengths first and the alphabetical order second.

```
"n", "ni", "nin", "ninj", "ninja", "ninga"
"ninja": n* i* n* j* a*   -> all ends: valid
"ninga": n* i* n* g       -> "ning" is not a word: invalid
```

→ [02-longest_string_with_all_prefixes.cpp](../02-Problems/02-longest_string_with_all_prefixes.cpp)

---

## 6. Distinct Substrings

Every substring is a prefix of some suffix. Insert all suffixes; equal substrings follow the same path, so **each node is one distinct substring**. Count nodes as they are created; the root stands for the empty string.

```
"aba": suffixes "aba", "ba", "a"
nodes: a, ab, aba, b, ba      -> 5 distinct substrings
```

O(n²) time and up to O(n²) nodes. For long strings, a suffix array or suffix automaton does it with far less memory.

→ [03-number_of_distinct_substrings.cpp](../02-Problems/03-number_of_distinct_substrings.cpp)

---

## 7. Trie or Hash Set?

| Need | Hash set | Trie |
| --- | --- | --- |
| Exact lookup | O(L) on average, less memory | O(L) |
| Any word with this prefix | scan everything | O(L) |
| Words in alphabetical order | sort them | depth-first walk |
| Stop as soon as no word can match | no | yes |

`L` is the length of the query. If prefixes never matter, use the hash set.

---

## 8. Common Pitfalls

1. **Returning `true` from `search` when the path exists.** The end mark decides; "ap" is not a word.
2. **Uninitialised links.** An array of raw pointers holds garbage until the constructor sets it to `nullptr`.
3. **Assuming lowercase letters.** `c - 'a'` with an uppercase letter is a negative index.
4. **Erasing a word that is not stored.**
5. **Memory.** 26 pointers are 208 bytes per node on a 64-bit machine; a million nodes are over 200 MB.

---

## 9. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Implement trie | Insert, search, startsWith | [01/01](../01-Theory/01-implement_trie.cpp) |
| Implement trie II | Counters, erase | [02/01](../02-Problems/01-implement_trie_II.cpp) |
| Longest string with all prefixes | All prefixes are words | [02/02](../02-Problems/02-longest_string_with_all_prefixes.cpp) |
| Number of distinct substrings | Suffixes, count nodes | [02/03](../02-Problems/03-number_of_distinct_substrings.cpp) |

---

## Cheat Sheet

| Task | Node data | Time |
| --- | --- | --- |
| Exact word / prefix | end flag | O(L) |
| Counting and erasing | `cntPrefix`, `cntEndWith` | O(L) |
| Longest word built letter by letter | end flag | O(total letters) |
| Distinct substrings | none, count the nodes | O(n²) |
