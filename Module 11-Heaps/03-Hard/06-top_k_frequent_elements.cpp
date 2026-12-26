#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 347) Given an integer array nums and an integer k, return the k
//    most frequent elements, in any order. The answer is guaranteed to be
//    unique.
//
// Example:
//   nums = [1,1,1,2,2,3], k = 2   ->  [1, 2]
//   nums = [1], k = 1             ->  [1]

/*
    Approach: count, then keep the k most frequent in a min-heap

    - First count how often each value appears. The question is then "the k
      largest counts", the same as the kth-largest problems: a MIN-heap of size
      k, whose top is the weakest of the values kept so far.
    - For each value push (count, value). If the heap grows past k, pop: the
      value with the smallest count can not be among the top k.
    - Sorting all d distinct values by count costs O(d log d); the heap brings
      that to O(d log k).
    - Alternative (topKBuckets below): a count is at most n, so use the count
      as an index. bucket[c] holds the values that appear c times; reading the
      buckets from high to low gives the answer in O(n).

    Algorithm Steps
    ----------------
    1. Build a map value -> count.
    2. For each (value, count): push (count, value); if the size exceeds k, pop.
    3. The values left in the heap are the answer.

    Time Complexity: O(n + d log k) - d distinct values, d <= n; the bucket
                     version is O(n)
    Space Complexity: O(d + k) - the map and the heap; O(n) for the buckets
*/
vector<int> topKFrequent(vector<int>& nums, int k) {
  unordered_map<int, int> count;
  for (int x : nums) count[x]++;

  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> minHeap;  // {count, value}
  for (auto& [x, c] : count) {
    minHeap.push({c, x});
    if ((int)minHeap.size() > k) minHeap.pop();  // the least frequent of k + 1
  }

  vector<int> ans;
  while (!minHeap.empty()) {
    ans.push_back(minHeap.top().second);
    minHeap.pop();
  }
  reverse(ans.begin(), ans.end());  // most frequent first
  return ans;
}

// Bucket version: bucket[c] = the values that appear exactly c times
vector<int> topKBuckets(vector<int>& nums, int k) {
  unordered_map<int, int> count;
  for (int x : nums) count[x]++;
  vector<vector<int>> bucket(nums.size() + 1);
  for (auto& [x, c] : count) bucket[c].push_back(x);

  vector<int> ans;
  for (int c = nums.size(); c > 0; --c)
    for (int x : bucket[c])
      if ((int)ans.size() < k) ans.push_back(x);
  return ans;
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{1, 1, 1, 2, 2, 3}, 2}, {{1}, 1}, {{4, 4, 4, 6, 6, 9, 9, 9, 9}, 2}};
  for (auto& [nums, k] : tests) {
    cout << "k = " << k << ": heap = [ ";
    for (int x : topKFrequent(nums, k)) cout << x << " ";
    cout << "], buckets = [ ";
    for (int x : topKBuckets(nums, k)) cout << x << " ";
    cout << "]" << endl;
  }
  // [1 2], [1], [9 4]
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [4,4,4,6,6,9,9,9,9], k = 2   (answer = [9, 4])
    ==========================================================================

    count = {4:3, 6:2, 9:4}   (the map may list them in another order; the
                               result is the same)

    --------------------------------------------------------------------------
    value 4, count 3
      push         heap = [(3,4)]              size 1 > 2 ? no
    --------------------------------------------------------------------------
    value 6, count 2
      push         heap = [(2,6), (3,4)]       size 2 > 2 ? no
    --------------------------------------------------------------------------
    value 9, count 4
      push         heap = [(2,6), (3,4), (4,9)]
      size 3 > 2   pop (2,6)                   heap = [(3,4), (4,9)]
    --------------------------------------------------------------------------
    Result
      pop order    4, 9 (least frequent first)
      reversed     [9, 4]
    --------------------------------------------------------------------------
    RETURN [9, 4]

    Bucket version on the same input:

      count:   1    2    3    4    5 .. 9
      bucket:  []   [6]  [4]  [9]  []

      reading from 9 down to 1 finds 9, then 4 -> [9, 4]
*/
