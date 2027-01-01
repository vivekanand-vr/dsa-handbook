#include <bits/stdc++.h>
using namespace std;

// Q: (CSES 1079) Answer up to 100,000 questions: in how many ways can b things
//    be chosen from a things, modulo 10^9 + 7?   0 <= b <= a <= 1,000,000
//
// Example:
//   C(5, 3)  ->  10
//   C(8, 1)  ->  8
//   C(9, 5)  ->  126

/*
    Approach: tables of factorials and inverse factorials

    - C(a, b) = a! / (b! * (a - b)!). The factorials are huge, so everything is
      kept modulo the prime p = 10^9 + 7.
    - Adding, subtracting and multiplying work as usual under a modulus. Dividing
      does not: 10 / 5 is 2, but after reducing modulo 7 it would be 3 / 5.
    - Instead of dividing by x, multiply by its inverse: the number y with
      x * y = 1 (mod p). By Fermat, x^(p-1) = 1, so the inverse is x^(p-2).
    - One power per question would do, but it is cheaper to prepare all inverse
      factorials once. Only the last one needs a power. The others follow, because
      1 / (i-1)! = i * 1 / i!.
    - Pascal's triangle avoids inverses, but needs O(a^2) numbers. That is fine up
      to a few thousand, not for a million.

    Algorithm Steps
    ----------------
    1. fact[i] = fact[i - 1] * i for i = 1 .. n.
    2. inv[n] = fact[n]^(p - 2), then inv[i - 1] = inv[i] * i going down.
    3. C(a, b) = fact[a] * inv[b] * inv[a - b].

    Time Complexity: O(n + log p) to prepare, O(1) per question
    Space Complexity: O(n) - two tables
*/
const long long MOD = 1000000007;

long long power(long long base, long long exp) {
  long long result = 1;
  while (exp > 0) {
    if (exp % 2 == 1) result = result * base % MOD;
    base = base * base % MOD;
    exp /= 2;
  }
  return result;
}

class Binomial {
 public:
  vector<long long> fact, inv;  // i! and 1 / i!, both modulo MOD

  Binomial(int n) {
    fact.assign(n + 1, 1);
    inv.assign(n + 1, 1);
    for (int i = 1; i <= n; ++i) fact[i] = fact[i - 1] * i % MOD;
    inv[n] = power(fact[n], MOD - 2);  // the only expensive inverse
    for (int i = n; i >= 1; --i) inv[i - 1] = inv[i] * i % MOD;
  }

  long long choose(int a, int b) {
    if (b < 0 || b > a) return 0;
    return fact[a] * inv[b] % MOD * inv[a - b] % MOD;
  }
};

int main() {
  Binomial c(1000000);
  cout << "C(5, 3) = " << c.choose(5, 3) << endl;  // 10
  cout << "C(8, 1) = " << c.choose(8, 1) << endl;  // 8
  cout << "C(9, 5) = " << c.choose(9, 5) << endl;  // 126
  cout << "C(1000000, 500000) = " << c.choose(1000000, 500000) << endl;
  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 5, C(5, 3)
    ==========================================================================

    --------------------------------------------------------------------------
    Factorials
      i:         0    1    2    3    4    5
      fact[i]:   1    1    2    6    24   120
    --------------------------------------------------------------------------
    Inverse factorials, modulo p = 1000000007
      inv[5] = 120^(p - 2)            = 808333339
               check: 120 * 808333339 = 97000000680 = 97 * p + 1
      inv[4] = inv[5] * 5             = 41666667
      inv[3] = inv[4] * 4             = 166666668
      inv[2] = inv[3] * 3             = 500000004
      inv[1] = inv[2] * 2             = 1
      inv[0] = inv[1] * 1             = 1
    --------------------------------------------------------------------------
    C(5, 3) = fact[5] * inv[3] * inv[2]
      120 * 166666668                 = 20 (mod p)       that is 120 / 6
      20 * 500000004                  = 10 (mod p)       that is 20 / 2
    --------------------------------------------------------------------------
    RETURN 10
*/
