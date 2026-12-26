#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1277) Given an m x n matrix of 0s and 1s, return how many square
//    submatrices contain only 1s (of all sizes).
//
// Example:
//   0 1 1 1
//   1 1 1 1    ->  15   (10 of size 1, 4 of size 2, 1 of size 3)
//   0 1 1 1
//
//   1 0 1
//   1 1 0      ->  7    (6 of size 1, 1 of size 2)
//   1 1 0

/*
    Approach: count the squares by their bottom-right corner

    - Let side(r, c) = the side of the largest square of 1s whose bottom-right
      corner is (r, c). Then exactly side(r, c) squares end at this corner: those
      with the sides 1, 2, ..., side(r, c). Every square has one bottom-right
      corner, so the sum of all side values counts each square once.
    - For a 1, a square of side s ending at (r, c) needs squares of side s - 1
      ending above it, to its left and diagonally above-left. The smallest of the
      three is the limit:
          side(r, c) = 1 + min(up, left, diagonal)
      For a 0 it is 0. In the first row and column it is the cell itself.
    - The same table gives the largest square (LeetCode 221): take the maximum
      instead of the sum.

      1. Tabulation: the full table
      2. Space optimized: one row plus the diagonal value, which has to be saved
         before it is overwritten

    Algorithm Steps (space optimized)
    ----------------
    1. row = n + 1 zeros (row[0] is a border column).
    2. For each matrix row: diag = 0; for c = 1 .. n:
         up = row[c]; row[c] = (cell is 1) ? 1 + min(up, row[c - 1], diag) : 0;
         diag = up; total += row[c].
    3. Return total.

    Time Complexity:  O(m * n) for both - each cell once
    Space Complexity: tabulation O(m * n) - the table
                      optimized  O(n) - one row
*/

// 1. Tabulation
int countSquaresTab(vector<vector<int>>& matrix) {
  int m = matrix.size(), n = matrix[0].size(), total = 0;
  vector<vector<int>> dp = matrix;  // right for the first row, the first column and all 0s
  for (int r = 0; r < m; ++r)
    for (int c = 0; c < n; ++c) {
      if (r > 0 && c > 0 && matrix[r][c]) dp[r][c] = 1 + min({dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]});
      total += dp[r][c];
    }
  return total;
}

// 2. Space optimized
int countSquares(vector<vector<int>>& matrix) {
  int n = matrix[0].size(), total = 0;
  vector<int> row(n + 1, 0);
  for (auto& line : matrix) {
    int diag = 0;  // the value of the row above at c - 1
    for (int c = 1; c <= n; ++c) {
      int up = row[c];
      row[c] = line[c - 1] ? 1 + min({up, row[c - 1], diag}) : 0;
      diag = up;
      total += row[c];
    }
  }
  return total;
}

int main() {
  vector<vector<vector<int>>> tests = {{{0, 1, 1, 1}, {1, 1, 1, 1}, {0, 1, 1, 1}}, {{1, 0, 1}, {1, 1, 0}, {1, 1, 0}}};
  for (auto& matrix : tests)
    cout << "tab = " << countSquaresTab(matrix) << ", optimized = " << countSquares(matrix) << endl;
  // 15, 7 (both agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: matrix = [[0,1,1,1],[1,1,1,1],[0,1,1,1]]   (answer = 15)
    ==========================================================================

    --------------------------------------------------------------------------
    row 0: 0 1 1 1
      side         0 1 1 1                 (first row: the cells themselves)
      total        3
    --------------------------------------------------------------------------
    row 1: 1 1 1 1
      c0           1                       (first column)
      c1           1 + min(up 1, left 1, diag 0) = 1
      c2           1 + min(up 1, left 1, diag 1) = 2
      c3           1 + min(up 1, left 2, diag 1) = 2
      total        3 + 6 = 9
    --------------------------------------------------------------------------
    row 2: 0 1 1 1
      c0           0
      c1           1 + min(up 1, left 0, diag 1) = 1
      c2           1 + min(up 2, left 1, diag 1) = 2
      c3           1 + min(up 2, left 2, diag 2) = 3
      total        9 + 6 = 15
    --------------------------------------------------------------------------
    RETURN 15

      | r | c0 | c1 | c2 | c3 |
      |---|----|----|----|----|
      | 0 | 0  | 1  | 1  | 1  |
      | 1 | 1  | 1  | 2  | 2  |
      | 2 | 0  | 1  | 2  | 3  |

    The 3 in the corner stands for three squares: sides 1, 2 and 3.
*/
