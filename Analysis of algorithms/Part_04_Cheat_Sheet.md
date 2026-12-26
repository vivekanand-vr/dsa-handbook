# Complexity Cheat Sheet

The complexities asked most often, and the choices they lead to. Read it once before an interview.

## Data structures

| Structure | Access | Search | Insert | Delete |
| --- | --- | --- | --- | --- |
| Array | O(1) | O(n) | O(n) | O(n) |
| Sorted array | O(1) | O(log n) | O(n) | O(n) |
| Linked list | O(n) | O(n) | O(1) at a known node | O(1) at a known node |
| Stack, queue | O(1) at the ends | O(n) | O(1) | O(1) |
| Hash table | none | O(1) average, O(n) worst | O(1) average, O(n) worst | O(1) average, O(n) worst |
| Balanced BST | O(log n) | O(log n) | O(log n) | O(log n) |
| BST, not balanced | O(n) | O(n) | O(n) | O(n) |
| Heap | O(1) for the top | O(n) | O(log n) | O(log n) for the top |
| Trie, word of length L | none | O(L) | O(L) | O(L) |

"Access" means reaching an item by its position. A plain BST only gives the smallest item quickly; reaching the k-th in O(log n) needs the subtree sizes stored too.

## C++ containers

| Container | Built on | Main costs |
| --- | --- | --- |
| `vector` | array that grows | `[]` O(1), `push_back` O(1) amortized, insert in the middle O(n) |
| `deque` | blocks of arrays | push and pop at both ends O(1), `[]` O(1) |
| `list` | doubly linked list | insert and erase at an iterator O(1) |
| `stack`, `queue` | `deque` | push, pop, top or front O(1) |
| `priority_queue` | heap | `top` O(1), `push` and `pop` O(log n) |
| `set`, `map` | balanced tree | everything O(log n), keys in sorted order |
| `unordered_set`, `unordered_map` | hash table | O(1) average, O(n) worst, no order |

## Searching

| Method | Time | Needs |
| --- | --- | --- |
| Linear search | O(n) | nothing |
| Binary search | O(log n) | sorted data, or a yes/no answer that changes only once |
| Hash lookup | O(1) average | O(n) memory |

For one search in unsorted data, linear search is best, because sorting first costs O(n log n). For many searches, sort once or build a hash set.

## Graphs

V is the number of vertices and E the number of edges, stored as an adjacency list.

| Algorithm | Time | Use it for |
| --- | --- | --- |
| BFS | O(V + E) | shortest path when all edges cost the same |
| DFS | O(V + E) | cycles, components, exploring everything |
| Topological sort | O(V + E) | order of tasks that depend on each other |
| Dijkstra with a heap | O((V + E) log V) | shortest path, no negative edges |
| Bellman-Ford | O(V · E) | shortest path with negative edges, finds negative cycles |
| Floyd-Warshall | O(V³) | shortest paths between all pairs, small graphs |
| Prim with a heap | O(E log V) | minimum spanning tree |
| Kruskal | O(E log E) | minimum spanning tree from a list of edges |

With an adjacency matrix, BFS and DFS take O(V²), because each vertex has to look at a full row.

## Common patterns

| Pattern | Time | Space |
| --- | --- | --- |
| Two pointers, sliding window | O(n) | O(1), or the size of the window |
| Prefix sums | O(n) to build, O(1) for each query | O(n) |
| Monotonic stack | O(n) | O(n) |
| Binary search on the answer | O(n log range) | O(1) |
| k largest with a heap | O(n log k) | O(k) |
| Tree traversal | O(n) | O(height) |
| All subsets | O(n · 2ⁿ) | O(n) without the output |
| All permutations | O(n · n!) | O(n) without the output |
| 0/1 knapsack | O(n · W) | O(W) with one row |
| Longest common subsequence | O(n · m) | O(n · m), or one row for the length only |
| Longest increasing subsequence | O(n²), or O(n log n) with binary search | O(n) |

## Popular comparisons

### Array or linked list?

| | Array | Linked list |
| --- | --- | --- |
| Read the i-th item | O(1) | O(n) |
| Insert at the front | O(n) | O(1) |
| Memory | items side by side, fast to read | extra pointers, spread out |

Use an array (`vector`) unless you insert and delete a lot at places you already point to.

### map or unordered_map?

Use `unordered_map` when you only look things up. Use `map` when you need sorted keys, the next larger key, or a guaranteed O(log n).

### BFS or DFS?

Both are O(V + E). BFS finds the shortest path in an unweighted graph and can hold a whole level in memory. DFS holds one path and is easier to write with recursion.

### Dijkstra, Bellman-Ford or Floyd-Warshall?

One start and no negative edges: Dijkstra. Negative edges: Bellman-Ford. All pairs with at most a few hundred vertices: Floyd-Warshall. All edges equal: plain BFS is enough.

### Prim or Kruskal?

Kruskal is easy when you already have a list of edges, and suits graphs with few edges. Prim suits graphs with many edges.

### Heap or sorting for the k largest?

Sorting is O(n log n) and simple. A heap of size k is O(n log k), needs only O(k) memory and works on data that keeps arriving.

### Memoization or tabulation?

The time is the same. Memoization is easier to write from the recursion and skips states it does not need. Tabulation has no recursion depth to worry about and often lets you keep only the last row.

## Trading space for time

Many good answers use extra memory to save time:

| Problem | Simple way | With extra memory |
| --- | --- | --- |
| Two Sum | O(n²) time, O(1) space | O(n) time, O(n) space with a hash map |
| Has duplicates | O(n²) time, O(1) space | O(n) time, O(n) space with a hash set |
| Many range sums | O(n) for each query | O(1) for each query after O(n) of prefix sums |
| Fibonacci with recursion | O(2ⁿ) time | O(n) time with memoization |

## What to say in the interview

1. Give the simple solution and its complexity first: "Checking every pair is O(n²)."
2. Say what slows it down: "For each number I search the rest again."
3. Improve it and compare: "A hash map makes that search O(1), so it is O(n) time and O(n) space."
4. Say what `n` is. Use separate letters for separate inputs, such as V and E, or n and m.
5. Always give both time **and** space, including the recursion stack.

## Common mistakes

- Calling every nested loop O(n²). Check how often the inner loop really runs.
- Forgetting the cost of `sort`, `substr` or copying a vector.
- Forgetting the recursion stack when you count space.
- Saying a hash map is always O(1). It is O(1) on average.
- Mixing up O(log n) and O(√n). For n = 1,000,000 they are 20 and 1,000 steps.
- Believing a better Big O is always faster. For small inputs the constants can matter more.
