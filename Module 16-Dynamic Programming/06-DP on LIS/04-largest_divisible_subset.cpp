#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 368) Given a set of different positive integers nums, return the
//    largest subset in which for every pair one number divides the other. If
//    there are several, return any of them.
//
// Example:
//   nums = [1, 2, 3]            ->  [1, 2]   (or [1, 3])
//   nums = [1, 16, 7, 8, 4]     ->  [1, 4, 8, 16]

/*
    Approach: sort, then LIS with "divides" instead of "is smaller"

    - Checking every pair of a subset looks like a lot. Sorting makes it simple:
      in increasing order, if each number is divisible by the one before it, then
      it is divisible by all earlier ones as well (a | b and b | c gives a | c).
      So only neighbours have to be checked.
    - That is the structure of the LIS: len[i] = the longest chain that ends with
      nums[i] = 1 + max(len[j]) over j < i with nums[i] % nums[j] == 0.
    - A subset has no order, so sorting the input is allowed (for the real LIS it
      would not be).
    - Store the predecessor from[i] to rebuild the chain.

    Algorithm Steps
    ----------------
    1. Sort nums.
    2. For each i: len[i] = 1, from[i] = i. For each j < i with
       nums[i] % nums[j] == 0 and len[j] + 1 > len[i]: update both.
    3. Start at the index with the largest len and follow from[] until
       from[i] == i. Reverse.

    Time Complexity: O(n^2) - all pairs; sorting is less
    Space Complexity: O(n) - len and from
*/
vector<int> largestDivisibleSubset(vector<int> nums) {
  sort(nums.begin(), nums.end());
  int n = nums.size(), last = 0;
  vector<int> len(n, 1), from(n);
  for (int i = 0; i < n; ++i) {
    from[i] = i;  // the chain starts here, until a divisor is found
    for (int j = 0; j < i; ++j) {
      if (nums[i] % nums[j] == 0 && len[j] + 1 > len[i]) {
        len[i] = len[j] + 1;
        from[i] = j;
      }
    }
    if (len[i] > len[last]) last = i;
  }

  vector<int> ans = {nums[last]};
  while (from[last] != last) {
    last = from[last];
    ans.push_back(nums[last]);
  }
  reverse(ans.begin(), ans.end());
  return ans;
}

int main() {
  vector<vector<int>> tests = {{1, 2, 3}, {1, 16, 7, 8, 4}, {5, 9, 18, 54, 108, 540, 90, 180, 360, 720}};
  for (auto& nums : tests) {
    cout << "subset:";
    for (int x : largestDivisibleSubset(nums)) cout << " " << x;
    cout << endl;
  }
  // 1 2 / 1 4 8 16 / 9 18 90 180 360 720
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [1, 16, 7, 8, 4]   (answer = [1, 4, 8, 16])
    ==========================================================================

    Sorted: [1, 4, 7, 8, 16]

      | i | nums[i] | divisors before it (len) | len[i] | from[i] |
      |---|---------|--------------------------|--------|---------|
      | 0 | 1       | none                     | 1      | 0       |
      | 1 | 4       | 1 (1)                    | 2      | 0       |
      | 2 | 7       | 1 (1)                    | 2      | 0       |
      | 3 | 8       | 1 (1), 4 (2)             | 3      | 1       |
      | 4 | 16      | 1 (1), 4 (2), 8 (3)      | 4      | 3       |

    --------------------------------------------------------------------------
    i = 3 (value 8)
      j = 0        8 % 1 == 0 -> len = 2, from = 0
      j = 1        8 % 4 == 0 -> len = 3, from = 1
      j = 2        8 % 7 = 1 -> no
    --------------------------------------------------------------------------
    i = 4 (value 16)
      j = 0, 1, 3  len grows 2, 3, 4; from = 3
    --------------------------------------------------------------------------
    Follow from[] back from i = 4
      16 -> 8 -> 4 -> 1, and from[0] == 0 -> stop
    --------------------------------------------------------------------------
    RETURN [1, 4, 8, 16]
*/
