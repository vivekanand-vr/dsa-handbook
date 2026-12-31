# Two Heaps and Greedy Heaps — Median, Scheduling, Merging

> A heap answers "what is the best one **now**?" while the set keeps changing. Two heaps back to back answer it for the middle of the data. Greedy problems use it to pick the next step, over and over.

---

## Table of Contents

1. [Two Heaps for the Median](#1-two-heaps-for-the-median)
2. [When Greedy Needs a Heap](#2-when-greedy-needs-a-heap)
3. [Always Take the Smallest](#3-always-take-the-smallest)
4. [Cooldowns — Heap plus Queue](#4-cooldowns--heap-plus-queue)
5. [Order without Rearranging](#5-order-without-rearranging)
6. [Stale Entries](#6-stale-entries)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. Two Heaps for the Median

Split the numbers into a smaller half and a larger half. The median is at the border, so keep the border elements on top:

```
low  : max-heap of the smaller half     high : min-heap of the larger half
              ... 1  2  [5] | [9]  12 ...
                        top   top
```

Two invariants: every value in `low` is at most every value in `high`, and `low` has the same size as `high` or one more.

```cpp
void addNum(int num) {
    low.push(num);
    high.push(low.top());              // the largest of low crosses over
    low.pop();
    if (high.size() > low.size()) {    // restore the sizes
        low.push(high.top());
        high.pop();
    }
}
```

Sending every number through `low` first removes all comparisons with the current median.

```
add 5:  low {5}      high {}        median 5
add 2:  low {2}      high {5}       median 3.5
add 9:  low {2,5}    high {9}       median 5
add 1:  low {1,2}    high {5,9}     median 3.5
```

`addNum` is O(log n), `findMedian` is O(1).

→ [05-find_median_from_data_stream.cpp](../03-Hard/05-find_median_from_data_stream.cpp)

---

## 2. When Greedy Needs a Heap

If the candidates are known at the start and never change, **sort once**. If taking one element **creates or changes** candidates, the order cannot be fixed in advance, and that calls for a heap.

| Problem | What changes after each step |
| --- | --- |
| Connect ropes | the joined rope is a new candidate |
| Task scheduler | a task disappears and comes back later |
| Dijkstra | distances get smaller |

---

## 3. Always Take the Smallest

**Connect ropes.** Joining costs the sum of both lengths, and the result is joined again later. The length of a rope is paid once for each join it takes part in, so the shortest ropes should take part in the most joins. Always join the two shortest.

```
[4, 3, 2, 6]
2 + 3 = 5    cost 5     heap {4, 5, 6}
4 + 5 = 9    cost 14    heap {6, 9}
6 + 9 = 15   cost 29
```

This is Huffman coding with other words.

**Hand of straights.** The smallest card left cannot be in the middle of a group, because nothing smaller exists. So it must **start** one, and that fixes the whole group. If `c` copies of it are left, all `c` groups start together.

→ [02-connect_n_ropes_with_min_cost.cpp](../03-Hard/02-connect_n_ropes_with_min_cost.cpp), [07-hand_of_straights.cpp](../02-Medium/07-hand_of_straights.cpp)

---

## 4. Cooldowns — Heap plus Queue

*Task scheduler:* the same task may run again only after `n` other intervals. Run the task with the most copies left, because it is the one that can cause idle time.

- `ready`: max-heap of remaining counts.
- `cooling`: queue of `{remaining, time it is ready again}`.

A queue is enough for the cooling tasks because they all wait equally long, so they become ready in the order in which they entered.

```
A A A B B B, n = 2
time 0: A   1: B   2: idle   3: A   4: B   5: idle   6: A   7: B      -> 8
```

The formula in [the greedy version](../../Module%2012-Greedy%20Algorithms/02-Medium/07-task_scheduler.cpp) gives the same number in O(tasks). The simulation is useful when the schedule itself is needed.

→ [06-task_scheduler.cpp](../02-Medium/06-task_scheduler.cpp)

---

## 5. Order without Rearranging

*Replace elements by their rank:* push `{value, index}` and pop in increasing order. The index says where the answer belongs, so the original array stays in place. The rank grows only when the value differs from the previous one. Sorting an array of such pairs works just as well.

→ [05-replace_elements_by_rank.cpp](../02-Medium/05-replace_elements_by_rank.cpp)

---

## 6. Stale Entries

`std::priority_queue` cannot change an entry. The usual answer is **lazy deletion**: push the new version, leave the old one, and skip entries that turn out to be outdated when they are popped.

```cpp
if (d > dist[v]) continue;       // Dijkstra: a better entry was already handled
if (count[x] == 0) continue;     // hand of straights: these cards are used up
```

The heap may grow beyond the number of live items, but every entry is pushed and popped once.

---

## 7. Common Pitfalls

1. **Averaging the two tops as `int`.** The sum can overflow and the half is lost. Convert to `double` first.
2. **Letting the sizes drift.** Rebalance on every insertion, not only when asked for the median.
3. **Sorting once when the set changes.** Joined ropes must go back into the order.
4. **Advancing time only when a task runs.** Idle intervals count too.
5. **Reading `top()` of an empty heap.** It is undefined behaviour, not an exception.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Replace elements by rank | `{value, index}` pairs | [02/05](../02-Medium/05-replace_elements_by_rank.cpp) |
| Task scheduler | Ready heap + cooling queue | [02/06](../02-Medium/06-task_scheduler.cpp) |
| Hand of straights | The smallest card starts a group | [02/07](../02-Medium/07-hand_of_straights.cpp) |
| Connect N ropes with min cost | Join the two shortest | [03/02](../03-Hard/02-connect_n_ropes_with_min_cost.cpp) |
| Find median from data stream | Two heaps | [03/05](../03-Hard/05-find_median_from_data_stream.cpp) |

See also: [Scheduling And Sequencing](../../Module%2012-Greedy%20Algorithms/notes/01-Scheduling-And-Sequencing.md) (choosing the sort key when one sort is enough).

---

## Cheat Sheet

| Task | Tool | Time |
| --- | --- | --- |
| Running median | max-heap + min-heap | O(log n) add, O(1) query |
| Cheapest way to join everything | min-heap, push the sum back | O(n log n) |
| Same item after a cooldown | max-heap + queue | O(time · log 26) |
| Changing priorities | push again, skip stale entries | O(log n) per push |
