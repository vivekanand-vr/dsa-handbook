#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 846) Alice has some cards; hand[i] is the number on card i. She
//    wants to split all of them into groups of exactly groupSize cards with
//    consecutive numbers. Return true if that is possible, otherwise false.
//
// Example:
//   hand = [1,2,3,6,2,3,4,7,8], groupSize = 3   ->  true
//          [1,2,3], [2,3,4], [6,7,8]
//   hand = [1,2,3,4,5], groupSize = 4           ->  false   (5 cards, groups of 4)
//   hand = [1,2,4,5], groupSize = 2             ->  true    [1,2], [4,5]
//   hand = [1,2,4,6], groupSize = 2             ->  false   (4 has no 5)

/*
    Approach: the smallest card left must start a group

    - Look at the smallest card x that is not used yet. No smaller card is
      left, so x can not be in the middle of a group: it must be the START of
      one. That group is then forced: x, x + 1, ..., x + groupSize - 1.
    - There is no choice anywhere, so the greedy is exact: if one of those
      cards is missing, no other arrangement can work either.
    - A min-heap of the distinct numbers gives the smallest one, and a count
      map says how many copies are left. If x has c copies left, all c of them
      start a group, so remove c copies of each of the groupSize numbers.
    - A number whose count is already 0 when it reaches the top was used up by
      earlier groups: skip it.

    Algorithm Steps
    ----------------
    1. If the number of cards is not divisible by groupSize, return false.
    2. Count the cards; push each distinct number into a min-heap.
    3. While the heap is not empty: pop x, c = count[x]. If c == 0, skip.
         For v = x .. x + groupSize - 1: if count[v] < c, return false;
         otherwise count[v] -= c.
    4. Return true.

    Time Complexity: O(n log n + d * groupSize) - d distinct numbers, each
                     starting at most one round of groups
    Space Complexity: O(d) - the map and the heap
*/
bool isNStraightHand(vector<int>& hand, int groupSize) {
  if (hand.size() % groupSize != 0) return false;

  unordered_map<int, int> count;
  for (int x : hand) count[x]++;
  priority_queue<int, vector<int>, greater<int>> minHeap;
  for (auto& [x, c] : count) minHeap.push(x);

  while (!minHeap.empty()) {
    int x = minHeap.top();
    minHeap.pop();
    int c = count[x];
    if (c == 0) continue;  // used up by groups that started lower

    for (int v = x; v < x + groupSize; ++v) {
      auto it = count.find(v);
      if (it == count.end() || it->second < c) return false;
      it->second -= c;
    }
  }
  return true;
}

int main() {
  vector<pair<vector<int>, int>> tests = {
      {{1, 2, 3, 6, 2, 3, 4, 7, 8}, 3}, {{1, 2, 3, 4, 5}, 4}, {{1, 2, 4, 5}, 2}, {{1, 2, 4, 6}, 2}};
  for (auto& [hand, g] : tests) {
    cout << "hand = [";
    for (int i = 0; i < (int)hand.size(); ++i) cout << (i ? "," : "") << hand[i];
    cout << "], groupSize = " << g << ": " << (isNStraightHand(hand, g) ? "true" : "false") << endl;
  }
  // true, false, true, false
  return 0;
}

/*
    ==========================================================================
    DRY RUN: hand = [1,2,3,6,2,3,4,7,8], groupSize = 3   (answer = true)
    ==========================================================================

    9 cards, 9 % 3 = 0 -> continue.

    Initial state:
      count = {1:1, 2:2, 3:2, 4:1, 6:1, 7:1, 8:1}
      heap  = [1, 2, 3, 4, 6, 7, 8]

    --------------------------------------------------------------------------
    pop 1, c = 1
      group        1, 2, 3
      count        {1:0, 2:1, 3:1, 4:1, 6:1, 7:1, 8:1}
    --------------------------------------------------------------------------
    pop 2, c = 1
      group        2, 3, 4
      count        {1:0, 2:0, 3:0, 4:0, 6:1, 7:1, 8:1}
    --------------------------------------------------------------------------
    pop 3, then 4
      c = 0        both are used up -> skip
    --------------------------------------------------------------------------
    pop 6, c = 1
      group        6, 7, 8
      count        all 0
    --------------------------------------------------------------------------
    pop 7, then 8
      c = 0        skip
    --------------------------------------------------------------------------
    RETURN true

    Note: starting with the smallest card is what removes the choice. From the
    card 3, for example, it would be unclear whether it belongs to 1,2,3 or
    2,3,4 or 3,4,5.
*/
