#include <bits/stdc++.h>
using namespace std;

// Q: Given n ropes (or sticks) with their lengths, connect them all into one.
//    Connecting two ropes of lengths x and y costs x + y and gives one rope of
//    length x + y. Return the minimum total cost.
//
// Example:
//   ropes = [4, 3, 2, 6]   ->  29    (2+3 = 5, 4+5 = 9, 6+9 = 15; 5+9+15 = 29)
//   ropes = [1, 8, 3, 5]   ->  30    (1+3 = 4, 4+5 = 9, 8+9 = 17)
//   ropes = [5]            ->  0     (nothing to connect)

/*
    Approach: always connect the two shortest ropes

    - A rope's length is paid again in every later connection its piece is
      part of. Ropes joined early are paid many times, ropes joined late only
      once. So the short ones should be joined first.
    - Exchange argument: draw the connections as a binary tree with the ropes
      as leaves; the cost is the sum of length * depth. In some best tree the
      two shortest ropes are the deepest pair: if a longer rope is deeper,
      swapping them does not increase the cost. So joining the two shortest
      first is always safe, and then the same argument applies to the rest.
      (This is exactly Huffman coding.)
    - The joined rope goes back into the pool, so sorting once is not enough:
      a min-heap keeps the two shortest available after every join.

    Algorithm Steps
    ----------------
    1. Put all lengths into a min-heap. cost = 0.
    2. While more than one rope is left: pop the two smallest a and b, add
       a + b to cost, push a + b.
    3. Return cost.

    Time Complexity: O(n log n) - n - 1 joins with three heap operations each
    Space Complexity: O(n) - the heap
*/
long long minCost(vector<int>& ropes) {
  priority_queue<long long, vector<long long>, greater<long long>> minHeap(ropes.begin(), ropes.end());
  long long cost = 0;
  while (minHeap.size() > 1) {
    long long a = minHeap.top();
    minHeap.pop();
    long long b = minHeap.top();
    minHeap.pop();
    cost += a + b;
    minHeap.push(a + b);
  }
  return cost;
}

int main() {
  vector<vector<int>> tests = {{4, 3, 2, 6}, {1, 8, 3, 5}, {5}};
  for (auto& ropes : tests) {
    cout << "ropes = [";
    for (int i = 0; i < (int)ropes.size(); ++i) cout << (i ? "," : "") << ropes[i];
    cout << "]: " << minCost(ropes) << endl;
  }
  // 29, 30, 0
  return 0;
}

/*
    ==========================================================================
    DRY RUN: ropes = [4, 3, 2, 6]   (answer = 29)
    ==========================================================================

    Initial state: heap = [2, 3, 4, 6], cost = 0

    --------------------------------------------------------------------------
    join 1
      pop          2 and 3
      cost         0 + 5 = 5
      push 5       heap = [4, 5, 6]
    --------------------------------------------------------------------------
    join 2
      pop          4 and 5
      cost         5 + 9 = 14
      push 9       heap = [6, 9]
    --------------------------------------------------------------------------
    join 3
      pop          6 and 9
      cost         14 + 15 = 29
      push 15      heap = [15]
    --------------------------------------------------------------------------
    RETURN 29

    Check with length * depth: 2 and 3 are in all 3 joins, 4 in 2, 6 in 1:
      2*3 + 3*3 + 4*2 + 6*1 = 6 + 9 + 8 + 6 = 29

    Joining left to right instead, (4+3), (7+2), (9+6), costs 7 + 9 + 15 = 31.
*/
