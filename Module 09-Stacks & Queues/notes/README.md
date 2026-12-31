# Stacks & Queues — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 09-Stacks & Queues](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Stack & Queue Fundamentals](01-Stack-and-Queue-Fundamentals.md) | array / circular-buffer / linked-list implementations, dummy head + tail, queue from two stacks, class hygiene |
| 02 | [Stack Patterns — Matching, Simulation & Auxiliary Stacks](02-Stack-Matching-and-Auxiliary-Stacks.md) | balanced parentheses, asteroid collision, min stack, `vector`/`string` as the stack |
| 03 | [Expression Conversions](03-Expression-Conversions.md) | infix / prefix / postfix, operator stack (shunting-yard), associativity, sub-expression stack |
| 04 | [Monotonic Stack](04-Monotonic-Stack.md) | next/previous greater & smaller, strict vs non-strict, circular, online, contribution technique, histogram |
| 05 | [Monotonic Deque](05-Monotonic-Deque.md) | sliding window maximum, front expiry + back discard |
| — | [C++ `std::stack`](../../C%2B%2B%20Data%20Structures/05-CPP-Stack-Reference.md) | member functions, container adaptors, pitfalls |
| — | [C++ `std::queue` / `priority_queue`](../../C%2B%2B%20Data%20Structures/06-CPP-Queue-Reference.md) | queue and heap-backed priority queue |
| — | [C++ `std::deque`](../../C%2B%2B%20Data%20Structures/07-CPP-Deque-Reference.md) | double-ended queue, used by the sliding-window problem |

---

## Which technique for which problem?

```
BUILD the structure itself ("implement X using Y")?
|
+-- fixed capacity, array                      -> top index / circular buffer   [01]
+-- unbounded, linked list                     -> dummy head (+ tail for queue) [01]
+-- queue from stacks / stack from queues      -> pour / rotate                 [01]
+-- stack + O(1) getMin                        -> auxiliary stack               [02]

NESTED / "most recent first" structure?
+-- brackets close in reverse order            -> push opens, match on close    [02]
+-- items cancel against their neighbour       -> stack of survivors, while-pop [02]

EXPRESSION in one notation, need another?
+-- input is infix                             -> operator stack                [03]
+-- input is prefix or postfix                 -> stack of sub-expressions      [03]

"Nearest greater / smaller element" on a side?
+-- plain, one array                           -> monotonic stack               [04]
+-- array is circular                          -> scan 2n with i % n            [04]
+-- values arrive one at a time                -> monotonic stack of (val, day) [04]
+-- sum over all subarrays of min / max        -> contribution: span x span     [04]
+-- remove digits to minimise a number         -> increasing stack of digits    [04]
+-- rectangle in a histogram / binary matrix   -> pop on >=, width = i-newTop-1 [04]

Extremum of every window of size k?            -> monotonic deque               [05]
```

---

## Technique index by problem

### 01-Learning

| Problem | Technique |
| --- | --- |
| [01 Stack using array](../01-Learning/01-implement_stack_using_array.cpp) | `top` index, guarded push/pop — [Fundamentals](01-Stack-and-Queue-Fundamentals.md) §2 |
| [02 Queue using array](../01-Learning/02-implement_queue_using_array.cpp) | Circular buffer + `size` — [Fundamentals](01-Stack-and-Queue-Fundamentals.md) §3 |
| [03 Stack using queue](../01-Learning/03-implement_stack_using_queue.cpp) | One queue, rotate on push — [Fundamentals](01-Stack-and-Queue-Fundamentals.md) §7 |
| [04 Queue using stack](../01-Learning/04-implement_queue_using_stack.cpp) | Two stacks, costly push — [Fundamentals](01-Stack-and-Queue-Fundamentals.md) §6 |
| [05 Stack using linked list](../01-Learning/05-implement_stack_using_linked_list.cpp) | Dummy head, top = `head->next` — [Fundamentals](01-Stack-and-Queue-Fundamentals.md) §4 |
| [06 Queue using linked list](../01-Learning/06-implement_queue_using_linked_list.cpp) | Dummy head + `tail` — [Fundamentals](01-Stack-and-Queue-Fundamentals.md) §5 |
| [07 Balanced parenthesis](../01-Learning/07-balanced_parenthesis.cpp) | Matching pairs — [Patterns](02-Stack-Matching-and-Auxiliary-Stacks.md) §2 |
| [08 Min stack](../01-Learning/08-implement_min_stack.cpp) | Auxiliary stack — [Patterns](02-Stack-Matching-and-Auxiliary-Stacks.md) §4 |

### 02-Conversions

| Problem | Technique |
| --- | --- |
| [01 Infix → postfix](../02-Conversions/01-infix_to_postfix.cpp) | Operator stack — [Conversions](03-Expression-Conversions.md) §4 |
| [02 Infix → prefix](../02-Conversions/02-infix_to_prefix.cpp) | Reverse + swap brackets + mirrored tie rule — [Conversions](03-Expression-Conversions.md) §5 |
| [03 Prefix → infix](../02-Conversions/03-prefix_to_infix.cpp) | Sub-expression stack, right → left — [Conversions](03-Expression-Conversions.md) §7 |
| [04 Prefix → postfix](../02-Conversions/04-prefix_to_postfix.cpp) | Sub-expression stack, right → left — [Conversions](03-Expression-Conversions.md) §7 |
| [05 Postfix → prefix](../02-Conversions/05-postfix_to_prefix.cpp) | Sub-expression stack, left → right — [Conversions](03-Expression-Conversions.md) §7 |
| [06 Postfix → infix](../02-Conversions/06-postfix_to_infix.cpp) | Sub-expression stack, left → right — [Conversions](03-Expression-Conversions.md) §7 |

### 03-Monotonic Stack & Queue

| Problem | Technique |
| --- | --- |
| [01 Next greater element](../03-Monotonic%20Stack%20%26%20Queue/01-next_greater_element.cpp) | Decreasing stack + hash map — [Monotonic Stack](04-Monotonic-Stack.md) §3.1 |
| [02 Next greater elements II](../03-Monotonic%20Stack%20%26%20Queue/02-next_greater_elements_II.cpp) | Circular scan over `2n` — [Monotonic Stack](04-Monotonic-Stack.md) §6 |
| [03 Next smaller element](../03-Monotonic%20Stack%20%26%20Queue/03-next_smaller_element.cpp) | Increasing stack, pop on `>=` — [Monotonic Stack](04-Monotonic-Stack.md) §3.2 |
| [04 Count greater on right](../03-Monotonic%20Stack%20%26%20Queue/04-count_greater_on_right_queries.cpp) | Brute force + lookup (not a stack solution) — [Monotonic Stack](04-Monotonic-Stack.md) §11 |
| [05 Trapping rain water](../03-Monotonic%20Stack%20%26%20Queue/05-trapping_rain_water.cpp) | Prefix max + suffix max — [Monotonic Stack](04-Monotonic-Stack.md) §11, [Prefix Sum §7](../../Module%2003-Arrays/notes/02-Prefix-Sum.md) |
| [06 Sum of subarray minimums](../03-Monotonic%20Stack%20%26%20Queue/06-sum_of_subarray_minimums.cpp) | Contribution technique, mod — [Monotonic Stack](04-Monotonic-Stack.md) §8.1 |
| [07 Asteroid collision](../03-Monotonic%20Stack%20%26%20Queue/07-asteroid_collision.cpp) | Collision simulation — [Patterns](02-Stack-Matching-and-Auxiliary-Stacks.md) §3 |
| [08 Sum of subarray ranges](../03-Monotonic%20Stack%20%26%20Queue/08-sum_of_subarray_ranges.cpp) | Σ max − Σ min — [Monotonic Stack](04-Monotonic-Stack.md) §8.2 |
| [09 Remove K digits](../03-Monotonic%20Stack%20%26%20Queue/09-remove_k_digits.cpp) | Greedy increasing stack — [Monotonic Stack](04-Monotonic-Stack.md) §9 |
| [10 Largest rectangle in histogram](../03-Monotonic%20Stack%20%26%20Queue/10-largest_rectangle_in_histogram.cpp) | Bounds in one stack pass — [Monotonic Stack](04-Monotonic-Stack.md) §10.1 |
| [11 Maximal rectangle](../03-Monotonic%20Stack%20%26%20Queue/11-maximal_rectangle.cpp) | Row-by-row histogram — [Monotonic Stack](04-Monotonic-Stack.md) §10.2 |

### 04-Hard

| Problem | Technique |
| --- | --- |
| [01 Sliding window maximum](../04-Hard/01-sliding_window_maximum.cpp) | Monotonic deque of indices — [Monotonic Deque](05-Monotonic-Deque.md) |
| [02 Online stock span](../04-Hard/02-online_stock_span.cpp) | Streaming previous-greater — [Monotonic Stack](04-Monotonic-Stack.md) §7 |
| [03 Word break](../04-Hard/03-word_break.cpp) | DP over prefixes (not a stack solution); the backtracking form is in [Backtracking](../../Module%2007-Recursion/notes/02-Backtracking.md#10-backtracking-vs-plain-recursion-vs-dp) §10 |
| [04 LRU cache](../04-Hard/04-lru_cache.cpp) | Hash map + doubly linked list by recency — [Doubly Linked List](../../Module%2006-Linked%20List/notes/02-Doubly-Linked-List.md#10-where-doubly-linked-lists-are-used) §10 |
| [05 LFU cache](../04-Hard/05-lfu_cache.cpp) | One recency list per use count — [Doubly Linked List](../../Module%2006-Linked%20List/notes/02-Doubly-Linked-List.md#10-where-doubly-linked-lists-are-used) §10 |
| [06 Maximum of minimums of every window](../04-Hard/06-maximum_of_minimums_of_every_window.cpp) | Previous and next smaller give the window each element rules — [Monotonic Stack](04-Monotonic-Stack.md#3-the-four-templates) §3 |
| [07 Celebrity problem](../04-Hard/07-celebrity_problem.cpp) | Every question rules out one person, two pointers from both ends — [Two Pointers](../../Module%2003-Arrays/notes/04-Two-Pointers.md#3-shape-a--opposite-ends-converging) §3 |

---

## The one idea behind most of this module

A **stack** keeps the *most recent unresolved* item on top; a **monotonic** stack additionally keeps its contents sorted by discarding items that can never matter again. Because each item is pushed once and popped at most once, a `while` loop inside a `for` loop is **O(n)** amortised, not O(n²) — that single observation turns half the problems here from quadratic to linear.
