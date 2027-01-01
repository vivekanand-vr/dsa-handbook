#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 315) For every element of nums, count the elements to its right
//    that are smaller. Return the counts as an array.
//
// Example:
//   nums = [5, 2, 6, 1]   ->  [2, 1, 1, 0]
//   nums = [-1, -1]       ->  [0, 0]

/*
    Approach: a Fenwick tree over the VALUES, filled from right to left

    - Walk from the right. Everything already seen is to the right of the current
      element, so the question becomes: how many of the seen values are smaller?
    - Keep one counter per value. "How many are smaller" is a prefix sum over
      these counters, and seeing a value adds 1 to its counter. Prefix sums that
      change are what a Fenwick tree is made for.
    - The values can be large or negative, but only their order matters. So each
      value is replaced by its rank 1, 2, 3 ... among the different values. This
      is called coordinate compression.
    - Merge sort can count the same pairs, as in "Inversion Count". The tree also
      works when the numbers arrive one at a time.

    Algorithm Steps
    ----------------
    1. Sort a copy and remove duplicates. The rank of x is its position there,
       counted from 1.
    2. For i from n - 1 down to 0: answer[i] = number of seen ranks below
       rank(nums[i]), then add 1 at rank(nums[i]).

    Time Complexity: O(n log n) - sorting, and two tree walks per element
    Space Complexity: O(n) - sorted values and the tree
*/
vector<int> countSmaller(vector<int>& nums) {
  vector<int> sorted = nums;
  sort(sorted.begin(), sorted.end());
  sorted.erase(unique(sorted.begin(), sorted.end()), sorted.end());

  int n = nums.size(), m = sorted.size();
  vector<int> tree(m + 1, 0), answer(n);
  for (int i = n - 1; i >= 0; --i) {
    int rank = lower_bound(sorted.begin(), sorted.end(), nums[i]) - sorted.begin() + 1;
    int smaller = 0;
    for (int p = rank - 1; p > 0; p -= p & -p) {
      smaller += tree[p];  // seen values with a rank in this block
    }
    answer[i] = smaller;
    for (int p = rank; p <= m; p += p & -p) {
      tree[p]++;  // from now on nums[i] has been seen
    }
  }
  return answer;
}

int main() {
  vector<vector<int>> tests = {{5, 2, 6, 1}, {-1, -1}, {7, 3, 5, 3, 4}};
  for (auto& nums : tests) {
    for (int c : countSmaller(nums)) cout << c << " ";
    cout << endl;  // 2 1 1 0 | 0 0 | 4 0 2 0 0
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [5, 2, 6, 1]
    ==========================================================================

    Ranks: 1 -> 1, 2 -> 2, 5 -> 3, 6 -> 4

    tree[1] covers rank 1, tree[2] ranks 1..2, tree[3] rank 3, tree[4] all four.

    Initial state: tree = [0, 0, 0, 0]
    --------------------------------------------------------------------------
    i = 3, value 1, rank 1
      count        ranks below 1: none          answer[3] = 0
      add          p = 1, 2, 4                  tree = [1, 1, 0, 1]
    --------------------------------------------------------------------------
    i = 2, value 6, rank 4
      count        p = 3: 0, p = 2: 1           answer[2] = 1
      add          p = 4                        tree = [1, 1, 0, 2]
    --------------------------------------------------------------------------
    i = 1, value 2, rank 2
      count        p = 1: 1                     answer[1] = 1
      add          p = 2, 4                     tree = [1, 2, 0, 3]
    --------------------------------------------------------------------------
    i = 0, value 5, rank 3
      count        p = 2: 2                     answer[0] = 2
      add          p = 3, 4                     tree = [1, 2, 1, 4]
    --------------------------------------------------------------------------
    RETURN [2, 1, 1, 0]

    Equal values share a rank, and the count stops at rank - 1, so an equal
    element to the right is not counted as smaller.
*/
