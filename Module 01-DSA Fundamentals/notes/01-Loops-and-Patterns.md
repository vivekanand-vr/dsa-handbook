# Loops and Patterns — Turning a Picture into Formulas

> Every pattern is an outer loop over **rows** and one or more inner loops over **columns**. The whole job is to write, for row `i`, how many spaces and how many symbols it holds. The same nested loops later enumerate pairs and subarrays.

---

## Table of Contents

1. [The Core Idea](#1-the-core-idea)
2. [Rows, Columns and Loop Bounds](#2-rows-columns-and-loop-bounds)
3. [Spaces and Symbols](#3-spaces-and-symbols)
4. [Mirrored Halves](#4-mirrored-halves)
5. [Hollow Shapes — One Condition for the Border](#5-hollow-shapes--one-condition-for-the-border)
6. [Running Values — Floyd and Pascal](#6-running-values--floyd-and-pascal)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. The Core Idea

Do not look at the whole picture. Take one row, number it, and fill a small table:

```
n = 4          row i   spaces   stars
   *             1       3        1
  ***            2       2        3
 *****           3       1        5
*******          4       0        7
                       n - i    2i - 1
```

The last line of the table **is** the program: one inner loop per column of the table.

---

## 2. Rows, Columns and Loop Bounds

```cpp
for (int i = 1; i <= n; i++) {       // one row per round
    for (int j = 1; j <= i; j++) {   // row i has i entries
        cout << j << " ";
    }
    cout << endl;                    // the row ends once
}
```

| Shape | Inner loop bound |
| --- | --- |
| Square | `j <= n` |
| Right triangle | `j <= i` |
| Inverted right triangle | `j <= n - i + 1` |
| Pyramid row | `n - i` spaces, then `2 * i - 1` stars |

Total work for a triangle is `1 + 2 + ... + n = n(n + 1) / 2`, which is **O(n²)**. It is the same sum that counts the subarrays of an array.

---

## 3. Spaces and Symbols

A centred shape needs spaces on the **left** only; nothing visible depends on the right side.

```cpp
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= n - i; j++) cout << " ";
    for (int j = 1; j <= 2 * i - 1; j++) cout << "*";
    cout << endl;
}
```

Reverse the outer loop (`i` from `n` down to `1`) and the pyramid stands on its head. The formulas do not change.

→ [star_patterns.cpp](../01-Patterns/star_patterns.cpp)

---

## 4. Mirrored Halves

A diamond is a pyramid followed by an inverted pyramid. The middle row belongs to **one** half only:

```
upper half: i = 1 .. n
lower half: i = n-1 .. 1      <- starts at n-1, or the widest row prints twice
```

Total rows: `2n − 1`.

---

## 5. Hollow Shapes — One Condition for the Border

Loop over the **full** box and decide for each cell whether it is on the border.

```cpp
if (i == 1 || i == n || j == 1 || j == n) cout << "* ";
else                                      cout << "  ";
```

| Part of the shape | Condition |
| --- | --- |
| First / last row | `i == 1`, `i == n` |
| First / last column | `j == 1`, `j == n` |
| Main diagonal | `i == j` |
| Other diagonal | `i + j == n + 1` |
| Plus sign | `i == mid` or `j == mid` |

The two diagonal tests come back in matrix problems and in N-Queens, where `row − col` and `row + col` name the diagonals.

→ [square_patterns.cpp](../01-Patterns/square_patterns.cpp), [triangular_patterns.cpp](../01-Patterns/triangular_patterns.cpp)

---

## 6. Running Values — Floyd and Pascal

**Floyd's triangle** keeps one counter that lives *outside* both loops, so it never restarts:

```
1
2 3
4 5 6
```

**Pascal's triangle** gets each entry from the one before it in the same row, with no table and no factorials:

```cpp
int val = 1;
for (int j = 0; j <= i; j++) {
    cout << val << " ";
    val = val * (i - j) / (j + 1);   // C(i, j + 1) from C(i, j)
}
```

```
row i = 4:  1 -> 1*4/1 = 4 -> 4*3/2 = 6 -> 6*2/3 = 4 -> 4*1/4 = 1
```

Multiply **before** dividing. The product is always divisible at that point; dividing first would round.

→ [number_patterns.cpp](../01-Patterns/number_patterns.cpp)

---

## 7. Common Pitfalls

1. **Printing the middle row of a diamond twice.** The lower half starts at `n − 1`.
2. **Mixing 0-based and 1-based formulas.** `2i − 1` stars is 1-based; with `i` from 0 it is `2i + 1`.
3. **Forgetting that `"* "` is two characters wide.** The blank cell must then print two spaces.
4. **Resetting a running counter** inside the outer loop, which turns Floyd's triangle into a number triangle.
5. **Handling the border with separate loops** for each side. One condition inside the full box is shorter and does not miss corners.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Star patterns | Triangle, pyramid, diamond, inverted pyramid | [star_patterns.cpp](../01-Patterns/star_patterns.cpp) |
| Square patterns | Hollow square, rectangle, diagonals, plus | [square_patterns.cpp](../01-Patterns/square_patterns.cpp) |
| Triangular patterns | Hollow triangles | [triangular_patterns.cpp](../01-Patterns/triangular_patterns.cpp) |
| Number patterns | Number triangle, Floyd, Pascal, number diamond | [number_patterns.cpp](../01-Patterns/number_patterns.cpp) |

---

## Cheat Sheet

| Task | Formula for row `i` (1-based) |
| --- | --- |
| Right triangle | `i` symbols |
| Pyramid | `n − i` spaces, `2i − 1` stars |
| Diamond | pyramid, then `i = n − 1 .. 1` |
| Hollow box | print when `i` or `j` is first or last |
| Next Pascal entry | `val * (i − j) / (j + 1)`, 0-based |
