#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 200) A grid holds '1' for land and '0' for water. An island is a
//    group of land cells connected up, down, left or right. Return the number
//    of islands.
//
// Example:
//   1 1 0
//   0 1 0
//   1 0 1   ->  3

/*
    Approach: count the DFS calls that start on new land

    - Every land cell is a vertex, and neighbouring land cells share an edge.
      So the islands are the connected components of that graph. There is no
      need to build it: the neighbours of a cell follow from its position.
    - Scan the grid. The first cell of an island that is met starts a DFS, and
      the DFS reaches all the rest of that island. So the number of DFS starts
      is the number of islands.
    - The DFS turns each visited '1' into '0' ("sinks" it). That takes the place
      of a visited array. The function works on its own copy of the grid, so the
      caller's grid does not change.
    - Diagonal cells are not connected. In the example 1 at (2, 2) is an island
      of its own.

    Algorithm Steps
    ----------------
    1. For every cell that is '1': add 1 to the count and sink its island.
    2. sink(r, c): return if the cell is outside or is water. Set it to '0',
       then sink its four neighbours.

    Time Complexity:  O(n * m) - each cell is scanned once and sunk at most once
    Space Complexity: O(n * m) - the copy, and the recursion stack if the whole
                      grid is one island
*/
void sink(vector<vector<char>>& grid, int r, int c) {
  if (r < 0 || c < 0 || r >= (int)grid.size() || c >= (int)grid[0].size() || grid[r][c] == '0') return;
  grid[r][c] = '0';
  sink(grid, r - 1, c);
  sink(grid, r + 1, c);
  sink(grid, r, c - 1);
  sink(grid, r, c + 1);
}

int numIslands(vector<vector<char>> grid) {
  int islands = 0;
  for (int r = 0; r < (int)grid.size(); ++r) {
    for (int c = 0; c < (int)grid[0].size(); ++c) {
      if (grid[r][c] == '1') {
        ++islands;  // no earlier search reached this cell
        sink(grid, r, c);
      }
    }
  }
  return islands;
}

int main() {
  cout << numIslands({{'1', '1', '0'}, {'0', '1', '0'}, {'1', '0', '1'}}) << endl;  // 3
  cout << numIslands({{'1', '1', '1'}, {'1', '0', '1'}, {'1', '1', '1'}}) << endl;  // 1
  cout << numIslands({{'0', '0'}}) << endl;                                         // 0
  return 0;
}

/*
    ==========================================================================
    DRY RUN: the 3 x 3 grid from the example   (answer = 3)
    ==========================================================================

             c=0  c=1  c=2
      r=0     1    1    0
      r=1     0    1    0
      r=2     1    0    1

    Initial state: islands = 0

    --------------------------------------------------------------------------
    (0, 0) is '1'     islands = 1
      sink (0, 0), then (0, 1), then (1, 1)
      all other neighbours are water or outside

             0    0    0
             0    0    0
             1    0    1
    --------------------------------------------------------------------------
    (0, 1) .. (1, 2)  are all '0' now, nothing starts
    --------------------------------------------------------------------------
    (2, 0) is '1'     islands = 2, sink (2, 0)
    (2, 1) is '0'
    (2, 2) is '1'     islands = 3, sink (2, 2)
    --------------------------------------------------------------------------
    RETURN 3

    (1, 1) and (2, 2) touch only at a corner, so they are different islands.
*/
