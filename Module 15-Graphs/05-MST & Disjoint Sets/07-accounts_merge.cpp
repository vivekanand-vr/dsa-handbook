#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 721) accounts[i] = [name, email1, email2, ...]. Two accounts
//    belong to the same person if they share at least one email. Two accounts
//    with the same name may belong to different people, but all accounts of
//    one person have the same name. Merge the accounts of each person and
//    return them as [name, emails in sorted order]. The accounts can be in any
//    order.
//
// Example:
//   [John, johnsmith@mail.com, john_newyork@mail.com]
//   [John, johnsmith@mail.com, john00@mail.com]
//   [Mary, mary@mail.com]
//   [John, johnnybravo@mail.com]
//   ->
//   [John, john00@mail.com, john_newyork@mail.com, johnsmith@mail.com]
//   [Mary, mary@mail.com]
//   [John, johnnybravo@mail.com]

/*
    Approach: DSU over the account numbers, linked by shared emails

    - "Same person" spreads: if A shares an email with B, and B shares another
      one with C, then all three belong together, even if A and C share
      nothing. Merging such chains is what a disjoint set does.
    - The names can not be used to merge (two different Johns), so the elements
      of the DSU are the account indices.
    - Remember the first account in which each email was seen. When the email
      shows up again in account i, union i with that first account. One link
      per repeated email is enough; no pair of accounts is compared directly.
    - In the end each email belongs to the root of its account. Collect the
      emails per root, sort them, and put the name in front.

    Algorithm Steps
    ----------------
    1. For every account i and each email in it: if the email is new, store
       owner[email] = i, otherwise unionSet(i, owner[email]).
    2. For each (email, i) in owner: append the email to group[find(i)].
    3. For each non-empty group: sort it and add the name of the root account.

    Time Complexity: O(N * L * log N) - N emails of length up to L; the map and
                     the sorting dominate
    Space Complexity: O(N * L) - the map and the groups
*/
class DSU {
  vector<int> parent, size;

 public:
  DSU(int n) : parent(n), size(n, 1) { iota(parent.begin(), parent.end(), 0); }

  int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }

  void unionSet(int x, int y) {
    x = find(x), y = find(y);
    if (x == y) return;
    if (size[x] < size[y]) swap(x, y);
    parent[y] = x;
    size[x] += size[y];
  }
};

vector<vector<string>> accountsMerge(vector<vector<string>>& accounts) {
  int n = accounts.size();
  DSU dsu(n);
  map<string, int> owner;  // email -> first account it was seen in; ordered by email

  for (int i = 0; i < n; ++i) {
    for (int j = 1; j < (int)accounts[i].size(); ++j) {
      auto [it, isNew] = owner.insert({accounts[i][j], i});
      if (!isNew) dsu.unionSet(i, it->second);  // shared email: same person
    }
  }

  vector<vector<string>> group(n);
  for (auto& [email, i] : owner) group[dsu.find(i)].push_back(email);  // the map is sorted already

  vector<vector<string>> ans;
  for (int i = 0; i < n; ++i) {
    if (group[i].empty()) continue;  // merged into another account
    vector<string> merged = {accounts[i][0]};
    merged.insert(merged.end(), group[i].begin(), group[i].end());
    ans.push_back(merged);
  }
  return ans;
}

int main() {
  vector<vector<string>> accounts = {{"John", "johnsmith@mail.com", "john_newyork@mail.com"},
                                     {"John", "johnsmith@mail.com", "john00@mail.com"},
                                     {"Mary", "mary@mail.com"},
                                     {"John", "johnnybravo@mail.com"}};
  for (auto& acc : accountsMerge(accounts)) {
    cout << acc[0] << ":";
    for (int i = 1; i < (int)acc.size(); ++i) cout << " " << acc[i];
    cout << endl;
  }
  // John: john00 john_newyork johnsmith / Mary: mary / John: johnnybravo
  return 0;
}

/*
    ==========================================================================
    DRY RUN: 4 accounts with short emails   (answer = 2 people)
    ==========================================================================

      0: Ann  a, b
      1: Ann  c
      2: Ann  c, b
      3: Bob  d

    Initial state: sets {0} {1} {2} {3}, owner = {}

    --------------------------------------------------------------------------
    account 0
      a            new -> owner[a] = 0
      b            new -> owner[b] = 0
    --------------------------------------------------------------------------
    account 1
      c            new -> owner[c] = 1
    --------------------------------------------------------------------------
    account 2
      c            seen in 1 -> union(2, 1)     sets {0} {1,2} {3}
      b            seen in 0 -> union(2, 0)     sets {0,1,2} {3}
    --------------------------------------------------------------------------
    account 3
      d            new -> owner[d] = 3
    --------------------------------------------------------------------------
    Collect the emails per root (the root of {0,1,2} is 2)
      a -> 0 -> root 2      group[2] = [a]
      b -> 0 -> root 2      group[2] = [a, b]
      c -> 1 -> root 2      group[2] = [a, b, c]
      d -> 3 -> root 3      group[3] = [d]
    --------------------------------------------------------------------------
    RETURN [[Ann, a, b, c], [Bob, d]]

    Accounts 0 and 1 share no email. They are merged only through account 2,
    which is why comparing each pair once is not enough without a DSU (or DFS).
*/
