# Bottom-Up Recursion — What a Call Returns and What It Records

> Most tree problems are one postorder walk. Each call receives finished answers from its two subtrees and returns **one value** to its parent. When the final answer is not that value, keep it in a variable on the side.

---

## Table of Contents

1. [The Template](#1-the-template)
2. [Height](#2-height)
3. [Balanced — a Sentinel Instead of a Second Walk](#3-balanced--a-sentinel-instead-of-a-second-walk)
4. [Paths That Bend](#4-paths-that-bend)
5. [Two Trees in Lockstep](#5-two-trees-in-lockstep)
6. [Lowest Common Ancestor](#6-lowest-common-ancestor)
7. [Passing Information Down](#7-passing-information-down)
8. [Using the Shape — Complete Trees](#8-using-the-shape--complete-trees)
9. [Common Pitfalls](#9-common-pitfalls)
10. [Related Problems in This Module](#10-related-problems-in-this-module)

---

## 1. The Template

```cpp
int solve(TreeNode* node, int& best) {
    if (!node) return /* neutral value */;
    int left  = solve(node->left, best);
    int right = solve(node->right, best);
    best = /* combine at this node */;
    return /* what the parent can use */;
}
```

Fill in three blanks: the value of an empty tree, the answer *through* this node, and what can be *extended* by the parent.

| Problem | Empty | Returns | Records |
| --- | --- | --- | --- |
| Depth | 0 | `1 + max(l, r)` | nothing |
| Balanced | 0 | height, or −1 | nothing |
| Diameter | 0 | `1 + max(l, r)` | `l + r` |
| Maximum path sum | 0 | `val + max(l, r)` | `val + l + r` |

---

## 2. Height

A tree is one level deeper than its deeper subtree. That single line is the base of everything below.

→ [01-max_depth_of_binary_tree.cpp](../02-Medium/01-max_depth_of_binary_tree.cpp)

---

## 3. Balanced — a Sentinel Instead of a Second Walk

Calling `height()` at every node repeats work: O(n · h), up to O(n²) for a chain. Let the height function itself report failure:

```cpp
if (l == -1 || r == -1 || abs(l - r) > 1) return -1;
return max(l, r) + 1;
```

A height is never −1, so the value is free to mean "unbalanced somewhere below". Now one O(n) walk does both.

→ [02-balanced_binary_tree.cpp](../02-Medium/02-balanced_binary_tree.cpp)

---

## 4. Paths That Bend

A path may go up to a node and down the other side. It bends at **exactly one** highest node, so compute the best path for every possible bend.

The parent can only continue a **straight** path, so the call returns one side, while the record uses both:

```cpp
int leftGain  = max(0, maxGain(node->left, best));    // a negative side is left out
int rightGain = max(0, maxGain(node->right, best));
best = max(best, node->val + leftGain + rightGain);   // bends here
return node->val + max(leftGain, rightGain);          // straight, for the parent
```

```
      -10           node 20: gains 15 and 7, record 42, return 35
      /  \          node -10: gains 9 and 35, record 34, return 25
     9    20        best = 42
         /  \
       15    7
```

The **diameter** is the same with lengths: record `leftHeight + rightHeight`, counted in edges.

→ [03-diameter_of_binary_tree.cpp](../02-Medium/03-diameter_of_binary_tree.cpp), [04-max_path_sum.cpp](../02-Medium/04-max_path_sum.cpp)

---

## 5. Two Trees in Lockstep

Recurse on a **pair** of nodes. The base cases are always the same: both empty is a match, exactly one empty is not.

| Question | Pairs to compare next |
| --- | --- |
| Same tree | `(a.left, b.left)` and `(a.right, b.right)` |
| Symmetric tree | `(a.left, b.right)` and `(a.right, b.left)` |

→ [05-same_tree.cpp](../02-Medium/05-same_tree.cpp), [12-symmetric_binary_tree.cpp](../02-Medium/12-symmetric_binary_tree.cpp)

---

## 6. Lowest Common Ancestor

Each call answers "did you find `p` or `q` below you?" by returning the node it found, or `nullptr`:

```cpp
if (!root || root == p || root == q) return root;
TreeNode* l = lca(root->left, p, q);
TreeNode* r = lca(root->right, p, q);
if (l && r) return root;       // one on each side: this is the meeting point
return l ? l : r;              // pass up what was found
```

If `p` is an ancestor of `q`, the search stops at `p` and never sees `q`. The answer `p` is still right, **provided both nodes exist**. In a BST the values decide the direction, so one path is enough: [LCA in a BST](../../Module%2014-Binary%20Search%20Trees/02-Medium/07-lca_in_a_bst.cpp).

→ [02-lca_in_a_binary_tree.cpp](../03-Hard/02-lca_in_a_binary_tree.cpp)

---

## 7. Passing Information Down

Some answers need the way from the root, not the subtrees. Then the state is a **parameter**:

- **Root-to-leaf paths:** pass the path string so far and store it at a leaf. By value it needs no undo; with a shared `vector`, remove the last element after the calls.
- **Children sum:** the check only involves a node and its direct children, so plain recursion with `&&` is enough. A missing child counts as 0, and leaves are always fine.

→ [01-binary_tree_paths.cpp](../03-Hard/01-binary_tree_paths.cpp), [04-children_sum.cpp](../03-Hard/04-children_sum.cpp)

---

## 8. Using the Shape — Complete Trees

In a complete tree, compare the length of the leftmost path with the rightmost one. If they are equal, the subtree is **perfect** and has `2^h − 1` nodes; no need to look inside. Otherwise count both sides.

At every level at least one of the two subtrees is perfect, so only one branch continues: O(log n) levels with O(log n) work each, **O(log² n)** in total.

→ [07-count_complete_tree_nodes.cpp](../03-Hard/07-count_complete_tree_nodes.cpp)

---

## 9. Common Pitfalls

1. **Returning the bent path to the parent.** A path cannot branch twice.
2. **Starting `best` at 0** for the path sum. A tree of negative values must return its largest node; use `INT_MIN`.
3. **Calling a second O(n) function at every node.** Combine both in one return value.
4. **Treating a node with one child as a leaf.** A leaf has *no* children.
5. **Diameter in nodes instead of edges.** Read the statement; they differ by one.
6. **LCA when a node may be missing.** The short version then returns the one that exists.

---

## 10. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Max depth of binary tree | Return the height | [02/01](../02-Medium/01-max_depth_of_binary_tree.cpp) |
| Balanced binary tree | Height with a sentinel | [02/02](../02-Medium/02-balanced_binary_tree.cpp) |
| Diameter of binary tree | Record `left + right` | [02/03](../02-Medium/03-diameter_of_binary_tree.cpp) |
| Max path sum | Drop negative gains | [02/04](../02-Medium/04-max_path_sum.cpp) |
| Same tree | Pairs of nodes | [02/05](../02-Medium/05-same_tree.cpp) |
| Symmetric binary tree | Mirrored pairs | [02/12](../02-Medium/12-symmetric_binary_tree.cpp) |
| Binary tree paths | State passed down | [03/01](../03-Hard/01-binary_tree_paths.cpp) |
| LCA in a binary tree | Report "found" | [03/02](../03-Hard/02-lca_in_a_binary_tree.cpp) |
| Children sum | Local check | [03/04](../03-Hard/04-children_sum.cpp) |
| Count complete tree nodes | Skip perfect subtrees | [03/07](../03-Hard/07-count_complete_tree_nodes.cpp) |

---

## Cheat Sheet

| Ask | Answer |
| --- | --- |
| What does the parent need? | the return value |
| Is the final answer something else? | a reference parameter, updated at each node |
| Can failure stop the work? | a sentinel such as −1 |
| Does the node need its ancestors? | parameters passed down |
| Time | O(n), one visit per node |
