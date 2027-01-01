#include <bits/stdc++.h>
using namespace std;

// Q: (CSES 1712) Given a, b and c, compute a^(b^c) modulo 10^9 + 7.
//    All three are between 0 and 10^9, and 0^0 counts as 1.
//
// Example:
//   a = 3, b = 7, c = 1    ->  2187
//   a = 15, b = 2, c = 2   ->  50625
//   a = 3, b = 4, c = 5    ->  763327764

/*
    Approach: fast powers, and Fermat's little theorem for the exponent

    - b^c can have billions of digits, so the exponent cannot be written down. It
      has to be made smaller without changing the result.
    - Fermat: for a prime p and a not divisible by p, a^(p-1) leaves remainder 1.
      So every p - 1 factors of a cancel out, and only the exponent modulo p - 1
      matters.
          a^(b^c) mod p  =  a^((b^c) mod (p - 1)) mod p
    - Note the two moduli: the BASE is reduced modulo p, the EXPONENT modulo
      p - 1. Mixing them up is the classic mistake.
    - Each power is computed by squaring: x^13 = x^8 * x^4 * x^1, following the
      binary digits of 13. That takes about log2(exponent) rounds.
    - a = 0 needs care, because the theorem does not cover it: if b^c is a
      positive multiple of p - 1, the reduced exponent is 0 and 0^0 would wrongly
      give 1. So it is handled first.

    Algorithm Steps
    ----------------
    1. If a = 0: the answer is 1 if b^c = 0 (b = 0 and c > 0), otherwise 0.
    2. e = b^c mod (p - 1).
    3. Return a^e mod p.

    Time Complexity: O(log c + log p) - two fast powers
    Space Complexity: O(1)
*/
long long power(long long base, long long exp, long long mod) {
  long long result = 1;
  base %= mod;
  while (exp > 0) {
    if (exp % 2 == 1) result = result * base % mod;  // this binary digit is 1
    base = base * base % mod;
    exp /= 2;
  }
  return result;
}

long long towerPower(long long a, long long b, long long c) {
  const long long p = 1000000007;
  if (a == 0) return (b == 0 && c > 0) ? 1 : 0;
  long long e = power(b, c, p - 1);  // the exponent lives modulo p - 1
  return power(a, e, p);
}

int main() {
  cout << towerPower(3, 7, 1) << endl;   // 2187
  cout << towerPower(15, 2, 2) << endl;  // 50625
  cout << towerPower(3, 4, 5) << endl;   // 763327764
  cout << towerPower(0, 0, 5) << endl;   // 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: a = 2, b = 3, c = 3        2^(3^3) = 2^27
    ==========================================================================

    --------------------------------------------------------------------------
    power(3, 3, p - 1)        3 = 11 in binary
      exp = 3, odd     result = 1 * 3 = 3      base = 9        exp = 1
      exp = 1, odd     result = 3 * 9 = 27     base = 81       exp = 0
      e = 27
    --------------------------------------------------------------------------
    power(2, 27, p)           27 = 11011 in binary
      exp = 27, odd    result = 2              base = 4        exp = 13
      exp = 13, odd    result = 8              base = 16       exp = 6
      exp = 6, even    result stays 8          base = 256      exp = 3
      exp = 3, odd     result = 2048           base = 65536    exp = 1
      exp = 1, odd     result = 134217728      (base is squared once more)
    --------------------------------------------------------------------------
    RETURN 134217728

    5 rounds instead of 26 multiplications. For an exponent near 10^9 there
    are 30 rounds.
*/
