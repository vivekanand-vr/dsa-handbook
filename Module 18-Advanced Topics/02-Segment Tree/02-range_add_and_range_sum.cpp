#include <bits/stdc++.h>
using namespace std;

// Q: (SPOJ HORRIBLE, "Horrible Queries") An array of n zeros is given. Process
//    c commands:
//    - add(p, q, v)    add v to every element in positions p .. q
//    - sum(p, q)       the sum of positions p .. q
//    n and c are up to 100,000. Positions count from 0 here.
//
// Example:
//   n = 8
//   add(1, 3, 26), add(3, 7, 80), add(3, 4, 20)
//   sum(7, 7)   ->  80
//   sum(3, 6)   ->  386

/*
    Approach: segment tree with lazy propagation

    - Adding v to a range one element at a time costs O(n) per command. But if a
      whole segment gets v, its sum simply grows by v * length. The nodes below do
      not have to know yet.
    - So an update stops at nodes completely inside the range, corrects their
      sum, and leaves a note in lazy[node]: "every element below me still has to
      get this much". The note is delivered only when somebody has to go deeper.
    - push(node) delivers it: both children get the amount, in their sum and in
      their own note, and the note of node is cleared.
    - What stays true: tree[node] is always correct if all notes ABOVE it have
      been delivered. Both functions call push before they go down, so they never
      read a wrong value.
    - Like a query, an update ends at O(log n) nodes.

    Algorithm Steps
    ----------------
    1. add: outside: return. Inside: apply v to this node and return. Otherwise
       push, go into both children, and recompute the sum from them.
    2. sum: outside: 0. Inside: the stored sum. Otherwise push and add up the
       answers of both children.

    Time Complexity: O(log n) per command
    Space Complexity: O(n) - sums and notes, 4 * n each
*/
class LazySegmentTree {
 public:
  int n;
  vector<long long> tree, lazy;

  LazySegmentTree(int size) {
    n = size;
    tree.assign(4 * n, 0);
    lazy.assign(4 * n, 0);
  }

  // every element of this segment grows by v
  void apply(int node, int lo, int hi, long long v) {
    tree[node] += v * (hi - lo + 1);
    lazy[node] += v;
  }

  // deliver the waiting amount to the children
  void push(int node, int lo, int hi) {
    if (lazy[node] == 0) return;
    int mid = (lo + hi) / 2;
    apply(2 * node, lo, mid, lazy[node]);
    apply(2 * node + 1, mid + 1, hi, lazy[node]);
    lazy[node] = 0;
  }

  void add(int node, int lo, int hi, int p, int q, long long v) {
    if (q < lo || hi < p) return;
    if (p <= lo && hi <= q) {
      apply(node, lo, hi, v);  // stop here, the children learn it later
      return;
    }
    push(node, lo, hi);
    int mid = (lo + hi) / 2;
    add(2 * node, lo, mid, p, q, v);
    add(2 * node + 1, mid + 1, hi, p, q, v);
    tree[node] = tree[2 * node] + tree[2 * node + 1];
  }

  long long sum(int node, int lo, int hi, int p, int q) {
    if (q < lo || hi < p) return 0;
    if (p <= lo && hi <= q) return tree[node];
    push(node, lo, hi);
    int mid = (lo + hi) / 2;
    return sum(2 * node, lo, mid, p, q) + sum(2 * node + 1, mid + 1, hi, p, q);
  }

  void add(int p, int q, long long v) { add(1, 0, n - 1, p, q, v); }
  long long sum(int p, int q) { return sum(1, 0, n - 1, p, q); }
};

int main() {
  LazySegmentTree st(8);
  st.add(1, 3, 26);
  st.add(3, 7, 80);
  st.add(3, 4, 20);
  cout << "sum(7, 7) = " << st.sum(7, 7) << endl;  // 80
  cout << "sum(3, 6) = " << st.sum(3, 6) << endl;  // 386
  st.add(3, 7, 14);
  cout << "sum(0, 7) = " << st.sum(0, 7) << endl;  // 588
  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 4, add(0, 3, 5), add(0, 1, 2), sum(1, 2)
    ==========================================================================

    Each node is written as sum / waiting note. Node 1 covers 0..3, node 2
    covers 0..1, node 3 covers 2..3, nodes 4 to 7 the single elements.

    Initial state: every node is 0 / 0
    --------------------------------------------------------------------------
    add(0, 3, 5)
      node 1       inside: sum 0 + 5 * 4 = 20, note 5      -> 20 / 5
                   nothing else is touched
    --------------------------------------------------------------------------
    add(0, 1, 2)
      node 1       partly inside: push the note 5
                     node 2 -> 10 / 5
                     node 3 -> 10 / 5
                     node 1 -> 20 / 0
      node 2       inside: sum 10 + 2 * 2 = 14, note 7     -> 14 / 7
      node 3       outside
      node 1       14 + 10 = 24                            -> 24 / 0
    --------------------------------------------------------------------------
    sum(1, 2)
      node 1       partly inside, nothing to push
      node 2       partly inside: push the note 7
                     node 4 -> 7 / 7, node 5 -> 7 / 7, node 2 -> 14 / 0
      node 4       outside -> 0
      node 5       inside  -> 7
      node 3       partly inside: push the note 5
                     node 6 -> 5 / 5, node 7 -> 5 / 5, node 3 -> 10 / 0
      node 6       inside  -> 5
      node 7       outside -> 0
      answer       7 + 5 = 12
    --------------------------------------------------------------------------
    RETURN 12

    The array is [7, 7, 5, 5]. The first add touched one node instead of
    four elements.
*/
