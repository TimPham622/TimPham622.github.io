---
title: Binary search trees
order: 30
description: Search, insert and delete distinct keys using the ordering of entire subtrees.
---

If we arrange the keys according to an ordering rule, we can search for a particular key without visiting every node. A binary search tree (BST) maintains this ordering as keys are inserted and removed. It also allows us to retrieve keys in sorted order using inorder traversal.

## A. Finding a key

<!-- dsa-anchor: the-binary-search-tree-rule -->

### BST ordering and search

A binary tree restricts the number and positions of a node's children. A binary search tree introduces an additional restriction on the keys stored in those nodes.

::: definition Binary search tree
For every node with key $k$:

- Every key in its left subtree is smaller than $k$.
- Every key in its right subtree is greater than $k$.

In this lesson, we store distinct keys. Inserting a key that already exists leaves the tree unchanged.
:::

~~~tikz The root separates smaller keys from larger keys
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {8};
  \node[dsa node] (b) at (-2,-1.2) {4};
  \node[dsa node] (c) at (2,-1.2) {12};
  \node[dsa node] (d) at (-3,-2.4) {2};
  \node[dsa node] (e) at (-1,-2.4) {6};
  \node[dsa node] (f) at (1,-2.4) {10};
  \node[dsa node] (g) at (3,-2.4) {14};

  \foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index] at (-2,-3.2) {All keys smaller than 8};
  \node[dsa index] at (2,-3.2) {All keys greater than 8};
\end{tikzpicture}
~~~

The ordering rule applies to entire subtrees, not just immediate children.

Consider the following tree.

~~~tikz The local comparisons are correct but 9 violates the ordering rule of 8
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node] (b) at (-1.5,-1.2) {4};
  \node[dsa node,dsa highlight] (c) at (-.7,-2.4) {9};

  \draw[dsa edge] (a)--(b) (b)--(c);

  \node[dsa index,right] at (0,-2.4) {$9>8$};
\end{tikzpicture}
~~~

Although 9 is greater than its parent 4, it belongs to the left subtree of 8. Every key in that subtree must be smaller than 8. This is therefore not a valid binary search tree.

<!-- dsa-anchor: searching-for-a-key -->

Suppose we want to find the key 6 in the original tree. At each node, the ordering rule tells us which subtree could contain the required key.

~~~tikz Search for 6 by following the path from 8 to 4 to 6
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {8};
  \node[dsa node,dsa highlight] (b) at (-2,-1.2) {4};
  \node[dsa node] (c) at (2,-1.2) {12};
  \node[dsa node] (d) at (-3,-2.4) {2};
  \node[dsa node,dsa highlight] (e) at (-1,-2.4) {6};
  \node[dsa node] (f) at (1,-2.4) {10};
  \node[dsa node] (g) at (3,-2.4) {14};

  \foreach \x/\y in {a/c,b/d,c/f,c/g}{
    \draw[dsa edge] (\x)--(\y);
  }

  \draw[dsa arrow,thick] (a)--(b);
  \draw[dsa arrow,thick] (b)--(e);
\end{tikzpicture}
~~~

| Current key | Comparison | Decision |
| --- | --- | --- |
| 8 | $6<8$ | Follow the left child |
| 4 | $6>4$ | Follow the right child |
| 6 | $6=6$ | Key found |

If we reach a missing child, there are no remaining nodes that could contain the key.

~~~pseudocode
FUNCTION search(node, x)
    WHILE node ≠ NONE
        IF x = node.key
            RETURN node

        IF x < node.key
            node ← node.left
        ELSE
            node ← node.right

    RETURN NONE
~~~

This resembles binary search on a sorted array. Each comparison allows us to eliminate part of the remaining collection. However, unlike binary search on an array, the two remaining subtrees are not necessarily equal in size. The efficiency of the search depends on the height of the tree.

### Retrieving keys in sorted order

Recall that inorder traversal processes the left subtree, the current node and then the right subtree. Since every key in the left subtree is smaller than the current key and every key in the right subtree is larger, inorder traversal of a binary search tree produces its keys in sorted order.

For our example tree, the result is

$$
2,\ 4,\ 6,\ 8,\ 10,\ 12,\ 14.
$$

This is a property of binary search trees rather than binary trees in general.

## B. Insertion

To insert a new key, we first need to find a position where it satisfies the binary search tree rule. We begin in the same way as searching for a key. If the key does not already exist, the search eventually reaches a missing child. We can insert a new leaf at that position.

<!-- dsa-anchor: finding-the-insertion-position -->

Suppose we insert 5 into our example tree.

| Current key | Comparison | Decision |
| --- | --- | --- |
| 8 | $5<8$ | Follow the left child |
| 4 | $5>4$ | Follow the right child |
| 6 | $5<6$ | Follow the left child |

The left child of 6 is missing, so we insert the new node there.

~~~tikz Inserting 5 as the left child of 6
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node] (b) at (-2,-1.2) {4};
  \node[dsa node] (c) at (2,-1.2) {12};
  \node[dsa node] (d) at (-3,-2.4) {2};
  \node[dsa node] (e) at (-1,-2.4) {6};
  \node[dsa node] (f) at (1,-2.4) {10};
  \node[dsa node] (g) at (3,-2.4) {14};
  \node[dsa node,dsa highlight] (h) at (-1.6,-3.6) {5};

  \foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g}{
    \draw[dsa edge] (\x)--(\y);
  }

  \draw[dsa arrow,thick] (e)--(h);
\end{tikzpicture}
~~~

Every comparison along the search path places a restriction on where the new key can belong. In this example, the new key must be greater than 4 and smaller than 6. These conditions also place it correctly within the left subtree of 8.

<!-- dsa-anchor: recursive-insertion -->

We can treat insertion into a subtree as a smaller version of insertion into the entire tree. If the subtree is empty, we create a new node and return it. Otherwise, we recursively insert the key into the appropriate subtree.

~~~pseudocode
FUNCTION insert(node, x)
    IF node = NONE
        RETURN NEW NODE(x)

    IF x < node.key
        node.left ← insert(node.left, x)
    ELSE IF x > node.key
        node.right ← insert(node.right, x)

    RETURN node
~~~

Each call returns the root of the subtree after insertion. Consider the call that inserts 5 into the missing left subtree of 6.

~~~pseudocode
node.left ← insert(node.left, 5)
~~~

The recursive call receives `NONE`, creates a new node containing 5 and returns its reference. Assigning that reference to `node.left` connects the new node to the tree. The remaining recursive calls return their existing subtree roots. We use the same idea when inserting into the entire tree.

~~~pseudocode
root ← insert(root, x)
~~~

If the tree was empty, the returned node becomes its root. If the key already exists, neither recursive branch is taken, and the existing tree remains unchanged.

## C. Deletion

Deleting a key is more complicated than inserting one because the node we remove may have descendants that must remain in the tree. We first search for the required key using the binary search tree rule. Once we find it, the number of children determines how we reconnect the remaining nodes.

### Case 1: Removing a leaf

A leaf has no children. We can remove it by replacing its parent's reference with `NONE`.

~~~tikz Removing the leaf containing 2
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {4};
  \node[dsa node,dsa highlight] (b) at (-1,-1.2) {2};
  \node[dsa node] (c) at (1,-1.2) {6};

  \draw[dsa edge] (a)--(b) (a)--(c);

  \draw[dsa arrow] (1.8,-.6)--(3,-.6);

  \node[dsa node] (d) at (4.5,0) {4};
  \node[dsa node] (e) at (5.5,-1.2) {6};

  \draw[dsa edge] (d)--(e);

  \node[dsa index] at (3.5,-1.2) {NONE};
\end{tikzpicture}
~~~

No other nodes need to move, so the ordering of the remaining keys is unchanged.

### Case 2: Removing a node with one child

If a node has one child, we replace the node with its child. The child's entire subtree remains connected.

~~~tikz Removing 4 by reconnecting its child 6
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node,dsa highlight] (b) at (-1,-1.2) {4};
  \node[dsa node] (c) at (-.3,-2.4) {6};

  \draw[dsa edge] (a)--(b) (b)--(c);

  \draw[dsa arrow] (1,-1.2)--(2.5,-1.2);

  \node[dsa node] (d) at (4,0) {8};
  \node[dsa node,dsa highlight] (e) at (3,-1.2) {6};

  \draw[dsa edge] (d)--(e);
\end{tikzpicture}
~~~

Every key in the child's subtree already satisfied the ordering restrictions imposed by the removed node's ancestors. Reconnecting that subtree therefore preserves the binary search tree rule. The same operation works when removing the root of a tree with one child. The child simply becomes the new root.

<!-- dsa-anchor: case-3-removing-a-node-with-two-children -->

### Removing a node with two children

When a node has two children, we cannot replace it with just one child without losing the connection to the other subtree. Instead, we can replace its key with another key that preserves the ordering rule.

Inorder traversal of a binary search tree produces its keys in sorted order.

Consider the following keys:

$$
4,\ 8,\ 10,\ 12,\ 14.
$$

If we remove 8, the next larger key is 10. We call this key the inorder successor. The inorder successor of a node with two children is the smallest key in its right subtree.

<!-- dsa-anchor: finding-the-inorder-successor -->

To find the smallest key in a subtree, we repeatedly follow left child references until there is no left child.

~~~pseudocode
FUNCTION minimum(node)
    WHILE node.left ≠ NONE
        node ← node.left

    RETURN node
~~~

This function assumes that the subtree is nonempty. To delete a node with two children, we perform the following steps:

1. Find the smallest key in its right subtree.
2. Copy that key into the node being removed.
3. Remove the original occurrence of the successor from the right subtree.

~~~tikz Replace 8 with its inorder successor 10
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {8};
  \node[dsa node] (b) at (-1.3,-1.2) {4};
  \node[dsa node] (c) at (1.3,-1.2) {12};
  \node[dsa node,dsa highlight] (d) at (.6,-2.4) {10};
  \node[dsa node] (e) at (2,-2.4) {14};

  \foreach \x/\y in {a/b,a/c,c/d,c/e}{
    \draw[dsa edge] (\x)--(\y);
  }

  \draw[dsa arrow] (2.7,-.9)--(3.7,-.9);

  \node[dsa node,dsa highlight] (f) at (5.5,0) {10};
  \node[dsa node] (g) at (4.3,-1.2) {4};
  \node[dsa node] (h) at (6.7,-1.2) {12};
  \node[dsa node] (i) at (7.4,-2.4) {14};

  \foreach \x/\y in {f/g,f/h,h/i}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

Why does this preserve the ordering rule?

- Every key in the left subtree was smaller than 8, so it is also smaller than 10.
- Since 10 was the smallest key in the right subtree, every other key in that subtree is greater than 10.

We must remove the original occurrence of 10 to avoid storing a duplicate. The successor cannot have a left child. If it did, that child would contain a smaller key, contradicting our choice of successor. The successor therefore has either zero children or one right child. Removing it reduces to one of the simpler cases we have already examined.

<!-- dsa-anchor: combining-the-deletion-cases -->

| Number of children | Action |
| --- | --- |
| Zero | Return `NONE` |
| One | Return the only child |
| Two | Copy the inorder successor and remove its original occurrence |

Notice that the first two cases can be combined.

If the left child is missing, return the right child. This also handles a leaf because its right child is `NONE`. Similarly, if the right child is missing, return the left child.

~~~pseudocode
FUNCTION erase(node, x)
    IF node = NONE
        RETURN NONE

    IF x < node.key
        node.left ← erase(node.left, x)

    ELSE IF x > node.key
        node.right ← erase(node.right, x)

    ELSE
        IF node.left = NONE
            RETURN node.right

        IF node.right = NONE
            RETURN node.left

        successor ← minimum(node.right)
        node.key ← successor.key
        node.right ← erase(node.right, successor.key)

    RETURN node
~~~

As with insertion, each recursive call returns the root of the subtree after the operation. The returned root may be the original node, a replacement child or `NONE`. We must therefore assign the returned reference when deleting from the entire tree.

~~~pseudocode
root ← erase(root, x)
~~~

If the key does not exist, the search reaches a missing child and the tree remains unchanged.

::: note Alternative replacement
We could also use the inorder predecessor, which is the largest key in the left subtree. Both choices preserve the binary search tree rule. We will consistently use the inorder successor in our implementations.
:::

## D. Efficiency

<!-- dsa-anchor: the-effect-of-tree-height -->

### Height and complexity

A binary search tree's shape depends on the order in which its keys are inserted.

~~~tikz Different insertion orders produce different tree heights
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {2};
  \node[dsa node] (b) at (.8,-1) {4};
  \node[dsa node] (c) at (1.6,-2) {6};
  \node[dsa node] (d) at (2.4,-3) {8};

  \foreach \x/\y in {a/b,b/c,c/d}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index] at (1,-3.8) {Height 3};

  \node[dsa node] (e) at (5,0) {6};
  \node[dsa node] (f) at (4,-1) {4};
  \node[dsa node] (g) at (6,-1) {8};
  \node[dsa node] (h) at (3.4,-2) {2};

  \foreach \x/\y in {e/f,e/g,f/h}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index] at (5,-3) {Height 2};
\end{tikzpicture}
~~~

Inserting the keys in the order `2, 4, 6, 8` produces the tree on the left. Each new key is larger than every existing key, so each insertion extends the rightmost branch.

Inserting the same keys in the order `6, 4, 8, 2` produces the shorter tree on the right. Both trees satisfy the binary search tree rule. However, they have different heights and therefore different search costs.

<!-- dsa-anchor: time-complexity -->

Let $n$ be the number of nodes and $h$ be the height of a nonempty tree.

Searching follows a single path from the root. Such a path contains at most $h+1$ nodes. Insertion follows the same type of path before connecting a new node. Deletion may also need to find the inorder successor. This continues down a path within the right subtree, so the total work remains proportional to the height.

| Operation | Time complexity |
| --- | --- |
| Search | $O(h+1)$ |
| Insertion | $O(h+1)$ |
| Deletion | $O(h+1)$ |
| Minimum or maximum | $O(h+1)$ |
| Inorder traversal | $\Theta(n)$ |

If the tree has logarithmic height, searching, insertion and deletion take at most logarithmic time. If the tree forms a chain, these operations may require linear time.

| Tree shape | Height | Worst-case search time |
| --- | --- | --- |
| Logarithmic-height tree | $\Theta(\log n)$ | $\Theta(\log n)$ |
| Chain | $n-1$ | $\Theta(n)$ |

An ordinary binary search tree does not guarantee logarithmic height.

<!-- dsa-anchor: space-complexity -->

Each node stores a key and two child references. A tree containing $n$ nodes therefore requires $\Theta(n)$ storage. Our iterative search and minimum functions use constant auxiliary space. Recursive insertion and deletion use the call stack to remember the nodes along the current path.

| Operation | Auxiliary space |
| --- | --- |
| Iterative search | $O(1)$ |
| Iterative minimum or maximum | $O(1)$ |
| Recursive insertion | $O(h+1)$ |
| Recursive deletion | $O(h+1)$ |
| Recursive inorder traversal | $O(h+1)$ |

These bounds exclude the stored nodes and any result collection returned by a traversal.

### Maintaining a short tree

The ordering rule tells us where keys belong, but it does not prevent the tree from becoming tall. Even a tree that begins with logarithmic height may become unbalanced after a sequence of insertions and deletions.

In the next lesson, we will study AVL trees, which introduce an additional condition that maintains logarithmic height as the tree changes.

Try different insertion and deletion sequences using [VisuAlgo](https://visualgo.net/en/bst) or [David Galles' BST visualiser](https://www.cs.usfca.edu/~galles/visualization/BST.html).

## E. Implementations

We represent a binary search tree using the same node structure introduced in the Tree structure lesson. The root reference gives us access to the entire tree. An empty tree is represented by a missing root. Our insertion and deletion functions return the root of the modified subtree. We assign this reference back to the appropriate child or to the root of the entire tree.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
};

Node* search(Node* node, int x) {
    while (node != nullptr) {
        if (x == node->key) {
            return node;
        }

        if (x < node->key) {
            node = node->left;
        } else {
            node = node->right;
        }
    }

    return nullptr;
}

Node* insert(Node* node, int x) {
    if (node == nullptr) {
        return new Node{x};
    }

    if (x < node->key) {
        node->left = insert(node->left, x);
    } else if (x > node->key) {
        node->right = insert(node->right, x);
    }

    return node;
}

Node* minimum(Node* node) {
    while (node->left != nullptr) {
        node = node->left;
    }

    return node;
}

Node* erase(Node* node, int x) {
    if (node == nullptr) {
        return nullptr;
    }

    if (x < node->key) {
        node->left = erase(node->left, x);

    } else if (x > node->key) {
        node->right = erase(node->right, x);

    } else {
        if (node->left == nullptr) {
            Node* child = node->right;
            delete node;
            return child;
        }

        if (node->right == nullptr) {
            Node* child = node->left;
            delete node;
            return child;
        }

        Node* successor = minimum(node->right);
        node->key = successor->key;
        node->right = erase(node->right, successor->key);
    }

    return node;
}

void inorder(Node* node, vector<int>& result) {
    if (node == nullptr) {
        return;
    }

    inorder(node->left, result);
    result.push_back(node->key);
    inorder(node->right, result);
}

void clear(Node* node) {
    if (node == nullptr) {
        return;
    }

    clear(node->left);
    clear(node->right);
    delete node;
}
~~~

~~~cpp-test
int main() {
    Node* root = nullptr;

    // Insert the keys.
    for (int x : {8, 4, 12, 2, 6, 10, 14}) {
        root = insert(root, x);
    }

    assert(search(root, 6) != nullptr);
    assert(search(root, 5) == nullptr);
    assert(minimum(root)->key == 2);

    vector<int> result;
    inorder(root, result);
    assert((result == vector<int>{2, 4, 6, 8, 10, 12, 14}));

    // Inserting a duplicate does not change the tree.
    root = insert(root, 6);

    result.clear();
    inorder(root, result);
    assert((result == vector<int>{2, 4, 6, 8, 10, 12, 14}));

    // Case 1: Remove a leaf.
    root = erase(root, 2);

    assert(search(root, 2) == nullptr);
    assert(root->left->left == nullptr);

    // Case 2: Remove a node with one child.
    root = erase(root, 4);

    assert(search(root, 4) == nullptr);
    assert(root->left->key == 6);

    // Case 3: Remove a node with two children.
    root = erase(root, 8);

    assert(search(root, 8) == nullptr);
    assert(root->key == 10);

    result.clear();
    inorder(root, result);
    assert((result == vector<int>{6, 10, 12, 14}));

    // Removing a missing key leaves the tree unchanged.
    root = erase(root, 99);

    result.clear();
    inorder(root, result);
    assert((result == vector<int>{6, 10, 12, 14}));

    // Remove every remaining key.
    for (int x : {6, 10, 12, 14}) {
        root = erase(root, x);
    }

    assert(root == nullptr);
    assert(search(root, 6) == nullptr);

    // Insert into an empty tree again.
    root = insert(root, 3);
    assert(root->key == 3);

    clear(root);
    root = nullptr;
}
~~~

The functions follow the same structure as the pseudocode. Since C++ requires us to release dynamically allocated nodes, deletion saves the replacement child before releasing the removed node.

For example,

~~~pseudocode
child ← node.right
DELETE node
RETURN child
~~~

Saving the reference first allows us to reconnect the remaining subtree without accessing the deleted node.

The `clear` function releases the entire tree when we no longer need it. It uses postorder traversal so that both children are released before their parent.

### Python

Python uses ordinary object references and represents missing children with `None`.

The algorithms remain the same, but we do not need to release removed nodes manually.

~~~python
class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def search(node, x):
    while node is not None:
        if x == node.key:
            return node

        if x < node.key:
            node = node.left
        else:
            node = node.right

    return None


def insert(node, x):
    if node is None:
        return Node(x)

    if x < node.key:
        node.left = insert(node.left, x)
    elif x > node.key:
        node.right = insert(node.right, x)

    return node


def minimum(node):
    while node.left is not None:
        node = node.left

    return node


def erase(node, x):
    if node is None:
        return None

    if x < node.key:
        node.left = erase(node.left, x)

    elif x > node.key:
        node.right = erase(node.right, x)

    else:
        if node.left is None:
            return node.right

        if node.right is None:
            return node.left

        successor = minimum(node.right)
        node.key = successor.key
        node.right = erase(node.right, successor.key)

    return node


def inorder(node, result):
    if node is None:
        return

    inorder(node.left, result)
    result.append(node.key)
    inorder(node.right, result)
~~~

~~~python-test
root = None

# Insert the keys.
for x in [8, 4, 12, 2, 6, 10, 14]:
    root = insert(root, x)

assert search(root, 6) is not None
assert search(root, 5) is None
assert minimum(root).key == 2

result = []
inorder(root, result)
assert result == [2, 4, 6, 8, 10, 12, 14]

# Inserting a duplicate does not change the tree.
root = insert(root, 6)

result = []
inorder(root, result)
assert result == [2, 4, 6, 8, 10, 12, 14]

# Case 1: Remove a leaf.
root = erase(root, 2)

assert search(root, 2) is None
assert root.left.left is None

# Case 2: Remove a node with one child.
root = erase(root, 4)

assert search(root, 4) is None
assert root.left.key == 6

# Case 3: Remove a node with two children.
root = erase(root, 8)

assert search(root, 8) is None
assert root.key == 10

result = []
inorder(root, result)
assert result == [6, 10, 12, 14]

# Removing a missing key leaves the tree unchanged.
root = erase(root, 99)

result = []
inorder(root, result)
assert result == [6, 10, 12, 14]

# Remove every remaining key.
for x in [6, 10, 12, 14]:
    root = erase(root, x)

assert root is None
assert search(root, 6) is None

# Insert into an empty tree again.
root = insert(root, 3)
assert root.key == 3
~~~

Notice that the C++ and Python implementations have almost identical control flow.

The main difference is how the languages manage memory. In Python, a removed node can be reclaimed automatically when it is no longer referenced.

### Updating the root reference

Both implementations use the same pattern when modifying a tree.

~~~pseudocode
root ← insert(root, x)
root ← erase(root, x)
~~~

The returned reference represents the root after the operation. This is particularly important when inserting into an empty tree or deleting a root that has fewer than two children.

In the next lesson, we will use the same pattern when performing rotations, which can change the root of a subtree even when none of its nodes are removed.