# Linked List — Concept Notes

Theory notes for the problems in [Module 06-Linked List](../). Each note gives the idea, the templates, diagrams of the pointer changes, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Singly Linked List](01-Singly-Linked-List.md) | node layout, array vs list, the traversal loop shapes, insert/delete at every position, dummy node, recursion, reverse, fast & slow pointers |
| 02 | [Doubly Linked List](02-Doubly-Linked-List.md) | the `prev` invariant, four-pointer insert, `O(1)` unlink, reversal by swapping links, sentinel head/tail, LRU-style use |
| 03 | [Tortoise and Hare](03-Tortoise-and-Hare.md) | slow & fast pointers, first vs second middle, Floyd's cycle detection and its proof, cycle start and length, k-th from end, use on arrays and number sequences |

---

## Which loop shape / operation?

```
Need to look at EVERY node (print, count, search)?
                                             -> while (curr)              [01 §4.1]

Need to change the LAST node (append)?
                                             -> while (curr->next)        [01 §4.2]
                                                (empty list handled first)

Need to insert / delete at or before a node?
+-- singly linked                            -> stop on the PREVIOUS node [01 §4.3]
|     +-- head might change                  -> add a dummy node          [01 §8]
|     +-- only the node given, no head       -> copy the successor        [01 §7.5]
+-- doubly linked                            -> use x->prev directly      [02 §5, §6]
      +-- tired of null checks at the ends   -> sentinel head and tail    [02 §8]

Need to remove nodes you hold pointers to, or work at both ends?
                                             -> doubly linked list        [02 §3]

Reverse the list?
+-- singly linked                            -> prev / curr / next        [01 §11.1]
+-- doubly linked                            -> swap prev and next        [02 §7]

Need a RELATIVE position (middle, k-th from end) in one pass?
+-- middle                                   -> slow +1, fast +2          [03 §3]
|     +-- second middle                      -> while (fast && fast->next)
|     +-- first middle / split in halves     -> while (fast->next && fast->next->next)
+-- k-th from end                            -> same speed, head start k  [03 §8]

Might the list loop forever?
+-- is there a cycle?                        -> Floyd: meet => cycle      [03 §4]
+-- where does it start?                     -> reset one to head, +1 each [03 §6]
+-- how long is it?                          -> walk once from the meeting point [03 §7]
```

---

## Technique index by problem

### 01-Singly Linked List

| Problem | Technique |
| --- | --- |
| [01 Insert at end](../01-Singly%20Linked%20List/01-insert_at_end.cpp) | Walk to the tail — [Singly](01-Singly-Linked-List.md) §4.2, §6.2 |
| [02 Delete node without head](../01-Singly%20Linked%20List/02-delete_node_without_head.cpp) | Copy successor, delete successor — [Singly](01-Singly-Linked-List.md) §7.5 |
| [03 Length of linked list](../01-Singly%20Linked%20List/03-length_of_linked_list.cpp) | Counting traversal — [Singly](01-Singly-Linked-List.md) §5.1 |
| [04 Search key](../01-Singly%20Linked%20List/04-search_key.cpp) | Linear search — [Singly](01-Singly-Linked-List.md) §5.2 |

### 02-Doubly Linked List

| Problem | Technique |
| --- | --- |
| [01 Insert at position](../02-Doubly%20Linked%20List/01-insert_at_position.cpp) | Walk p steps + four-pointer rewire — [Doubly](02-Doubly-Linked-List.md) §5.3–5.4 |
| [02 Delete at position](../02-Doubly%20Linked%20List/02-delete_node_in_dll.cpp) | Stop on node k-1, unlink both directions — [Doubly](02-Doubly-Linked-List.md) §6 |
| [03 Reverse a DLL](../02-Doubly%20Linked%20List/03-reverse_a_dll.cpp) | Swap `next`/`prev` in every node — [Doubly](02-Doubly-Linked-List.md) §7 |

### 03-Medium Linked List

| Problem | Technique |
| --- | --- |
| [01 Middle of linked list](../03-Medium%20Linked%20List/01-middle_of_linked_list.cpp) | Tortoise and hare, first middle + correction — [Tortoise and Hare](03-Tortoise-and-Hare.md) §2, §3.2 |
| [02 Reverse a linked list](../03-Medium%20Linked%20List/02-reverse_a_linked_list.cpp) | `prev` / `curr` / `next` — [Singly Linked List](01-Singly-Linked-List.md#11-patterns-you-will-meet-next) §11 |
| [03 Detect cycle in linked list](../03-Medium%20Linked%20List/03-detect_cycle_in_linked_list.cpp) | Slow and fast meet if there is a cycle — [Tortoise and Hare](03-Tortoise-and-Hare.md#4-detecting-a-cycle--floyds-algorithm) §4 |
| [04 Starting point of loop in LL](../03-Medium%20Linked%20List/04-starting_point_of_loop_in_ll.cpp) | Reset one pointer to the head — [Tortoise and Hare](03-Tortoise-and-Hare.md#6-finding-where-the-cycle-starts) §6 |
| [05 Length of loop in LL](../03-Medium%20Linked%20List/05-length_of_loop_in_ll.cpp) | Walk one lap from the meeting point — [Tortoise and Hare](03-Tortoise-and-Hare.md#7-length-of-the-cycle) §7 |
| [06 Palindrome linked list](../03-Medium%20Linked%20List/06-palindrome_linked_list.cpp) | Middle, reverse the second half, compare — [Tortoise and Hare](03-Tortoise-and-Hare.md#9-combining-with-other-techniques) §9 |
| [07 Odd even linked list](../03-Medium%20Linked%20List/07-odd_even_linked_list.cpp) | Two chains, then join them |
| [08 Remove Nth node from back in LL](../03-Medium%20Linked%20List/08-remove_nth_node_from_back_in_ll.cpp) | Count, then stop on the node before; one pass with a head start in [Tortoise and Hare](03-Tortoise-and-Hare.md#8-same-speed-head-start--the-k-th-node-from-the-end) §8 |
| [09 Delete middle of linked list](../03-Medium%20Linked%20List/09-delete_middle_of_linked_list.cpp) | Slow / fast with a trailing `prev` — [Tortoise and Hare](03-Tortoise-and-Hare.md#3-finding-the-middle) §3 |
| [10 Sort linked list](../03-Medium%20Linked%20List/10-sort_linked_list.cpp) | Merge sort: split at the first middle — [Tortoise and Hare](03-Tortoise-and-Hare.md#9-combining-with-other-techniques) §9 |
| [11 Sort linked list with 0, 1 and 2](../03-Medium%20Linked%20List/11-sort_linked_list_with_0_1_and_2.cpp) | Three dummy-headed lists — [Singly Linked List](01-Singly-Linked-List.md#8-the-dummy-sentinel-node-trick) §8 |
| [12 Intersection of 2 linked lists](../03-Medium%20Linked%20List/12-intersection_of_2_linked_lists.cpp) | Cut the longer list to equal length — [Tortoise and Hare](03-Tortoise-and-Hare.md#8-same-speed-head-start--the-k-th-node-from-the-end) §8 |
| [13 Add one to number in linked list](../03-Medium%20Linked%20List/13-add_one_to_number_in_linked_list.cpp) | The last digit that is not 9 takes the carry |
| [14 Add two numbers in linked list](../03-Medium%20Linked%20List/14-add_two_numbers_in_linked_list.cpp) | Digit by digit with a carry, dummy head — [Singly Linked List](01-Singly-Linked-List.md#8-the-dummy-sentinel-node-trick) §8 |
| [15 Merge two sorted lists](../03-Medium%20Linked%20List/15-merge_two_sorted_lists.cpp) | Merge walk with a dummy head — [Singly Linked List](01-Singly-Linked-List.md#8-the-dummy-sentinel-node-trick) §8 |

### 04-Medium Doubly Linked List

| Problem | Technique |
| --- | --- |
| [01 Delete all occurrences in DLL](../04-Medium%20Doubly%20Linked%20List/01-delete_all_occurances_in_dll.cpp) | Unlink every match in O(1) — [Doubly Linked List](02-Doubly-Linked-List.md#6-deletion--unlink-in-o1) §6 |
| [02 Pair sum in sorted DLL](../04-Medium%20Doubly%20Linked%20List/02-pair_sum_in_sorted_dll.cpp) | Two pointers from both ends — [Doubly Linked List](02-Doubly-Linked-List.md#4-traversal-in-both-directions) §4 |
| [03 Remove duplicates in sorted DLL](../04-Medium%20Doubly%20Linked%20List/03-remove%20duplicates_in_sorted_dll.cpp) | Unlink the next node while it repeats — [Doubly Linked List](02-Doubly-Linked-List.md#6-deletion--unlink-in-o1) §6 |

### 05-Hard Linked List

| Problem | Technique |
| --- | --- |
| [01 Reverse nodes in K groups](../05-Hard%20Linked%20List/01-reverse_nodes_in_k_groups.cpp) | Reverse `k` nodes, recurse on the rest — [Singly Linked List](01-Singly-Linked-List.md#10-recursion-on-linked-lists) §10, [Singly Linked List](01-Singly-Linked-List.md#11-patterns-you-will-meet-next) §11 |
| [02 Right rotate linked list](../05-Hard%20Linked%20List/02-right_rotate_linked_list.cpp) | Split, then reverse twice — [Singly Linked List](01-Singly-Linked-List.md#11-patterns-you-will-meet-next) §11 |
| [03 Flatten linked list](../05-Hard%20Linked%20List/03-flatten_linked_list.cpp) | Split the top row, merge the bottoms — [Tortoise and Hare](03-Tortoise-and-Hare.md#9-combining-with-other-techniques) §9 |
| [04 Copy list with random pointer](../05-Hard%20Linked%20List/04-copy_list_with_random_pointer.cpp) | Hash map from each node to its copy |
