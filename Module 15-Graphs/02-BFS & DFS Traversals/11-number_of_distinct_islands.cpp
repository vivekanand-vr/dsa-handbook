#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 694) Given a grid of 0s (water) and 1s (land), an island is a
//    group of 1s connected up, down, left or right. Two islands are the same
//    if one can be moved (without rotating or flipping it) onto the other.
//    Return the number of distinct islands.
//
// Example:
//   1 1 0 1 1
//   1 0 0 0 0      ->  3
//   0 0 0 0 1          (the pair of cells in row 0 and the pair in row 3
//   1 1 0 1 1           have the same shape; the two corner shapes differ)
//
//   1 1 0 0 0
//   1 1 0 0 0      ->  1   (two equal 2 x 2 squares)
//   0 0 0 1 1
//   0 0 0 1 1

/*
    Approach: DFS each island and store its cells relative to the first one

    - Counting islands is a plain "start a DFS from each unvisited 1". The new
      part is deciding whether two islands have the same shape.
    - Absolute positions differ for a moved copy, but positions RELATIVE to a
      fixed cell of the island do not. Use the first cell reached by the scan
      (r0, c0) as the base and store (r - r0, c - c0) for every cell.
    - The order of the cells must match as well. The row-by-row scan always
      meets equal islands at the same relative cell, and the DFS always tries
      the directions in the same order, so equal shapes give equal lists.
    - A set of these lists keeps each shape once; its size is the answer.

    Algorithm Steps
    ----------------
    1. For each cell (r, c) that is land and not visited:
         a. DFS from it, appending (row - r, col - c) for every cell.
         b. Insert the list into a set.
    2. Return the size of the set.

    Time Complexity: O(R * C * log(R * C)) - each cell is visited once; putting
                     the lists in a set compares each list with O(log) others
    Space Complexity: O(R * C) - visited, the stored shapes and the recursion
*/
void dfs(int r, int c, int r0, int c0, vector<vector<int>>& grid, vector<vector<bool>>& visited,
         vector<pair<int, int>>& shape) {
  int rows = grid.size(), cols = grid[0].size();
  if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] == 0 || visited[r][c]) return;

  visited[r][c] = true;
  shape.push_back({r - r0, c - c0});  // position relative to the first cell
  dfs(r - 1, c, r0, c0, grid, visited, shape);
  dfs(r, c + 1, r0, c0, grid, visited, shape);
  dfs(r + 1, c, r0, c0, grid, visited, shape);
  dfs(r, c - 1, r0, c0, grid, visited, shape);
}

int numDistinctIslands(vector<vector<int>>& grid) {
  int rows = grid.size(), cols = grid[0].size();
  vector<vector<bool>> visited(rows, vector<bool>(cols, false));
  set<vector<pair<int, int>>> shapes;

  for (int r = 0; r < rows; ++r) {
    for (int c = 0; c < cols; ++c) {
      if (grid[r][c] == 0 || visited[r][c]) continue;
      vector<pair<int, int>> shape;
      dfs(r, c, r, c, grid, visited, shape);
      shapes.insert(shape);
    }
  }
  return shapes.size();
}

int main() {
  vector<vector<int>> grid = {{1, 1, 0, 1, 1}, {1, 0, 0, 0, 0}, {0, 0, 0, 0, 1}, {1, 1, 0, 1, 1}};
  cout << "distinct islands: " << numDistinctIslands(grid) << endl;  // 3

  grid = {{1, 1, 0, 0, 0}, {1, 1, 0, 0, 0}, {0, 0, 0, 1, 1}, {0, 0, 0, 1, 1}};
  cout << "distinct islands: " << numDistinctIslands(grid) << endl;  // 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: the first example   (answer = 3)
    ==========================================================================

            c0 c1 c2 c3 c4
      r0     1  1  .  1  1
      r1     1  .  .  .  .
      r2     .  .  .  .  1
      r3     1  1  .  1  1

    The DFS tries up, right, down, left.

    --------------------------------------------------------------------------
    island from (0,0)
      cells        (0,0), (0,1), (1,0)
      shape        (0,0) (0,1) (1,0)            new      -> 1 shape
    --------------------------------------------------------------------------
    island from (0,3)
      cells        (0,3), (0,4)
      minus (0,3)  (0,0) (0,1)                  new      -> 2 shapes
    --------------------------------------------------------------------------
    island from (2,4)
      cells        (2,4), (3,4), (3,3)
      minus (2,4)  (0,0) (1,0) (1,-1)           new      -> 3 shapes
    --------------------------------------------------------------------------
    island from (3,0)
      cells        (3,0), (3,1)
      minus (3,0)  (0,0) (0,1)                  known    -> 3 shapes
    --------------------------------------------------------------------------
    RETURN 3

    Note: the islands from (0,0) and (2,4) are rotations of each other, and
    this problem counts them as different. 11-number_of_distinct_islands_II.cpp
    treats rotated and flipped islands as the same.
*/
