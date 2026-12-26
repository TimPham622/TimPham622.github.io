---
title: Tree structure
order: 10
description: Understand rooted trees, binary trees, depth, height and shape.
---

In a linked list, nodes form a sequence. In a tree, nodes form a hierarchy, where a node can lead to several other nodes. We will examine how these relationships are represented, how we measure distances within a tree, and how its shape affects the efficiency of algorithms.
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

The School folder acts as the starting point of the hierarchy. We call this node the root. Every other node has exactly one parent, and there is exactly one path from the root to each node. Following the branches from a node allows us to reach its descendants.

| Term | Meaning | Example |
| --- | --- | --- |
| Root | The starting node of a rooted tree | School |
| Edge | A connection between two nodes | School to Maths |
| Parent | The node immediately above another node | Maths is the parent of Notes |
| Child | A node immediately below another node | Notes is a child of Maths |
| Sibling | A node with the same parent | Notes and Tasks |
| Ancestor | A node encountered on the path towards the root | School is an ancestor of Notes |
| Descendant | A node reachable by following child relationships | Notes is a descendant of School |
| Leaf | A node with no children | English |
| Subtree | A node together with all its descendants | Maths, Notes and Tasks |

A subtree is itself a tree. This property will become particularly useful when we apply recursion to trees.

<!-- dsa-anchor: counting-edges -->

Every node except the root has exactly one parent. We can therefore associate each non-root node with the edge connecting it to its parent. For a tree containing $n$ nodes, there are $n-1$ non-root nodes. Hence,

$$
\text{Number of edges}=n-1.
$$

Adding a new child to a tree introduces one new node and one new edge.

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

A general rooted tree allows a node to have any number of children. A binary tree restricts each node to at most two children. These children occupy two distinct positions, called the left child and the right child.

~~~tikz Possible child arrangements in a binary tree
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {};
  \node[dsa index] at (0,-2) {No children};

  \node[dsa node] (b) at (2.8,0) {};
  \node[dsa node] (bl) at (2.1,-1.2) {};
  \draw[dsa edge] (b)--(bl);
  \node[dsa index] at (2.8,-2) {Left only};

  \node[dsa node] (c) at (5.6,0) {};
  \node[dsa node] (cr) at (6.3,-1.2) {};
  \draw[dsa edge] (c)--(cr);
  \node[dsa index] at (5.6,-2) {Right only};

  \node[dsa node] (d) at (8.4,0) {};
  \node[dsa node] (dl) at (7.7,-1.2) {};
  \node[dsa node] (dr) at (9.1,-1.2) {};
  \draw[dsa edge] (d)--(dl) (d)--(dr);
  \node[dsa index] at (8.4,-2) {Both children};
\end{tikzpicture}
~~~

A node with only a left child is structurally different from a node with only a right child. The positions of the children are part of the tree's structure.

<!-- dsa-anchor: representing-a-binary-tree -->

Recall that a singly linked list node stores a value and a reference to the next node. A binary tree node extends this idea by storing two references instead of one.

If a child does not exist, its reference is `NONE`.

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

The root reference gives us access to the entire tree. From the root, we can follow child references to reach any other node. The definition of a binary tree places restrictions on the positions of its children, not on their stored values. A binary search tree introduces an additional ordering rule, which we will examine in a later lesson.

## C. Depth and height

We can measure distances within a tree by counting the edges along a path.

Two measurements are particularly useful:

- **Depth:** the number of edges from the root to a node.
- **Height:** the largest number of edges from a node down to one of its descendant leaves.

Depth measures how far a node is from the root, while height measures how far the tree extends below that node.

~~~tikz Node 4 has depth 1 and height 1, while the root has height 2
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {8};
  \node[dsa node,dsa highlight] (b) at (-1.5,-1.3) {4};
  \node[dsa node] (c) at (1.5,-1.3) {12};
  \node[dsa node] (d) at (-.7,-2.6) {6};

  \draw[dsa edge] (a)--(b) (a)--(c) (b)--(d);

  \draw[dsa arrow] (-2.8,0)--(-2.8,-1.3);
  \node[left,font=\small] at (-2.8,-.65) {Depth of 4};

  \draw[dsa arrow] (-2.8,-1.3)--(-2.8,-2.6);
  \node[left,font=\small] at (-2.8,-1.95) {Height of 4};

  \node[dsa index,right] at (2.4,0) {Depth 0};
  \node[dsa index,right] at (2.4,-1.3) {Depth 1};
  \node[dsa index,right] at (2.4,-2.6) {Depth 2};
\end{tikzpicture}
~~~

| Node | Depth | Height |
| --- | --- | --- |
| 8 | 0 | 2 |
| 4 | 1 | 1 |
| 12 | 1 | 0 |
| 6 | 2 | 0 |

The root always has depth 0, and every leaf has height 0. The height of the entire tree is the height of its root.

<!-- dsa-anchor: height-and-subtrees -->

We define an empty subtree to have height $-1$. This gives us a consistent way to express the height of a binary tree using the heights of its two subtrees.

For a nonempty node $v$,

$$
h(v)=1+\max(h(v.left),h(v.right)).
$$

The height is one more than the height of its taller subtree.

For a leaf, both subtrees are empty, giving

$$
h(v)=1+\max(-1,-1)=0.
$$

This relationship suggests a recursive algorithm: find the heights of the two subtrees and use them to determine the height of the current node. We will develop this idea in the next lesson.

::: note Counting edges or nodes
Some problems define height using the number of nodes along a path rather than the number of edges. For a nonempty tree, the node-based height is one greater than the edge-based height. Throughout this chapter, we use the edge-based definition unless stated otherwise.
:::

## D. Shape matters

<!-- dsa-anchor: comparing-tree-shapes -->

### Tree shapes

Knowing the number of nodes in a tree does not tell us how those nodes are arranged.

Consider two binary trees containing the same number of nodes. One spreads its nodes across several branches, while the other places every node along a single path.

~~~tikz A branching tree and a chain with the same number of nodes
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {4};
  \node[dsa node] (b) at (-1,-1.1) {2};
  \node[dsa node] (c) at (1,-1.1) {6};
  \node[dsa node] (d) at (-1.6,-2.2) {1};
  \node[dsa node] (e) at (-.4,-2.2) {3};

  \foreach \x/\y in {a/b,a/c,b/d,b/e}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index] at (0,-3) {Height 2};

  \node[dsa node] (f) at (3,0) {1};
  \node[dsa node] (g) at (3.7,-.85) {2};
  \node[dsa node] (h) at (4.4,-1.7) {3};
  \node[dsa node] (i) at (5.1,-2.55) {4};
  \node[dsa node] (j) at (5.8,-3.4) {6};

  \foreach \x/\y in {f/g,g/h,h/i,i/j}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index] at (4.5,-4) {Height 4};
\end{tikzpicture}
~~~

Both trees contain five nodes, but the first has height 2 while the second has height 4. An algorithm that follows a single path from the root may therefore take more steps in the second tree, even though both trees contain the same number of nodes. In the extreme case, every non-leaf node has only one child. The resulting tree behaves structurally like a linked list. A binary tree containing $n$ nodes can therefore have height as large as $n-1$.

Binary branching alone does not guarantee efficient searching. The arrangement of the nodes also matters.

<!-- dsa-anchor: full-complete-and-perfect-binary-trees -->

We use several terms to describe particular arrangements of binary tree nodes.

| Shape | Property |
| --- | --- |
| Full | Every node has either zero or two children |
| Complete | Every level except possibly the last is filled, and the last level is filled from left to right |
| Perfect | Every level is completely filled |

~~~tikz Examples of full, complete and perfect binary trees
\begin{tikzpicture}
  % Full but not complete
  \begin{scope}
    \node[dsa node] (a1) at (0,0) {};
    \node[dsa node] (b1) at (-.9,-1.2) {};
    \node[dsa node] (c1) at (.9,-1.2) {};
    \node[dsa node] (d1) at (.3,-2.4) {};
    \node[dsa node] (e1) at (1.5,-2.4) {};

    \foreach \x/\y in {a1/b1,a1/c1,c1/d1,c1/e1}{
      \draw[dsa edge] (\x)--(\y);
    }

    \node[dsa index] at (0,-3.2) {Full};
  \end{scope}

  % Complete but not full
  \begin{scope}[xshift=4.5cm]
    \node[dsa node] (a2) at (0,0) {};
    \node[dsa node] (b2) at (-.9,-1.2) {};
    \node[dsa node] (c2) at (.9,-1.2) {};
    \node[dsa node] (d2) at (-1.5,-2.4) {};

    \foreach \x/\y in {a2/b2,a2/c2,b2/d2}{
      \draw[dsa edge] (\x)--(\y);
    }

    \node[dsa index] at (0,-3.2) {Complete};
  \end{scope}

  % Perfect
  \begin{scope}[xshift=9cm]
    \node[dsa node] (a3) at (0,0) {};
    \node[dsa node] (b3) at (-1.2,-1.2) {};
    \node[dsa node] (c3) at (1.2,-1.2) {};
    \node[dsa node] (d3) at (-1.8,-2.4) {};
    \node[dsa node] (e3) at (-.6,-2.4) {};
    \node[dsa node] (f3) at (.6,-2.4) {};
    \node[dsa node] (g3) at (1.8,-2.4) {};

    \foreach \x/\y in {a3/b3,a3/c3,b3/d3,b3/e3,c3/f3,c3/g3}{
      \draw[dsa edge] (\x)--(\y);
    }

    \node[dsa index] at (0,-3.2) {Perfect};
  \end{scope}
\end{tikzpicture}
~~~

These properties describe different aspects of a tree's shape. A full tree restricts the number of children each node has. A complete tree restricts where nodes may appear. A perfect tree fills every available position. Every perfect binary tree is both full and complete, but a full or complete binary tree need not be perfect. The [Heaps chapter](/DSA-Guide/Heaps/) will make use of complete binary trees because their shape allows us to represent them directly in an array.

<!-- dsa-anchor: how-many-nodes-can-a-binary-tree-contain -->

### Node counts and height

Consider a probability experiment in which each stage has two possible outcomes, such as success or failure. After one stage, there are two possible outcome sequences. After two stages, there are four. After three stages, there are eight. Each additional stage doubles the number of possible sequences.

~~~tikz A success-failure experiment doubles the number of possible sequences at each stage
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {};
  \node[dsa node] (a) at (-1.6,-1.3) {S};
  \node[dsa node] (b) at (1.6,-1.3) {F};

  \foreach \x/\i/\p/\v in {
    -2.4/1/a/S,
    -.8/2/a/F,
    .8/3/b/S,
    2.4/4/b/F
  }{
    \node[dsa node,dsa highlight] (n\i) at (\x,-2.6) {\v};
    \draw[dsa edge] (\p)--(n\i);
  }

  \draw[dsa edge] (r)--(a) (r)--(b);

  \node[dsa index,right] at (3.2,0) {1 node};
  \node[dsa index,right] at (3.2,-1.3) {2 nodes};
  \node[dsa index,right] at (3.2,-2.6) {4 nodes};
\end{tikzpicture}
~~~

The same pattern describes the maximum number of nodes at each depth of a binary tree.

| Depth | Maximum number of nodes |
| --- | ---: |
| 0 | 1 |
| 1 | 2 |
| 2 | 4 |
| 3 | 8 |
| $k$ | $2^k$ |

Each node can have at most two children, so the number of nodes at the next depth can be at most twice the number at the current depth.

A perfect binary tree reaches this maximum at every depth. If its height is $h$, its total number of nodes is

$$
n=1+2+4+\cdots+2^h.
$$

This is a geometric series. We can find its sum by letting

$$
S=1+2+4+\cdots+2^h.
$$

Multiplying by two gives

$$
2S=2+4+8+\cdots+2^{h+1}.
$$

Subtracting the original sum causes all the intermediate terms to cancel:

$$
2S-S=2^{h+1}-1.
$$

Therefore,

$$
S=2^{h+1}-1.
$$

A perfect binary tree of height $h$ contains exactly $2^{h+1}-1$ nodes.

Any other binary tree of the same height contains at most this many nodes. Hence, for any nonempty binary tree,

$$
n\le 2^{h+1}-1.
$$

<!-- dsa-anchor: relating-height-to-the-number-of-nodes -->

So far, we have considered how many nodes a binary tree can contain for a given height. We can also ask the reverse question: how tall must a tree be to contain a given number of nodes?

For a complete binary tree of height $h$, every level before the last must be filled. The last level contains at least one node.

~~~tikz The minimum and maximum number of nodes in a complete binary tree of height 2
\begin{tikzpicture}
  % Minimum number of nodes
  \begin{scope}
    \node[dsa node] (a1) at (0,0) {};
    \node[dsa node] (b1) at (-1.2,-1.2) {};
    \node[dsa node] (c1) at (1.2,-1.2) {};
    \node[dsa node,dsa highlight] (d1) at (-1.8,-2.4) {};

    \foreach \x/\y in {a1/b1,a1/c1,b1/d1}{
      \draw[dsa edge] (\x)--(\y);
    }

    \node[dsa index] at (0,-3.2) {Minimum: 4 nodes};
  \end{scope}

  % Maximum number of nodes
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

    \node[dsa index] at (0,-3.2) {Maximum: 7 nodes};
  \end{scope}
\end{tikzpicture}
~~~

For a complete binary tree of height 2, the first two levels must contain three nodes altogether. The final level contains between one and four nodes. The tree therefore contains between four and seven nodes. We can generalise this relationship to any height $h$.

The levels before the last contain $2^h-1$ nodes. Since the last level must contain at least one node, the minimum is

$$
n_{\min}=(2^h-1)+1=2^h.
$$

The maximum occurs when the last level is also completely filled:

$$
n_{\max}=2^{h+1}-1.
$$

Combining these bounds gives

$$
2^h\le n\le 2^{h+1}-1.
$$

Equivalently,

$$
2^h\le n<2^{h+1}.
$$

Taking the base-2 logarithm gives

$$
h\le\log_2 n<h+1.
$$

Since height is an integer, it must equal the integer part of $\log_2 n$:

$$
h=\lfloor\log_2 n\rfloor.
$$

The height of a nonempty complete binary tree therefore grows logarithmically with the number of nodes. Compare this with a tree that forms a chain.

| Number of nodes | Complete tree height | Chain height |
| ---: | ---: | ---: |
| 7 | 2 | 6 |
| 15 | 3 | 14 |
| 31 | 4 | 30 |
| 63 | 5 | 62 |
| 127 | 6 | 126 |

Each time we approximately double the number of nodes in a complete binary tree, its height increases by only one. In a chain, the height grows directly with the number of nodes.

::: note Height and efficiency
An algorithm that performs a constant amount of work at each node along a single root-to-leaf path has a worst-case cost of $O(h+1)$. For a complete binary tree, this gives $O(\log n)$ time. For a chain, it gives $O(n)$ time. This does not mean every operation on a complete binary tree takes logarithmic time. An algorithm that must visit every node still requires $O(n)$ time, regardless of the tree's height.
:::

This distinction explains why maintaining a short tree will become important when we study binary search trees. AVL trees and red-black trees do not require a complete or perfect shape, but they maintain conditions that guarantee logarithmic height. A tree is a particular type of graph: a connected graph without cycles. Later, [Representing connections](/DSA-Guide/Representing-Connections/) will introduce structures that allow more general relationships between nodes. The [next lesson](/DSA-Guide/Trees/Traversal/) develops algorithms for visiting nodes in a chosen order, using recursion, stacks and queues.