#include <bits/stdc++.h>
using namespace std;

// Q: A ninja trains for n days. Each day they do one of 3 activities, and
//    points[day][a] is what activity a gives on that day. The same activity
//    can not be done on two days in a row. Return the maximum total points.
//
// Example:
//   points = [[10,40,70],[20,50,80],[30,60,90]]   ->  210   (70 + 50 + 90)
//   points = [[1,2,5],[3,1,1],[3,3,3]]            ->  11    (5 + 3 + 3)

/*
    Approach: the state is the day AND the last activity

    - Greedy (best activity each day, if allowed) fails on
      [[10,50,1],[5,100,11]]: it takes 50, then only 11 = 61, but 10 + 100 =
      110 is better.
    - With only the day as the state, best(day) would not know which activity
      is forbidden. So add it: best(day, last) = the maximum points from the
      days 0 .. day when the activity "last" is not allowed on this day.
          best(day, last) = max over a != last of
                                points[day][a] + best(day - 1, a)
    - last = 3 means "nothing is forbidden", used for the final day.
    - Base case: on day 0 take the best allowed activity.
    - There are only n * 4 states, but plain recursion visits them 2^n times.

      1. Memoization (top-down): store best(day, last).
      2. Tabulation (bottom-up): fill the days in order.
      3. Space optimized: a day only reads the day before, so one row of 4
         values is enough.

    Algorithm Steps (space optimized)
    ----------------
    1. prev[last] = the best of day 0 without the activity last, last = 0 .. 3.
    2. For day = 1 .. n - 1, for each last: cur[last] = max over a != last of
       points[day][a] + prev[a]. Then prev = cur.
    3. Return prev[3].

    Time Complexity:  O(n * 4 * 3) = O(n) for all three - 4 states a day with 3
                      choices each
    Space Complexity: memoization O(n) - n x 4 table + recursion stack
                      tabulation  O(n) - n x 4 table
                      optimized   O(1) - two rows of 4 values
*/

// 1. Memoization: best(day, last) from days 0 .. day, activity "last" forbidden on "day"
int best(int day, int last, vector<vector<int>>& points, vector<vector<int>>& dp) {
  if (dp[day][last] != -1) return dp[day][last];
  int ans = 0;
  for (int a = 0; a < 3; ++a) {
    if (a == last) continue;
    int before = day == 0 ? 0 : best(day - 1, a, points, dp);  // a is now forbidden the day before
    ans = max(ans, points[day][a] + before);
  }
  return dp[day][last] = ans;
}

int ninjaMemo(vector<vector<int>>& points) {
  int n = points.size();
  vector<vector<int>> dp(n, vector<int>(4, -1));
  return best(n - 1, 3, points, dp);  // 3: no activity is forbidden
}

// 2. Tabulation
int ninjaTab(vector<vector<int>>& points) {
  int n = points.size();
  vector<vector<int>> dp(n, vector<int>(4, 0));
  for (int day = 0; day < n; ++day)
    for (int last = 0; last < 4; ++last)
      for (int a = 0; a < 3; ++a)
        if (a != last) dp[day][last] = max(dp[day][last], points[day][a] + (day ? dp[day - 1][a] : 0));
  return dp[n - 1][3];
}

// 3. Space optimized: prev = the row of the day before
int ninjaTraining(vector<vector<int>>& points) {
  vector<int> prev(4, 0);  // before day 0: no points yet
  for (auto& day : points) {
    vector<int> cur(4, 0);
    for (int last = 0; last < 4; ++last)
      for (int a = 0; a < 3; ++a)
        if (a != last) cur[last] = max(cur[last], day[a] + prev[a]);
    prev = cur;
  }
  return prev[3];
}

int main() {
  vector<vector<vector<int>>> tests = {
      {{10, 40, 70}, {20, 50, 80}, {30, 60, 90}}, {{1, 2, 5}, {3, 1, 1}, {3, 3, 3}}, {{10, 50, 1}, {5, 100, 11}}};
  for (auto& points : tests)
    cout << "memo = " << ninjaMemo(points) << ", tab = " << ninjaTab(points)
         << ", optimized = " << ninjaTraining(points) << endl;
  // 210, 11, 110 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: points = [[10,40,70],[20,50,80],[30,60,90]]   (answer = 210)
    ==========================================================================

    dp[day][last] = best total up to "day" if "last" is forbidden on that day.

    --------------------------------------------------------------------------
    day 0: [10, 40, 70]
      last 0       max(40, 70) = 70
      last 1       max(10, 70) = 70
      last 2       max(10, 40) = 40
      last 3       max(10, 40, 70) = 70
    --------------------------------------------------------------------------
    day 1: [20, 50, 80]        a = 0: 20 + 70 = 90
                               a = 1: 50 + 70 = 120
                               a = 2: 80 + 40 = 120
      last 0       max(120, 120) = 120
      last 1       max(90, 120) = 120
      last 2       max(90, 120) = 120
      last 3       120
    --------------------------------------------------------------------------
    day 2: [30, 60, 90]        a = 0: 30 + 120 = 150
                               a = 1: 60 + 120 = 180
                               a = 2: 90 + 120 = 210
      last 3       max(150, 180, 210) = 210
    --------------------------------------------------------------------------
    RETURN dp[2][3] = 210

    | day | last 0 | last 1 | last 2 | last 3 |
    |-----|--------|--------|--------|--------|
    | 0   | 70     | 70     | 40     | 70     |
    | 1   | 120    | 120    | 120    | 120    |
    | 2   | 210    | 210    | 180    | 210    |

    The plan is 70 (activity 2), 50 (activity 1), 90 (activity 2).
*/
