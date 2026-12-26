# Finding the Complexity From Code

You rarely need heavy maths. A few patterns cover almost every interview question.

## Loops

| Code | Complexity | Why |
| --- | --- | --- |
| `for (i = 0; i < n; i++)` | O(n) | n rounds |
| `for (i = 0; i < n; i += 2)` | O(n) | n/2 rounds, the constant is dropped |
| `for (i = 1; i < n; i *= 2)` | O(log n) | i doubles each round |
| `for (i = n; i > 0; i /= 2)` | O(log n) | i halves each round |
| `for (i = 1; i * i <= n; i++)` | O(√n) | stops at the square root of n |
| two loops, one after the other | O(n + m) | add them |
| a loop inside a loop | O(n · m) | multiply them |

**Add** what runs one after the other. **Multiply** what runs inside something else.

### The inner loop starts at i + 1

```cpp
for (int i = 0; i < n; i++)
  for (int j = i + 1; j < n; j++)
    count++;
```

The inner loop runs n-1 times, then n-2, and so on down to 0. The sum is `n(n-1)/2`, so it is still **O(n²)**.

### An inner loop that doubles

```cpp
for (int i = 0; i < n; i++)
  for (int j = 1; j < n; j *= 2)
    count++;
```

n rounds of log n steps: **O(n log n)**.

### Two loops that are not n²

```cpp
int left = 0;
for (int right = 0; right < n; right++) {
  add(a[right]);
  while (tooBig()) remove(a[left++]);
}
```

It looks like O(n²), but `left` only moves forward and moves at most n times *in total*. With O(1) helpers this is **O(n)**. Sliding window, two pointers and the monotonic stack all work this way. Count how often each element is handled, not how many loops you see.

### Calls that hide a loop

These are not O(1):

| Call | Cost |
| --- | --- |
| `sort(a.begin(), a.end())` | O(n log n) |
| `s.substr(i, k)` | O(k) |
| `s = s + c` on a string | O(length), use `s += c` |
| `v.insert(v.begin(), x)` or `v.erase(v.begin())` | O(n) |
| `find(v.begin(), v.end(), x)` | O(n) |
| passing a `vector` by value | O(n) for each call, use `&` |

## Recursion

Ask two questions: how many calls are there, and how much work does each one do besides its own calls?

| Pattern | Example | Time |
| --- | --- | --- |
| one call on n - 1, O(1) work | factorial | O(n) |
| one call on n / 2, O(1) work | binary search | O(log n) |
| one call on n - 1, O(n) work | quick sort with the worst pivot | O(n²) |
| two calls on n / 2, O(1) work | visit every node of a balanced tree | O(n) |
| two calls on n / 2, O(n) work | merge sort | O(n log n) |
| two calls on n - 1, O(1) work | take it or skip it, subsets | O(2ⁿ) |
| n calls, then n - 1, and so on | permutations | O(n!) or more |

### Why merge sort is O(n log n)

Draw the calls level by level:

```
level 0:          n               work n
level 1:     n/2      n/2         work n
level 2:   n/4  n/4  n/4  n/4     work n
  ...
last:      1 1 1 1 ... 1 1 1      work n
```

Every level does n work in total. Halving n until it reaches 1 gives about log n levels. So the total is **n · log n**.

### The Master Theorem in short

It gives the answer for recursion that splits evenly: `T(n) = a · T(n/b) + n^d`. That means `a` calls, each on a part of size `n/b`, plus `n^d` work outside the calls. Compare `a` with `b^d`:

| Compare | Result | Example |
| --- | --- | --- |
| a < b^d | O(n^d) | `T(n) = T(n/2) + n` is O(n) |
| a = b^d | O(n^d · log n) | merge sort, `2T(n/2) + n`, is O(n log n) |
| a > b^d | O(n^(log_b a)) | `4T(n/2) + n` is O(n²) |

It does not work for `T(n - 1)`. Use the table above for that.

### Recursion with memoization

Each state is computed once, so the time is:

**number of states × work per state**

Fibonacci has n states with O(1) work each: O(n) instead of O(2ⁿ). Longest common subsequence has n · m states with O(1) work each: O(n · m).

## Space complexity

Count the extra memory you use, not the input itself:

| What you use | Space |
| --- | --- |
| a few variables | O(1) |
| a copy of the array, a hash map with n keys | O(n) |
| an n × m table | O(n · m) |
| recursion | O(depth), even without any array |

The last row is the one people forget. Every open call takes a place on the call stack, so recursion on a linked list of n nodes uses O(n) space. For a tree it is O(height): O(log n) when balanced and O(n) when it is one long chain.

## Amortized cost

Sometimes one step is expensive, but so rare that the average over all steps stays small. The usual example is `vector::push_back`:

- Most pushes write one value: O(1).
- When the vector is full, it moves everything to a larger block: O(n).
- If the block doubles each time, all the moves together cost less than 2n for n pushes.

So a push is **O(1) amortized**. It is not the same as average case: there is no luck involved, and n pushes always cost O(n) in total.

You will meet the same idea in a queue made from two stacks (O(1) amortized) and in a disjoint set with path compression and union by rank (so close to O(1) that you can treat it as constant).

## Quick practice

Work out the time for each one, then check below.

1. `for (i = 0; i < n; i++) for (j = 0; j < 100; j++)`
2. `for (i = n; i > 1; i /= 3)`
3. `for (i = 0; i < n; i++) for (j = 0; j < i * i; j++)`
4. Sort an array, then do a binary search for each of its n values.
5. `for (i = 1; i <= n; i++) for (j = i; j <= n; j += i)`
6. `int f(int n) { return n <= 1 ? 1 : f(n - 1) + f(n - 1); }`

### Answers

1. **O(n)**. 100 is a constant.
2. **O(log n)**. The base of the logarithm does not matter.
3. **O(n³)**. The sum of all i² grows like n³/3.
4. **O(n log n)**. It is n log n for the sort plus n log n for the searches.
5. **O(n log n)**. The rounds are n + n/2 + n/3 + ... + 1. This is the sieve pattern.
6. **O(2ⁿ)** time and O(n) space. The number of calls doubles at each level, but only one branch is open at a time.
