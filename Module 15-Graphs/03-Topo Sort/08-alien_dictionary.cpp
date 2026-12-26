#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 269) An alien language uses the lowercase English letters in an
//    unknown order. Given a list of words sorted by the rules of that
//    language, return a string with all letters that appear in the words, in
//    the alien order. If no order is possible, return "". If several orders
//    are possible, return any of them.
//
// Example:
//   words = [wrt, wrf, er, ett, rftt]   ->  "wertf"
//   words = [z, x]                      ->  "zx"
//   words = [z, x, z]                   ->  ""    (z before x and x before z)
//   words = [abc, ab]                   ->  ""    (a prefix must come first)

/*
    Approach: turn neighbouring words into edges, then topological sort

    - In a sorted list, the first position where two neighbouring words differ
      decides their order. If the letters there are a and b, then a comes
      before b: an edge a -> b. The letters after that position say nothing.
    - Comparing neighbours is enough. The order of words further apart follows
      from the neighbours in between.
    - If no position differs, the shorter word must come first. When the
      longer one is first ("abc" before "ab"), the list is not sorted in any
      language: return "".
    - An order of the letters that respects all edges is a topological order.
      Kahn's algorithm (02-kahns_algorithm.cpp) produces one, and if it can not
      output every letter the edges contain a cycle, so no order exists.
    - Letters without any edge must still be in the answer. They start with
      indegree 0, so they are output as well.

    Algorithm Steps
    ----------------
    1. Mark every letter that appears.
    2. For each neighbouring pair of words, find the first differing position
       and add the edge a -> b (once). If there is none and the first word is
       longer, return "".
    3. Push all present letters with indegree 0 into a queue.
    4. Pop a letter, append it to the answer, and lower the indegree of its
       successors; push those that reach 0.
    5. If the answer has all present letters return it, otherwise return "".

    Time Complexity: O(N) - N is the total length of all words; the graph has
                     at most 26 nodes and 26 * 26 edges
    Space Complexity: O(1) - the graph size is bounded by the alphabet
*/
string alienOrder(vector<string>& words) {
  vector<set<int>> adj(26);  // set: the same edge may come from several pairs
  vector<int> indegree(26, 0);
  vector<bool> present(26, false);
  for (auto& w : words)
    for (char c : w) present[c - 'a'] = true;

  for (int i = 0; i + 1 < (int)words.size(); ++i) {
    string &a = words[i], &b = words[i + 1];
    int len = min(a.size(), b.size()), j = 0;
    while (j < len && a[j] == b[j]) j++;
    if (j == len) {
      if (a.size() > b.size()) return "";  // "abc" before "ab" is never sorted
      continue;
    }
    if (adj[a[j] - 'a'].insert(b[j] - 'a').second) indegree[b[j] - 'a']++;
  }

  queue<int> q;
  int letters = 0;
  for (int c = 0; c < 26; ++c) {
    if (!present[c]) continue;
    letters++;
    if (indegree[c] == 0) q.push(c);
  }

  string order;
  while (!q.empty()) {
    int c = q.front();
    q.pop();
    order += char('a' + c);
    for (int next : adj[c])
      if (--indegree[next] == 0) q.push(next);
  }
  return (int)order.size() == letters ? order : "";  // fewer letters: a cycle
}

int main() {
  vector<vector<string>> tests = {
      {"wrt", "wrf", "er", "ett", "rftt"}, {"z", "x"}, {"z", "x", "z"}, {"abc", "ab"}};
  for (auto& words : tests) cout << "\"" << alienOrder(words) << "\"" << endl;
  // "wertf", "zx", "", ""
  return 0;
}

/*
    ==========================================================================
    DRY RUN: words = [wrt, wrf, er, ett, rftt]   (answer = "wertf")
    ==========================================================================

    --------------------------------------------------------------------------
    Build the edges from neighbouring words
      wrt / wrf    first difference at position 2: t -> f
      wrf / er     first difference at position 0: w -> e
      er  / ett    first difference at position 1: r -> t
      ett / rftt   first difference at position 0: e -> r

      graph        w -> e -> r -> t -> f
      indegree     w:0  e:1  r:1  t:1  f:1
    --------------------------------------------------------------------------
    pop w
      order        "w"        e: 1 -> 0, push e
    --------------------------------------------------------------------------
    pop e
      order        "we"       r: 1 -> 0, push r
    --------------------------------------------------------------------------
    pop r
      order        "wer"      t: 1 -> 0, push t
    --------------------------------------------------------------------------
    pop t
      order        "wert"     f: 1 -> 0, push f
    --------------------------------------------------------------------------
    pop f
      order        "wertf"    queue empty
    --------------------------------------------------------------------------
    RETURN "wertf" (5 of 5 letters)

    For [z, x, z] the edges are z -> x and x -> z. Both letters have indegree
    1, the queue starts empty, 0 of 2 letters are output, and the answer is "".
*/
