---
title: Tree traversal
order: 20
description: Derive recursive and iterative depth-first traversal and queue-based breadth-first traversal.
---

A tree describes how nodes are connected, but it does not prescribe the order in which we should process them.

## A. Choosing a traversal order

Traversing a linked list involves following its next references until we reach `NONE`. Since each node has at most one successor, there is a natural order in which to visit the nodes.

A tree introduces a choice. When we reach a node with two children, which branch should we explore first? Should we process the current node before or after its descendants?

A traversal is a procedure that visits every node in a chosen order. By visiting a node, we mean performing some desired action, such as displaying its value or adding it to a result.

There are two broad approaches:

- **Depth-first traversal:** explore a branch before returning to explore other branches.
- **Breadth-first traversal:** explore all nodes at the current depth before moving to the next depth.

~~~tikz Example tree used for all traversal orders
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {8};
\node[dsa node] (b) at (-1.7,-1.3) {4};
\node[dsa node] (c) at (1.7,-1.3) {12};
\node[dsa node] (d) at (-2.6,-2.6) {2};
\node[dsa node] (e) at (-.8,-2.6) {6};
\node[dsa node] (f) at (2.6,-2.6) {14};
\foreach \x/\y in {a/b,a/c,b/d,b/e,c/f}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

We will use this tree throughout the lesson to compare traversal orders. Both approaches visit the same collection of nodes. The difference is the order in which their values become available, which can determine how useful a traversal is for a particular problem.

## B. Recursive depth-first traversal

A subtree is itself a smaller tree. This makes recursion a natural way to traverse a tree.

At each node, we have three tasks:

- Visit the current node.
- Traverse its left subtree.
- Traverse its right subtree.

The order in which we perform these tasks determines the traversal order. A missing node is our base case. There is nothing to visit, so the recursive call returns immediately.

### Preorder traversal

In preorder traversal, we visit the current node before traversing its children.

~~~pseudocode
PROCEDURE preorder(node)
    IF node = NONE
        RETURN

    VISIT node.value
    preorder(node.left)
    preorder(node.right)
~~~

Starting at the root, we visit 8, then traverse the subtree rooted at 4, followed by the subtree rooted at 12.

~~~tikz Preorder traversal visits each node before its descendants
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node] (b) at (-1.7,-1.3) {4};
  \node[dsa node] (c) at (1.7,-1.3) {12};
  \node[dsa node] (d) at (-2.6,-2.6) {2};
  \node[dsa node] (e) at (-.8,-2.6) {6};
  \node[dsa node] (f) at (2.6,-2.6) {14};

  \foreach \x/\y in {a/b,a/c,b/d,b/e,c/f}{
    \draw[dsa edge] (\x)--(\y);
  }

  \foreach \v/\i in {a/1,b/2,d/3,e/4,c/5,f/6}{
    \node[dsa index,above right] at (\v.north east) {\i};
  }
\end{tikzpicture}
~~~

The resulting order is

$$
8,\ 4,\ 2,\ 6,\ 12,\ 14.
$$

Preorder is useful when we need to process a parent before processing its descendants, such as when copying a tree.

### Inorder traversal

In inorder traversal, we traverse the left subtree before visiting the current node, then traverse the right subtree.

~~~pseudocode
PROCEDURE inorder(node)
    IF node = NONE
        RETURN

    inorder(node.left)
    VISIT node.value
    inorder(node.right)
~~~

Starting at 8, we postpone visiting the root and recurse into its left subtree. We continue until we reach 2, whose left child is missing.

We visit 2, return to 4, visit 4 and then traverse its right subtree. Only after finishing the entire left subtree do we visit 8.

~~~tikz Inorder traversal visits each node between its left and right subtrees
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node] (b) at (-1.7,-1.3) {4};
  \node[dsa node] (c) at (1.7,-1.3) {12};
  \node[dsa node] (d) at (-2.6,-2.6) {2};
  \node[dsa node] (e) at (-.8,-2.6) {6};
  \node[dsa node] (f) at (2.6,-2.6) {14};

  \foreach \x/\y in {a/b,a/c,b/d,b/e,c/f}{
    \draw[dsa edge] (\x)--(\y);
  }

  \foreach \v/\i in {d/1,b/2,e/3,a/4,c/5,f/6}{
    \node[dsa index,above right] at (\v.north east) {\i};
  }
\end{tikzpicture}
~~~

The resulting order is

$$
2,\ 4,\ 6,\ 8,\ 12,\ 14.
$$

Notice that the values appear in sorted order. This is a consequence of the binary search tree ordering rule, which we will examine in the next lesson. Inorder traversal does not necessarily produce sorted values for an arbitrary binary tree.

### Postorder traversal

In postorder traversal, we visit the current node only after traversing both of its subtrees.

~~~pseudocode
PROCEDURE postorder(node)
    IF node = NONE
        RETURN

    postorder(node.left)
    postorder(node.right)
    VISIT node.value
~~~

Each node must wait until both of its subtrees have been processed.

~~~tikz Postorder traversal visits each node after its descendants
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node] (b) at (-1.7,-1.3) {4};
  \node[dsa node] (c) at (1.7,-1.3) {12};
  \node[dsa node] (d) at (-2.6,-2.6) {2};
  \node[dsa node] (e) at (-.8,-2.6) {6};
  \node[dsa node] (f) at (2.6,-2.6) {14};

  \foreach \x/\y in {a/b,a/c,b/d,b/e,c/f}{
    \draw[dsa edge] (\x)--(\y);
  }

  \foreach \v/\i in {d/1,e/2,b/3,f/4,c/5,a/6}{
    \node[dsa index,above right] at (\v.north east) {\i};
  }
\end{tikzpicture}
~~~

The resulting order is

$$
2,\ 6,\ 4,\ 14,\ 12,\ 8.
$$

Postorder is useful when processing a node requires information from its children.

Recall the recursive height relationship from the previous lesson:

$$
h(v)=1+\max(h(v.left),h(v.right)).
$$

We must determine the heights of both subtrees before calculating the height of the current node. This follows the same children-before-parent pattern as postorder traversal.

<!-- dsa-anchor: comparing-depth-first-orders -->

All three traversals use the same recursive structure. The only difference is when we visit the current node.

| Order | Sequence | When the current node is visited |
| --- | --- | --- |
| Preorder | Node, left, right | Before both subtrees |
| Inorder | Left, node, right | Between the two subtrees |
| Postorder | Left, right, node | After both subtrees |

The names pre, in and post describe the position of the current node's visit relative to the traversal of its subtrees.

## C. Iterative depth-first traversal

Recursive traversal relies on the call stack to remember unfinished work. We can also manage that work ourselves using an explicit stack, as introduced in the Stacks and Queues chapter.

<!-- dsa-anchor: iterative-preorder-traversal -->

Preorder is the simplest depth-first traversal to implement using a stack. We begin by pushing the root onto the stack. At each iteration, we remove a node, visit it and push its children onto the stack. A stack follows last-in, first-out order. To visit the left child before the right child, we must push the right child first.

~~~pseudocode
PROCEDURE iterative_preorder(root)
    IF root = NONE
        RETURN

    s ← CREATE_STACK()
    s.PUSH(root)

    WHILE NOT s.EMPTY()
        node ← s.POP()
        VISIT node.value

        IF node.right ≠ NONE
            s.PUSH(node.right)

        IF node.left ≠ NONE
            s.PUSH(node.left)
~~~

Using the same example tree:

| Node visited | Stack after visiting (bottom to top) |
| --- | --- |
| 8 | 12, 4 |
| 4 | 12, 6, 2 |
| 2 | 12, 6 |
| 6 | 12 |
| 12 | 14 |
| 14 | Empty |

The right subtree rooted at 12 remains on the stack while we explore the entire left subtree. This produces the same order as recursive preorder traversal.

<!-- dsa-anchor: representing-unfinished-work -->

Preorder is straightforward because we visit each node as soon as we remove it from the stack. Inorder and postorder require us to postpone the visit until one or both subtrees have been processed. Recall that a recursive function can pause while another function executes. Its unfinished work remains on the call stack until the recursive call returns. We can reproduce this behaviour by storing tasks on an explicit stack.

Each task contains a node and a boolean indicating what should happen:

| Task | Meaning |
| --- | --- |
| `(node, false)` | Expand the node into its traversal tasks |
| `(node, true)` | Visit the node's value |

For example, inorder traversal must process the left subtree, visit the current node and then process the right subtree. Since a stack processes its most recently pushed task first, we push these tasks in reverse order.

## D. Breadth-first traversal

Depth-first traversal explores one branch before returning to explore another. Breadth-first traversal takes a different approach: it visits every node at the current depth before moving to the next depth. The depth of a node is its distance from the root, measured in edges.

Breadth-first search therefore visits nodes in increasing order of their distance from the root. Instead of using a stack, we use a queue. A queue processes nodes in the order in which they were added, so nodes discovered earlier are visited first. We begin by adding the root to the queue. Whenever we remove a node, we visit it and add its children to the back of the queue.

~~~pseudocode
PROCEDURE bfs(root)
    IF root = NONE
        RETURN
    q ← CREATE_QUEUE()
    q.ENQUEUE(root)
    WHILE NOT q.EMPTY()
        p ← q.DEQUEUE()
        VISIT p.value
        IF p.left ≠ NONE
            q.ENQUEUE(p.left)
        IF p.right ≠ NONE
            q.ENQUEUE(p.right)
~~~

| Node visited | Waiting queue after visiting |
| --- | --- |
| 8 | 4, 12 |
| 4 | 12, 2, 6 |
| 12 | 2, 6, 14 |
| 2 | 6, 14 |
| 6 | 14 |
| 14 | empty |

~~~tikz Breadth-first traversal processes nodes one level at a time
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node] (b) at (-1.7,-1.3) {4};
  \node[dsa node] (c) at (1.7,-1.3) {12};
  \node[dsa node] (d) at (-2.6,-2.6) {2};
  \node[dsa node] (e) at (-.8,-2.6) {6};
  \node[dsa node] (f) at (2.6,-2.6) {14};

  \foreach \x/\y in {a/b,a/c,b/d,b/e,c/f}{
    \draw[dsa edge] (\x)--(\y);
  }

  \foreach \v/\i in {a/1,b/2,c/3,d/4,e/5,f/6}{
    \node[dsa index,above right] at (\v.north east) {\i};
  }

  \node[dsa index,right] at (3.5,0) {Depth 0};
  \node[dsa index,right] at (3.5,-1.3) {Depth 1};
  \node[dsa index,right] at (3.5,-2.6) {Depth 2};
\end{tikzpicture}
~~~

The resulting traversal order is

$$
8,\ 4,\ 12,\ 2,\ 6,\ 14.
$$

The queue contains nodes that have been discovered but have not yet been visited. Since we only follow child references in a rooted tree, each node can be discovered through exactly one parent. We do not need to remember which nodes have already been discovered. Later, when we apply BFS to graphs, a node may be reachable through several different paths. We will need additional information to prevent repeated visits.

<!-- dsa-anchor: why-visiting-levels-is-useful -->

Suppose we want to find the nearest descendant of the root that satisfies a particular condition. A depth-first search might discover a matching node deep within one branch before examining a closer node in another branch. Breadth-first search examines nodes in increasing depth. If we stop at the first matching node, we are guaranteed to find a match at the smallest possible depth.

This property will become particularly useful when we study shortest paths in graphs. The queue contains discovered but not yet visited nodes. Since every node in a tree has only one parent, we do not need a separate visited set here. Graph traversal later will need a way to handle repeated connections.

## E. Comparing traversal costs

Let $n$ be the number of nodes, $h$ the height of the tree and $w$ the maximum number of nodes at any single depth.

<!-- dsa-anchor: time-complexity -->

### Time, space and tree shape

Every complete traversal visits all $n$ nodes. At each node, we perform a constant amount of work and examine at most two child references.

The total time complexity of each traversal is therefore

$$
\Theta(n).
$$

This remains true regardless of the shape of the tree. A balanced tree may allow a binary search tree lookup to eliminate entire subtrees, but a complete traversal cannot skip nodes.

<!-- dsa-anchor: space-complexity -->

Although the traversals perform the same amount of work, they remember different information while processing the tree. Recursive DFS remembers unfinished calls along the current path. Iterative DFS remembers pending nodes or traversal tasks using an explicit stack. Both require working memory proportional to the height of the tree. BFS remembers discovered nodes using a queue. Since the queue may contain nodes from two neighbouring levels, its size depends on the width of the tree.

~~~tikz Depth-first traversal remembers paths while breadth-first traversal remembers a frontier
\begin{tikzpicture}
  % Depth-first traversal
  \begin{scope}
    \node[dsa node,dsa highlight] (a1) at (0,0) {};
    \node[dsa node,dsa highlight] (b1) at (-1.2,-1.2) {};
    \node[dsa node] (c1) at (1.2,-1.2) {};
    \node[dsa node,dsa highlight] (d1) at (-1.8,-2.4) {};
    \node[dsa node] (e1) at (-.6,-2.4) {};
    \node[dsa node] (f1) at (.6,-2.4) {};
    \node[dsa node] (g1) at (1.8,-2.4) {};

    \foreach \x/\y in {a1/b1,a1/c1,b1/d1,b1/e1,c1/f1,c1/g1}{
      \draw[dsa edge] (\x)--(\y);
    }

    \node[dsa index] at (0,-3.2) {DFS: active recursive path};
  \end{scope}

  % Breadth-first traversal
  \begin{scope}[xshift=5.5cm]
    \node[dsa node] (a2) at (0,0) {};
    \node[dsa node] (b2) at (-1.2,-1.2) {};
    \node[dsa node] (c2) at (1.2,-1.2) {};
    \node[dsa node,dsa highlight] (d2) at (-1.8,-2.4) {};
    \node[dsa node,dsa highlight] (e2) at (-.6,-2.4) {};
    \node[dsa node,dsa highlight] (f2) at (.6,-2.4) {};
    \node[dsa node,dsa highlight] (g2) at (1.8,-2.4) {};

    \foreach \x/\y in {a2/b2,a2/c2,b2/d2,b2/e2,c2/f2,c2/g2}{
      \draw[dsa edge] (\x)--(\y);
    }

    \node[dsa index] at (0,-3.2) {BFS: waiting frontier};
  \end{scope}
\end{tikzpicture}
~~~

| Traversal | Working storage | Auxiliary space |
| --- | --- | --- |
| Recursive DFS | Call stack | $O(h+1)$ |
| Iterative DFS | Explicit stack | $O(h+1)$ |
| BFS | Queue | $O(w)$ |

For a nonempty tree, the recursive call stack contains at most $h+1$ active nonempty node calls, with an additional constant amount of space for the empty base case. The explicit DFS implementation stores only a constant number of pending tasks per depth. The BFS queue may contain nodes from two neighbouring levels. Since each level contains at most $w$ nodes, the queue contains at most $2w$ nodes.

<!-- dsa-anchor: how-tree-shape-affects-memory -->

Recall the comparison between complete binary trees and chains from the previous lesson.

| Tree shape | Height | Maximum width | Recursive DFS space | BFS space |
| --- | --- | --- | --- | --- |
| Complete | $\Theta(\log n)$ | $\Theta(n)$ | $\Theta(\log n)$ | $\Theta(n)$ |
| Chain | $n-1$ | $1$ | $\Theta(n)$ | $\Theta(1)$ |

A complete binary tree has a short height but may have a very wide final level. A chain has a large height but contains only one node at each depth.

DFS and BFS therefore have different memory requirements depending on the shape of the tree.

::: note Working memory and output
If we store every visited value in a result list, that list requires $\Theta(n)$ space. The auxiliary space bounds above describe the working memory used to perform the traversal, excluding the returned result.
:::

## F. Implementations

We can now translate the traversal algorithms into C++ and Python. Each recursive depth-first traversal follows the same structure. The difference is where we add the current node's value to the result. For iterative traversal, we use a stack for depth-first exploration and a queue for breadth-first exploration.

### C++17

Each node stores a value and two child pointers. A missing child is represented by `nullptr`.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
};

void preorder(Node* node, vector<int>& result) {
    if (node == nullptr) {
        return;
    }

    result.push_back(node->value);
    preorder(node->left, result);
    preorder(node->right, result);
}

void inorder(Node* node, vector<int>& result) {
    if (node == nullptr) {
        return;
    }

    inorder(node->left, result);
    result.push_back(node->value);
    inorder(node->right, result);
}

void postorder(Node* node, vector<int>& result) {
    if (node == nullptr) {
        return;
    }

    postorder(node->left, result);
    postorder(node->right, result);
    result.push_back(node->value);
}

vector<int> iterative_preorder(Node* root) {
    vector<int> result;
    stack<Node*> pending;

    if (root != nullptr) {
        pending.push(root);
    }

    while (!pending.empty()) {
        Node* node = pending.top();
        pending.pop();

        result.push_back(node->value);

        // Push right first so that left is processed first.
        if (node->right != nullptr) {
            pending.push(node->right);
        }

        if (node->left != nullptr) {
            pending.push(node->left);
        }
    }

    return result;
}

vector<int> bfs(Node* root) {
    vector<int> result;
    queue<Node*> pending;

    if (root != nullptr) {
        pending.push(root);
    }

    while (!pending.empty()) {
        Node* node = pending.front();
        pending.pop();

        result.push_back(node->value);

        if (node->left != nullptr) {
            pending.push(node->left);
        }

        if (node->right != nullptr) {
            pending.push(node->right);
        }
    }

    return result;
}
~~~

~~~cpp-test
int main() {
    Node a{2};
    Node b{6};
    Node c{14};
    Node d{4, &a, &b};
    Node e{12, nullptr, &c};
    Node root{8, &d, &e};

    vector<int> pre;
    vector<int> in;
    vector<int> post;

    preorder(&root, pre);
    inorder(&root, in);
    postorder(&root, post);

    assert((pre == vector<int>{8, 4, 2, 6, 12, 14}));
    assert((in == vector<int>{2, 4, 6, 8, 12, 14}));
    assert((post == vector<int>{2, 6, 4, 14, 12, 8}));

    assert(iterative_preorder(&root) == pre);
    assert((bfs(&root) == vector<int>{8, 4, 12, 2, 6, 14}));

    vector<int> empty;
    preorder(nullptr, empty);
    inorder(nullptr, empty);
    postorder(nullptr, empty);

    assert(empty.empty());
    assert(iterative_preorder(nullptr).empty());
    assert(bfs(nullptr).empty());
}
~~~

The recursive functions receive `result` by reference. Every recursive call therefore adds values to the same vector rather than creating a separate vector for each subtree.

The nodes in the test are created inside `main`. The traversal functions only read these nodes through pointers; they do not create or delete them.

### Python

Python represents missing children using `None`. We use a list as a stack and a `deque` as a queue.

~~~python
from collections import deque


class Node:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right


def preorder(node, result):
    if node is None:
        return

    result.append(node.value)
    preorder(node.left, result)
    preorder(node.right, result)


def inorder(node, result):
    if node is None:
        return

    inorder(node.left, result)
    result.append(node.value)
    inorder(node.right, result)


def postorder(node, result):
    if node is None:
        return

    postorder(node.left, result)
    postorder(node.right, result)
    result.append(node.value)


def iterative_preorder(root):
    result = []
    pending = []

    if root is not None:
        pending.append(root)

    while pending:
        node = pending.pop()
        result.append(node.value)

        # Push right first so that left is processed first.
        if node.right is not None:
            pending.append(node.right)

        if node.left is not None:
            pending.append(node.left)

    return result


def bfs(root):
    result = []
    pending = deque()

    if root is not None:
        pending.append(root)

    while pending:
        node = pending.popleft()
        result.append(node.value)

        if node.left is not None:
            pending.append(node.left)

        if node.right is not None:
            pending.append(node.right)

    return result
~~~

~~~python-test
a = Node(2)
b = Node(6)
c = Node(14)
d = Node(4, a, b)
e = Node(12, None, c)
root = Node(8, d, e)

pre = []
in_order = []
post = []

preorder(root, pre)
inorder(root, in_order)
postorder(root, post)

assert pre == [8, 4, 2, 6, 12, 14]
assert in_order == [2, 4, 6, 8, 12, 14]
assert post == [2, 6, 4, 14, 12, 8]

assert iterative_preorder(root) == pre
assert bfs(root) == [8, 4, 12, 2, 6, 14]

empty = []
preorder(None, empty)
inorder(None, empty)
postorder(None, empty)

assert empty == []
assert iterative_preorder(None) == []
assert bfs(None) == []
~~~

As in the C++ implementation, the recursive functions share a single result collection. Python lists are mutable, so changes made through `result.append` remain visible to the other recursive calls.

<!-- dsa-anchor: comparing-the-implementations -->

The three recursive traversals differ only in when they append the current node's value. The two iterative traversals also share a common pattern: remove a waiting node, visit it and add its children.

| Operation | Iterative DFS | BFS |
| --- | --- | --- |
| Working structure | Stack | Queue |
| Next node | Most recently added | Earliest added |
| Child insertion order | Right, then left | Left, then right |
| Exploration | Branch by branch | Level by level |

Very deep trees can exceed the available call stack. An iterative implementation avoids this recursion limit, although it still requires memory for its pending nodes.

Try the inorder operation in [VisuAlgo](https://visualgo.net/en/bst) to see the visits on a different tree.

In the next lesson, we will introduce an ordering rule that allows us to search for a particular key without visiting every node.

Later, [Graphs and graph searching](/DSA-Guide/Graphs/) will extend DFS and BFS to networks with cycles and multiple paths. We will use the same stack and queue patterns, with additional information to remember which nodes have already been discovered.