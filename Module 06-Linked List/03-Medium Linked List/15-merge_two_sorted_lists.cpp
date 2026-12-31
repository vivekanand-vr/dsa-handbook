#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 21) Given the heads of two sorted linked lists, join them into
//    one sorted list by relinking their nodes, and return its head.
//
// Example:
//   a = 1 -> 2 -> 4, b = 1 -> 3 -> 4  ->  1 -> 1 -> 2 -> 3 -> 4 -> 4
//   a = empty,       b = 0            ->  0

/*
    Approach: the merge step of merge sort, on links instead of arrays

    - The smallest remaining value is always at the front of one of the lists,
      so compare the two fronts, link the smaller one and step past it.
    - A dummy node in front of the result removes the special case of the first
      node: tail always exists, so tail->next = ... always works.
    - When one list runs out, the rest of the other is already sorted and
      already linked. One assignment attaches all of it.
    - No node is created or copied. That is the advantage over merging arrays,
      where the output needs O(n + m) extra space.

    Algorithm Steps
    ----------------
    1. tail = the dummy node.
    2. While both lists have nodes: link the smaller front after tail, advance
       that list, and advance tail.
    3. Link whatever is left after tail.
    4. Return dummy.next.

    Time Complexity:  O(n + m) - each step places one node
    Space Complexity: O(1) - only pointers move
*/
struct ListNode {
  int val;
  ListNode* next;
  ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
  ListNode dummy(0);
  ListNode* tail = &dummy;
  while (a && b) {
    if (a->val <= b->val) {
      tail->next = a;
      a = a->next;
    } else {
      tail->next = b;
      b = b->next;
    }
    tail = tail->next;
  }
  tail->next = a ? a : b;  // the rest is sorted and linked already
  return dummy.next;
}

ListNode* makeList(const vector<int>& vals) {
  ListNode dummy(0);
  ListNode* tail = &dummy;
  for (int v : vals) tail = tail->next = new ListNode(v);
  return dummy.next;
}

int main() {
  vector<pair<vector<int>, vector<int>>> tests = {{{1, 2, 4}, {1, 3, 4}}, {{}, {0}}, {{5, 6}, {1, 2}}};
  for (auto& [a, b] : tests) {
    for (ListNode* p = mergeTwoLists(makeList(a), makeList(b)); p; p = p->next) cout << p->val << " ";
    cout << endl;
  }
  // 1 1 2 3 4 4
  // 0
  // 1 2 5 6
  return 0;
}

/*
    ==========================================================================
    DRY RUN: a = 1 -> 2 -> 4, b = 1 -> 3 -> 4   (answer = 1 1 2 3 4 4)
    ==========================================================================

    Tracked state:
      a, b   - the front of what is left of each list
      result - the nodes linked after the dummy node so far

    Initial state: a = 1, b = 1, result = empty

    --------------------------------------------------------------------------
      a = 1, b = 1     equal -> take from a     result = 1
      a = 2, b = 1     b is smaller             result = 1 1
      a = 2, b = 3     a is smaller             result = 1 1 2
      a = 4, b = 3     b is smaller             result = 1 1 2 3
      a = 4, b = 4     equal -> take from a     result = 1 1 2 3 4
    --------------------------------------------------------------------------
      a = nullptr      stop; attach the rest of b (4)
    --------------------------------------------------------------------------
    RETURN 1 -> 1 -> 2 -> 3 -> 4 -> 4

    5 comparisons placed 5 nodes and the last link placed the sixth. Taking
    from a on a tie keeps equal values in their original order (stable).
*/
