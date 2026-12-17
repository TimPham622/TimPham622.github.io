---
title: Tree structure
order: 10
description: Understand rooted trees, binary trees, depth, height and shape.
---

Tree structure describes how nodes branch and how far apart they are.

## A. Branching from a node

A tree node can have several children.

Imagine looking through the folders on your computer. Inside a folder we might find several more folders, each containing others. With a linked list we could only follow the next entry, whereas here we have a choice of children.

~~~tikz Rooted folder tree
\begin{tikzpicture}
\node[dsa cell,minimum width=2cm] (a) at (0,0) {School};
\node[dsa cell,minimum width=1.7cm] (b) at (-2.4,-1.3) {Maths};
\node[dsa cell,minimum width=1.7cm] (c) at (0,-1.3) {English};
\node[dsa cell,minimum width=1.7cm] (d) at (2.4,-1.3) {Science};
\node[dsa cell,minimum width=1.5cm] (e) at (-3.4,-2.6) {Notes};
\node[dsa cell,minimum width=1.5cm] (f) at (-1.5,-2.6) {Tasks};
\foreach \x/\y in {a/b,a/c,a/d,b/e,b/f}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

This is an example of a rooted tree. Every node other than the root has exactly one parent. There is exactly one path from the root to each node. A real file system can also contain shortcuts or links that do not fit this simple tree model; the example represents the ordinary folder hierarchy only.

| Term | Meaning in the example |
| --- | --- |
| Root | School, the starting node |
| Edge | A connection between two nodes |
| Parent | Maths is the parent of Notes |
| Child | Notes is a child of Maths |
| Leaf | A node with no children, such as English |
| Subtree | A node and all its descendants, such as Maths with Notes and Tasks |

A tree of $n$ nodes has $n-1$ edges: each non-root node accounts for exactly one connection to its parent.

~~~context
{
  "title": "File manager trees",
  "paragraphs": [
    "When you expand a folder in a file manager, its subfolders appear below it. The program can follow the parent-child relationships to display a directory hierarchy, and can read through the descendants of a folder when searching for files.",
    "A folder may have more than two subfolders. This is an everyday use of a general rooted tree, before the more restricted binary trees introduced next."
  ],
  "image": "directory-tree",
  "caption": "The Konqueror file manager showing the directory hierarchy of a Unix system."
}
~~~

## B. Binary trees

A binary tree allows at most two children per node.

Think of a probability experiment where each stage has two possible outcomes, such as success or failure. We get two possible sequences after one stage, four after two and eight after three. That geometric growth gives us an idea of how a binary tree can hold many items without being particularly tall. A node doesn't need two children, but it can never have more than two.

~~~tikz Success-failure experiment creates up to twice as many nodes at each successive depth
\begin{tikzpicture}
\node[dsa node] (r) at (0,0) {};
\node[dsa node] (a) at (-1.6,-1.3) {S};
\node[dsa node] (b) at (1.6,-1.3) {F};
\foreach \x/\i/\p/\v in {-2.4/1/a/S,-.8/2/a/F,.8/3/b/S,2.4/4/b/F}{
\node[dsa node,dsa highlight] (n\i) at (\x,-2.6) {\v};
\draw[dsa edge] (\p)--(n\i);}
\draw[dsa edge] (r)--(a) (r)--(b);
\node[dsa index,right] at (3.2,0){1};
\node[dsa index,right] at (3.2,-1.3){2};
\node[dsa index,right] at (3.2,-2.6){4};
\end{tikzpicture}
~~~

A binary tree has at most two children per node, called left and right. A node may have neither child, only one child, or both. The left and right positions are distinct even if there is only one child.

~~~pseudocode
NODE
    value
    left ← NONE
    right ← NONE

root ← NEW NODE(8)
root.left ← NEW NODE(4)
root.right ← NEW NODE(12)
root.left.right ← NEW NODE(6)
~~~

~~~tikz A binary tree with a missing left child
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {8};
\node[dsa node] (b) at (-1.5,-1.2) {4};
\node[dsa node] (c) at (1.5,-1.2) {12};
\node[dsa node,dsa highlight] (d) at (-.7,-2.4) {6};
\foreach \x/\y in {a/b,a/c,b/d}{\draw[dsa arrow] (\x)--(\y);}
\node[dsa index] at (-2.1,-2.4) {NONE};
\end{tikzpicture}
~~~

Don't assume that just because we've drawn a binary tree, its values are sorted. This particular example follows the binary search tree rule, which we'll introduce later.

## C. Depth and height

We count edges rather than nodes when measuring a path. Depth is the number of edges from the root to a node. Height is the largest number of edges from a node down to a leaf.

| Node | Depth | Height |
| --- | --- | --- |
| 8 | 0 | 2 |
| 4 | 1 | 1 |
| 12 | 1 | 0 |
| 6 | 2 | 0 |

We define an empty subtree to have height -1, so a leaf has height 0. The whole tree's height is the root's height. Some problems count nodes instead of edges; for a nonempty tree, that count is one greater.

## D. Shape matters

A complete binary tree fills levels in order. The number of available positions doubles with each new level, like a geometric sequence. A chain, on the other hand, gains only one node at each depth. For the same number of nodes, these shapes give very different distances from the root. That is why the height of a tree matters more to a search than the total number of nodes alone.

~~~tikz A wide tree and a chain with the same number of nodes
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {4};
\node[dsa node] (b) at (-1,-1.1) {2};
\node[dsa node] (c) at (1,-1.1) {6};
\node[dsa node] (d) at (-1.6,-2.2) {1};
\node[dsa node] (e) at (-.4,-2.2) {3};
\foreach \x/\y in {a/b,a/c,b/d,b/e}{\draw[dsa edge] (\x)--(\y);}
\node[dsa index] at (0,-3) {Height 2};
\node[dsa node] (f) at (3,0) {1};
\node[dsa node] (g) at (3.7,-.85) {2};
\node[dsa node] (h) at (4.4,-1.7) {3};
\node[dsa node] (i) at (5.1,-2.55) {4};
\node[dsa node] (j) at (5.8,-3.4) {6};
\foreach \x/\y in {f/g,g/h,h/i,i/j}{\draw[dsa edge] (\x)--(\y);}
\node[dsa index] at (4.5,-4) {Height 4};
\end{tikzpicture}
~~~

Both trees have five nodes. The second is a chain. A procedure following a single path may take many more steps in the chain.

A perfect binary tree has all levels completely filled. A complete binary tree has all levels filled except possibly the last, which is filled from left to right. A full binary tree has either zero or two children at every node. These are different properties: an AVL tree need not be complete or perfect.

At depth 0 there is one node, at depth 1 at most two, and at depth $k$ at most $2^k$. A tree of height $h$ therefore has at most

$$
1+2+4+\cdots+2^h=2^{h+1}-1
$$

nodes. The geometric sum follows by multiplying it by two and subtracting the original sum. A complete tree has at least $2^h$ nodes, because reaching level $h$ requires every earlier level to be filled. Thus for a nonempty complete tree,

$$
2^h\le n<2^{h+1}
$$

and $h=\lfloor\log_2 n\rfloor$. The [Heaps chapter](/DSA-Guide/Heaps/) will use this shape to store a tree directly in an array.

In general, a tree with $n$ nodes can have height $n-1$. Binary branching alone does not guarantee logarithmic height.

The [next lesson](/DSA-Guide/Trees/Traversal/) develops methods for visiting nodes in a chosen order.

A tree is a connected graph without cycles. [Representing connections](/DSA-Guide/Representing-Connections/) introduces storage for general networks, including those that do not have a tree shape.
