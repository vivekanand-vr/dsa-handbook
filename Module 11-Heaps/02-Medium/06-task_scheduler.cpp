#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 621) Given an array of CPU tasks, each an uppercase letter, and
//    a number n: every interval the CPU runs one task or stays idle, and two
//    tasks with the same letter must be at least n intervals apart (n other
//    intervals between them). Return the minimum number of intervals needed
//    to finish all tasks, in any order.
//
// Example:
//   tasks = [A,A,A,B,B,B], n = 2   ->  8    (A B idle A B idle A B)
//   tasks = [A,C,A,B,D,B], n = 1   ->  6    (A B C D A B, no idling)
//   tasks = [A,A,A,B,B,B], n = 3   ->  10   (A B idle idle A B idle idle A B)

/*
    Approach: max-heap of ready tasks + a queue of cooling tasks

    - Which ready task should run? The one with the most copies left: it needs
      the most separated slots, so delaying it is what causes idling at the
      end. A max-heap of remaining counts gives it.
    - A task that just ran can not run again for n intervals. Put it in a
      queue with the time it becomes ready, time + n + 1. All tasks wait the
      same time, so the queue stays ordered by ready time and only its front
      has to be checked.
    - Each loop is one interval. If the heap is empty but the queue is not,
      the CPU idles - time still advances.
    - Greedy module: 07-task_scheduler.cpp computes only the length, with a
      formula in O(number of tasks). This version simulates the schedule, so
      it can also print it.

    Algorithm Steps
    ----------------
    1. Count the letters and push every count into a max-heap. time = 0.
    2. While the heap or the queue is not empty:
         a. If the front of the queue is ready at this time, move its count
            back to the heap.
         b. If the heap is not empty: pop the largest count, run it once, and
            if copies are left, queue (count - 1, time + n + 1).
         c. time++.
    3. Return time.

    Time Complexity: O(T log 26) = O(T) - T is the answer; each interval does
                     at most one push and one pop on a heap of <= 26 counts
    Space Complexity: O(26) = O(1) - the heap and the queue
*/
int leastInterval(vector<char>& tasks, int n) {
  vector<int> freq(26, 0);
  for (char c : tasks) freq[c - 'A']++;

  priority_queue<int> ready;         // remaining copies of each runnable task
  queue<pair<int, int>> cooling;     // {remaining copies, time it is ready again}
  for (int f : freq)
    if (f) ready.push(f);

  int time = 0;
  while (!ready.empty() || !cooling.empty()) {
    if (!cooling.empty() && cooling.front().second == time) {
      ready.push(cooling.front().first);
      cooling.pop();
    }
    if (!ready.empty()) {
      int left = ready.top() - 1;
      ready.pop();
      if (left) cooling.push({left, time + n + 1});
    }  // otherwise this interval is idle
    time++;
  }
  return time;
}

int main() {
  vector<pair<string, int>> tests = {{"AAABBB", 2}, {"ACABDB", 1}, {"AAABBB", 3}, {"AAB", 0}};
  for (auto& [s, n] : tests) {
    vector<char> tasks(s.begin(), s.end());
    cout << "tasks = " << s << ", n = " << n << ": " << leastInterval(tasks, n) << endl;
  }
  // 8, 6, 10, 3
  return 0;
}

/*
    ==========================================================================
    DRY RUN: tasks = [A,A,A,B,B,B], n = 2   (answer = 8)
    ==========================================================================

    The code stores only counts; the letters are added here to follow them.

    Initial state: ready = [A3, B3], cooling = []

    --------------------------------------------------------------------------
    time 0
      run A        left 2 -> ready again at 0 + 3 = 3
      state        ready = [B3], cooling = [A2 @3]
    --------------------------------------------------------------------------
    time 1
      run B        left 2 -> ready again at 4
      state        ready = [], cooling = [A2 @3, B2 @4]
    --------------------------------------------------------------------------
    time 2
      idle         nothing is ready
    --------------------------------------------------------------------------
    time 3
      A is back    ready = [A2]
      run A        left 1 -> ready again at 6
      state        ready = [], cooling = [B2 @4, A1 @6]
    --------------------------------------------------------------------------
    time 4
      B is back    ready = [B2]
      run B        left 1 -> ready again at 7
      state        ready = [], cooling = [A1 @6, B1 @7]
    --------------------------------------------------------------------------
    time 5
      idle         nothing is ready
    --------------------------------------------------------------------------
    time 6
      A is back    run A, left 0 -> finished
      state        ready = [], cooling = [B1 @7]
    --------------------------------------------------------------------------
    time 7
      B is back    run B, left 0 -> finished
      state        ready = [], cooling = []
    --------------------------------------------------------------------------
    RETURN time = 8

      time:  0   1   2     3   4   5     6   7
      task:  A   B   idle  A   B   idle  A   B
*/
