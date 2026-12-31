#include <bits/stdc++.h>
using namespace std;

// Q: At a party of n people, mat[i][j] = 1 means that person i knows person j.
//    A celebrity is known by everyone else but knows nobody. Return the
//    celebrity's index, or -1 if there is none. (The diagonal is ignored.)
//
// Example:
//   mat = [[0, 1, 0],
//          [0, 0, 0],
//          [0, 1, 0]]  ->  1
//   mat = [[0, 1],
//          [1, 0]]     ->  -1

/*
    Approach: every question rules out one person

    - Ask "does top know down?" for any two people. If yes, top knows somebody,
      so top is not the celebrity. If no, somebody does not know down, so down
      is not. Either way one person is out after one question.
    - Two pointers from both ends therefore leave a single candidate after
      n - 1 questions.
    - The candidate is only the last one standing. There may be no celebrity at
      all, so the row and the column of the candidate still have to be checked.
    - The stack version is the same idea: push everyone, pop two, ask, push back
      the one who is still possible. The two pointers do it without the stack.
    - Counting in- and out-degrees also works, but reads all n^2 cells.

    Algorithm Steps
    ----------------
    1. top = 0, down = n - 1.
    2. While top < down: if top knows down, ++top, otherwise --down.
    3. For every other person i: if the candidate knows i, or i does not know
       the candidate, return -1.
    4. Return the candidate.

    Time Complexity:  O(n) - n - 1 questions and one check of a row and a column
    Space Complexity: O(1)
*/
int celebrity(vector<vector<int>>& mat) {
  int n = mat.size();
  int top = 0, down = n - 1;
  while (top < down) {
    if (mat[top][down]) ++top;  // top knows someone
    else --down;                // top does not know down
  }

  for (int i = 0; i < n; ++i) {
    if (i == top) continue;
    if (mat[top][i] || !mat[i][top]) return -1;
  }
  return top;
}

int main() {
  vector<vector<vector<int>>> tests = {
      {{0, 1, 0}, {0, 0, 0}, {0, 1, 0}},
      {{0, 1}, {1, 0}},
      {{0}},
  };
  for (auto& mat : tests) cout << celebrity(mat) << endl;  // 1, -1, 0
  return 0;
}

/*
    ==========================================================================
    DRY RUN: mat = [[0, 1, 0], [0, 0, 0], [0, 1, 0]]   (answer = 1)
    ==========================================================================

                knows 0   knows 1   knows 2
      person 0     0         1         0
      person 1     0         0         0
      person 2     0         1         0

    Initial state: top = 0, down = 2

    --------------------------------------------------------------------------
    ELIMINATE
      top = 0, down = 2     mat[0][2] = 0 -> 0 does not know 2 -> 2 is out
                            down = 1
      top = 0, down = 1     mat[0][1] = 1 -> 0 knows someone   -> 0 is out
                            top = 1
      top == down -> the candidate is 1
    --------------------------------------------------------------------------
    CHECK 1
      i = 0     mat[1][0] = 0 and mat[0][1] = 1 -> fine
      i = 2     mat[1][2] = 0 and mat[2][1] = 1 -> fine
    --------------------------------------------------------------------------
    RETURN 1

    In the second example top = 0, down = 1: 0 knows 1, so the candidate is 1.
    But mat[1][0] = 1, so 1 knows someone too, and the check returns -1.
*/
