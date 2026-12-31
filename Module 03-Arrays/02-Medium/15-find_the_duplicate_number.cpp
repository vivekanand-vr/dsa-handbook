#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 287) An array nums has n + 1 integers, each between 1 and n.
//    Exactly one value is repeated (two or more times). Return it without
//    changing the array and with only constant extra space.
//
// Example:
//   nums = [1, 3, 4, 2, 2]  ->  2
//   nums = [3, 1, 3, 4, 2]  ->  3
//   nums = [3, 3, 3, 3, 3]  ->  3

/*
    Approach: read the array as a linked list and find where its cycle starts

    - Every value is a valid index, so i -> nums[i] is a "next" pointer. No
      value is 0, so nothing points back to index 0 and the walk that starts
      there must run into a cycle somewhere else.
    - If the value d is repeated, two different indices point to index d. The
      place where two arrows come together is the start of the cycle, so the
      duplicate is the entry point of the cycle.
    - Floyd's algorithm finds that entry with two pointers: let slow and fast
      meet inside the cycle, restart one of them at the beginning, and move
      both one step at a time. They meet again at the entry.
    - Sorting changes the array and a hash set costs O(n) space, so neither is
      allowed here.

    Algorithm Steps
    ----------------
    1. slow = fast = nums[0].
    2. Move slow one step and fast two steps until they are equal.
    3. Put slow back on nums[0].
    4. Move both one step at a time until they are equal. Return that value.

    Time Complexity:  O(n) - each phase takes at most about n steps
    Space Complexity: O(1) - two integers
*/
int findDuplicate(vector<int>& nums) {
  int slow = nums[0], fast = nums[0];
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
  } while (slow != fast);

  slow = nums[0];  // the entry is equally far from here and from the meeting point
  while (slow != fast) {
    slow = nums[slow];
    fast = nums[fast];
  }
  return slow;
}

int main() {
  vector<vector<int>> tests = {{1, 3, 4, 2, 2}, {3, 1, 3, 4, 2}, {3, 3, 3, 3, 3}};
  for (auto& nums : tests) cout << findDuplicate(nums) << endl;  // 2, 3, 3
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [1, 3, 4, 2, 2]   (answer = 2)
    ==========================================================================

      index:   0   1   2   3   4
      value:   1   3   4   2   2

    The walk from index 0:  0 -> 1 -> 3 -> 2 -> 4 -> 2 -> 4 ...
    Indices 3 and 4 both point to 2, so the cycle starts at 2.

    Initial state: slow = 1, fast = 1

    --------------------------------------------------------------------------
    PHASE 1: meet inside the cycle
      step 1     slow = nums[1] = 3     fast = nums[nums[1]] = nums[3] = 2
      step 2     slow = nums[3] = 2     fast = nums[nums[2]] = nums[4] = 2
      slow == fast -> stop
    --------------------------------------------------------------------------
    PHASE 2: slow goes back to nums[0] = 1, fast stays on 2
      step 1     slow = nums[1] = 3     fast = nums[2] = 4
      step 2     slow = nums[3] = 2     fast = nums[4] = 2
      slow == fast -> stop
    --------------------------------------------------------------------------
    RETURN 2

    Why phase 2 works: let the entry be a steps from the start and the meeting
    point b steps into the cycle. fast walked twice as far as slow, so a + b is
    a whole number of laps. Walking a more steps from the meeting point
    therefore ends on the entry, and so does walking a steps from the start.
*/
