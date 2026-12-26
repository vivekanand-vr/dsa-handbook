#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1707) Given an array nums of non-negative integers and queries
//    [x, m]: for each query return the largest value of x XOR y over all y in
//    nums with y <= m, or -1 if every number is larger than m.
//
// Example:
//   nums = [0, 1, 2, 3, 4], queries = [[3,1], [1,3], [5,6]]        ->  [3, 3, 7]
//   nums = [5, 2, 4, 6, 6, 3], queries = [[12,4], [8,1], [6,3]]    ->  [15, -1, 5]

/*
    Approach: answer the queries offline, in increasing order of m

    - Without the limit m, this is the walk in the bit trie of
      04-maximum_xor_of_two_numbers.cpp. With it, the trie may contain only the
      numbers <= m.
    - Building a new trie for each query costs O(q * n). But all queries are known
      in advance, so they can be answered in any order. With increasing m, the set
      of allowed numbers only grows.
    - So sort nums and the queries by m. Before each query, insert the numbers up to
      its m; a pointer remembers how far we got. Every number is inserted once.
    - Keep the original index of each query, because the answers have to be returned
      in the original order.
    - If nothing has been inserted yet, no number is <= m: the answer is -1.

    Algorithm Steps
    ----------------
    1. Sort nums. Sort the query indices by m.
    2. For each query in this order: while nums[next] <= m, insert it, next++.
    3. If next == 0, the answer is -1; otherwise it is maxXor(x).

    Time Complexity: O(n log n + q log q + 31 * (n + q)) - sorting, one insert per
                     number and one walk per query
    Space Complexity: O(31 * n + q) - the trie and the query order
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

vector<int> maximizeXor(vector<int> nums, vector<vector<int>>& queries) {
  sort(nums.begin(), nums.end());
  vector<int> order(queries.size());
  iota(order.begin(), order.end(), 0);
  sort(order.begin(), order.end(), [&](int a, int b) { return queries[a][1] < queries[b][1]; });

  BitTrie trie;
  int next = 0, n = nums.size();
  vector<int> ans(queries.size(), -1);
  for (int q : order) {
    int x = queries[q][0], m = queries[q][1];
    while (next < n && nums[next] <= m) trie.insert(nums[next++]);
    if (next > 0) ans[q] = trie.maxXor(x);  // otherwise no number is allowed: -1
  }
  return ans;
}

int main() {
  vector<pair<vector<int>, vector<vector<int>>>> tests = {{{0, 1, 2, 3, 4}, {{3, 1}, {1, 3}, {5, 6}}},
                                                          {{5, 2, 4, 6, 6, 3}, {{12, 4}, {8, 1}, {6, 3}}}};
  for (auto& [nums, queries] : tests) {
    cout << "answers:";
    for (int a : maximizeXor(nums, queries)) cout << " " << a;
    cout << endl;
  }
  // 3 3 7 / 15 -1 5
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [5,2,4,6,6,3], queries = [[12,4],[8,1],[6,3]]
             (answer = [15, -1, 5])
    ==========================================================================

    Sorted nums: [2, 3, 4, 5, 6, 6]
    Queries by m: query 1 (m = 1), query 2 (m = 3), query 0 (m = 4)

    --------------------------------------------------------------------------
    query 1: x = 8, m = 1
      insert       2 > 1 -> nothing
      trie         empty -> ans[1] = -1
    --------------------------------------------------------------------------
    query 2: x = 6 = 110, m = 3
      insert       2 = 010, 3 = 011
      bit 2        x has 1, want 0: exists         best = 4
      bit 1        x has 1, want 0: missing        best = 4
      bit 0        x has 0, want 1: 3 has it       best = 5
      answer       ans[2] = 5   (6 XOR 3)
    --------------------------------------------------------------------------
    query 0: x = 12 = 1100, m = 4
      insert       4 = 0100
      bit 3        x has 1, want 0: exists         best = 8
      bit 2        x has 1, want 0: 2 and 3        best = 12
      bit 1        x has 0, want 1: 2 and 3        best = 14
      bit 0        x has 0, want 1: 3 has it       best = 15
      answer       ans[0] = 15   (12 XOR 3)
    --------------------------------------------------------------------------
    RETURN [15, -1, 5]

    The numbers 5, 6 and 6 were never inserted: no query allows them.
*/
