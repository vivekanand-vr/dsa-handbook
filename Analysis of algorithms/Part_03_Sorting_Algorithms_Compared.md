# Sorting Algorithms Compared

How the common sorts differ, which one to choose, and what interviewers ask about them. For the steps of each algorithm, see [Sorting Algorithms](../Module%2002-Sorting%20Algorithms/SORTING_ALGORITHMS.md).

## The main table

| Algorithm | Best | Average | Worst | Extra space | Stable |
| --- | --- | --- | --- | --- | --- |
| [Bubble sort](../Module%2002-Sorting%20Algorithms/bubble_sort.cpp) | O(n) | O(n²) | O(n²) | O(1) | yes |
| [Selection sort](../Module%2002-Sorting%20Algorithms/selection_sort.cpp) | O(n²) | O(n²) | O(n²) | O(1) | no |
| [Insertion sort](../Module%2002-Sorting%20Algorithms/insertion_sort.cpp) | O(n) | O(n²) | O(n²) | O(1) | yes |
| [Merge sort](../Module%2002-Sorting%20Algorithms/merge_sort.cpp) | O(n log n) | O(n log n) | O(n log n) | O(n) | yes |
| [Quick sort](../Module%2002-Sorting%20Algorithms/quick_sort.cpp) | O(n log n) | O(n log n) | O(n²) | O(log n) | no |
| Heap sort | O(n log n) | O(n log n) | O(n log n) | O(1) | no |
| Counting sort | O(n + k) | O(n + k) | O(n + k) | O(n + k) | yes |
| Radix sort | O(d · (n + b)) | O(d · (n + b)) | O(d · (n + b)) | O(n + b) | yes |

- **Stable** means that equal items keep their order. If you sort students by name and then by marks with a stable sort, students with equal marks stay in name order.
- **k** is the range of the values, **d** is the number of digits and **b** is the base (10 for decimal digits).
- Bubble sort is O(n) at best only if it stops after a pass without swaps.
- Quick sort's O(log n) space is its recursion. With bad pivots it can reach O(n).

## How they behave in practice

Measured in milliseconds with C++ (`-O2`) on one laptop. Your numbers will differ, but the pattern will not.

| Algorithm | 50,000 random | 50,000 already sorted | 1,000,000 random |
| --- | --- | --- | --- |
| Bubble sort | 5,300 | 0.02 | too slow |
| Selection sort | 540 | 540 | too slow |
| Insertion sort | 230 | 0.04 | too slow |
| Merge sort | 3.1 | 0.8 | 82 |
| Quick sort (random pivot) | 3.4 | 2.0 | 80 |
| Heap sort | 2.5 | 2.1 | 90 |
| Counting sort | 0.4 | 0.4 | 10 |
| `std::sort` | 2.1 | 0.4 | 56 |

What it shows:

- The gap between O(n²) and O(n log n) is huge: seconds against milliseconds.
- Bubble, selection and insertion sort are all O(n²) on average, yet insertion sort is about 20 times faster than bubble sort here. Big O hides constants.
- On sorted input, bubble and insertion sort need only one pass. Selection sort always does the full work.
- Merge, quick and heap sort are close to each other. For those three, choose by memory, stability and worst case.

## Merge sort, quick sort or heap sort?

This is the most common sorting question.

| | Merge sort | Quick sort | Heap sort |
| --- | --- | --- | --- |
| Worst case | O(n log n) | O(n²) | O(n log n) |
| Extra space | O(n) | O(log n) | O(1) |
| Stable | yes | no | no |
| Main idea | split, sort, merge | put the pivot in place, sort both sides | take the largest from a heap |
| Good for | linked lists, stable sorting, files larger than memory | arrays in memory | a guaranteed time with no extra memory |
| Weak point | needs a second array | bad pivots | jumps around in memory |

**When is quick sort O(n²)?** When the pivot is always the smallest or largest value, so one side gets n - 1 items. This happens on sorted input if you always pick the first element. A random pivot, or the median of three values, makes it very unlikely.

**Why is quick sort so popular, then?** It works inside the array and reads memory in order, which suits the processor's cache. Its bad case can be avoided in practice.

**Why merge sort for linked lists?** Merging lists only changes pointers, so it needs no second array. Quick sort and heap sort lose their advantage because a list has no fast `a[i]`.

## Bubble, selection or insertion sort?

| | Bubble | Selection | Insertion |
| --- | --- | --- | --- |
| Best at | teaching | few swaps, at most n - 1 | small or nearly sorted arrays |
| Used in real code | no | rarely | yes, inside larger sorts for small parts |

If you have to pick one of the three, pick insertion sort.

## Can sorting be faster than O(n log n)?

Not when you may only **compare** items. There are n! possible orders, and each comparison rules out half of them at best. Finding the right one takes about log(n!) comparisons, which grows like n log n.

Counting sort and radix sort do not compare. They use the digits or the value itself as a position. They win when the values are whole numbers in a small range. With n = 1,000 values up to one billion, counting sort would need a billion counters, so it is a bad choice.

## Which one should I use?

| Situation | Choice |
| --- | --- |
| Normal code | `std::sort` |
| Equal items must keep their order | `std::stable_sort` or merge sort |
| Very small or nearly sorted array | insertion sort |
| Linked list | merge sort |
| Little memory and a guaranteed time | heap sort |
| Whole numbers in a small range | counting sort |
| Only the k largest items | a heap of size k, O(n log k) |
| Only the k-th item | quickselect, O(n) on average (`std::nth_element`) |

`std::sort` starts as quick sort, switches to heap sort if the recursion goes too deep, and finishes small parts with insertion sort. That mix is called introsort. It is O(n log n) even in the worst case, and it is not stable.

## Interview questions

- **Which sorts are stable?** Bubble, insertion, merge, counting and radix. Not selection, quick or heap.
- **Which sort makes the fewest swaps?** Selection sort, at most n - 1.
- **Which is best for nearly sorted data?** Insertion sort. If every item is at most k places away from its final position, it takes O(n · k). A heap takes O(n log k).
- **Does merge sort have a bad input?** No, it is O(n log n) on every input.
- **Is heap sort O(n) because building a heap is O(n)?** No. Building is O(n), but taking out n items costs O(log n) each.
