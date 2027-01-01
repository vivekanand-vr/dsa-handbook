#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 2407) Find the length of the longest strictly increasing
//    subsequence of nums in which neighbouring elements differ by at most k.
//
// Example:
//   nums = [4, 2, 1, 4, 3, 4, 5, 8, 15], k = 3   ->  5   (1, 3, 4, 5, 8)
//   nums = [7, 4, 5, 1, 8, 12, 4, 7], k = 5      ->  4   (4, 5, 8, 12)
//   nums = [1, 5], k = 1                         ->  1

/*
    Approach: DP whose transition is a range maximum, kept in a segment tree

    - Let best[v] be the length of the longest valid subsequence seen so far that
      ends with the VALUE v. For a new number x:
          best[x] = 1 + max(best[x - k], ..., best[x - 1])
    - Trying all k predecessors costs O(n * k), up to 10^10 steps. The maximum of
      a range of values that changes all the time is what a segment tree gives in
      O(log V).
    - The usual O(n log n) method with binary search does not work here. It keeps
      only the smallest end for each length, but with the limit k a larger end can
      be the only one that can still be extended.
    - This version has no recursion. The leaves lie at size .. 2 * size - 1, and
      the parent of i is i / 2. A query walks up from both ends of the range: an
      end that is a right child (left border) or has a left neighbour inside
      (right border) is taken, the rest is covered by the parents.

    Algorithm Steps
    ----------------
    1. size = smallest power of two above the largest value.
    2. For each x: longest = 1 + maximum over the values x - k .. x - 1.
    3. Write longest to leaf x if it is larger, and update its ancestors.
    4. The answer is the largest value ever written.

    Time Complexity: O(n log V) - V is the largest value
    Space Complexity: O(V) - 2 * size numbers
*/
int lengthOfLIS(vector<int>& nums, int k) {
  int size = 1;
  while (size <= *max_element(nums.begin(), nums.end())) size *= 2;
  vector<int> tree(2 * size, 0);  // leaf size + v holds best[v]

  int answer = 0;
  for (int x : nums) {
    int longest = 0;
    int l = max(0, x - k) + size, r = x + size;  // values from x - k up to x - 1
    while (l < r) {
      if (l % 2 == 1) longest = max(longest, tree[l++]);
      if (r % 2 == 1) longest = max(longest, tree[--r]);
      l /= 2;
      r /= 2;
    }
    longest++;  // x itself
    for (int i = x + size; i >= 1; i /= 2) {
      tree[i] = max(tree[i], longest);
    }
    answer = max(answer, longest);
  }
  return answer;
}

int main() {
  vector<int> a = {4, 2, 1, 4, 3, 4, 5, 8, 15};
  vector<int> b = {7, 4, 5, 1, 8, 12, 4, 7};
  vector<int> c = {1, 5};
  cout << lengthOfLIS(a, 3) << endl;  // 5
  cout << lengthOfLIS(b, 5) << endl;  // 4
  cout << lengthOfLIS(c, 1) << endl;  // 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [3, 1, 2, 5, 4], k = 2
    ==========================================================================

    The largest value is 5, so size = 8. Leaf 8 + v holds best[v].

    best, by value:   0  1  2  3  4  5
    Initial state:    0  0  0  0  0  0
    --------------------------------------------------------------------------
    x = 3   values 1..2   maximum 0   longest 1   best = 0 0 0 1 0 0
    --------------------------------------------------------------------------
    x = 1   values 0..0   maximum 0   longest 1   best = 0 1 0 1 0 0
    --------------------------------------------------------------------------
    x = 2   values 0..1   maximum 1   longest 2   best = 0 1 2 1 0 0
    --------------------------------------------------------------------------
    x = 5   values 3..4
      l = 11, r = 13
      l is odd     take tree[11] = best[3] = 1, l = 12
      r is odd     r = 12, take tree[12] = best[4] = 0
      halve        l = 6, r = 6, stop
                          maximum 1   longest 2   best = 0 1 2 1 0 2
    --------------------------------------------------------------------------
    x = 4   values 2..3   maximum 2   longest 3   best = 0 1 2 1 3 2
      l = 10, r = 12
      both even    halve: l = 5, r = 6
      l is odd     take tree[5] = max(best[2], best[3]) = 2, l = 6
      halve        l = 3, r = 3, stop
    --------------------------------------------------------------------------
    RETURN 3   (1, 2, 4)
*/
