#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1235) Job i runs from startTime[i] to endTime[i] and pays
//    profit[i]. Pick jobs that do not overlap so that the total profit is as
//    large as possible. A job may start at the moment another one ends.
//
// Example:
//   start = [1, 2, 3, 3], end = [3, 4, 5, 6], profit = [50, 10, 40, 70]  ->  120
//   start = [1, 1, 1],    end = [2, 3, 4],    profit = [5, 6, 4]         ->  6

/*
    Approach: take or skip each job, with a binary search for the next one

    - Without profits the greedy choice "earliest end first" is right. With
      profits it is not: one long job can pay more than several short ones, so
      both choices have to be compared.
    - Sort the jobs by start time. For job i there are two choices:
        skip it: best(i + 1)
        take it: profit of i + best(next), where next is the first job that
                 starts at or after the end of i
      Everything between i and next overlaps with i. Because of the sorting,
      everything from next on is free.
    - The jobs are sorted by start, so lower_bound finds next in O(log n).
    - next can be any later index, so all of dp has to be kept: this problem has
      no version with less space.

      1. Memoization: best(i)
      2. Tabulation: dp[i], from the last job to the first

    Algorithm Steps (tabulation)
    ----------------
    1. Sort the jobs by start time.
    2. dp[n] = 0: no jobs left.
    3. For i from n - 1 down to 0:
         next = first job with start >= end of i
         dp[i] = max(dp[i + 1], profit of i + dp[next]).
    4. Return dp[0].

    Time Complexity:  O(n log n) for both - the sort, and one binary search for
                      each job
    Space Complexity: O(n) - the sorted jobs and dp
*/

// index of the first job that starts at or after time t
int firstFrom(vector<array<int, 3>>& jobs, int t) {
  return lower_bound(jobs.begin(), jobs.end(), array<int, 3>{t, 0, 0}) - jobs.begin();
}

vector<array<int, 3>> sortedJobs(vector<int>& start, vector<int>& end, vector<int>& profit) {
  vector<array<int, 3>> jobs;  // {start, end, profit}
  for (int i = 0; i < (int)start.size(); ++i) jobs.push_back({start[i], end[i], profit[i]});
  sort(jobs.begin(), jobs.end());
  return jobs;
}

// 1. Memoization: largest profit from the jobs i, i + 1, ...
int best(int i, vector<array<int, 3>>& jobs, vector<int>& dp) {
  if (i == (int)jobs.size()) return 0;
  if (dp[i] != -1) return dp[i];
  int skip = best(i + 1, jobs, dp);
  int take = jobs[i][2] + best(firstFrom(jobs, jobs[i][1]), jobs, dp);
  return dp[i] = max(skip, take);
}

int jobSchedulingMemo(vector<int>& start, vector<int>& end, vector<int>& profit) {
  vector<array<int, 3>> jobs = sortedJobs(start, end, profit);
  vector<int> dp(jobs.size(), -1);
  return best(0, jobs, dp);
}

// 2. Tabulation: dp[i] = largest profit from the jobs i, i + 1, ...
int jobScheduling(vector<int>& start, vector<int>& end, vector<int>& profit) {
  vector<array<int, 3>> jobs = sortedJobs(start, end, profit);
  int n = jobs.size();
  vector<int> dp(n + 1, 0);
  for (int i = n - 1; i >= 0; --i) {
    int next = firstFrom(jobs, jobs[i][1]);
    dp[i] = max(dp[i + 1], jobs[i][2] + dp[next]);
  }
  return dp[0];
}

int main() {
  vector<vector<vector<int>>> tests = {
      {{1, 2, 3, 3}, {3, 4, 5, 6}, {50, 10, 40, 70}},
      {{1, 2, 3, 4, 6}, {3, 5, 10, 6, 9}, {20, 20, 100, 70, 60}},
      {{1, 1, 1}, {2, 3, 4}, {5, 6, 4}},
  };
  for (auto& t : tests)
    cout << "memo = " << jobSchedulingMemo(t[0], t[1], t[2]) << ", tab = " << jobScheduling(t[0], t[1], t[2]) << endl;
  // 120, 150, 6 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: start = [1, 2, 3, 3], end = [3, 4, 5, 6], profit = [50, 10, 40, 70]
             (answer = 120)
    ==========================================================================

      i:         0     1     2     3
      job:      1-3   2-4   3-5   3-6
      profit:    50    10    40    70

    Initial state: dp = [0, 0, 0, 0, 0]

    --------------------------------------------------------------------------
    i = 3 (3-6)     no job starts at 6 or later -> next = 4
                    skip = dp[4] = 0, take = 70 + dp[4] = 70      dp[3] = 70
    --------------------------------------------------------------------------
    i = 2 (3-5)     no job starts at 5 or later -> next = 4
                    skip = dp[3] = 70, take = 40 + 0 = 40         dp[2] = 70
    --------------------------------------------------------------------------
    i = 1 (2-4)     no job starts at 4 or later -> next = 4
                    skip = dp[2] = 70, take = 10 + 0 = 10         dp[1] = 70
    --------------------------------------------------------------------------
    i = 0 (1-3)     the first job with start >= 3 is job 2 -> next = 2
                    skip = dp[1] = 70, take = 50 + dp[2] = 120    dp[0] = 120
    --------------------------------------------------------------------------
    RETURN 120

    The jobs taken are 1-3 (50) and 3-6 (70). They touch at time 3, which is
    allowed, and that is why next uses "start >= end" and not "start > end".
*/
