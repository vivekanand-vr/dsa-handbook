# Binary Tree Traversals — Recursive, Iterative and Morris

> Every traversal walks around the same tree and passes each node **three times**: on the way down, between its subtrees, and on the way up. Preorder, inorder and postorder only differ in which of the three visits writes the value.

---

## Table of Contents

1. [The Tree in Memory](#1-the-tree-in-memory)
2. [Three Orders, One Function](#2-three-orders-one-function)
3. [Iterative Versions](#3-iterative-versions)
4. [All Three with One Stack](#4-all-three-with-one-stack)
5. [Level Order](#5-level-order)
6. [Morris Traversal](#6-morris-traversal)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. The Tree in Memory

```cpp
struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;
};
```

The root pointer *is* the tree; an empty tree is `nullptr`. Let `h` be the height: about `log n` when balanced, up to `n` for a chain. All stack-based traversals need **O(h)** extra space.

→ [01-binary_tree_representation.cpp](../01-Traversals/01-binary_tree_representation.cpp)

---

## 2. Three Orders, One Function

```cpp
void visit(TreeNode* node) {
    if (!node) return;
    // preorder:  record here
    visit(node->left);
    // inorder:   record here
    visit(node->right);
    // postorder: record here
}
```

```
        1            preorder   1 2 4 5 3      root first
       / \           inorder    4 2 5 1 3      root between
      2   3          postorder  4 5 2 3 1      root last
     / \
    4   5
```

| Order | Typical use |
| --- | --- |
| Preorder | copying or serialising: the parent exists before its children |
| Inorder | sorted order in a BST ([Inorder Patterns](../../Module%2014-Binary%20Search%20Trees/notes/02-Inorder-Patterns.md)) |
| Postorder | anything computed from the subtrees, freeing memory |

→ [02-preorder_traversal.cpp](../01-Traversals/02-preorder_traversal.cpp), [03-inorder_traversal.cpp](../01-Traversals/03-inorder_traversal.cpp), [04-postorder_traversal.cpp](../01-Traversals/04-postorder_traversal.cpp)

---

## 3. Iterative Versions

**Preorder.** Pop a node, record it, push its children. The **right** child goes in first, so the left one is on top.

**Inorder.** The stack holds nodes whose left side is being worked on:

```cpp
while (curr || !stk.empty()) {
    while (curr) { stk.push(curr); curr = curr->left; }   // left spine
    curr = stk.top(); stk.pop();
    result.push_back(curr->val);                          // left side is done
    curr = curr->right;
}
```

This loop is worth knowing by heart: stopping it early gives the `k`-th smallest value of a BST, and pausing it gives an iterator.

**Postorder.** Take the preorder loop but push left before right. That yields root, right, left. Reversed, it is left, right, root.

→ [05-iterative_preorder_traversal.cpp](../01-Traversals/05-iterative_preorder_traversal.cpp), [06-iterative_inorder_traversal.cpp](../01-Traversals/06-iterative_inorder_traversal.cpp), [07-iterative_postorder_traversal.cpp](../01-Traversals/07-iterative_postorder_traversal.cpp)

---

## 4. All Three with One Stack

Store how often each node has been seen:

| Visit | Record in | Then |
| --- | --- | --- |
| 1 | preorder | push the left child |
| 2 | inorder | push the right child |
| 3 | postorder | pop |

It is the recursion written out: the visit number is the line at which the call would resume.

→ [11-preorder_inorder_postorder_in_one_traversal.cpp](../01-Traversals/11-preorder_inorder_postorder_in_one_traversal.cpp)

---

## 5. Level Order

Replace the stack by a queue. Reading `q.size()` **before** the inner loop fixes how many nodes belong to the current level:

```cpp
while (!q.empty()) {
    int levelSize = q.size();
    for (int i = 0; i < levelSize; ++i) { /* pop one, push its children */ }
}
```

Extra space is O(w), the widest level, which can be `n / 2`. [Level Order and Views](03-Level-Order-and-Views.md) builds on this loop.

→ [08-level_order_traversal.cpp](../01-Traversals/08-level_order_traversal.cpp)

---

## 6. Morris Traversal

After the left subtree is finished, how do we get back to the node without a stack? The last node of the left subtree, the **inorder predecessor**, has a free right pointer. Let it point back.

```
at node curr:
  no left child           -> record, go right
  find pred = rightmost node of the left subtree
  pred->right is null     -> set it to curr (thread), go left       first arrival
  pred->right is curr     -> remove the thread, go right            second arrival
```

```
    2        curr 2: thread 1 -> 2, go left
   / \       curr 1: no left, record 1, go right (the thread) to 2
  1   3      curr 2: thread found, remove it, record 2, go right
             curr 3: record 3                           -> 1 2 3
```

- **Inorder** records on the **second** arrival.
- **Preorder** records on the **first** arrival.

Every edge is walked a constant number of times, so it stays O(n) with **O(1)** extra space. The tree is modified while the traversal runs and is restored at the end, so never leave the loop early.

→ [09-morris_inorder_traversal.cpp](../01-Traversals/09-morris_inorder_traversal.cpp), [10-morris_preorder_traversal.cpp](../01-Traversals/10-morris_preorder_traversal.cpp)

---

## 7. Common Pitfalls

1. **Pushing left before right** in iterative preorder. The output is then root, right, left.
2. **`while (!stk.empty())` alone** for inorder. The stack is empty at the start, and again whenever the walk returns to the root; `curr` must be part of the condition.
3. **Reading `q.size()` in the loop header.** It grows while children are pushed.
4. **Missing `pred->right != curr`** in the Morris search, which then runs around the thread forever.
5. **Deep, chain-like trees.** Recursion uses O(n) stack there.

---

## 8. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Preorder traversal | Recursive | [01/02](../01-Traversals/02-preorder_traversal.cpp) |
| Inorder traversal | Recursive | [01/03](../01-Traversals/03-inorder_traversal.cpp) |
| Postorder traversal | Recursive | [01/04](../01-Traversals/04-postorder_traversal.cpp) |
| Iterative preorder traversal | Stack, right child first | [01/05](../01-Traversals/05-iterative_preorder_traversal.cpp) |
| Iterative inorder traversal | Stack of the left spine | [01/06](../01-Traversals/06-iterative_inorder_traversal.cpp) |
| Iterative postorder traversal | Reversed root-right-left | [01/07](../01-Traversals/07-iterative_postorder_traversal.cpp) |
| Level order traversal | Queue | [01/08](../01-Traversals/08-level_order_traversal.cpp) |
| Morris inorder traversal | O(1) space | [01/09](../01-Traversals/09-morris_inorder_traversal.cpp) |
| Morris preorder traversal | O(1) space | [01/10](../01-Traversals/10-morris_preorder_traversal.cpp) |
| Preorder inorder postorder in one traversal | Visit counter | [01/11](../01-Traversals/11-preorder_inorder_postorder_in_one_traversal.cpp) |

---

## Cheat Sheet

| Traversal | Structure | Time | Extra space |
| --- | --- | --- | --- |
| Recursive | call stack | O(n) | O(h) |
| Iterative | explicit stack | O(n) | O(h) |
| Level order | queue | O(n) | O(w) |
| Morris | threads in the tree | O(n) | O(1) |
