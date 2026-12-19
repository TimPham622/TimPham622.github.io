---
title: Binary search trees
order: 30
description: Search, insert and delete distinct keys using the ordering of entire subtrees.
---

A binary search tree stores keys in left-to-right order.

## A. Finding a key

Search uses the ordering rule to discard one subtree.

Think of an inequality on a number line. If a chosen boundary is $b$, every number smaller than $b$ belongs on its left, and every greater number belongs on its right. A binary search tree makes that division repeatedly. At a node with key $b$, the ordering condition applies to the entire subtree, not just to its immediate children. A search for a smaller key can therefore ignore the whole right subtree.

~~~tikz A key splits a number line into two possible search regions
\begin{tikzpicture}
\draw[dsa arrow] (-3,0)--(3.5,0);
\draw[dsa edge,thick] (0,-.16)--(0,.16);
\node[dsa node,dsa highlight] (b) at (0,1.15){$b$};
\node[dsa cell] (l) at (-2.1,-.85){$x<b$};
\node[dsa cell] (r) at (2.1,-.85){$x>b$};
\draw[dsa arrow] (b)--(l);
\draw[dsa arrow] (b)--(r);
\node[below] at (0,0){$b$};
\end{tikzpicture}
~~~

We already have hash tables for finding particular keys. Here I'd also like to be able to read the keys in sorted order or find those between two bounds. We'll use a binary search tree (BST), where that ordering is part of the structure itself.

::: definition Search tree rule
For every node, all keys in its left subtree are smaller than its key, and all keys in its right subtree are larger. In this lesson we store distinct keys; inserting an existing key changes nothing.
:::

~~~tikz Search for 6 by following the path from 8 to 4 to 6
\begin{tikzpicture}
\node[dsa node,dsa highlight] (a) at (0,0) {8};
\node[dsa node,dsa highlight] (b) at (-2,-1.2) {4};
\node[dsa node] (c) at (2,-1.2) {12};
\node[dsa node] (d) at (-3,-2.4) {2};
\node[dsa node,dsa highlight] (e) at (-1,-2.4) {6};
\node[dsa node] (f) at (1,-2.4) {10};
\node[dsa node] (g) at (3,-2.4) {14};
\foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

Follow the search for 6 with me. We start by comparing it with 8. Everything in the right subtree is greater than 8, so we can forget about that subtree and go left to 4. This time 6 is larger, so we go right and find the matching node.

~~~pseudocode
FUNCTION search(p, x)
    WHILE p ≠ NONE
        IF x = p.key
            RETURN p
        IF x < p.key
            p ← p.left
        ELSE
            p ← p.right
    RETURN NONE
~~~

This resembles binary search on a sorted array, but the two subtrees are not necessarily equal in size. Search visits at most $h+1$ nodes for a tree of height $h$.

::: note Entire subtrees
Comparing each parent only with its immediate children is insufficient. For example, if 4 is the left child of 8 and 9 is the right child of 4, the local comparisons are correct but 9 is in the wrong subtree of 8.
:::

## B. Insertion

For insertion, we can begin exactly as we did for search. If the key isn't already there, we'll arrive at a missing child. That's where we connect a new leaf.

~~~pseudocode
FUNCTION insert(p, x)
    IF p = NONE
        RETURN NEW NODE(x)
    IF x < p.key
        p.left ← insert(p.left, x)
    ELSE IF x > p.key
        p.right ← insert(p.right, x)
    RETURN p
~~~

The result of each call is the root of that subtree after insertion. Assigning it back to the parent's child reference is essential: a missing child may now contain a node. Use root ← `insert(root, x)` for the entire tree.

::: example Insert 5
In the pictured tree, 5 is smaller than 8, larger than 4 and smaller than 6. It becomes the left child of 6. All three comparisons constrain where the new node may go.
:::

## C. Deletion

Deletion removes a key while preserving search-tree order.

Removing a boundary value must leave the lower and upper groups in order. If both groups exist, the smallest value in the upper group is the next possible boundary. Every remaining value on the left is still smaller, and every remaining value on the right is greater. That explains why the inorder successor is a valid replacement rather than an arbitrary descendant.

Find the node to remove. Its number of children determines what we must reconnect.

| Children | Replacement |
| --- | --- |
| `None` | `NONE` |
| One | Its only child |
| Two | Copy the smallest key in its right subtree, then remove that original key from the right subtree |

The smallest key in a subtree is found by following left references until there is no left child. This key is the next larger key after the deleted node, called its inorder successor.

~~~tikz Deleting 8 with two children: replace its key by 10, then remove the original 10
\begin{tikzpicture}
\node[dsa node,dsa highlight] (a) at (0,0) {8};
\node[dsa node] (b) at (-1.3,-1.2) {4};
\node[dsa node] (c) at (1.3,-1.2) {12};
\node[dsa node,dsa highlight] (d) at (.6,-2.4) {10};
\node[dsa node] (e) at (2,-2.4) {14};
\foreach \x/\y in {a/b,a/c,c/d,c/e}{\draw[dsa edge] (\x)--(\y);}
\draw[dsa arrow] (2.7,-.9)--(3.7,-.9);
\node[dsa node,dsa highlight] (f) at (5.5,0) {10};
\node[dsa node] (g) at (4.3,-1.2) {4};
\node[dsa node] (h) at (6.7,-1.2) {12};
\node[dsa node] (i) at (7.4,-2.4) {14};
\foreach \x/\y in {f/g,f/h,h/i}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

Why does the successor work? Every key on the left was smaller than 8, so it is also smaller than 10. Every other key on the right exceeds 10, because 10 was its smallest key. Removing the original 10 avoids a duplicate. It has no left child, so its deletion is a simpler case.

~~~pseudocode
FUNCTION minimum(p)
    WHILE p.left ≠ NONE
        p ← p.left
    RETURN p

FUNCTION erase(p, x)
    IF p = NONE
        RETURN NONE
    IF x < p.key
        p.left ← erase(p.left, x)
    ELSE IF x > p.key
        p.right ← erase(p.right, x)
    ELSE
        IF p.left = NONE
            RETURN p.right
        IF p.right = NONE
            RETURN p.left
        s ← minimum(p.right)
        p.key ← s.key
        p.right ← erase(p.right, s.key)
    RETURN p
~~~

Always assign root ← `erase(root, x)`. For example, removing a root with one child makes that child the new root. In an owning C++ implementation, release the removed node before returning its replacement. The pseudocode describes the reference changes; Python automatically manages unreachable objects.

## D. Efficiency

Search, insertion and deletion follow paths down the tree. Finding a successor during deletion continues down a path within the right subtree, so the total work is still proportional to the height, rather than the number of nodes in every subtree.

~~~tikz Sorted insertion creates a chain; median-first insertion can create a shorter tree
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {2};
\node[dsa node] (b) at (.8,-1) {4};
\node[dsa node] (c) at (1.6,-2) {6};
\node[dsa node] (d) at (2.4,-3) {8};
\foreach \x/\y in {a/b,b/c,c/d}{\draw[dsa edge] (\x)--(\y);}
\node[dsa index] at (1,-3.8) {Height 3};
\node[dsa node] (e) at (5,0) {6};
\node[dsa node] (f) at (4,-1) {4};
\node[dsa node] (g) at (6,-1) {8};
\node[dsa node] (h) at (3.4,-2) {2};
\foreach \x/\y in {e/f,e/g,f/h}{\draw[dsa edge] (\x)--(\y);}
\node[dsa index] at (5,-3) {Height 2};
\end{tikzpicture}
~~~

Inserting 2, 4, 6, 8 in order creates the chain on the left. Inserting 6, 4, 8, 2 creates the tree on the right. Both store the same keys.

| Operation | Time |
| --- | --- |
| Search, insert, erase | $O(h+1)$ |
| Minimum or maximum | $O(h+1)$ |
| Inorder traversal | $\Theta(n)$ for nonempty tree |

For a short tree with height proportional to $\log n$, updates and searches take $O(\log n)$ time. In a chain they may take $O(n)$. Recursive insertion and deletion use $O(h+1)$ working space. The stored nodes use $O(n)$ space. AVL trees will prevent the chain case.

Try insertion and deletion at [David Galles' BST visualiser](https://www.cs.usfca.edu/~galles/visualization/BST.html) or [VisuAlgo](https://visualgo.net/en/bst).

## E. Implementations

Both classes implement a set of distinct integer keys. The recursive update functions return the possibly changed subtree root. The C++ class owns its nodes, disables copying and releases its nodes on destruction. Deep unbalanced trees can exhaust the call stack; the AVL version reduces this risk by keeping paths short.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Maintain smaller keys on the left and larger keys on the right.
class BST {
    struct Node { int key; Node* left=nullptr; Node* right=nullptr; };
    Node* root=nullptr;
    // Follow search order to find the insertion position.
    static Node* add(Node* p,int x) {
        if (!p) return new Node{x};
        if (x<p->key) p->left=add(p->left,x);
        else if (x>p->key) p->right=add(p->right,x);
        return p;
    }
    // Replace a two-child node with its inorder successor.
    static Node* remove(Node* p,int x) {
        if (!p) return nullptr;
        if (x<p->key) p->left=remove(p->left,x);
        else if (x>p->key) p->right=remove(p->right,x);
        else {
            if (!p->left || !p->right) {
                Node* child=p->left ? p->left : p->right;
                delete p;
                return child;
            }
            Node* s=p->right;
            while (s->left) s=s->left;
            p->key=s->key;
            p->right=remove(p->right,p->key);
        }
        return p;
    }
    // Visit keys in sorted order using inorder traversal.
    static void collect(Node* p,std::vector<int>& out) {
        if (!p) return;
        collect(p->left,out); out.push_back(p->key); collect(p->right,out);
    }
    static void clear(Node* p) {
        if (!p) return;
        clear(p->left); clear(p->right); delete p;
    }
public:
    BST()=default;
    BST(const BST&)=delete;
    BST& operator=(const BST&)=delete;
    ~BST(){ clear(root); }
    void insert(int x){ root=add(root,x); }
    void erase(int x){ root=remove(root,x); }
    // Follow only the branch that can contain the key.
    bool contains(int x) const {
        Node* p=root;
        while(p){
            if(x==p->key) return true;
            p=x<p->key ? p->left : p->right;
        }
        return false;
    }
    std::vector<int> keys() const {
        std::vector<int> out; collect(root,out); return out;
    }
};
~~~

~~~cpp-test
int main(){
    BST t;
    for(int x:{8,4,12,2,6,10,14,6}) t.insert(x);
    assert(t.contains(6) && !t.contains(5));
    t.erase(2); t.erase(4); t.erase(8); t.erase(99);
    assert((t.keys()==std::vector<int>{6,10,12,14}));
    for(int x:{6,10,12,14}) t.erase(x);
    assert(t.keys().empty());
    t.insert(3); assert(t.contains(3));
}
~~~

### Python

~~~python
# Maintain smaller keys on the left and larger keys on the right.
class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None

class BST:
    def __init__(self):
        self.root = None

    def insert(self, x):
        # Follow search order to find the insertion position.
        def add(p):
            if p is None:
                return Node(x)
            if x < p.key:
                p.left = add(p.left)
            elif x > p.key:
                p.right = add(p.right)
            return p
        self.root = add(self.root)

    def erase(self, x):
        # Replace a two-child node with its inorder successor.
        def remove(p, key):
            if p is None:
                return None
            if key < p.key:
                p.left = remove(p.left, key)
            elif key > p.key:
                p.right = remove(p.right, key)
            else:
                if p.left is None:
                    return p.right
                if p.right is None:
                    return p.left
                s = p.right
                while s.left is not None:
                    s = s.left
                p.key = s.key
                p.right = remove(p.right, s.key)
            return p
        self.root = remove(self.root, x)

    # Follow only the branch that can contain the key.
    def contains(self, x):
        p = self.root
        while p is not None:
            if x == p.key:
                return True
            if x < p.key:
                p = p.left
            else:
                p = p.right
        return False

    def keys(self):
        out = []
        # Visit keys in sorted order using inorder traversal.
        def walk(p):
            if p is not None:
                walk(p.left)
                out.append(p.key)
                walk(p.right)
        walk(self.root)
        return out
~~~

~~~python-test

t = BST()
for x in [8,4,12,2,6,10,14,6]:
    t.insert(x)
assert t.contains(6) and not t.contains(5)
for x in [2,4,8,99]:
    t.erase(x)
assert t.keys() == [6,10,12,14]
for x in [6,10,12,14]:
    t.erase(x)
assert t.keys() == []
t.insert(3)
assert t.contains(3)
~~~
