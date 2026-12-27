---
title: Tree worked problems
order: 90
description: Apply traversal, height, balance and ordered searches to tree problems.
---

These problems apply tree traversal, height, balance and ordered searches.

<!-- dsa-anchor: a-ordered-collections -->

<!-- dsa-anchor: when-order-matters -->

<!-- dsa-anchor: finding-a-lower-bound -->

<!-- dsa-anchor: b-range-queries -->

<!-- dsa-anchor: starting-with-inorder-traversal -->

<!-- dsa-anchor: finding-and-reporting-the-range -->

<!-- dsa-anchor: eliminating-subtrees -->

<!-- dsa-anchor: range-reporting-algorithm -->

<!-- dsa-anchor: counting-the-work -->

<!-- dsa-anchor: c-library-choices -->

<!-- dsa-anchor: c-ordered-collections -->

<!-- dsa-anchor: python-sorted-collections -->

<!-- dsa-anchor: further-reference -->

See [Ordered collections](/DSA-Guide/Trees/Ordered-Collections/) for range queries and library choices.

<!-- dsa-anchor: d-binary-tree-inorder-traversal -->

## A. 94. Binary Tree Inorder Traversal

[LeetCode 94 — Easy](https://leetcode.com/problems/binary-tree-inorder-traversal/)

Return the node values in inorder.

::: solution Solution

Inorder traversal has three stages:

1. Traverse the left subtree.
2. Visit the current node.
3. Traverse the right subtree.

The tree does not need to be a binary search tree.

~~~tikz Inorder traversal of an unordered binary tree
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {5};
  \node[dsa node] (b) at (-1.3,-1.2) {9};
  \node[dsa node] (c) at (1.3,-1.2) {2};

  \draw[dsa edge] (a)--(b) (a)--(c);

  \node[dsa index,above] at (a.north) {2nd};
  \node[dsa index,below] at (b.south) {1st};
  \node[dsa index,below] at (c.south) {3rd};
\end{tikzpicture}
~~~

The result is `[9, 5, 2]`.

Inorder traversal produces sorted keys only when the tree satisfies the BST ordering rule.

<!-- dsa-anchor: replacing-recursion-with-a-stack -->

In the recursive algorithm, a call waits while its left subtree is being traversed. We can represent these waiting nodes using an explicit stack. Starting at the root, repeatedly follow left children and push each encountered node onto the stack. When there are no more left children, pop the most recent waiting node, visit it and continue with its right subtree.

~~~pseudocode
FUNCTION inorder(root)
    result ← []
    pending ← CREATE_STACK()
    current ← root
    WHILE current ≠ NONE OR NOT pending.EMPTY()
        WHILE current ≠ NONE
            pending.PUSH(current)
            current ← current.left
        current ← pending.POP()
        APPEND current.value TO result
        current ← current.right
    RETURN result
~~~

<!-- dsa-anchor: complexity -->

Complexity
Every node is pushed and popped once. Time is $O(n)$ and auxiliary space is $O(h+1)$, excluding the output array.

<!-- dsa-anchor: c-17 -->

C++17
~~~cpp
// Wait to visit each node until its left subtree finishes.
class Solution {
public:
    vector<int> inorderTraversal(TreeNode* root) {
        vector<int> result;
        stack<TreeNode*> pending;
        TreeNode* current = root;

        while (current != nullptr || !pending.empty()) {
            while (current != nullptr) {
                pending.push(current);
                current = current->left;
            }

            current = pending.top();
            pending.pop();
            result.push_back(current->val);
            current = current->right;
        }
        return result;
    }
};
~~~

<!-- dsa-anchor: python -->

Python
~~~python
# Wait to visit each node until its left subtree finishes.
class Solution:
    def inorderTraversal(self, root):
        result = []
        pending = []
        current = root

        while current is not None or pending:
            while current is not None:
                pending.append(current)
                current = current.left

            current = pending.pop()
            result.append(current.val)
            current = current.right

        return result
~~~

:::

<!-- dsa-anchor: e-maximum-depth-of-binary-tree -->

<!-- dsa-anchor: 104-maximum-depth-of-binary-tree -->

## B. 104. Maximum Depth of Binary Tree

[LeetCode 104 — Easy](https://leetcode.com/problems/maximum-depth-of-binary-tree/)

Return the number of nodes on the longest path from the root to a leaf.

::: solution Solution

The Tree structure lesson measured height in edges. This problem instead counts nodes.

| Tree | Edge-based height | Maximum depth in this problem |
| --- | ---: | ---: |
| Empty tree | -1 | 0 |
| Single node | 0 | 1 |
| Root with a leaf child | 1 | 2 |

<!-- dsa-anchor: computing-the-answer-recursively -->

The longest path from a node must continue through either its left or its right subtree. We compute the maximum depth of both subtrees, choose the larger result and add one for the current node.

~~~tikz Computing maximum depth from the leaves upwards
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node] (b) at (-1.5,-1.3) {4};
  \node[dsa node] (c) at (1.5,-1.3) {12};
  \node[dsa node] (d) at (-.7,-2.6) {6};

  \draw[dsa edge] (a)--(b) (a)--(c) (b)--(d);

  \node[dsa index,right] at (.5,0) {3};
  \node[dsa index,left] at (-2,-1.3) {2};
  \node[dsa index,right] at (2,-1.3) {1};
  \node[dsa index,right] at (-.2,-2.6) {1};
\end{tikzpicture}
~~~

Let $D(v)$ denote the maximum depth of the subtree rooted at $v$.

For an empty subtree,

$$
D(\mathrm{NONE})=0.
$$

Otherwise,

$$
D(v)=1+\max(D(v.left),D(v.right)).
$$

This gives a direct recursive algorithm.

~~~pseudocode
FUNCTION max_depth(node)
    IF node = NONE
        RETURN 0

    left_depth ← max_depth(node.left)
    right_depth ← max_depth(node.right)

    RETURN 1 + MAX(left_depth, right_depth)
~~~

<!-- dsa-anchor: complexity-2 -->

Complexity
Every node is visited once. The time is $\Theta(n)$ for a non-empty tree. The deepest sequence of recursive calls follows a root-to-leaf path, so auxiliary space is $O(h+1)$.

<!-- dsa-anchor: c-17-2 -->

C++17
~~~cpp
// Combine the depths of both subtrees.
class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (root == nullptr) {
            return 0;
        }

        int left_depth = maxDepth(root->left);
        int right_depth = maxDepth(root->right);

        return 1 + std::max(left_depth, right_depth);
    }
};
~~~

<!-- dsa-anchor: python-2 -->

Python
~~~python
# Allow deep trees in the bounded problem inputs.
sys.setrecursionlimit(max(sys.getrecursionlimit(), 30000))

class Solution:
    def maxDepth(self, root):
        if root is None:
            return 0

        left_depth = self.maxDepth(root.left)
        right_depth = self.maxDepth(root.right)

        return 1 + max(left_depth, right_depth)
~~~

:::

<!-- dsa-anchor: f-balanced-binary-tree -->

## C. 110. Balanced Binary Tree

[LeetCode 110 — Easy](https://leetcode.com/problems/balanced-binary-tree/)

Determine whether the heights of the left and right subtrees differ by at most one at every node.

::: solution Solution

Recall the balance condition used by AVL trees.

For every node $v$,

$$
|h(v.left)-h(v.right)|\le 1.
$$

This problem asks us to check that condition throughout an existing binary tree. The tree does not need to satisfy the BST ordering rule.

<!-- dsa-anchor: checking-every-node -->

<!-- dsa-anchor: checking-balance-recursively -->

Checking balance recursively
Checking only the root is insufficient.

~~~tikz A balanced root can contain an unbalanced subtree
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node,dsa highlight] (b) at (-1.8,-1.2) {4};
  \node[dsa node] (c) at (1.8,-1.2) {12};
  \node[dsa node] (d) at (-2.6,-2.4) {2};
  \node[dsa node] (e) at (-3.4,-3.6) {1};
  \node[dsa node] (f) at (2.6,-2.4) {14};

  \foreach \x/\y in {a/b,a/c,b/d,d/e,c/f}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index,right] at (.5,0) {$b=1$};
  \node[dsa index,right] at (-1.3,-1.2) {$b=2$};
\end{tikzpicture}
~~~

The root satisfies the balance condition.

Node 4 does not, so the entire tree is unbalanced.

<!-- dsa-anchor: avoiding-repeated-height-calculations -->

We could compute the heights of both child subtrees at every node and then recursively check those subtrees. However, this would repeatedly calculate heights that we have already computed. On a long chain, repeatedly calculating subtree heights can take quadratic time. Instead, we combine height calculation and balance checking into one recursive traversal.

<!-- dsa-anchor: returning-height-or-failure -->

Our recursive function returns one of two kinds of information:

| Return value | Meaning |
| --- | --- |
| A non-negative integer | The subtree is balanced and has this node-count height |
| -1 | The subtree is unbalanced |

We use node-count height here so that `-1` is available to represent failure. An empty subtree returns 0. If either child subtree is unbalanced, the current subtree must also be unbalanced. Otherwise, we compare their heights.

~~~pseudocode
FUNCTION checked_height(node)
    IF node = NONE
        RETURN 0

    left_height ← checked_height(node.left)

    IF left_height = -1
        RETURN -1

    right_height ← checked_height(node.right)

    IF right_height = -1
        RETURN -1

    IF ABS(left_height - right_height) > 1
        RETURN -1

    RETURN 1 + MAX(left_height, right_height)
~~~

The complete tree is balanced exactly when the function returns a value other than `-1`.

~~~pseudocode
FUNCTION is_balanced(root)
    RETURN checked_height(root) ≠ -1
~~~

<!-- dsa-anchor: complexity-3 -->

Complexity
Each visited node is processed once. The worst-case time is $O(n)$.

The recursive calls require $O(h+1)$ auxiliary space. The algorithm may terminate earlier if it discovers an unbalanced subtree. This is a postorder computation: information from both child subtrees is used to determine the result for their parent.

<!-- dsa-anchor: c-17-3 -->

C++17
~~~cpp
// Return a failure signal when a subtree is unbalanced.
class Solution {
    int checkedHeight(TreeNode* node) {
        if (node == nullptr) {
            return 0;
        }

        int left_height = checkedHeight(node->left);

        if (left_height == -1) {
            return -1;
        }

        int right_height = checkedHeight(node->right);

        if (right_height == -1) {
            return -1;
        }

        if (std::abs(left_height - right_height) > 1) {
            return -1;
        }

        return 1 + std::max(left_height, right_height);
    }

public:
    bool isBalanced(TreeNode* root) {
        return checkedHeight(root) != -1;
    }
};
~~~

<!-- dsa-anchor: python-3 -->

Python
~~~python
# Allow deep trees in the bounded problem inputs.
sys.setrecursionlimit(max(sys.getrecursionlimit(), 30000))

class Solution:
    def checked_height(self, node):
        if node is None:
            return 0

        left_height = self.checked_height(node.left)

        if left_height == -1:
            return -1

        right_height = self.checked_height(node.right)

        if right_height == -1:
            return -1

        if abs(left_height - right_height) > 1:
            return -1

        return 1 + max(left_height, right_height)

    def isBalanced(self, root):
        return self.checked_height(root) != -1
~~~

:::

<!-- dsa-anchor: g-search-in-a-binary-search-tree -->

## D. 700. Search in a Binary Search Tree

[LeetCode 700 — Easy](https://leetcode.com/problems/search-in-a-binary-search-tree/)

Find and return the subtree rooted at a target key, or return `NONE` if the key is absent.

::: solution Solution

This is the ordinary search operation from the Binary search trees lesson.

~~~tikz Searching for 10 in a binary search tree
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {8};
  \node[dsa node] (b) at (-2,-1.2) {4};
  \node[dsa node,dsa highlight] (c) at (2,-1.2) {12};
  \node[dsa node] (d) at (-3,-2.4) {2};
  \node[dsa node] (e) at (-1,-2.4) {6};
  \node[dsa node,dsa highlight] (f) at (1,-2.4) {10};
  \node[dsa node] (g) at (3,-2.4) {14};

  \foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

At each node, the BST ordering rule tells us which subtree may contain the target. We do not need to visit the other subtree.

~~~pseudocode
FUNCTION search(node, target)
    WHILE node ≠ NONE
        IF target = node.value
            RETURN node

        IF target < node.value
            node ← node.left
        ELSE
            node ← node.right

    RETURN NONE
~~~

<!-- dsa-anchor: complexity-4 -->

Complexity
The search follows a single path. Time is $O(h+1)$ and auxiliary space is $O(1)$. A balanced tree guarantees logarithmic search time. However, the problem does not guarantee that the supplied tree is balanced, so its worst-case search time is $O(n)$.

<!-- dsa-anchor: c-17-4 -->

C++17
~~~cpp
// Discard the subtree that cannot contain the target.
class Solution {
public:
    TreeNode* searchBST(TreeNode* root, int val) {
        while (root != nullptr) {
            if (val == root->val) {
                return root;
            }

            if (val < root->val) {
                root = root->left;
            } else {
                root = root->right;
            }
        }

        return nullptr;
    }
};
~~~

<!-- dsa-anchor: python-4 -->

Python
~~~python
class Solution:
    def searchBST(self, root, val):
        while root is not None:
            if val == root.val:
                return root

            if val < root.val:
                root = root.left
            else:
                root = root.right

        return None
~~~

:::

<!-- dsa-anchor: h-range-sum-of-bst -->

## E. 938. Range Sum of BST

[LeetCode 938 — Easy](https://leetcode.com/problems/range-sum-of-bst/)

Return the sum of all node values within an inclusive range.

::: solution Solution

We can reuse the subtree-pruning rules from the range-reporting algorithm in Section B, but calculate a sum instead of collecting the matching keys.

~~~tikz Summing the keys between 4 and 10
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {8};
  \node[dsa node,dsa highlight] (b) at (-2,-1.2) {4};
  \node[dsa node] (c) at (2,-1.2) {12};
  \node[dsa node,opacity=.35] (d) at (-3,-2.4) {2};
  \node[dsa node,dsa highlight] (e) at (-1,-2.4) {6};
  \node[dsa node,dsa highlight] (f) at (1,-2.4) {10};
  \node[dsa node,opacity=.35] (g) at (3,-2.4) {14};

  \foreach \x/\y in {a/b,a/c,b/e,c/f}{
    \draw[dsa edge] (\x)--(\y);
  }

  \draw[dsa edge,dashed,opacity=.35] (b)--(d);
  \draw[dsa edge,dashed,opacity=.35] (c)--(g);
\end{tikzpicture}
~~~

For the pictured tree, the answer is

$$
4+6+8+10=28.
$$

<!-- dsa-anchor: computing-a-subtree-s-contribution -->

There are three possibilities at each node.

| Current value | Contribution |
| --- | --- |
| Smaller than $low$ | Search only the right subtree |
| Larger than $high$ | Search only the left subtree |
| Within the range | Include the current value and any qualifying descendants |

If the current value equals a boundary, the subtree beyond that boundary can also be skipped because the keys are distinct.

~~~pseudocode
FUNCTION range_sum(node, low, high)
    IF node = NONE
        RETURN 0

    total ← 0

    IF node.value > low
        total ← total + range_sum(node.left, low, high)

    IF low ≤ node.value ≤ high
        total ← total + node.value

    IF node.value < high
        total ← total + range_sum(node.right, low, high)

    RETURN total
~~~

<!-- dsa-anchor: complexity-5 -->

Complexity
The algorithm visits the matching nodes and nodes along the boundary search paths.

For $k$ matching keys, time is

$$
O(h+1+k).
$$

If the tree is balanced, this becomes

$$
O(\log(n+1)+k).
$$

The worst-case time is $O(n)$ because every key may belong to the range. The recursive calls require $O(h+1)$ auxiliary space. Unlike range reporting, we do not need to allocate an array containing the matching keys.

<!-- dsa-anchor: c-17-5 -->

C++17
~~~cpp
// Skip subtrees outside the requested range.
class Solution {
public:
    int rangeSumBST(TreeNode* root, int low, int high) {
        if (root == nullptr) {
            return 0;
        }

        int total = 0;

        if (root->val > low) {
            total += rangeSumBST(root->left, low, high);
        }

        if (low <= root->val && root->val <= high) {
            total += root->val;
        }

        if (root->val < high) {
            total += rangeSumBST(root->right, low, high);
        }

        return total;
    }
};
~~~

<!-- dsa-anchor: python-5 -->

Python
~~~python
# Allow deep trees in the bounded problem inputs.
sys.setrecursionlimit(max(sys.getrecursionlimit(), 30000))

class Solution:
    def rangeSumBST(self, root, low, high):
        if root is None:
            return 0

        total = 0

        if root.val > low:
            total += self.rangeSumBST(root.left, low, high)

        if low <= root.val <= high:
            total += root.val

        if root.val < high:
            total += self.rangeSumBST(root.right, low, high)

        return total
~~~

:::
