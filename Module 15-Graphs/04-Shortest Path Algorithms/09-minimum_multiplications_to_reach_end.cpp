#include <bits/stdc++.h>
using namespace std;

// Q: Given an array arr and the numbers start and end: in one step, multiply
//    the current number by any element of arr and take the result modulo
//    100000. Return the minimum number of steps to get from start to end, or
//    -1 if it is impossible.
//
// Example:
//   arr = [2, 5, 10], start = 3, end = 30      ->  1   (3 * 10)
//   arr = [3, 4, 65], start = 7, end = 66175   ->  4   (7*3 = 21, 21*3 = 63,
//                             63*65 = 4095, 4095*65 = 266175 -> 66175)
//   arr = [2, 4], start = 3, end = 5           ->  -1

/*
    Approach: BFS over the numbers 0 .. 99999

    - Nothing here looks like a graph, but it is one: the nodes are the
      possible numbers 0 .. 99999 (the modulo keeps them in this range), and
      each arr element gives an edge  x -> x * a % 100000.
    - Every edge costs exactly one step, so the shortest path is found by plain
      BFS; Dijkstra's heap would add nothing.
    - The modulo also bounds the search: at most 100000 different numbers can be
      reached. When BFS runs out of new ones, end is unreachable.
    - x * a can be about 10^5 * 10^4 = 10^9 or more, so multiply in long long.

    Algorithm Steps
    ----------------
    1. If start == end, return 0.
    2. steps[start] = 0, all other steps = -1 (not reached). Push start.
    3. Pop x. For each a in arr: y = x * a % 100000. If y is new, set
       steps[y] = steps[x] + 1; if y == end return it, otherwise push y.
    4. If the queue runs empty, return -1.

    Time Complexity: O(M * n) - M = 100000 numbers, n multiplications for each
    Space Complexity: O(M) - the steps array and the queue
*/
int minimumMultiplications(vector<int>& arr, int start, int end) {
  const int MOD = 100000;
  if (start == end) return 0;

  vector<int> steps(MOD, -1);
  queue<int> q;
  steps[start] = 0;
  q.push(start);

  while (!q.empty()) {
    int x = q.front();
    q.pop();
    for (int a : arr) {
      int y = (long long)x * a % MOD;
      if (steps[y] != -1) continue;  // already reached in as few or fewer steps
      steps[y] = steps[x] + 1;
      if (y == end) return steps[y];
      q.push(y);
    }
  }
  return -1;
}

int main() {
  vector<int> arr = {2, 5, 10};
  cout << "3 -> 30: " << minimumMultiplications(arr, 3, 30) << endl;  // 1

  arr = {3, 4, 65};
  cout << "7 -> 66175: " << minimumMultiplications(arr, 7, 66175) << endl;  // 4

  arr = {2, 4};
  cout << "3 -> 5: " << minimumMultiplications(arr, 3, 5) << endl;  // -1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [2, 5], start = 3, end = 60   (answer = 3)
    ==========================================================================

    Initial state: steps[3] = 0, queue = [3]

    --------------------------------------------------------------------------
    pop 3 (steps 0)
      3 * 2 = 6    new, steps 1
      3 * 5 = 15   new, steps 1
      queue        [6, 15]
    --------------------------------------------------------------------------
    pop 6 (steps 1)
      6 * 2 = 12   new, steps 2
      6 * 5 = 30   new, steps 2
      queue        [15, 12, 30]
    --------------------------------------------------------------------------
    pop 15 (steps 1)
      15 * 2 = 30  already reached -> skip
      15 * 5 = 75  new, steps 2
      queue        [12, 30, 75]
    --------------------------------------------------------------------------
    pop 12 (steps 2)
      12 * 2 = 24  new, steps 3
      12 * 5 = 60  new, steps 3, and 60 == end
    --------------------------------------------------------------------------
    RETURN 3   (3 -> 6 -> 12 -> 60)

    30 was reached twice, as 3*2*5 and 3*5*2. The steps array makes sure it is
    expanded only once; without it the search would never stop on a cycle.
*/
