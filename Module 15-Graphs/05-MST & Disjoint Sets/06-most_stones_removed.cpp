#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 947) n stones are placed at integer points of a plane, at most
//    one per point. A stone can be removed if another stone that has not been
//    removed yet shares its row or its column. Return the largest number of
//    stones that can be removed.
//
// Example:
//   stones = [[0,0],[0,1],[1,0],[1,2],[2,1],[2,2]]   ->  5
//   stones = [[0,0],[0,2],[1,1],[2,0],[2,2]]         ->  3
//   stones = [[0,0]]                                 ->  0

/*
    Approach: DSU over rows and columns; each group keeps one stone

    - Connect two stones when they share a row or a column. In a connected
      group of s stones, s - 1 can always be removed: take a spanning tree of
      the group and remove its leaves one by one - a leaf still has a
      neighbour. The last stone of a group can never go.
      So  answer = number of stones - number of groups.
    - Comparing all pairs of stones costs O(n^2). Shorter: treat every row and
      every column as a DSU node. A stone at (r, c) lies on both, so it joins
      row r with column c. Stones in the same row or column then end up in the
      same set automatically.
    - Rows and columns need different node numbers: the row r is node r, the
      column c is node maxRow + 1 + c.
    - Count only nodes that hold a stone: empty rows and columns would look
      like extra groups. A set of the roots of all the stones' rows is enough.

    Algorithm Steps
    ----------------
    1. Find the largest row and the largest column.
    2. For each stone (r, c): unionSet(r, maxRow + 1 + c).
    3. Collect find(r) for every stone; the number of different roots is the
       number of groups.
    4. Return n - groups.

    Time Complexity: O((n + R + C) * alpha) - one union and one find per stone;
                     R and C are the largest row and column
    Space Complexity: O(R + C) - the DSU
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

int removeStones(vector<vector<int>>& stones) {
  int maxRow = 0, maxCol = 0;
  for (auto& s : stones) {
    maxRow = max(maxRow, s[0]);
    maxCol = max(maxCol, s[1]);
  }

  DSU dsu(maxRow + maxCol + 2);
  for (auto& s : stones) dsu.unionSet(s[0], maxRow + 1 + s[1]);  // join its row and its column

  unordered_set<int> groups;
  for (auto& s : stones) groups.insert(dsu.find(s[0]));
  return stones.size() - groups.size();
}

int main() {
  vector<vector<vector<int>>> tests = {{{0, 0}, {0, 1}, {1, 0}, {1, 2}, {2, 1}, {2, 2}},
                                       {{0, 0}, {0, 2}, {1, 1}, {2, 0}, {2, 2}},
                                       {{0, 0}}};
  for (auto& stones : tests) cout << "removed: " << removeStones(stones) << endl;
  // 5, 3, 0
  return 0;
}

/*
    ==========================================================================
    DRY RUN: stones = [[0,0],[0,2],[1,1],[2,0],[2,2]]   (answer = 3)
    ==========================================================================

            c0 c1 c2
      r0     #  .  #
      r1     .  #  .
      r2     #  .  #

    maxRow = 2, so the DSU nodes are r0 r1 r2 (0 1 2) and c0 c1 c2 (3 4 5).

    Initial state: {r0} {r1} {r2} {c0} {c1} {c2}

    --------------------------------------------------------------------------
    stone (0,0): join r0 and c0
      sets         {r0, c0} {r1} {r2} {c1} {c2}
    --------------------------------------------------------------------------
    stone (0,2): join r0 and c2
      sets         {r0, c0, c2} {r1} {r2} {c1}
    --------------------------------------------------------------------------
    stone (1,1): join r1 and c1
      sets         {r0, c0, c2} {r1, c1} {r2}
    --------------------------------------------------------------------------
    stone (2,0): join r2 and c0
      sets         {r0, r2, c0, c2} {r1, c1}
    --------------------------------------------------------------------------
    stone (2,2): join r2 and c2
      sets         already in one set, no change
    --------------------------------------------------------------------------
    Result
      groups       2: the four corners, and the centre stone alone
      answer       5 stones - 2 groups = 3
    --------------------------------------------------------------------------
    RETURN 3

    One valid order: remove (2,2) (shares row 2 with (2,0)), then (2,0) (shares
    column 0 with (0,0)), then (0,2) (shares row 0 with (0,0)). The stones
    (0,0) and (1,1) stay.
*/
