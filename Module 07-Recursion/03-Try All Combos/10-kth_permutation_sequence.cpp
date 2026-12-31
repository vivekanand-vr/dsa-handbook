#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 60) The numbers 1 to n have n! permutations. List them in
//    increasing order and return the k-th one (k starts at 1).
//
// Example:
//   n = 4, k = 17  ->  "3412"
//   n = 3, k = 3   ->  "213"
//   n = 3, k = 1   ->  "123"

/*
    Approach: skip whole blocks of permutations

    - In sorted order the permutations of n numbers form n blocks, one for each
      first number, and every block has (n - 1)! entries. So with k counted
      from 0, the first number is the one at index k / (n - 1)!.
    - Inside that block the same question remains with one number less and
      k % (n - 1)! in place of k. Each step fixes one digit for good.
    - Generating permutations until the k-th one costs up to n! steps. Here no
      permutation other than the answer is ever built.
    - k has to be made 0-based first. With k = 6 and blocks of 6, the answer is
      the last entry of block 0, but 6 / 6 would pick block 1.

    Algorithm Steps
    ----------------
    1. numbers = [1 .. n], fact = (n - 1)!, k = k - 1.
    2. Append numbers[k / fact] to the answer and remove it from numbers.
    3. If numbers is empty, stop.
    4. k = k % fact, and fact = fact / (how many numbers are left).
    5. Go back to step 2.

    Time Complexity:  O(n^2) - n digits, O(n) to erase each one
    Space Complexity: O(n) - the list of unused numbers
*/
string getPermutation(int n, int k) {
  int fact = 1;
  vector<int> numbers;
  for (int i = 1; i < n; ++i) {
    fact *= i;
    numbers.push_back(i);
  }
  numbers.push_back(n);

  --k;  // count from 0, so that division picks the block
  string ans;
  while (true) {
    int block = k / fact;
    ans += to_string(numbers[block]);
    numbers.erase(numbers.begin() + block);
    if (numbers.empty()) break;
    k %= fact;
    fact /= numbers.size();
  }
  return ans;
}

int main() {
  cout << getPermutation(4, 17) << endl;  // 3412
  cout << getPermutation(3, 3) << endl;   // 213
  cout << getPermutation(3, 1) << endl;   // 123
  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 4, k = 17   (answer = "3412")
    ==========================================================================

    Tracked state:
      numbers - the numbers not used yet, in increasing order
      fact    - how many permutations each block has
      k       - 0-based position inside the current block

    Initial state: numbers = [1, 2, 3, 4], fact = 3! = 6, k = 16

    --------------------------------------------------------------------------
    DIGIT 1     block = 16 / 6 = 2  -> 3      ans = "3"
      numbers = [1, 2, 4],  k = 16 % 6 = 4,  fact = 6 / 3 = 2
    --------------------------------------------------------------------------
    DIGIT 2     block = 4 / 2 = 2   -> 4      ans = "34"
      numbers = [1, 2],     k = 4 % 2 = 0,   fact = 2 / 2 = 1
    --------------------------------------------------------------------------
    DIGIT 3     block = 0 / 1 = 0   -> 1      ans = "341"
      numbers = [2],        k = 0,           fact = 1 / 1 = 1
    --------------------------------------------------------------------------
    DIGIT 4     block = 0 / 1 = 0   -> 2      ans = "3412"
      numbers = [] -> stop
    --------------------------------------------------------------------------
    RETURN "3412"

    Check: blocks "1..." and "2..." hold positions 0 to 11, so position 16 is
    entry 4 of block "3...": 3124, 3142, 3214, 3241, 3412.
*/
