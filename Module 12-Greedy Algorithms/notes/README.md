# Greedy Algorithms — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 12-Greedy Algorithms](../). Each note gives the idea, the templates, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Scheduling and Sequencing](01-Scheduling-And-Sequencing.md) | choosing the sort key, exchange argument, slots with deadlines, event sweep, cooldown counting, when greedy fails |
| 02 | [Interval Problems](02-Interval-Problems.md) | closed vs half-open ends, merge, insert, select, maximum overlap |

---

## Which technique for which problem?

```
INTERVALS (start, end)?
|
+-- keep as many as possible             -> sort by END                     [01] [02]
+-- remove as few as possible            -> total - the most you can keep   [02]
+-- merge or insert                      -> sort by START                   [02]
+-- how many at the same time            -> sweep starts and ends           [01] [02]

JOBS or ITEMS with a value?
|
+-- deadlines, one slot each             -> best profit first, latest slot  [01]
+-- items can be split                   -> best value per weight first     [01]
+-- items can NOT be split               -> not greedy, use DP              [01]
+-- same task needs a pause              -> count the most frequent task    [01]

MATCH two groups?                        -> sort both, two pointers

WALK along an array?
|
+-- how far can I get                    -> keep the furthest reach
+-- fewest jumps                         -> count levels of reach
+-- each element depends on both sides   -> one pass per side, combine

Is a CHOICE still open ('*' as bracket)? -> keep the range of possible states
```

---

## Technique index by problem

### 01-Easy

| Problem | Technique |
| --- | --- |
| [01 Assign cookies](../01-Easy/01-assign_cookies.cpp) | Sort both, give the smallest cookie that is enough |
| [02 Fractional knapsack](../01-Easy/02-fractional_knapsack.cpp) | Sort by value per weight, split the last item — [Scheduling And Sequencing](01-Scheduling-And-Sequencing.md#102-01-vs-fractional-knapsack) §10.2 |
| [03 Minimum coins](../01-Easy/03-minimum_coins.cpp) | Plain recursion over all coins; greedy is only safe for special coin systems. The DP is [Subsequences and Knapsack](../../Module%2016-Dynamic%20Programming/notes/03-Subsequences-and-Knapsack.md#6-unbounded--the-direction-rule) §6 |
| [04 Lemonade change](../01-Easy/04-lemonade_change.cpp) | Give the large bill back first, keep the fives |
| [05 Valid parentheses string](../01-Easy/05-valid_paranthesis_string.cpp) | Range of possible open brackets `[low, high]` |

### 02-Medium

| Problem | Technique |
| --- | --- |
| [01 Activity selection](../02-Medium/01-activity_selection.cpp) | Sort by finish time — [Scheduling And Sequencing](01-Scheduling-And-Sequencing.md#5-the-exchange-argument) §5 |
| [02 Jump game](../02-Medium/02-jump_game.cpp) | Walk back with the last good index |
| [03 Jump game 2](../02-Medium/03-jump_game_2.cpp) | Levels of reach, one jump per level |
| [04 Minimum platforms](../02-Medium/04-minimum_platforms.cpp) | Sort arrivals and departures separately — [Scheduling And Sequencing](01-Scheduling-And-Sequencing.md#8-resource-counting--the-event-sweep) §8 |
| [05 Job sequencing](../02-Medium/05-job_sequencing.cpp) | Highest profit first, latest free slot — [Scheduling And Sequencing](01-Scheduling-And-Sequencing.md#6-slot-assignment-with-deadlines) §6 |
| [06 Candy](../02-Medium/06-candy.cpp) | Left pass, right pass, take the larger value |
| [07 Task scheduler](../02-Medium/07-task_scheduler.cpp) | Slots around the most frequent task — [Scheduling And Sequencing](01-Scheduling-And-Sequencing.md#9-frequency-and-cooldown--task-scheduler) §9 |
| [08 LRU cache](../02-Medium/08-lru_cache.cpp) | Doubly linked list + hash map (a design problem, not greedy) |
| [09 Insert interval](../02-Medium/09-insert_interval.cpp) | Before, overlapping, after — [Interval Problems](02-Interval-Problems.md#5-inserting-into-a-sorted-list) §5 |
| [10 Remove overlapping intervals](../02-Medium/10-remove_overlapping_intervals.cpp) | Keep the earliest finisher — [Interval Problems](02-Interval-Problems.md#6-selecting-and-removing--the-exchange-argument) §6 |

---

## Patterns to note

| Pattern | Choice at each step | Why it is safe |
| --- | --- | --- |
| **Sort + two pointers** (cookies) | the smallest resource that is enough | a larger one can only be more useful later |
| **Keep the flexible coins** (lemonade) | pay with a ten before two fives | a five can do everything a ten can do here, but not the reverse |
| **Furthest reach** (jump game) | none, only update the maximum | if `i` is reachable, everything before it is too |
| **Two passes** (candy) | satisfy one neighbour per pass | the larger value satisfies both conditions |
| **Range of states** (`*` in brackets) | postpone the choice | every open count between `low` and `high` can be reached |

**How to test a greedy idea.** First look for a counterexample with three or four small elements. If none turns up, try the exchange argument from [Scheduling And Sequencing](01-Scheduling-And-Sequencing.md#5-the-exchange-argument) §5: take an optimal solution, replace its first choice by yours, and show that it does not get worse. If that fails, the next stop is [DP Fundamentals](../../Module%2016-Dynamic%20Programming/notes/01-DP-Fundamentals.md).

---

## Related problems in other modules

| Problem | Connection |
| --- | --- |
| [Merge intervals](../../Module%2003-Arrays/03-Hard/07-merge_intervals.cpp) | sort by start |
| [Maximum profit in job scheduling](../../Module%2016-Dynamic%20Programming/01-1D%20DP/06-maximum_profit_in_job_scheduling.cpp) | intervals with weights: sorting by end is not enough, DP is |
| [Coin change](../../Module%2016-Dynamic%20Programming/03-DP%20on%20Subsequences/07-coin_change.cpp) | the right method when greedy fails |
| [Two Heaps and Greedy](../../Module%2011-Heaps/notes/03-Two-Heaps-and-Greedy-Heaps.md) | greedy choices from a set that keeps changing |
| [Spanning Trees and DSU](../../Module%2015-Graphs/notes/04-Spanning-Trees-and-Disjoint-Sets.md#1-the-cut-property) §1 | Prim and Kruskal, greedy algorithms with a proof |

---

## The one idea behind most of this module

**A greedy algorithm never takes a choice back, so the order of the choices is the whole solution.** Finding the sort key, or the single number to carry along, is the work. The loop that follows is usually a few lines, and the proof is one exchange.
