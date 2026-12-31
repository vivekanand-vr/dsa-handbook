# Linear and Grid DP — Where Did the Last Step Come From?

> In a line, the last step came from one of a few earlier positions. In a grid, it came from above or from the left. In both cases, each cell combines a fixed number of finished neighbours, so the time is the number of cells.

---

## Table of Contents

1. [Frog Jumps](#1-frog-jumps)
2. [House Robber — Pick or Skip](#2-house-robber--pick-or-skip)
3. [Weighted Jobs](#3-weighted-jobs)
4. [When the Last Choice Matters](#4-when-the-last-choice-matters)
5. [Paths in a Grid](#5-paths-in-a-grid)
6. [Two Walkers at Once](#6-two-walkers-at-once)
7. [Squares by Their Corner](#7-squares-by-their-corner)
8. [Rectangles](#8-rectangles)
9. [Common Pitfalls](#9-common-pitfalls)
10. [Related Problems in This Module](#10-related-problems-in-this-module)

---

## 1. Frog Jumps

`dp[i]` = least energy to reach stone `i`:

```
dp[i] = min over j = 1 .. k of   dp[i - j] + |h[i] - h[i - j]|
```

With `k = 2` two variables are enough. With general `k` the time is O(n · k), and the last `k` values are needed.

→ [02-frog_jump.cpp](../01-1D%20DP/02-frog_jump.cpp), [03-frog_jump_k_distances.cpp](../01-1D%20DP/03-frog_jump_k_distances.cpp)

---

## 2. House Robber — Pick or Skip

*No two neighbours.* Look at the last house: take it and go back two, or skip it and go back one.

```cpp
int cur = max(nums[i] + prev2, prev1);
```

```
nums  2  7  9  3  1
best  2  7 11 11 12        12 = 2 + 9 + 1
```

**In a circle**, the first and the last house are neighbours, so at most one of them is used. Solve the line without the first house and the line without the last one, and take the better result. A single house needs its own case.

→ [04-house_robber.cpp](../01-1D%20DP/04-house_robber.cpp), [05-house_robber_II.cpp](../01-1D%20DP/05-house_robber_II.cpp)

---

## 3. Weighted Jobs

Taking a job skips not one element but everything that overlaps it. Sort the jobs, and find the first job that starts at or after the end of this one by **binary search**:

```
best(i) = max( best(i + 1),  profit[i] + best(first job with start >= end[i]) )
```

O(n log n). Greedy by finishing time is right only if all profits are equal ([Scheduling And Sequencing](../../Module%2012-Greedy%20Algorithms/notes/01-Scheduling-And-Sequencing.md#101-weighted-interval-scheduling) §10.1).

→ [06-maximum_profit_in_job_scheduling.cpp](../01-1D%20DP/06-maximum_profit_in_job_scheduling.cpp)

---

## 4. When the Last Choice Matters

*Ninja's training: three activities, never the same on two days in a row.* The best total up to a day is not enough information, because the next day needs to know what was done. So the last activity joins the state:

```
dp[day][last] = max over task != last of   points[day][task] + dp[day - 1][task]
```

General rule: **if a constraint connects neighbouring steps, put the part it needs into the state.**

→ [01-ninjas_training.cpp](../02-2D%20DP%20and%20Grids/01-ninjas_training.cpp)

---

## 5. Paths in a Grid

Moving only down and right, a cell is entered from above or from the left:

| Problem | Transition |
| --- | --- |
| Unique paths | `up + left` |
| With obstacles | the same, but 0 in an obstacle |
| Minimum path sum | `cell + min(up, left)` |
| Triangle | `cell + min(below, below-right)` |
| Falling path | `cell + min(three cells above)` |

```
unique paths, 3 x 3        1 1 1
                           1 2 3
                           1 3 6
```

**Triangle** is easier from the bottom up: all paths end at the single top cell, so no minimum over a last row is needed. For the **falling path** the start is free, so the answer is the minimum over the whole last row.

→ [02-unique_paths.cpp](../02-2D%20DP%20and%20Grids/02-unique_paths.cpp), [03-unique_paths_II.cpp](../02-2D%20DP%20and%20Grids/03-unique_paths_II.cpp), [04-minimum_path_sum.cpp](../02-2D%20DP%20and%20Grids/04-minimum_path_sum.cpp), [05-triangle.cpp](../02-2D%20DP%20and%20Grids/05-triangle.cpp), [06-minimum_falling_path_sum.cpp](../02-2D%20DP%20and%20Grids/06-minimum_falling_path_sum.cpp)

---

## 6. Two Walkers at Once

*Two friends collect cherries, starting in the two upper corners.* Solving one after the other is wrong: the best path for the first can spoil the total. Both move down one row per step, so they are always in the **same row**, and the state is `(row, column1, column2)`.

Each of the two has 3 moves, giving 9 combinations per state. If both stand on the same cell, count it once. Time: O(rows · cols² · 9).

→ [07-ninja_and_his_friends.cpp](../02-2D%20DP%20and%20Grids/07-ninja_and_his_friends.cpp)

---

## 7. Squares by Their Corner

`dp[r][c]` = side of the largest all-ones square whose **bottom-right corner** is `(r, c)`:

```
dp[r][c] = 1 + min( up, left, diagonal )        if the cell is 1
```

A square of side `s` needs squares of side `s − 1` ending at all three neighbours, so the smallest of them is the limit.

```
matrix  1 1 1        dp  1 1 1
        1 1 1            1 2 2
        0 1 1            0 1 2        sum = 11 squares
```

The largest value gives the largest square. The **sum** gives the number of squares, because a cell with value `s` is the corner of exactly `s` of them.

→ [02-count_square_submatrices.cpp](../08-DP%20on%20Squares/02-count_square_submatrices.cpp)

---

## 8. Rectangles

For rectangles one number is not enough. For each cell keep how far the ones reach up (`height`), and how far a rectangle of that height can extend left and right. All three are updated from the row above, so the time is O(rows · cols).

The alternative treats every row as a histogram and uses a stack: [Monotonic Stack](../../Module%2009-Stacks%20%26%20Queues/notes/04-Monotonic-Stack.md).

→ [01-maximal_rectangle.cpp](../08-DP%20on%20Squares/01-maximal_rectangle.cpp)

---

## 9. Common Pitfalls

1. **An obstacle on the start or the end cell.** The answer is 0.
2. **Copying the first row blindly** with obstacles: after one, all cells to the right have 0 ways.
3. **The single-house circle.** Both lines are then empty.
4. **Column limits** in the falling path and in the triangle.
5. **Solving two walkers one after the other.**
6. **Losing `diagonal`** when compressing the square DP to one row. Save it before overwriting.

---

## 10. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Frog jump | Two places to come from | [01/02](../01-1D%20DP/02-frog_jump.cpp) |
| Frog jump K distances | `k` places to come from | [01/03](../01-1D%20DP/03-frog_jump_k_distances.cpp) |
| House robber | Pick or skip | [01/04](../01-1D%20DP/04-house_robber.cpp) |
| House robber II | Two lines | [01/05](../01-1D%20DP/05-house_robber_II.cpp) |
| Maximum profit in job scheduling | Binary search for the next job | [01/06](../01-1D%20DP/06-maximum_profit_in_job_scheduling.cpp) |
| Ninja's training | Last activity in the state | [02/01](../02-2D%20DP%20and%20Grids/01-ninjas_training.cpp) |
| Unique paths | Count | [02/02](../02-2D%20DP%20and%20Grids/02-unique_paths.cpp) |
| Unique paths II | Count with obstacles | [02/03](../02-2D%20DP%20and%20Grids/03-unique_paths_II.cpp) |
| Minimum path sum | Minimum | [02/04](../02-2D%20DP%20and%20Grids/04-minimum_path_sum.cpp) |
| Triangle | Bottom up | [02/05](../02-2D%20DP%20and%20Grids/05-triangle.cpp) |
| Minimum falling path sum | Three cells above | [02/06](../02-2D%20DP%20and%20Grids/06-minimum_falling_path_sum.cpp) |
| Ninja and his friends | Two columns | [02/07](../02-2D%20DP%20and%20Grids/07-ninja_and_his_friends.cpp) |
| Maximal rectangle | Height, left, right | [08/01](../08-DP%20on%20Squares/01-maximal_rectangle.cpp) |
| Count square submatrices | Corner of the square | [08/02](../08-DP%20on%20Squares/02-count_square_submatrices.cpp) |

---

## Cheat Sheet

| Shape | State | Time | Space |
| --- | --- | --- | --- |
| Robber, stairs | index | O(n) | O(1) |
| Frog with `k` jumps | index | O(n · k) | O(k) |
| Grid path | cell | O(rows · cols) | O(cols) |
| Two walkers | row, two columns | O(rows · cols²) | O(cols²) |
| Squares | bottom-right corner | O(rows · cols) | O(cols) |
