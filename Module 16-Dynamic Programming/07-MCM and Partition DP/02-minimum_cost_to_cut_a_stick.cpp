#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1547) A stick has the length n, with the positions 0 .. n. cuts
//    lists positions where it must be cut, in any order you like. A cut costs the
//    length of the piece that is being cut. Return the smallest total cost.
//
// Example:
//   n = 7, cuts = [1, 3, 4, 5]      ->  16   (order 3, 5, 1, 4: 7 + 4 + 3 + 2)
//   n = 9, cuts = [5, 6, 1, 4, 2]   ->  22

/*
    Approach: choose the FIRST cut of each piece

    - Look at a piece between two positions. Its first cut costs its full length,
      wherever the cut is, and leaves two pieces that have nothing to do with each
      other any more. So try every cut inside as the first one.
    - Sort the cuts and add the ends 0 and n: pos = [0, cuts..., n]. Every piece
      that can occur lies between two of these positions, l < r:
          cost(l, r) = pos[r] - pos[l]
                       + min over l < k < r of cost(l, k) + cost(k, r)
      and cost(l, r) = 0 if there is no cut in between (r = l + 1).
    - Why sort: with the cuts in order, everything left of the cut k belongs to the
      left piece. Without it, the two parts could not be described as intervals.
    - The state uses indices of cuts, not positions, so a huge n does not matter.

      1. Memoization (top-down)
      2. Tabulation (bottom-up): l from high to low, r from low to high

    Algorithm Steps (tabulation)
    ----------------
    1. pos = 0, the sorted cuts, n.
    2. For l from the second last index down to 0, for r = l + 2 .. end:
         dp[l][r] = pos[r] - pos[l] + min over k of dp[l][k] + dp[k][r].
    3. Return dp[0][last].

    Time Complexity:  O(c^3) for both - c cuts: c^2 pieces, c first cuts each
    Space Complexity: memoization O(c^2) - the table + recursion stack
                      tabulation  O(c^2) - the table
*/

// 1. Memoization
int cost(int l, int r, vector<int>& pos, vector<vector<int>>& dp) {
  if (r - l == 1) return 0;  // no cut inside this piece
  if (dp[l][r] != -1) return dp[l][r];
  int best = INT_MAX;
  for (int k = l + 1; k < r; ++k) best = min(best, cost(l, k, pos, dp) + cost(k, r, pos, dp));
  return dp[l][r] = pos[r] - pos[l] + best;
}

vector<int> positions(int n, vector<int> cuts) {
  cuts.push_back(0);
  cuts.push_back(n);
  sort(cuts.begin(), cuts.end());
  return cuts;
}

int minCostMemo(int n, vector<int>& cuts) {
  vector<int> pos = positions(n, cuts);
  int m = pos.size();
  vector<vector<int>> dp(m, vector<int>(m, -1));
  return cost(0, m - 1, pos, dp);
}

// 2. Tabulation
int minCost(int n, vector<int>& cuts) {
  vector<int> pos = positions(n, cuts);
  int m = pos.size();
  vector<vector<int>> dp(m, vector<int>(m, 0));
  for (int l = m - 2; l >= 0; --l) {
    for (int r = l + 2; r < m; ++r) {
      int best = INT_MAX;
      for (int k = l + 1; k < r; ++k) best = min(best, dp[l][k] + dp[k][r]);
      dp[l][r] = pos[r] - pos[l] + best;
    }
  }
  return dp[0][m - 1];
}

int main() {
  vector<pair<int, vector<int>>> tests = {{7, {1, 3, 4, 5}}, {9, {5, 6, 1, 4, 2}}, {7, {3, 1}}};
  for (auto& [n, cuts] : tests)
    cout << "n = " << n << ": memo = " << minCostMemo(n, cuts) << ", tab = " << minCost(n, cuts) << endl;
  // 16, 22, 10 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 7, cuts = [1, 3, 4, 5]   (answer = 16)
    ==========================================================================

      index:   0  1  2  3  4  5
      pos:     0  1  3  4  5  7

    A piece is written with its positions, e.g. [1,4].

    --------------------------------------------------------------------------
    Pieces with one cut (cost = length)
      [0,3] = 3    [1,4] = 3    [3,5] = 2    [4,7] = 3
    --------------------------------------------------------------------------
    Pieces with two cuts (length + min of the two rests)
      [0,4]        4 + min(cut 1: 0 + 3, cut 3: 3 + 0) = 7
      [1,5]        4 + min(cut 3: 0 + 2, cut 4: 3 + 0) = 6
      [3,7]        4 + min(cut 4: 0 + 3, cut 5: 2 + 0) = 6
    --------------------------------------------------------------------------
    Pieces with three cuts
      [0,5]        5 + min(cut 1: 0 + 6, cut 3: 3 + 2, cut 4: 7 + 0) = 10
      [1,7]        6 + min(cut 3: 0 + 6, cut 4: 3 + 3, cut 5: 6 + 0) = 12
    --------------------------------------------------------------------------
    The whole stick [0,7]
      cut 1 first  0 + [1,7] = 12
      cut 3 first  [0,3] + [3,7] = 3 + 6 = 9
      cut 4 first  [0,4] + [4,7] = 7 + 3 = 10
      cut 5 first  [0,5] + 0 = 10
      total        7 + min(12, 9, 10, 10) = 16
    --------------------------------------------------------------------------
    RETURN 16

    Cutting in the given order 1, 3, 4, 5 costs 7 + 6 + 4 + 3 = 20.
*/
