# Data Structures and Algorithms (DSA) Repository

Welcome to the **DSA Repository**! This repository contains a comprehensive collection of Data Structures and Algorithms (DSA) resources, including code implementations, categorized modules, and related notes. The goal is to help you learn and practice DSA concepts effectively.

Every solved problem follows the same format, described in [Problem File Format](#problem-file-format) below. Where a module covers recurring techniques across multiple problems (currently Arrays, Binary Search, Strings, Linked List, Recursion, Bit Manipulation, Stacks & Queues, Sliding Window & Two Pointers, and Greedy Algorithms), a `notes/` folder inside it collects the theory in one place.

The same files also power the **[DSA Handbook](platform/)**, a static site with a page per problem and a step-by-step visualization for every problem outside DSA Fundamentals. See [Keeping the site in step](#keeping-the-site-in-step) before changing a solution.

### Repository Structure

| Module                                                              | Topics                                                | Problems                             | Concept Notes                                                                                                             |
| ------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| [Analysis of Algorithms](Analysis%20of%20algorithms/)               | Big O, complexity from code, sorting compared, cheat sheet | 4-part guide (not problem-based) | —                                                                                                                         |
| [Module 01 - DSA Fundamentals](Module%2001-DSA%20Fundamentals/)     | Patterns, math basics, recursion                      | 16                                   | —                                                                                                                         |
| [Module 02 - Sorting Algorithms](Module%2002-Sorting%20Algorithms/) | Bubble, insertion, selection, merge, quick sort       | 5                                    | [SORTING_ALGORITHMS.md](Module%2002-Sorting%20Algorithms/SORTING_ALGORITHMS.md)                                           |
| [Module 03 - Arrays](Module%2003-Arrays/)                           | Easy / Medium / Hard array problems                   | 37                                   | [notes/](Module%2003-Arrays/notes/) — subarrays, prefix sum, Kadane's, two pointers, Boyer–Moore |
| [Module 04 - Binary Search](Module%2004-Binary%20Search/)           | Binary search on 1D / 2D arrays and on answers        | 33                                   | [notes/](Module%2004-Binary%20Search/notes/) — fundamentals, bounds / floor / ceil, rotated arrays, implicit conditions, search on answers, 2D & two-array partitions |
| [Module 05 - Strings](Module%2005-Strings/)                         | Basic / Medium / Hard string problems                 | 21                                   | [01-KMP-and-LPS.md](Module%2005-Strings/notes/01-KMP-and-LPS.md) — KMP, the LPS array, periods, shortest palindrome        |
| [Module 06 - Linked List](Module%2006-Linked%20List/)               | Singly / Doubly / Medium / Hard linked list problems | 28                                   | [notes/](Module%2006-Linked%20List/notes/) — traversal shapes, insert/delete, dummy node, doubly linked rewiring, sentinels, tortoise & hare |
| [Module 07 - Recursion](Module%2007-Recursion/)                     | Basic recursion, subsequence / backtracking patterns, try-all-combos | 22                                   | [notes/](Module%2007-Recursion/notes/) — fundamentals, backtracking, subsequence patterns, duplicates & pruning, constrained generation |
| [Module 08 - Bit Manipulation](Module%2008-Bit%20Manipulation/)     | Easy / Medium / Advanced Math                         | 18                                   | [notes/](Module%2008-Bit%20Manipulation/notes/) — operators, masking, set-bit counting, XOR, advanced tricks, sieves      |
| [Module 09 - Stacks & Queues](Module%2009-Stacks%20%26%20Queues/)         | Implementations, expression conversions, monotonic stack / deque, LRU / LFU caches | 30 | [notes/](Module%2009-Stacks%20%26%20Queues/notes/) — fundamentals, matching & auxiliary stacks, infix/prefix/postfix, monotonic stack, monotonic deque |
| [Module 10 - Sliding Window & Two Pointers](Module%2010-Sliding%20Window%20%26%20Two%20Pointers/) | Medium / Hard window and pointer problems | 14 | [notes/](Module%2010-Sliding%20Window%20%26%20Two%20Pointers/notes/) — window templates, measuring vs counting, distinct-count windows, exactly-K reduction, pointer shapes |
| [Module 11 - Heaps](Module%2011-Heaps/)                             | Heap implementations, k-th / top-k, merging, running median, scheduling | 17                        | —                                                                                                                         |
| [Module 12 - Greedy Algorithms](Module%2012-Greedy%20Algorithms/)   | Easy / Medium greedy problems, intervals              | 15                                   | [notes/](Module%2012-Greedy%20Algorithms/notes/) — scheduling & sequencing, interval problems                             |
| [Module 13 - Binary Trees](Module%2013-Binary%20Trees/)             | Traversals (recursive, iterative, Morris), views, paths, construction | 33                    | —                                                                                                                         |
| [Module 14 - Binary Search Trees](Module%2014-Binary%20Search%20Trees/) | Search, ceil / floor, insert, delete, validation, LCA, iterator, recovery | 15                                   | —                                                                                                                         |
| [Module 15 - Graphs](Module%2015-Graphs/)                           | BFS / DFS, topological sort, shortest paths, MST & disjoint sets, other algorithms | 50       | —                                                                                                                         |
| [Module 16 - Dynamic Programming](Module%2016-Dynamic%20Programming/) | 1D, 2D & grids, subsequences, strings, stocks, LIS, MCM & partition, squares | 56          | —                                                                                                                         |
| [Module 17 - Tries](Module%2017-Tries/)                             | Word tries and bit tries (maximum XOR)                | 6                                    | —                                                                                                                         |
| [C++ Data Structures](C%2B%2B%20Data%20Structures/)                 | Language-level container references (not module-based) | 9-part reference                     | `std::vector`, `std::string`, `std::map`/`unordered_map`, `std::pair`, `std::stack`, `std::queue`, `std::deque`, `std::priority_queue`, `std::set`/`multiset`/`unordered_set` — member functions, STL algorithms, complexities, pitfalls |

### Problem File Format

Every problem file is self-contained and laid out in the same nine parts, so any file can be read top to bottom without cross-referencing anything else:

| # | Part | What it holds |
| --- | --- | --- |
| 1 | Includes | `#include <bits/stdc++.h>` and `using namespace std;` |
| 2 | `// Q:` | the problem statement, in full |
| 3 | `// Example:` | one or more worked input → output pairs |
| 4 | `/* Approach */` | **why** the algorithm works — the insight, the invariant, and what the naive attempt gets wrong |
| 5 | `Algorithm Steps` | the same approach as numbered, implementable steps |
| 6 | `Time / Space Complexity` | stated explicitly, with the reasoning for the bound |
| 7 | The solution | the function itself, with sparse inline comments on the non-obvious lines |
| 8 | `main()` | runs the examples so the file compiles and demonstrates itself |
| 9 | `/* DRY RUN */` | a full iteration-by-iteration trace of one concrete input |

```cpp
#include <bits/stdc++.h>
using namespace std;

// Q: <the problem statement>
//
// Example:
// <input> -> <output>

/*
    Approach: <name of the technique>

    - <why this works; the key insight, not a restatement of the code>

    Algorithm Steps
    ----------------
    1. <step>
    2. <step>

    Time Complexity: O(...) - <why>
    Space Complexity: O(...) - <why>
*/
returnType solutionName(args) {
    // <inline comments only where the WHY is non-obvious>
}

int main() {
    // runs the examples from the header
}

/*
    ==========================================================================
    DRY RUN: <input>   (n = ..., answer = ...)
    ==========================================================================

      index:   0   1   2
      value:   a   b   c

    Tracked state:
      <var> - <what it means>

    Initial state: ...

    --------------------------------------------------------------------------
    <iteration 1>
      <verb>      <what changed>   -> <new state>
    --------------------------------------------------------------------------
    <iteration 2>
      ...

    RETURN <value>

    Summary table
    | i | ... | ... |
    |---|-----|-----|

    <closing note: the step count behind the complexity claim, the invariant
     that makes it correct, or the one subtlety a reader would trip on>
*/
```

Dynamic programming files show three versions of the same solution, in order: memoization, tabulation, and space optimized.

The **dry run** is the part that makes these files worth re-reading: it walks a single concrete input through the algorithm one iteration at a time, showing how every pointer, counter, map and array cell changes — including the inner-loop steps that are easy to get wrong. Where an algorithm has a non-obvious mechanism (a window shrinking by more than one position, a pointer that deliberately does not advance, a bitmask enumeration), the trace breaks that moment out step by step.

### How to Use

1. Clone the repository:
   ```bash
   git clone https://github.com/vivekanand-vr/ds-algo-resources.git
   ```
2. Navigate to the desired module and open the `.cpp` files to explore the code.
3. Compile and run the programs using your preferred C++ compiler, e.g.:
   ```bash
   g++ -std=c++17 -O2 path/to/file.cpp -o solution && ./solution
   ```
4. For modules with a `notes/` folder (Arrays, Binary Search, Strings, Linked List, Recursion, Bit Manipulation, Stacks & Queues, Sliding Window & Two Pointers, Greedy Algorithms), start with its `README.md` (or, for Strings and Greedy Algorithms, the notes themselves) for a technique-selection guide before diving into individual problems.
5. To browse everything as a website with visualizations, see [platform/README.md](platform/README.md).

### Keeping the site in step

The [DSA Handbook](platform/) reads the `.cpp` files directly, so **a change to a solution is not finished until the site is updated too**:

1. **Visualization:** each problem's animation in `platform/src/viz/` points at lines of the C++ code (`at`) and at function names (`fns`). If you rename a function, change a line, or restructure the solution, update those, and update any note that describes the old code.
2. **Program output:** run `npm run outputs` in `platform/` so the page shows what the new code prints.
3. **Checks:** run `npm test` and `npm run check` in `platform/`. `npm test` fails when a visualization points at a line that no longer exists, but it cannot tell when a line still exists but now means something else, so step through the player for the changed problem.
4. New problem: follow [Add a problem](platform/README.md#add-a-problem) and [Add a visualization](platform/README.md#add-a-visualization).
