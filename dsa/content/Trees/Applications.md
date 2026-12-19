---
title: Tree applications
order: 50
description: Choose ordered collections and practise traversal, tree height, search, balancing and range queries.
---

Search trees support ordered collections and range queries.

## A. Ordered collections

An ordered collection keeps keys available in sorted order.

Consider a results table where students can arrive with new marks throughout the day. If all we need is a particular student's record, a map keyed by student ID may be sufficient. If we need every mark within a range, the order itself is useful information. On a number line, a range query identifies a connected interval. An ordered tree can skip subtrees lying outside that interval and report the keys inside it. That is the reason to pay for maintaining an ordered structure.

We've already used sets and maps in the [Hash Tables chapter](/DSA-Guide/Hash-Tables/). We can implement the same ADTs with a balanced search tree and keep the keys sorted at the same time. That becomes useful when we're interested in more than one particular key.

Imagine looking up books in a library by their catalogue numbers. We might want the first number at least 50, or all the numbers from 50 to 80. With a hash table we can't immediately work out which key follows another. In a BST we can use the order to narrow down the search.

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

For an inclusive range [low, high], I'd start with inorder traversal and skip any branches we know can't contain an answer. When the node's key is below low, everything on its left is too small. When it exceeds high, everything on its right is too large.

~~~pseudocode
PROCEDURE report_range(p, low, high)
    IF p = NONE
        RETURN
    IF p.key > low
        report_range(p.left, low, high)
    IF low ≤ p.key ≤ high
        VISIT p.key
    IF p.key < high
        report_range(p.right, low, high)
~~~

For distinct keys and a valid range, this reports the keys in sorted order. The traversal visits the matching nodes and at most two boundary paths, so its time is $O(h+1+k)$ for $k$ reported keys. For an AVL tree this is $O(\log(n+1)+k)$. The result takes space proportional to $k$ and the recursive calls take $O(h+1)$ working space.

## B. Library choices

Choose a library structure according to the operations you need.

| Need | Suitable structure | Typical cost |
| --- | --- | --- |
| Membership or key-value lookup without sorted order | Hash table | Expected $O(1)$ lookup under suitable assumptions |
| Ordered keys, predecessor/successor or range queries | Balanced BST | $O(\log(n+1))$ search and updates |
| Read smallest or largest repeatedly | Heap (next chapter) | $O(1)$ read, $O(\log(n+1))$ heap updates |
| Fixed sorted sequence with few updates | Sorted array | $O(\log(n+1))$ binary search, $O(n)$ worst-case insertion |

C++ provides ordered associative containers `std::set` and `std::map` with logarithmic key search and updates (for ordinary single-key operations). The standard does not require their implementation to be AVL trees. Python's standard set and dict are hash-based. A sorted Python `list` can use bisect for logarithmic search of insertion points, but insertion still requires linear shifting in the worst case. The standard library does not provide a general balanced-tree ordered map or set.

| Operation | C++ ordered set | Python `sorted` list (distinct keys) |
| --- | --- | --- |
| Create | `std::set<int> s;` | `a = []` |
| First position at least $x$ | `s.lower_bound(x)` | `bisect_left(a,x)` |
| Membership | `s.find(x) != s.end()` | `i < len(a) and a[i] == x, after i = bisect_left(a,x)` |
| Insert | `s.insert(x)` | `a.insert(i,x), only if absent` |
| Delete | `s.erase(x)` | `a.pop(i), only if present` |

The C++ `lower_bound` result is an iterator (a way to refer to an element), not an integer index. If it equals end(), no qualifying key exists. The Python index can equal `len(a)`, with the same meaning. Use the set's member `lower_bound` rather than the generic binary-search algorithm on its iterators.

For further reference, see [C++ set](https://en.cppreference.com/w/cpp/container/set) and [Python bisect](https://docs.python.org/3/library/bisect.html). The [Tries chapter](/DSA-Guide/Tries/) develops prefix trees. B-trees are introduced as an application here but their implementation is deferred.

## C. Worked problems

LeetCode provides a TreeNode type with val, left and right fields. Our solutions borrow those nodes rather than allocate or delete them. Each problem uses the tree structure already supplied by the caller.

### 94. Binary Tree Inorder Traversal

[LeetCode 94 — Easy](https://leetcode.com/problems/binary-tree-inorder-traversal/)

Return the node values in left-subtree, node, right-subtree order.

::: solution Solution
The tree need not be a BST. For a root 5 with left child 9 and right child 2, the answer is `[9,5,2]`, not a sorted list.

Use a stack to remember nodes whose left subtrees must finish before the nodes themselves are visited. Descend left until `NONE`. Pop the most recent waiting node, visit it and continue with its right subtree.

~~~pseudocode
FUNCTION inorder(root)
    out ← []
    s ← CREATE_STACK()
    p ← root
    WHILE p ≠ NONE OR NOT s.EMPTY()
        WHILE p ≠ NONE
            s.PUSH(p)
            p ← p.left
        p ← s.POP()
        APPEND p.value TO out
        p ← p.right
    RETURN out
~~~

Every node is pushed and popped once. Time is $O(n)$ and auxiliary space is $O(h+1)$, excluding the output array.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Visit the left subtree, node and right subtree.
class Solution {
public:
    std::vector<int> inorderTraversal(TreeNode* root) {
        std::vector<int> out;
        std::stack<TreeNode*> s;
        TreeNode* p = root;
        while (p || !s.empty()) {
            while (p) {
                s.push(p);
                p = p->left;
            }
            p = s.top();
            s.pop();
            out.push_back(p->val);
            p = p->right;
        }
        return out;
    }
};
~~~

Python

~~~python
# Visit the left subtree, node and right subtree.
class Solution:
    def inorderTraversal(self, root):
        out, s = [], []
        p = root
        while p is not None or s:
            while p is not None:
                s.append(p)
                p = p.left
            p = s.pop()
            out.append(p.val)
            p = p.right
        return out
~~~
:::

### 104. Maximum Depth of Binary Tree

[LeetCode 104 — Easy](https://leetcode.com/problems/maximum-depth-of-binary-tree/)

Return the largest number of nodes on a root-to-leaf path. The empty tree has answer zero. Notice that this problem counts nodes, whereas our chapter's height counts edges.

::: solution Solution
Use BFS. Each round removes all nodes on the current level and adds their children. The number of rounds equals the number of levels.

For a root 8 with children 4 and 12, where 4 has child 6, the successive levels are `[8]`, `[4,12]`, `[6]`. The result is 3.

~~~pseudocode
FUNCTION max_depth(root)
    IF root = NONE
        RETURN 0
    q ← CREATE_QUEUE()
    q.ENQUEUE(root)
    depth ← 0
    WHILE NOT q.EMPTY()
        count ← q.SIZE()
        REPEAT count TIMES
            p ← q.DEQUEUE()
            IF p.left ≠ NONE
                q.ENQUEUE(p.left)
            IF p.right ≠ NONE
                q.ENQUEUE(p.right)
        depth ← depth + 1
    RETURN depth
~~~

Save the queue size before each round; new children belong to the next level. The algorithm visits every node once. Time is $O(n)$ and working space is $O(w)$, where $w$ is the maximum level width. It avoids recursion on long chains.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Count the longest root-to-leaf path in nodes.
class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (!root) {
            return 0;
        }
        std::queue<TreeNode*> q;
        q.push(root);
        int depth = 0;
        while (!q.empty()) {
            int count = q.size();
            for (int i = 0; i < count; i++) {
                TreeNode* p = q.front();
                q.pop();
                if (p->left) {
                    q.push(p->left);
                }
                if (p->right) {
                    q.push(p->right);
                }
            }
            ++depth;
        }
        return depth;
    }
};
~~~

Python

~~~python
from collections import deque


# Count the longest root-to-leaf path in nodes.
class Solution:
    def maxDepth(self, root):
        if root is None:
            return 0
        q, depth = deque([root]), 0
        while q:
            for _ in range(len(q)):
                p = q.popleft()
                if p.left is not None:
                    q.append(p.left)
                if p.right is not None:
                    q.append(p.right)
            depth += 1
        return depth
~~~
:::

### 700. Search in a Binary Search Tree

[LeetCode 700 — Easy](https://leetcode.com/problems/search-in-a-binary-search-tree/)

Find the node containing a target value and return that node (with its subtree), or `NONE` if absent.

::: solution Solution
Use the BST rule. If the target is smaller than the current value, discard the right subtree; if larger, discard the left. In a tree with root 8 and children 4 and 12, searching for 12 visits 8 then 12. Returning the existing node preserves all its children.

~~~pseudocode
FUNCTION search(root, target)
    p ← root
    WHILE p ≠ NONE
        IF p.value = target
            RETURN p
        IF target < p.value
            p ← p.left
        ELSE
            p ← p.right
    RETURN NONE
~~~

Time is $O(h+1)$, with constant auxiliary space. In an unbalanced tree $h$ can be linear in $n$.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Follow only the branch that can contain the key.
class Solution {
public:
    TreeNode* searchBST(TreeNode* root, int val) {
        while (root && root->val != val) {
            root = val < root->val ? root->left : root->right;
        }
        return root;
    }
};
~~~

Python

~~~python
# Follow only the branch that can contain the key.
class Solution:
    def searchBST(self, root, val):
        while root is not None and root.val != val:
            if val < root.val:
                root = root.left
            else:
                root = root.right
        return root
~~~
:::

### 110. Balanced Binary Tree

[LeetCode 110 — Easy](https://leetcode.com/problems/balanced-binary-tree/)

Check whether the heights of the two child subtrees differ by at most one at every node. The tree is not necessarily a BST.

::: solution Solution
Compute subtree heights in postorder, so both child heights are known before checking their parent. To avoid repeating height calculations, use an action stack and a second stack of completed heights. For this calculation, use node-count height: `NONE` has height zero.

~~~pseudocode
FUNCTION balanced(root)
    tasks ← [(root, false)]
    heights ← []
    WHILE tasks is not empty
        (p, finish) ← POP(tasks)
        IF p = NONE
            PUSH(heights, 0)
        ELSE IF NOT finish
            PUSH(tasks, (p, true))
            PUSH(tasks, (p.right, false))
            PUSH(tasks, (p.left, false))
        ELSE
            r ← POP(heights)
            l ← POP(heights)
            IF ABS(l-r) > 1
                RETURN false
            PUSH(heights, 1+MAX(l,r))
    RETURN true
~~~

The finish action is processed only after both children have produced heights. Since the right child's height is pushed last, pop it first. A chain of three nodes fails: at its root the two child heights are 2 and 0. An empty tree is balanced. Every node is expanded and finished at most once, so time is $O(n)$ and working space is $O(h+1)$. An explicit stack also handles deep trees without recursive calls.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Compute subtree heights while propagating imbalance.
class Solution {
public:
    bool isBalanced(TreeNode* root) {
        std::stack<std::pair<TreeNode*, bool>> tasks;
        std::stack<int> heights;
        tasks.push({root, false});
        while (!tasks.empty()) {
            auto [p, finish] = tasks.top();
            tasks.pop();
            if (!p) {
                heights.push(0);
            } else if (!finish) {
                tasks.push({p, true});
                tasks.push({p->right, false});
                tasks.push({p->left, false});
            } else {
                int r = heights.top();
                heights.pop();
                int l = heights.top();
                heights.pop();
                if (std::abs(l - r) > 1) {
                    return false;
                }
                heights.push(1 + std::max(l, r));
            }
        }
        return true;
    }
};
~~~

Python

~~~python
# Compute subtree heights while propagating imbalance.
class Solution:
    def isBalanced(self, root):
        tasks, heights = [(root, False)], []
        while tasks:
            p, finish = tasks.pop()
            if p is None:
                heights.append(0)
            elif not finish:
                tasks.extend([(p, True), (p.right, False), (p.left, False)])
            else:
                r, l = heights.pop(), heights.pop()
                if abs(l - r) > 1:
                    return False
                heights.append(1 + max(l, r))
        return True
~~~
:::

### 938. Range Sum of BST

[LeetCode 938 — Easy](https://leetcode.com/problems/range-sum-of-bst/)

Add the values of all nodes whose keys lie between low and high, including the endpoints.

::: solution Solution
Use the BST ordering to avoid unnecessary branches. If the current key is 8 and low is 9, no key in its left subtree can qualify. If high is 8, no key in the right subtree can qualify.

~~~tikz Range from 4 to 10 in a binary search tree
\begin{tikzpicture}
\node[dsa node,dsa highlight] (a) at (0,0) {8};
\node[dsa node,dsa highlight] (b) at (-2,-1.2) {4};
\node[dsa node] (c) at (2,-1.2) {12};
\node[dsa node] (d) at (-3,-2.4) {2};
\node[dsa node,dsa highlight] (e) at (-1,-2.4) {6};
\node[dsa node,dsa highlight] (f) at (1,-2.4) {10};
\node[dsa node] (g) at (3,-2.4) {14};
\foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

For the pictured tree and range `[4,10]`, the sum is $4+6+8+10=28$. The algorithm never needs to examine 2 or 14. An explicit stack lets us visit only the possible branches.

~~~pseudocode
FUNCTION range_sum(root, low, high)
    s ← [root]
    total ← 0
    WHILE s is not empty
        p ← POP(s)
        IF p = NONE
            CONTINUE
        IF low ≤ p.value ≤ high
            total ← total + p.value
        IF p.value > low
            PUSH(s,p.left)
        IF p.value < high
            PUSH(s,p.right)
    RETURN total
~~~

Worst-case time is $O(n)$ because every value may belong to the range. More precisely, the work is $O(h+1+k)$ for $k$ qualifying distinct keys. Working storage is $O(h+1)$. The endpoints are inclusive, so add the value even when it equals low or high.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Skip subtrees whose keys cannot lie in the range.
class Solution {
public:
    int rangeSumBST(TreeNode* root, int low, int high) {
        std::stack<TreeNode*> s;
        s.push(root);
        int total = 0;
        while (!s.empty()) {
            TreeNode* p = s.top();
            s.pop();
            if (!p) {
                continue;
            }
            if (low <= p->val && p->val <= high) {
                total += p->val;
            }
            if (p->val > low) {
                s.push(p->left);
            }
            if (p->val < high) {
                s.push(p->right);
            }
        }
        return total;
    }
};
~~~

Python

~~~python
# Skip subtrees whose keys cannot lie in the range.
class Solution:
    def rangeSumBST(self, root, low, high):
        s, total = [root], 0
        while s:
            p = s.pop()
            if p is None:
                continue
            if low <= p.val <= high:
                total += p.val
            if p.val > low:
                s.append(p.left)
            if p.val < high:
                s.append(p.right)
        return total
~~~
:::

A search tree maintains order throughout its branches. A heap uses a weaker parent-child rule instead, which makes it particularly convenient for repeatedly selecting an extreme value. Continue to [Heaps](/DSA-Guide/Heaps/).
