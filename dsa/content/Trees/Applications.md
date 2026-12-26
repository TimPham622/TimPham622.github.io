---
title: Tree applications
order: 50
description: Use ordered collections, range queries and recursive tree algorithms, and choose between search trees and other data structures.
---

We have seen how binary search trees maintain order and how balancing guarantees short search paths. We can now use these properties to solve problems involving sorted keys, neighbouring values and ranges.

## A. Ordered collections

Recall that sets and maps describe the operations available on a collection, rather than how the collection is stored. In the [Hash Tables chapter](/DSA-Guide/Hash-Tables/), we implemented these collections using hash tables. A balanced binary search tree provides another implementation, with an additional property: its keys remain ordered as elements are inserted and removed.

<!-- dsa-anchor: when-order-matters -->

Suppose we maintain a collection of examination marks.

~~~array
{"values":[32,45,51,58,64,72,85,93]}
~~~

We might ask several different questions about these marks.

| Question | Operation | Answer |
| --- | --- | --- |
| Does 58 exist? | Membership | Yes |
| What is the smallest mark? | Minimum | 32 |
| What is the largest mark? | Maximum | 93 |
| What is the first mark at least 60? | Lower bound | 64 |
| What is the first mark greater than 64? | Upper bound | 72 |
| What is the largest mark below 60? | Predecessor | 58 |
| Which marks lie between 50 and 75? | Range query | 51, 58, 64, 72 |

A hash table is particularly useful for answering the membership question. The remaining questions depend on the relative ordering of keys. Without an additional ordered structure, a hash table may need to examine every key to answer them. A binary search tree can instead use its ordering rule to eliminate subtrees that cannot contain the answer.

### Finding a lower bound

::: definition Lower bound
The lower bound of a key $x$ is the smallest stored key greater than or equal to $x$, if such a key exists.
:::

Consider finding the lower bound of 60 in the following binary search tree.

~~~tikz Finding the smallest key greater than or equal to 60
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {64};
  \node[dsa node,dsa highlight] (b) at (-2,-1.2) {45};
  \node[dsa node] (c) at (2,-1.2) {85};
  \node[dsa node] (d) at (-3,-2.4) {32};
  \node[dsa node,dsa highlight] (e) at (-1,-2.4) {51};
  \node[dsa node] (f) at (1,-2.4) {72};
  \node[dsa node] (g) at (3,-2.4) {93};
  \node[dsa node,dsa highlight] (h) at (-.3,-3.6) {58};

  \foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g,e/h}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

At node 64, we have found a qualifying key. However, there may be a smaller qualifying key in its left subtree. We remember 64 as our current candidate and continue searching left.

| Current key | Candidate | Next direction |
| ---: | ---: | --- |
| 64 | 64 | Left |
| 45 | 64 | Right |
| 51 | 64 | Right |
| 58 | 64 | Right |

The search ends when we reach a missing child.

Our best candidate is 64.

~~~pseudocode
FUNCTION lower_bound(root, x)
    candidate ← NONE
    node ← root

    WHILE node ≠ NONE
        IF node.key ≥ x
            candidate ← node
            node ← node.left
        ELSE
            node ← node.right

    RETURN candidate
~~~

Unlike ordinary search, finding a qualifying key does not necessarily end the search. We remember that key and continue looking for a better candidate.

The algorithm follows a single path, taking $O(h+1)$ time and $O(1)$ auxiliary space. In a balanced search tree, the time is $O(\log(n+1))$. An upper-bound search works similarly, but requires the candidate key to be strictly greater than $x$.

## B. Range queries

A lower-bound search finds one key satisfying a condition. A range query finds every key between two boundaries.

::: definition Range query
Given two boundaries $low$ and $high$, an inclusive range query reports every stored key $x$ satisfying

$$
low\le x\le high.
$$
:::

<!-- dsa-anchor: starting-with-inorder-traversal -->

### Finding and reporting the range

Recall that inorder traversal visits the keys of a binary search tree in sorted order. One way to answer a range query is to perform an inorder traversal and report only the keys within the range. However, this still examines every node. The BST ordering rule allows us to avoid some of that work.

<!-- dsa-anchor: eliminating-subtrees -->

Consider reporting all keys between 4 and 10.

~~~tikz Reporting the keys in the inclusive range from 4 to 10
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

  \node[dsa index] at (-3,-3.2) {Skipped};
  \node[dsa index] at (3,-3.2) {Skipped};
\end{tikzpicture}
~~~

At node 4, every key in its left subtree is smaller than the lower boundary. There is no reason to visit that subtree. At node 12, every key in its right subtree is larger than the upper boundary. We can skip that subtree as well.

The general rules are:

| Condition | Action |
| --- | --- |
| $node.key>low$ | Explore the left subtree |
| $low\le node.key\le high$ | Report the current key |
| $node.key<high$ | Explore the right subtree |

These rules assume distinct keys, as in our BST implementations.

<!-- dsa-anchor: range-reporting-algorithm -->

We modify inorder traversal so that each recursive call is made only when its subtree might contain a qualifying key.

~~~pseudocode
PROCEDURE report_range(node, low, high)
    IF node = NONE
        RETURN

    IF node.key > low
        report_range(node.left, low, high)

    IF low ≤ node.key ≤ high
        VISIT node.key

    IF node.key < high
        report_range(node.right, low, high)
~~~

Because we retain the inorder visit order, the reported keys are sorted.

For the previous example, the result is `[4, 6, 8, 10]`.

### Counting the work

Let $k$ be the number of keys within the requested range.

The algorithm must visit all $k$ matching nodes because each one contributes to the result. It may also visit non-matching nodes while locating the boundaries of the range. These non-matching nodes lie along the search paths towards the lower and upper boundaries. Each boundary path has length at most $h+1$.

The total time is therefore

$$
O(h+1+k).
$$

For a balanced binary search tree,

$$
O(\log(n+1)+k).
$$

This is an example of an output-sensitive time complexity: the running time depends partly on the number of results produced.

| Situation | Cost in a balanced BST |
| --- | --- |
| No matching keys | $O(\log(n+1))$ |
| A small number of matching keys | $O(\log(n+1)+k)$ |
| Every key matches | $\Theta(n)$ |

Even a perfectly balanced tree cannot report all $n$ keys in logarithmic time. Producing the output itself requires linear time. The recursive calls require $O(h+1)$ auxiliary space. If we collect the reported keys in an array, the output requires another $\Theta(k)$ space.

~~~context
{
  "title": "Database range queries",
  "paragraphs": [
    "An online shop may need to find all orders placed during a selected week, or all products within a price range. A database index can organise the corresponding keys so that the database can locate the start of a range and read matching entries in order.",
    "PostgreSQL offers B-tree indexes, which use branching search trees designed to store many keys per node. These indexes support both exact matches and range comparisons. Keeping keys ordered makes a range query possible without scanning every unrelated record."
  ],
  "image": "servers",
  "caption": "Computer servers housed in equipment racks, CSIRO ScienceImage, 2012.",
  "reference": {
    "label": "PostgreSQL: index types",
    "url": "https://www.postgresql.org/docs/18/indexes-types.html"
  }
}
~~~

## C. Library choices

We now have several ways to implement a collection of keys.

The appropriate structure depends on which operations we perform most often.

| Operation | Hash table | Balanced BST | Sorted array |
| --- | --- | --- | --- |
| Membership | Expected $O(1)$ | $O(\log(n+1))$ | $O(\log(n+1))$ |
| Insertion | Expected amortised $O(1)$ | $O(\log(n+1))$ | $O(n)$ |
| Deletion by key | Expected $O(1)$ | $O(\log(n+1))$ | $O(n)$ |
| Lower bound | $O(n)$ | $O(\log(n+1))$ | $O(\log(n+1))$ |
| Report a range | $O(n)$ | $O(\log(n+1)+k)$ | $O(\log(n+1)+k)$ |
| Traverse in sorted order | $O(n\log n)$ | $\Theta(n)$ | $\Theta(n)$ |

The hash table bounds assume suitable hashing and controlled load factors. The balanced BST and sorted array bounds are worst-case bounds. For hash tables, reporting a range in sorted order may require additional sorting of the matching keys.

### C++ ordered collections

C++ provides both hash-based and ordered associative containers.

| Collection | Hash-based | Ordered |
| --- | --- | --- |
| Set | `std::unordered_set` | `std::set` |
| Map | `std::unordered_map` | `std::map` |

The ordered containers guarantee logarithmic key search and ordinary single-key updates. They are commonly implemented using red-black trees, although the C++ standard does not require a particular tree implementation.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    set<int> marks = {32, 45, 51, 58, 64, 72, 85, 93};

    auto it = marks.lower_bound(60);

    if (it != marks.end()) {
        cout << *it << "\n";
    }
~~~

~~~cpp-test
    assert(it != marks.end() && *it == 64);
~~~

~~~cpp-continue
}
~~~

The function `lower_bound` returns an iterator referring to the first key greater than or equal to the requested key. If no qualifying key exists, it returns `end()`. We can also use iterators to report an entire range.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    set<int> marks = {32, 45, 51, 58, 64, 72, 85, 93};

    auto first = marks.lower_bound(50);
    auto last = marks.upper_bound(75);

    for (auto it = first; it != last; ++it) {
        cout << *it << " ";
    }
~~~

~~~cpp-test
    assert((vector<int>(first, last) == vector<int>{51, 58, 64, 72}));
~~~

~~~cpp-continue
}
~~~

The lower bound locates the beginning of the range. The upper bound locates the first key after the range.

Iterating between them reports `51 58 64 72`. The total time is $O(\log(n+1)+k)$ for $k$ reported keys. Use the container's member functions `lower_bound` and `upper_bound` rather than applying the generic binary-search algorithms to its iterators.

### Python sorted collections

Python's built-in `set` and `dict` are hash-based. The standard library does not provide a general balanced-tree ordered set or map. However, we can maintain a sorted list and use the `bisect` module to locate keys and range boundaries.

~~~python
from bisect import bisect_left, bisect_right

marks = [32, 45, 51, 58, 64, 72, 85, 93]

i = bisect_left(marks, 60)

if i < len(marks):
    print(marks[i])

first = bisect_left(marks, 50)
last = bisect_right(marks, 75)

print(marks[first:last])
~~~

~~~python-test
assert i == 4
assert marks[i] == 64
assert marks[first:last] == [51, 58, 64, 72]
~~~

The functions return integer positions rather than iterators. Both boundary searches take logarithmic time. However, inserting or removing an element from the middle of a list may require shifting many other elements.

~~~python
from bisect import bisect_left

marks = [32, 45, 51, 58, 64, 72, 85, 93]

x = 60
i = bisect_left(marks, x)

if i == len(marks) or marks[i] != x:
    marks.insert(i, x)
~~~

~~~python-test
assert marks == [32, 45, 51, 58, 60, 64, 72, 85, 93]
~~~

Finding the insertion position takes logarithmic time. Making room for the new element takes linear time in the worst case. A sorted list is therefore useful when searches are frequent but updates are relatively uncommon.

<!-- dsa-anchor: further-reference -->

- [C++ ordered sets](https://en.cppreference.com/w/cpp/container/set)
- [C++ ordered maps](https://en.cppreference.com/w/cpp/container/map)
- [Python bisect](https://docs.python.org/3/library/bisect.html)

## D. Binary Tree Inorder Traversal

[LeetCode 94 — Easy](https://leetcode.com/problems/binary-tree-inorder-traversal/)

Return the node values in inorder.

::: solution Solution

Recall the three stages of inorder traversal:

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

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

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

### Python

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

### Complexity

Every node is pushed and popped once. Time is $O(n)$ and auxiliary space is $O(h+1)$, excluding the output array.

:::
## E. Maximum Depth of Binary Tree

### 104. Maximum Depth of Binary Tree 
[LeetCode 104 — Easy](https://leetcode.com/problems/maximum-depth-of-binary-tree/)

Return the number of nodes on the longest path from the root to a leaf.

::: solution Solution

Recall that our Tree structure lesson measured height in edges. This problem instead counts nodes.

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

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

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

### Python

~~~python
import sys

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

### Complexity

Every node is visited once. The time is $\Theta(n)$ for a non-empty tree. The deepest sequence of recursive calls follows a root-to-leaf path, so auxiliary space is $O(h+1)$.

:::

::: note
We could also solve this problem using breadth-first traversal by counting the number of levels. That approach requires $O(w)$ auxiliary space, where $w$ is the maximum width of the tree, and avoids recursive calls.
:::


## F. Balanced Binary Tree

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

### Checking balance recursively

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

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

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

### Python

~~~python
import sys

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

### Complexity

Each visited node is processed once. The worst-case time is $O(n)$.

The recursive calls require $O(h+1)$ auxiliary space. The algorithm may terminate earlier if it discovers an unbalanced subtree. This is a postorder computation: information from both child subtrees is used to determine the result for their parent.

:::
## G. Search in a Binary Search Tree

[LeetCode 700 — Easy](https://leetcode.com/problems/search-in-a-binary-search-tree/)

Find the node containing a target value and return the subtree rooted at that node. If the value is absent, return `NONE`.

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

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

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

### Python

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

### Complexity

The search follows a single path. Time is $O(h+1)$ and auxiliary space is $O(1)$. A balanced tree guarantees logarithmic search time. However, the problem does not guarantee that the supplied tree is balanced, so its worst-case search time is $O(n)$.

:::

## H. Range Sum of BST

[LeetCode 938 — Easy](https://leetcode.com/problems/range-sum-of-bst/)

Return the sum of all node values within an inclusive range.

::: solution Solution

Recall the range-reporting algorithm from Section B. We can use the same subtree-pruning rules, but calculate a sum instead of collecting the matching keys.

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

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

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

### Python

~~~python
import sys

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

### Complexity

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

:::

A search tree maintains order throughout its branches. A heap uses a weaker parent-child rule instead, which makes it particularly convenient for repeatedly selecting an extreme value. Continue to [Heaps](/DSA-Guide/Heaps/).
