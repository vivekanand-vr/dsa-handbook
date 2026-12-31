#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 165) Compare two version numbers made of revisions separated by
//    dots. Leading zeros do not count, and missing revisions count as 0.
//    Return -1 if version1 < version2, 1 if version1 > version2, otherwise 0.
//
// Example:
//   "1.01.2", "1.1.10"  ->  -1
//   "1.01", "1.001"     ->  0
//   "1.0.1", "1"        ->  1

/*
    Approach: read one revision of each version at a time

    - Compare the numbers, not the text: "10" is smaller than "2" as text, and
      "01" and "1" are the same revision.
    - The first pair of revisions that differs decides. Everything after it is
      less important.
    - The versions may have different lengths. If a pointer is already past the
      end, the loop that reads digits does nothing and the revision stays 0,
      which is exactly the rule for missing revisions.
    - Splitting both strings into vectors first gives the same answer with
      O(n + m) extra space.

    Algorithm Steps
    ----------------
    1. i = j = 0.
    2. While either version has characters left:
         a. read digits up to the next dot into a (and into b)
         b. if a != b, return -1 or 1
         c. step over the dots
    3. Return 0.

    Time Complexity:  O(n + m) - every character is read once
    Space Complexity: O(1)
*/
int compareVersion(string version1, string version2) {
  int n = version1.size(), m = version2.size();
  int i = 0, j = 0;
  while (i < n || j < m) {
    int a = 0, b = 0;
    while (i < n && version1[i] != '.') a = a * 10 + (version1[i++] - '0');
    while (j < m && version2[j] != '.') b = b * 10 + (version2[j++] - '0');
    if (a != b) return a < b ? -1 : 1;
    ++i;  // step over the dot
    ++j;
  }
  return 0;
}

int main() {
  cout << compareVersion("1.01.2", "1.1.10") << endl;  // -1
  cout << compareVersion("1.01", "1.001") << endl;     // 0
  cout << compareVersion("1.0.1", "1") << endl;        // 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: version1 = "1.01.2", version2 = "1.1.10"   (answer = -1)
    ==========================================================================

    Tracked state:
      i, j - where the next revision of each version starts
      a, b - the revisions read in this round

    Initial state: i = 0, j = 0

    --------------------------------------------------------------------------
    ROUND 1     reads "1" and "1"      a = 1, b = 1 -> equal
                step over the dots     i = 2, j = 2
    --------------------------------------------------------------------------
    ROUND 2     reads "01" and "1"     a = 0 * 10 + 1 = 1, b = 1 -> equal
                step over the dots     i = 5, j = 4
    --------------------------------------------------------------------------
    ROUND 3     reads "2" and "10"     a = 2, b = 10 -> 2 < 10
    --------------------------------------------------------------------------
    RETURN -1

    As text "2" would be larger than "10". For "1.0.1" and "1", round 2 reads
    0 against nothing (0), and round 3 reads 1 against nothing: 1 > 0.
*/
