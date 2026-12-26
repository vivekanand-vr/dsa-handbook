#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 23) Given an array of k linked lists, each sorted in ascending
//    order, merge them into one sorted linked list and return its head.
//
// Example:
//   lists = [1->4->5, 1->3->4, 2->6]  ->  1->1->2->3->4->4->5->6
//   lists = []                        ->  (empty)

/*
    Approach: a min-heap holding the front node of every list

    - The next node of the answer is the smallest node not used yet. Every
      list is sorted, so that node is at the front of some list: only k
      candidates exist at any time, no matter how long the lists are.
    - Scanning all k fronts for each output costs O(N k) for N nodes. A
      min-heap of the fronts gives the smallest in O(log k).
    - After taking a node, only its own list has a new front, so push just
      node->next.
    - The nodes are relinked, not copied, so no new list nodes are needed. A
      dummy head avoids a special case for the first node.

    Algorithm Steps
    ----------------
    1. Push the head of every non-empty list into a min-heap ordered by value.
    2. While the heap is not empty:
         a. Pop the smallest node and append it to the tail of the answer.
         b. If it has a next node, push that node.
    3. Return dummy.next.

    Time Complexity: O(N log k) - each of the N nodes is pushed and popped
                     once on a heap of at most k nodes
    Space Complexity: O(k) - the heap; the nodes themselves are reused
*/
struct ListNode {
  int val;
  ListNode* next;
  ListNode(int v) : val(v), next(nullptr) {}
};

ListNode* mergeKLists(vector<ListNode*>& lists) {
  auto later = [](ListNode* a, ListNode* b) { return a->val > b->val; };  // smallest on top
  priority_queue<ListNode*, vector<ListNode*>, decltype(later)> minHeap(later);

  for (ListNode* head : lists)
    if (head) minHeap.push(head);

  ListNode dummy(0);
  ListNode* tail = &dummy;
  while (!minHeap.empty()) {
    ListNode* node = minHeap.top();
    minHeap.pop();
    tail->next = node;
    tail = node;
    if (node->next) minHeap.push(node->next);  // the new front of that list
  }
  return dummy.next;
}

ListNode* makeList(const vector<int>& vals) {
  ListNode dummy(0);
  ListNode* tail = &dummy;
  for (int v : vals) tail = tail->next = new ListNode(v);
  return dummy.next;
}

int main() {
  vector<ListNode*> lists = {makeList({1, 4, 5}), makeList({1, 3, 4}), makeList({2, 6})};
  cout << "merged: ";
  for (ListNode* cur = mergeKLists(lists); cur;) {
    cout << cur->val << (cur->next ? " -> " : "\n");
    ListNode* next = cur->next;
    delete cur;
    cur = next;
  }
  // 1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6

  lists = {};
  cout << "no lists: " << (mergeKLists(lists) ? "not empty" : "empty") << endl;
  return 0;
}

/*
    ==========================================================================
    DRY RUN: A = 1->4->5, B = 1->3->4, C = 2->6
             (answer = 1 1 2 3 4 4 5 6)
    ==========================================================================

    The heap is written as a sorted list; 4A means "the node 4 of list A".
    Equal values may come out in either order; both give a sorted list.

    Initial state: heap = [1A, 1B, 2C], answer = (empty)

    --------------------------------------------------------------------------
    pop 1A
      append       answer = 1
      push next    4A             heap = [1B, 2C, 4A]
    --------------------------------------------------------------------------
    pop 1B
      append       answer = 1 1
      push next    3B             heap = [2C, 3B, 4A]
    --------------------------------------------------------------------------
    pop 2C
      append       answer = 1 1 2
      push next    6C             heap = [3B, 4A, 6C]
    --------------------------------------------------------------------------
    pop 3B
      append       answer = 1 1 2 3
      push next    4B             heap = [4A, 4B, 6C]
    --------------------------------------------------------------------------
    pop 4A
      append       answer = 1 1 2 3 4
      push next    5A             heap = [4B, 5A, 6C]
    --------------------------------------------------------------------------
    pop 4B
      append       answer = 1 1 2 3 4 4
      list B ends  nothing to push   heap = [5A, 6C]
    --------------------------------------------------------------------------
    pop 5A, then 6C
      append       answer = 1 1 2 3 4 4 5 6      heap = []
    --------------------------------------------------------------------------
    RETURN 1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6

    The heap never held more than k = 3 nodes, although there are 8 in total.
*/
