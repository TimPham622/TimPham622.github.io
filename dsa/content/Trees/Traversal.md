---
title: Tree traversal
order: 20
description: Derive recursive and iterative depth-first traversal and queue-based breadth-first traversal.
---

Tree traversal visits nodes in a chosen order.

## A. Choosing an order

Depth-first traversal follows branches; breadth-first traversal visits levels.

When we read a probability tree, we can follow one sequence of outcomes all the way to its end, then return to try another. Alternatively, we could look at all the first-stage possibilities before moving down to the second stage. We call these approaches depth-first and breadth-first respectively. We'll visit the same nodes with either method, but we'll see their information in a different order.

Reading a linked list has an obvious order: follow next until it is `NONE`. At a tree node we may have two branches. A traversal is a procedure that visits every node in a chosen order.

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

I'll keep using the same tree in these examples. Whenever I say we visit a node, I mean we perform the desired action once, such as adding its value to a result.

## B. Recursive depth-first search

Depth-first search (DFS) finishes exploring a branch before moving to the next branch. Apply the [recursive problem-solving method](/DSA-Guide/Recursion/Understanding-Recursion/): a subtree is itself a smaller tree, and a missing node is the base case. The earlier recursion lesson explains how calls return; here we choose when to visit each node.

~~~pseudocode
PROCEDURE traverse(p, order)
    IF p = NONE
        RETURN
    IF order = PREORDER
        VISIT p.value
    traverse(p.left, order)
    IF order = INORDER
        VISIT p.value
    traverse(p.right, order)
    IF order = POSTORDER
        VISIT p.value
~~~

Once we reach a missing connection, the base case stops us. Each call deals with its own node and leaves the two subtrees to smaller calls. All we're changing between these three traversal orders is the point at which we visit the current node.

| Order | Visit sequence at each node | Result |
| --- | --- | --- |
| Preorder | Node, left, right | 8, 4, 2, 6, 12, 14 |
| Inorder | Left, node, right | 2, 4, 6, 8, 12, 14 |
| Postorder | Left, right, node | 2, 6, 4, 14, 12, 8 |

::: example Inorder
At 8, postpone the visit and recurse left to 4. At 4, postpone again and go to 2. The left child of 2 is `NONE`, so visit 2, then return from its empty right child. Resume at 4, visit it and traverse 6. Only after finishing the entire left subtree do we visit 8.
:::

Inorder gives sorted values for a binary search tree, but not for every binary tree. Preorder can describe a tree before its descendants; postorder is useful when a parent needs results from its children first.

## C. Iterative depth-first search

Iterative depth-first search uses an explicit stack.

The [call stack](/DSA-Guide/Recursion/Call-Stack/) remembers unfinished recursive calls. We can represent that same work explicitly using a stack.

A convenient general method stores pairs (node, emit). A false emit flag means expand this node; a true flag means visit its value. Push actions in reverse of the order in which we want them to run, because a stack removes the most recently pushed item first.

~~~pseudocode
PROCEDURE iterative_dfs(root, order)
    s ← CREATE_STACK()
    s.PUSH((root, false))
    WHILE NOT s.EMPTY()
        (p, emit) ← s.POP()
        IF p = NONE
            CONTINUE
        IF emit
            VISIT p.value
        ELSE IF order = PREORDER
            s.PUSH((p.right, false))
            s.PUSH((p.left, false))
            s.PUSH((p, true))
        ELSE IF order = INORDER
            s.PUSH((p.right, false))
            s.PUSH((p, true))
            s.PUSH((p.left, false))
        ELSE
            s.PUSH((p, true))
            s.PUSH((p.right, false))
            s.PUSH((p.left, false))
~~~

For preorder, the visit action is pushed last and therefore runs first. The left expansion then runs before the right expansion. This is equivalent to the recursive order. The explicit flag lets us express all three orders with one pattern.

## D. Breadth-first search

Breadth-first search visits nodes level by level.

Suppose you want to find the nearest descendant in a family tree with a particular characteristic. The root's children are one edge away, grandchildren two edges away, and so on. Checking a great-grandchild before another child could return a more distant match. By visiting every level before the next, breadth-first search guarantees that the first matching level is the nearest one in edge count. This idea later extends to networks with cycles.

Breadth-first search (BFS) visits a tree level by level. Use a queue so the nodes discovered earliest are processed first.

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

The queue contains discovered but not yet visited nodes. Since every node in a tree has only one parent, we do not need a separate visited set here. Graph traversal later will need a way to handle repeated connections.

## E. Work and memory

Traversal time depends on node count; working space depends on the structure.

Let $n$ be the number of nodes, $h$ the height, and $w$ the maximum number of nodes on any level. Each traversal visits all $n$ nodes and examines at most two children per node. Its time is $\Theta(n)$ for a nonempty tree.

Recursive DFS keeps a chain of at most $h+1$ active node calls, plus a fixed amount for the empty case. Iterative DFS keeps a fixed number of pending actions per level. Both use $O(h+1)$ extra working space. BFS can hold parts of two neighbouring levels, so it needs at most $2w$ waiting nodes and uses $O(w)$ extra space. All may use $O(n)$ in the worst case, depending on the shape. The returned list of $n$ visited values is output space, separate from working memory.

## F. Implementations

These programs implement the three DFS orders recursively and iteratively and implement BFS. The example nodes in C++ live in main, so the traversal functions borrow pointers and never delete nodes. Python uses ordinary references.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Choose the visit order to suit the traversal.
struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
};

enum Order { PRE, IN, POST };

// Place the node visit before, between or after child visits.
void dfs(Node* node, Order order, std::vector<int>& result) {
    if (!node) {
        return;
    }
    if (order == PRE) {
        result.push_back(node->value);
    }
    dfs(node->left, order, result);
    if (order == IN) {
        result.push_back(node->value);
    }
    dfs(node->right, order, result);
    if (order == POST) {
        result.push_back(node->value);
    }
}

// Use an explicit stack to track pending traversal work.
std::vector<int> iterative(Node* root, Order order) {
    std::vector<int> result;
    std::stack<std::pair<Node*, bool>> pending_tasks;
    pending_tasks.push({root, false});
    while (!pending_tasks.empty()) {
        std::pair<Node*, bool> task = pending_tasks.top();
        pending_tasks.pop();
        Node* node = task.first;
        bool visit_now = task.second;
        if (!node) {
            continue;
        }
        if (visit_now) {
            result.push_back(node->value);
            continue;
        }
        if (order == PRE) {
            pending_tasks.push({node->right, false});
            pending_tasks.push({node->left, false});
            pending_tasks.push({node, true});
        } else if (order == IN) {
            pending_tasks.push({node->right, false});
            pending_tasks.push({node, true});
            pending_tasks.push({node->left, false});
        } else {
            pending_tasks.push({node, true});
            pending_tasks.push({node->right, false});
            pending_tasks.push({node->left, false});
        }
    }
    return result;
}

// Use a queue to visit one level at a time.
std::vector<int> bfs(Node* root) {
    std::vector<int> result;
    std::queue<Node*> pending_nodes;
    if (root) {
        pending_nodes.push(root);
    }
    while (!pending_nodes.empty()) {
        Node* node = pending_nodes.front();
        pending_nodes.pop();
        result.push_back(node->value);
        if (node->left) {
            pending_nodes.push(node->left);
        }
        if (node->right) {
            pending_nodes.push(node->right);
        }
    }
    return result;
}
~~~

~~~cpp-test
int main() {
    Node a{2}, b{6}, c{14}, d{4, &a, &b}, e{12, nullptr, &c}, root{8, &d, &e};
    std::vector<int> expected[] = {
        {8, 4, 2, 6, 12, 14}, {2, 4, 6, 8, 12, 14}, {2, 6, 4, 14, 12, 8}};
    for (Order order : {PRE, IN, POST}) {
        std::vector<int> result;
        dfs(&root, order, result);
        assert(result == expected[order] && iterative(&root, order) == result);
    }
    assert((bfs(&root) == std::vector<int>{8, 4, 12, 2, 6, 14}));
    assert(bfs(nullptr).empty() && iterative(nullptr, IN).empty());
}
~~~

### Python

~~~python
from collections import deque


# Choose the visit order to suit the traversal.
class Node:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right


# Place the node visit before, between or after child visits.
def dfs(root, order):
    result = []

    def walk(node):
        if node is None:
            return
        if order == "pre":
            result.append(node.value)
        walk(node.left)
        if order == "in":
            result.append(node.value)
        walk(node.right)
        if order == "post":
            result.append(node.value)

    walk(root)
    return result


# Use an explicit stack to track pending traversal work.
def iterative(root, order):
    result = []
    pending_tasks = [(root, False)]
    while pending_tasks:
        node, visit_now = pending_tasks.pop()
        if node is None:
            continue
        if visit_now:
            result.append(node.value)
        elif order == "pre":
            # Push in reverse order because the stack is LIFO.
            pending_tasks.append((node.right, False))
            pending_tasks.append((node.left, False))
            pending_tasks.append((node, True))
        elif order == "in":
            pending_tasks.append((node.right, False))
            pending_tasks.append((node, True))
            pending_tasks.append((node.left, False))
        else:
            pending_tasks.append((node, True))
            pending_tasks.append((node.right, False))
            pending_tasks.append((node.left, False))
    return result


# Use a queue to visit one level at a time.
def bfs(root):
    result = []
    pending_nodes = deque()
    if root is not None:
        pending_nodes.append(root)
    while pending_nodes:
        node = pending_nodes.popleft()
        result.append(node.value)
        if node.left is not None:
            pending_nodes.append(node.left)
        if node.right is not None:
            pending_nodes.append(node.right)
    return result
~~~

~~~python-test
root = Node(8, Node(4, Node(2), Node(6)), Node(12, None, Node(14)))
for order, expected in [
    ("pre", [8, 4, 2, 6, 12, 14]),
    ("in", [2, 4, 6, 8, 12, 14]),
    ("post", [2, 6, 4, 14, 12, 8]),
]:
    assert dfs(root, order) == iterative(root, order) == expected
assert bfs(root) == [8, 4, 12, 2, 6, 14]
assert bfs(None) == iterative(None, "in") == []
~~~

Very deep trees can exceed the language's recursion limit or available call stack. The iterative version avoids that recursion limit, but still needs enough memory for its explicit stack.

Try the inorder operation in [VisuAlgo](https://visualgo.net/en/bst) to see the visits on a different tree.

[Graphs](/DSA-Guide/Graphs/) revisits both DFS and BFS for networks with cycles and multiple routes. The extra visited state prevents returning to an already discovered node.
