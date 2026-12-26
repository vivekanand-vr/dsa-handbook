#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 421) Given an array nums of non-negative integers, return the
//    largest value of nums[i] XOR nums[j].
//
// Example:
//   nums = [3, 10, 5, 25, 2, 8]   ->  28   (5 XOR 25)
//   nums = [7]                    ->  0    (a number with itself)
//   nums = [14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]   ->  127

/*
    Approach: a trie of bits, always walking towards the opposite bit

    - The bit operations needed:
        read bit i of x:   (x >> i) & 1
        set bit i of x:    x | (1 << i)
        XOR:               a bit of a ^ b is 1 exactly when the two bits differ
    - For a fixed x, the best partner differs from x in as many HIGH bits as
      possible. A high bit is worth more than all lower bits together
      (2^i > 2^(i-1) + ... + 1), so decide greedily from the highest bit down: if
      some number has the opposite bit, go there, whatever the lower bits are.
    - This needs the question "is there a number with these leading bits?" - a
      prefix question, so use a trie. Each number is a word of 31 letters, 0 or 1,
      from bit 30 to bit 0. All words have the same length, so the leading zeros
      are part of them and the bits line up.
    - Every path has the full length. So if the opposite child is missing, the
      other one must exist, and the walk never gets stuck.
    - Trying all pairs costs O(n^2).

    Algorithm Steps
    ----------------
    1. Insert every number bit by bit, from bit 30 to bit 0.
    2. For each x, start at the root. For i = 30 .. 0: b = bit i of x. If the
       child 1 - b exists, set bit i of the result and go there; otherwise go to
       the child b.
    3. Return the largest result.

    Time Complexity: O(31 * n) - one insert and one walk per number
    Space Complexity: O(31 * n) - at most 31 nodes per number
*/
class TrieNode {
 public:
  TrieNode* links[2];  // links[0] for bit 0, links[1] for bit 1

  TrieNode() { links[0] = links[1] = nullptr; }

  bool containsKey(int bit) { return links[bit] != nullptr; }

  TrieNode* putKey(int bit, TrieNode* node) { return links[bit] = node; }

  TrieNode* getKey(int bit) { return links[bit]; }
};

class BitTrie {
 public:
  TrieNode* root;

  BitTrie() { root = new TrieNode(); }

  void insert(int x) {
    TrieNode* node = root;
    for (int i = 30; i >= 0; --i) {
      int b = (x >> i) & 1;
      if (!node->containsKey(b)) {
        node->putKey(b, new TrieNode());
      }
      node = node->getKey(b);
    }
  }

  // largest x ^ y over all inserted y; at least one number must be inserted
  int maxXor(int x) {
    TrieNode* node = root;
    int best = 0;
    for (int i = 30; i >= 0; --i) {
      int b = (x >> i) & 1;
      if (node->containsKey(1 - b)) {
        best |= 1 << i;  // the bits differ: this bit of the XOR is 1
        node = node->getKey(1 - b);
      } else {
        node = node->getKey(b);  // every path is 31 bits long, so this one exists
      }
    }
    return best;
  }
};

int findMaximumXOR(vector<int>& nums) {
  BitTrie trie;
  for (int x : nums) trie.insert(x);
  int best = 0;
  for (int x : nums) best = max(best, trie.maxXor(x));
  return best;
}

int main() {
  vector<vector<int>> tests = {
      {3, 10, 5, 25, 2, 8}, {7}, {14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70}};
  for (auto& nums : tests) cout << "maximum XOR: " << findMaximumXOR(nums) << endl;
  // 28, 0, 127
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [3, 10, 5, 25, 2, 8]   (answer = 28)
    ==========================================================================

    All numbers fit in 5 bits; bits 30 to 5 are 0 everywhere and add nothing.

       3 = 00011      10 = 01010      5 = 00101
      25 = 11001       2 = 00010      8 = 01000

    --------------------------------------------------------------------------
    Walk for x = 5 = 00101
      bit 4        x has 0, want 1: only 25 begins with 1 -> go   best = 16
      bit 3        x has 0, want 1: 25 has 1 -> go                best = 24
      bit 2        x has 1, want 0: 25 has 0 -> go                best = 28
      bit 1        x has 0, want 1: missing, take 0               best = 28
      bit 0        x has 1, want 0: missing, take 1               best = 28
      result       28 = 11100, partner 25
    --------------------------------------------------------------------------
    The other numbers

      | x  | bits  | partner found | x XOR partner |
      |----|-------|---------------|---------------|
      | 3  | 00011 | 25            | 26            |
      | 10 | 01010 | 25            | 19            |
      | 5  | 00101 | 25            | 28            |
      | 25 | 11001 | 5             | 28            |
      | 2  | 00010 | 25            | 27            |
      | 8  | 01000 | 25            | 17            |
    --------------------------------------------------------------------------
    RETURN 28

    x = 25 shows the greedy: it wants 0 at bit 4 (five numbers), then 0 at bit 3
    (3, 5, 2), then 1 at bit 2 (only 5).
*/
