#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 305) An m x n grid starts as water only. positions[i] = [r, c]
//    turns the cell (r, c) into land (a position may repeat). After each
//    operation, return the number of islands: groups of land cells connected
//    up, down, left or right.
//
// Example:
//   m = 3, n = 3, positions = [[0,0],[0,1],[1,2],[2,1]]   ->  [1, 1, 2, 3]
//   m = 3, n = 3, positions = [[0,0],[0,1],[1,2],[2,1],[1,1]]
//                                                       ->  [1, 1, 2, 3, 1]

/*
    Approach: DSU that grows one cell at a time

    - Counting the islands from scratch after every operation costs
      O(k * m * n). But one new cell changes very little: it adds one island,
      and it may join islands that touch it.
    - So keep a running count. New land: count + 1. For each of its up to 4
      land neighbours: if the neighbour is in another set, union them and
      count - 1. If two neighbours are already in the same set, the second
      union does nothing and must not lower the count.
    - This is where a DSU beats DFS / BFS: the connections only ever grow, and
      the DSU updates them in nearly O(1).
    - A repeated position changes nothing: append the same count again.

    Algorithm Steps
    ----------------
    1. DSU over m * n cells, cell (r, c) = r * n + c. count = 0.
    2. For each position: if it is already land, append count and continue.
    3. Mark it as land, count++.
    4. For each land neighbour: if unionSet merged two sets, count--.
    5. Append count.

    Time Complexity: O(m * n + k * alpha) - building the DSU, then up to 4
                     unions per operation
    Space Complexity: O(m * n) - the DSU and the land marks
*/
class DSU {
  vector<int> parent, size;

 public:
  DSU(int n) : parent(n), size(n, 1) { iota(parent.begin(), parent.end(), 0); }

  int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }

  bool unionSet(int x, int y) {
    x = find(x), y = find(y);
    if (x == y) return false;
    if (size[x] < size[y]) swap(x, y);
    parent[y] = x;
    size[x] += size[y];
    return true;
  }
};

vector<int> numIslands2(int m, int n, vector<vector<int>>& positions) {
  DSU dsu(m * n);
  vector<bool> land(m * n, false);
  int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
  int count = 0;
  vector<int> ans;

  for (auto& p : positions) {
    int r = p[0], c = p[1], cell = r * n + c;
    if (!land[cell]) {
      land[cell] = true;
      count++;  // an island of its own, until a neighbour joins it
      for (int d = 0; d < 4; ++d) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nc < 0 || nr >= m || nc >= n || !land[nr * n + nc]) continue;
        if (dsu.unionSet(cell, nr * n + nc)) count--;  // two islands became one
      }
    }
    ans.push_back(count);
  }
  return ans;
}

int main() {
  vector<vector<int>> positions = {{0, 0}, {0, 1}, {1, 2}, {2, 1}, {1, 1}, {0, 0}};
  cout << "islands after each step: ";
  for (int x : numIslands2(3, 3, positions)) cout << x << " ";
  cout << endl;  // 1 1 2 3 1 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: m = n = 3, positions = [[0,0],[0,1],[1,2],[2,1],[1,1]]
             (answer = [1, 1, 2, 3, 1])
    ==========================================================================

    --------------------------------------------------------------------------
    add (0,0)
      count        0 + 1 = 1                       # . .
      neighbours   no land                         . . .
      append       1                               . . .
    --------------------------------------------------------------------------
    add (0,1)
      count        1 + 1 = 2                       # # .
      left (0,0)   other set -> union, count = 1   . . .
      append       1                               . . .
    --------------------------------------------------------------------------
    add (1,2)
      count        1 + 1 = 2                       # # .
      neighbours   (0,2), (2,2), (1,1) are water   . . #
      append       2                               . . .
    --------------------------------------------------------------------------
    add (2,1)
      count        2 + 1 = 3                       # # .
      neighbours   (1,1), (2,2), (2,0) are water   . . #
      append       3                               . # .
    --------------------------------------------------------------------------
    add (1,1)
      count        3 + 1 = 4                       # # .
      up (0,1)     other set -> count = 3          . # #
      right (1,2)  other set -> count = 2          . # .
      down (2,1)   other set -> count = 1
      left (1,0)   water
      append       1
    --------------------------------------------------------------------------
    RETURN [1, 1, 2, 3, 1]

    One cell can lower the count by at most 3: it is new land itself (+1) and
    can join up to 4 islands (-4).
*/
