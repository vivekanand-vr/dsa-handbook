#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1569) nums is a permutation of 1 .. n. Inserting its elements one
//    by one into an empty binary search tree gives some tree. In how many OTHER
//    orders could they be inserted to get the same tree? Modulo 10^9 + 7.
//
// Example:
//   nums = [2, 1, 3]        ->  1   ([2, 3, 1])
//   nums = [3, 4, 5, 1, 2]  ->  5
//   nums = [1, 2, 3]        ->  0

/*
    Approach: count interleavings with binomial coefficients

    - The first element becomes the root, so it has to stay first. All smaller
      elements go into the left subtree, all larger ones into the right.
    - Elements of the two sides never meet, so their order relative to each other
      does not matter. Only the order WITHIN each side does.
    - With l elements on the left and r on the right, the l + r places after the
      root can be shared out freely: choose which l of them belong to the left
      side. That is C(l + r, l) ways.
    - Each side can be ordered in as many ways as its own tree allows:
          ways(tree) = C(l + r, l) * ways(left) * ways(right)
    - The given order itself is not "other", so subtract 1. Under a modulus the
      result of a subtraction can be negative, so add the modulus first.
    - n is at most 1000, so Pascal's triangle is enough and no inverses are needed.

    Algorithm Steps
    ----------------
    1. Fill Pascal's triangle: C[i][j] = C[i - 1][j - 1] + C[i - 1][j].
    2. ways(nums): with two elements or fewer the answer is 1. Otherwise split the
       rest into smaller and larger ones, keeping their order, and combine.
    3. Return ways - 1.

    Time Complexity: O(n^2) - the triangle, and up to n levels of splitting
    Space Complexity: O(n^2) - the triangle
*/
const long long MOD = 1000000007;
vector<vector<long long>> C;

long long ways(vector<int>& nums) {
  if (nums.size() <= 2) return 1;  // the order is forced
  vector<int> left, right;
  for (int i = 1; i < (int)nums.size(); ++i) {
    if (nums[i] < nums[0]) left.push_back(nums[i]);
    else right.push_back(nums[i]);
  }
  long long mix = C[nums.size() - 1][left.size()];  // places for the left side
  long long a = ways(left);
  long long b = ways(right);
  return mix * a % MOD * b % MOD;
}

int numOfWays(vector<int>& nums) {
  int n = nums.size();
  C.assign(n + 1, vector<long long>(n + 1, 0));
  for (int i = 0; i <= n; ++i) {
    C[i][0] = 1;
    for (int j = 1; j <= i; ++j) C[i][j] = (C[i - 1][j - 1] + C[i - 1][j]) % MOD;
  }
  return (ways(nums) - 1 + MOD) % MOD;
}

int main() {
  vector<vector<int>> tests = {{2, 1, 3}, {3, 4, 5, 1, 2}, {1, 2, 3}};
  for (auto& nums : tests) cout << numOfWays(nums) << endl;  // 1, 5, 0
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [3, 4, 5, 1, 2]
    ==========================================================================

        3
       / \
      1   4
       \   \
        2   5

    --------------------------------------------------------------------------
    ways([3, 4, 5, 1, 2])
      root 3       left = [1, 2], right = [4, 5]
      mix          C(4, 2) = 6
      left         ways([1, 2]) = 1
      right        ways([4, 5]) = 1
      result       6 * 1 * 1 = 6
    --------------------------------------------------------------------------
    The 6 orders, with 1 before 2 and 4 before 5 in each:
      3 1 2 4 5     3 1 4 2 5     3 1 4 5 2
      3 4 1 2 5     3 4 1 5 2     3 4 5 1 2   <- the given one
    --------------------------------------------------------------------------
    RETURN 6 - 1 = 5
*/
