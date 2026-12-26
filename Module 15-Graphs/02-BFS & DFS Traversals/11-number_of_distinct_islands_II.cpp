#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 711) Given a grid of 0s (water) and 1s (land), an island is a
//    group of 1s connected up, down, left or right. Two islands are the same
//    if one becomes the other after moving, rotating by 90, 180 or 270
//    degrees, or flipping left-right or up-down. Return the number of
//    distinct islands.
//
// Example:
//   1 1 0 0 0
//   1 0 0 0 0      ->  1   (the second corner is the first one turned by 180)
//   0 0 0 0 1
//   0 0 0 1 1
//
//   1 1 1 0 0
//   1 0 0 0 1      ->  2   (an L of 4 cells at the top left, the same L
//   0 1 0 0 1               flipped at the bottom, and a straight pair on
//   0 1 1 1 0               the right)

/*
    Approach: one canonical form for all 8 rotations and flips

    - 11-number_of_distinct_islands.cpp compares cells relative to the first
      cell. That handles moving, but a rotated island gives another list.
    - Turning and flipping a shape can give at most 8 versions. For a cell
      (x, y) they are (x, y), (x, -y), (-x, y), (-x, -y) and the same four
      with x and y exchanged.
    - Build all 8 versions of an island and always keep the smallest one (as a
      sorted list). Two islands are equal under rotation / flipping exactly
      when they have the same 8 versions, so they also share the smallest.
    - Each version must be normalized before comparing: sort its cells and
      subtract the first one, so that it starts at (0, 0).

    Algorithm Steps
    ----------------
    1. DFS every island and collect its cells.
    2. For each of the 8 transformations: map all cells, sort them, subtract
       the first cell.
    3. Insert the smallest of the 8 lists into a set.
    4. Return the size of the set.

    Time Complexity: O(R * C * log(R * C)) - 8 sorts per island, and the
                     islands together have at most R * C cells
    Space Complexity: O(R * C) - visited cells and stored shapes
*/
typedef vector<pair<int, int>> Shape;

void collect(int r, int c, vector<vector<int>>& grid, vector<vector<bool>>& visited, Shape& cells) {
  int rows = grid.size(), cols = grid[0].size();
  if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] == 0 || visited[r][c]) return;
  visited[r][c] = true;
  cells.push_back({r, c});
  collect(r - 1, c, grid, visited, cells);
  collect(r, c + 1, grid, visited, cells);
  collect(r + 1, c, grid, visited, cells);
  collect(r, c - 1, grid, visited, cells);
}

Shape canonical(const Shape& cells) {
  Shape best;
  for (int t = 0; t < 8; ++t) {
    Shape cur;
    for (auto [x, y] : cells) {
      if (t & 1) x = -x;       // flip up-down
      if (t & 2) y = -y;       // flip left-right
      if (t & 4) swap(x, y);   // together with the flips: the rotations
      cur.push_back({x, y});
    }
    sort(cur.begin(), cur.end());
    auto [x0, y0] = cur[0];
    for (auto& [x, y] : cur) x -= x0, y -= y0;  // move the shape to (0, 0)
    if (best.empty() || cur < best) best = cur;
  }
  return best;
}

int numDistinctIslands2(vector<vector<int>>& grid) {
  int rows = grid.size(), cols = grid[0].size();
  vector<vector<bool>> visited(rows, vector<bool>(cols, false));
  set<Shape> shapes;

  for (int r = 0; r < rows; ++r) {
    for (int c = 0; c < cols; ++c) {
      if (grid[r][c] == 0 || visited[r][c]) continue;
      Shape cells;
      collect(r, c, grid, visited, cells);
      shapes.insert(canonical(cells));
    }
  }
  return shapes.size();
}

int main() {
  vector<vector<int>> grid = {{1, 1, 0, 0, 0}, {1, 0, 0, 0, 0}, {0, 0, 0, 0, 1}, {0, 0, 0, 1, 1}};
  cout << "distinct islands: " << numDistinctIslands2(grid) << endl;  // 1

  grid = {{1, 1, 1, 0, 0}, {1, 0, 0, 0, 1}, {0, 1, 0, 0, 1}, {0, 1, 1, 1, 0}};
  cout << "distinct islands: " << numDistinctIslands2(grid) << endl;  // 2
  return 0;
}

/*
    ==========================================================================
    DRY RUN: the first example   (answer = 1)
    ==========================================================================

      island 1      island 2
        1 1            . 1
        1 .            1 1

    --------------------------------------------------------------------------
    Island 1: cells (0,0) (0,1) (1,0)
      the 8 versions, each sorted and moved to (0,0), give 4 different lists:

        (0,0) (0,1) (1,0)      1 1      the original
                               1 .
        (0,0) (0,1) (1,1)      1 1      y -> -y
                               . 1
        (0,0) (1,0) (1,1)      1 .      x -> -x
                               1 1
        (0,0) (1,-1) (1,0)     . 1      both
                               1 1

      smallest     (0,0) (0,1) (1,0)
      set          { (0,0) (0,1) (1,0) }
    --------------------------------------------------------------------------
    Island 2: cells (2,4) (3,3) (3,4)
      versions     the same 4 lists, reached in another order
      smallest     (0,0) (0,1) (1,0)            already in the set
    --------------------------------------------------------------------------
    RETURN 1

    Note: this shape is symmetric, so exchanging x and y gives nothing new and
    only 4 of the 8 versions differ. A shape without symmetry, such as an L of
    4 cells, has all 8.
*/
