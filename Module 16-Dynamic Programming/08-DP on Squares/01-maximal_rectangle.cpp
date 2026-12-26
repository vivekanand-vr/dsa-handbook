#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 85) Given a rows x cols matrix of '0' and '1', return the area of
//    the largest rectangle that contains only 1s.
//
// Example:
//   1 0 1 0 0
//   1 0 1 1 1    ->  6   (2 rows x 3 columns)
//   1 1 1 1 1
//   1 0 0 1 0
//
//   [[0]]        ->  0

/*
    Approach: for each cell, how high, how far left, how far right

    - 11-maximal_rectangle.cpp in the Stacks & Queues module turns each row into a
      histogram and solves it with a monotonic stack. This version gets the same
      from three small DP arrays that are carried from row to row.
    - For the cell (r, c) with a 1, take the column of 1s that ends there and
      widen it as far as possible without losing height:
        height[c]  the number of 1s upwards from this cell
        left[c]    the first column of that widest rectangle
        right[c]   one past its last column
      Area = height * (right - left).
    - Updates from the row above, for a 1:
        height + 1
        left  = max(left of the row above, start of the current run of 1s)
        right = min(right of the row above, end of the current run of 1s)
      The rectangle must fit into all its rows, so the tighter border wins.
    - For a 0: height = 0, left = 0, right = cols, which is "no limit" for the next
      row.
    - The largest rectangle touches a 0 (or the border) above some column, and for
      that column the three values describe exactly this rectangle, so it is found.

    Algorithm Steps
    ----------------
    1. height = 0, left = 0, right = cols for each column.
    2. For each row: update height; update left from left to right with the start of
       the current run; update right from right to left with its end.
    3. For each column: best = max(best, height * (right - left)).

    Time Complexity: O(rows * cols) - a constant number of passes per row
    Space Complexity: O(cols) - three arrays
*/
int maximalRectangle(vector<vector<char>>& matrix) {
  if (matrix.empty()) return 0;
  int cols = matrix[0].size(), best = 0;
  vector<int> height(cols, 0), left(cols, 0), right(cols, cols);

  for (auto& row : matrix) {
    int runStart = 0;  // first column of the current run of 1s
    for (int c = 0; c < cols; ++c) {
      if (row[c] == '1') {
        height[c]++;
        left[c] = max(left[c], runStart);
      } else {
        height[c] = 0;
        left[c] = 0;  // no limit for the next row
        runStart = c + 1;
      }
    }
    int runEnd = cols;  // one past the last column of the current run
    for (int c = cols - 1; c >= 0; --c) {
      if (row[c] == '1') {
        right[c] = min(right[c], runEnd);
      } else {
        right[c] = cols;
        runEnd = c;
      }
      best = max(best, height[c] * (right[c] - left[c]));
    }
  }
  return best;
}

int main() {
  vector<vector<vector<char>>> tests = {{{'1', '0', '1', '0', '0'},
                                         {'1', '0', '1', '1', '1'},
                                         {'1', '1', '1', '1', '1'},
                                         {'1', '0', '0', '1', '0'}},
                                        {{'0'}},
                                        {{'1'}}};
  for (auto& matrix : tests) cout << "largest rectangle: " << maximalRectangle(matrix) << endl;
  // 6, 0, 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: the first example   (answer = 6)
    ==========================================================================

    cols = 5. Columns with height 0 have the area 0.

    --------------------------------------------------------------------------
    row 0: 1 0 1 0 0
      height       1 0 1 0 0
      left         0 0 2 0 0
      right        1 5 3 5 5
      area         1 0 1 0 0               best = 1
    --------------------------------------------------------------------------
    row 1: 1 0 1 1 1
      height       2 0 2 1 1
      left         0 0 2 2 2
      right        1 5 3 5 5
      area         2 0 2 3 3               best = 3
    --------------------------------------------------------------------------
    row 2: 1 1 1 1 1
      height       3 1 3 2 2
      left         0 0 2 2 2
      right        1 5 3 5 5
      area         3 5 3 6 6               best = 6
    --------------------------------------------------------------------------
    row 3: 1 0 0 1 0
      height       4 0 0 3 0
      left         0 0 0 3 0
      right        1 5 5 4 5
      area         4 0 0 3 0               best = 6
    --------------------------------------------------------------------------
    RETURN 6

    In row 2 the run of 1s covers all five columns, but column 3 keeps left = 2
    from row 1: with height 2 the rectangle can not go further left, because row 1
    has a 0 in column 1.
*/
