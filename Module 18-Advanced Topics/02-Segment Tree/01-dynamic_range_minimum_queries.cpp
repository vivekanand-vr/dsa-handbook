#include <bits/stdc++.h>
using namespace std;

// Q: (CSES 1649) An array of n integers is given. Process q queries:
//    - update(k, u)    set the value at position k to u
//    - query(a, b)     the smallest value in positions a .. b
//    n and q are up to 200,000. Positions count from 0 here.
//
// Example:
//   arr = [3, 2, 4, 5, 1, 1, 5, 3]
//   query(0, 3)     ->  2
//   update(1, 3)
//   query(0, 3)     ->  3

/*
    Approach: segment tree

    - The root stands for the whole array, its children for the two halves, and so
      on down to single elements. Every node stores the minimum of its segment.
    - Any range a .. b can be put together from at most about 2 log2(n) of these
      segments. A query walks down and stops at every node that is completely
      inside the range or completely outside.
    - Changing one element affects only the segments that contain it. These are
      the nodes on the way from its leaf to the root, log2(n) + 1 in all.
    - A Fenwick tree needs differences of prefixes, and a minimum has no
      difference: from min(1..5) and min(1..2) you cannot tell min(3..5). A
      segment tree only ever JOINS segments, so it works for minimum, maximum,
      gcd and everything else with an associative join.
    - The nodes are stored like a heap: the children of node are 2 * node and
      2 * node + 1. With a split in the middle, 4 * n places are always enough.

    Algorithm Steps
    ----------------
    1. build: a leaf takes its element, any other node the smaller child.
    2. update: go down to the leaf, change it, recompute each node on the way up.
    3. query: outside the range return infinity, inside return the stored value,
       otherwise ask both children and return the smaller answer.

    Time Complexity: O(n) to build, O(log n) per query and per update
    Space Complexity: O(n) - 4 * n numbers, and O(log n) for the recursion
*/
class SegmentTree {
 public:
  int n;
  vector<int> tree;

  SegmentTree(vector<int>& arr) {
    n = arr.size();
    tree.resize(4 * n);
    build(1, 0, n - 1, arr);
  }

  void build(int node, int lo, int hi, vector<int>& arr) {
    if (lo == hi) {
      tree[node] = arr[lo];
      return;
    }
    int mid = (lo + hi) / 2;
    build(2 * node, lo, mid, arr);
    build(2 * node + 1, mid + 1, hi, arr);
    tree[node] = min(tree[2 * node], tree[2 * node + 1]);  // join the halves
  }

  void update(int node, int lo, int hi, int k, int u) {
    if (lo == hi) {
      tree[node] = u;
      return;
    }
    int mid = (lo + hi) / 2;
    if (k <= mid) {
      update(2 * node, lo, mid, k, u);
    } else {
      update(2 * node + 1, mid + 1, hi, k, u);
    }
    tree[node] = min(tree[2 * node], tree[2 * node + 1]);  // one child changed
  }

  int query(int node, int lo, int hi, int a, int b) {
    if (b < lo || hi < a) return INT_MAX;       // completely outside
    if (a <= lo && hi <= b) return tree[node];  // completely inside
    int mid = (lo + hi) / 2;
    int left = query(2 * node, lo, mid, a, b);
    int right = query(2 * node + 1, mid + 1, hi, a, b);
    return min(left, right);
  }

  void update(int k, int u) { update(1, 0, n - 1, k, u); }
  int query(int a, int b) { return query(1, 0, n - 1, a, b); }
};

int main() {
  vector<int> arr = {3, 2, 4, 5, 1, 1, 5, 3};
  SegmentTree st(arr);
  cout << "query(0, 3) = " << st.query(0, 3) << endl;  // 2
  st.update(1, 3);
  cout << "query(0, 3) = " << st.query(0, 3) << endl;  // 3
  cout << "query(3, 7) = " << st.query(3, 7) << endl;  // 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [5, 2, 6, 3], query(1, 3), update(1, 7), query(1, 3)
    ==========================================================================

    The tree after build. Each node shows its number, segment and minimum:

                      1 [0..3] = 2
                 /                    \
          2 [0..1] = 2            3 [2..3] = 3
           /        \              /        \
      4 [0] = 5  5 [1] = 2    6 [2] = 6  7 [3] = 3

    --------------------------------------------------------------------------
    query(1, 3)
      node 1 [0..3]   partly inside, ask both children
      node 2 [0..1]   partly inside, ask both children
      node 4 [0]      outside -> infinity
      node 5 [1]      inside  -> 2
      node 3 [2..3]   inside  -> 3, its children are not visited
      answer          min(2, 3) = 2
    --------------------------------------------------------------------------
    update(1, 7)
      node 5 [1]      2 -> 7
      node 2 [0..1]   min(5, 7) = 5
      node 1 [0..3]   min(5, 3) = 3
    --------------------------------------------------------------------------
    query(1, 3)
      node 5 [1]      inside  -> 7
      node 3 [2..3]   inside  -> 3
      answer          min(7, 3) = 3
    --------------------------------------------------------------------------
    RETURN 2, 3

    The update recomputed 3 of 7 nodes: exactly the segments that contain
    position 1.
*/
