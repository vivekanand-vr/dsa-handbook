#include <bits/stdc++.h>
using namespace std;

// Q: (Boolean Parenthesization) An expression consists of the values T and F
//    with one of the operators & (and), | (or), ^ (xor) between them. Return the
//    number of ways to put brackets so that it evaluates to true, modulo
//    10^9 + 7.
//
// Example:
//   "T^F|F"     ->  2   ((T^F)|F and T^(F|F))
//   "T|T&F^T"   ->  4   (of 5 ways)
//   "F&F"       ->  0

/*
    Approach: choose the operator that is applied LAST

    - Exactly as in 01-matrix_chain_multiplication.cpp: one operator is applied
      last and splits the expression into a left and a right part, which are
      bracketed independently.
    - To combine the parts it is not enough to know in how many ways each becomes
      true: F ^ T is true as well. So count both, T(i, j) and F(i, j). For the
      operator between a left part (lt true, lf false) and a right part (rt, rf):
        &   true:  lt * rt                    false: everything else
        |   true:  lt * rt + lt * rf + lf * rt    false: lf * rf
        ^   true:  lt * rf + lf * rt          false: lt * rt + lf * rf
      "Everything else" is easy, since all combinations together are
      (lt + lf) * (rt + rf).
    - Operands are at the even positions, operators at the odd ones.

      1. Memoization (top-down)
      2. Tabulation (bottom-up): i from high to low, j from low to high, both in
         steps of two

    Algorithm Steps (tabulation)
    ----------------
    1. For each operand: T(i, i) = 1 and F(i, i) = 0 if it is 'T', otherwise the
       other way round.
    2. For every longer interval, add up the contributions of each operator k
       inside it.
    3. Return T(0, n - 1).

    Time Complexity:  O(n^3) for both - n^2 intervals, up to n operators each
    Space Complexity: memoization O(n^2) - the table + recursion stack
                      tabulation  O(n^2) - the table
*/
const long long MOD = 1e9 + 7;
typedef pair<long long, long long> Ways;  // {ways to be true, ways to be false}

// every bracketing of the left part combined with every one of the right part
Ways combine(Ways l, char op, Ways r) {
  auto [lt, lf] = l;
  auto [rt, rf] = r;
  if (op == '&') return {lt * rt % MOD, (lt * rf + lf * rt + lf * rf) % MOD};
  if (op == '|') return {(lt * rt + lt * rf + lf * rt) % MOD, lf * rf % MOD};
  return {(lt * rf + lf * rt) % MOD, (lt * rt + lf * rf) % MOD};
}

// 1. Memoization (first = -1: not computed)
Ways ways(int i, int j, const string& s, vector<vector<Ways>>& dp) {
  if (i == j) return s[i] == 'T' ? Ways{1, 0} : Ways{0, 1};
  if (dp[i][j].first != -1) return dp[i][j];
  Ways total = {0, 0};
  for (int k = i + 1; k < j; k += 2) {  // operators are at the odd positions
    Ways w = combine(ways(i, k - 1, s, dp), s[k], ways(k + 1, j, s, dp));
    total.first = (total.first + w.first) % MOD;
    total.second = (total.second + w.second) % MOD;
  }
  return dp[i][j] = total;
}

int countTrueMemo(const string& s) {
  int n = s.size();
  vector<vector<Ways>> dp(n, vector<Ways>(n, {-1, -1}));
  return ways(0, n - 1, s, dp).first;
}

// 2. Tabulation
int countTrue(const string& s) {
  int n = s.size();
  vector<vector<Ways>> dp(n, vector<Ways>(n, {0, 0}));
  for (int i = n - 1; i >= 0; i -= 2) {
    dp[i][i] = s[i] == 'T' ? Ways{1, 0} : Ways{0, 1};
    for (int j = i + 2; j < n; j += 2)
      for (int k = i + 1; k < j; k += 2) {
        Ways w = combine(dp[i][k - 1], s[k], dp[k + 1][j]);
        dp[i][j].first = (dp[i][j].first + w.first) % MOD;
        dp[i][j].second = (dp[i][j].second + w.second) % MOD;
      }
  }
  return dp[0][n - 1].first;
}

int main() {
  for (string s : {"T^F|F", "T|T&F^T", "F&F", "T"})
    cout << s << ": memo = " << countTrueMemo(s) << ", tab = " << countTrue(s) << endl;
  // 2, 4, 0, 1 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: "T|T&F^T"   (answer = 4)
    ==========================================================================

      index:   0  1  2  3  4  5  6
      char:    T  |  T  &  F  ^  T

    Each interval is given as (ways true, ways false).

    --------------------------------------------------------------------------
    Single operands
      [0] = (1,0)   [2] = (1,0)   [4] = (0,1)   [6] = (1,0)
    --------------------------------------------------------------------------
    Two operands
      [0..2] T|T   (1,0)
      [2..4] T&F   (0,1)
      [4..6] F^T   (1,0)
    --------------------------------------------------------------------------
    Three operands
      [0..4] T|T&F
        | last     (1,0) | (0,1)  ->  T|(T&F) = T        (1,0)
        & last     (1,0) & (0,1)  ->  (T|T)&F = F        (0,1)
        sum        (1,1)
      [2..6] T&F^T
        & last     (1,0) & (1,0)  ->  T&(F^T) = T        (1,0)
        ^ last     (0,1) ^ (1,0)  ->  (T&F)^T = T        (1,0)
        sum        (2,0)
    --------------------------------------------------------------------------
    The whole expression [0..6]
      | last       (1,0) | (2,0)       true 1*2 = 2       (2,0)
      & last       [0..2] & [4..6] = (1,0) & (1,0)        (1,0)
      ^ last       [0..4] ^ [6] = (1,1) ^ (1,0)
                   true lt*rf + lf*rt = 0 + 1 = 1
                   false lt*rt + lf*rf = 1 + 0 = 1        (1,1)
      sum          (4,1)
    --------------------------------------------------------------------------
    RETURN 4   (and 1 way gives false: 5 bracketings in total)
*/
