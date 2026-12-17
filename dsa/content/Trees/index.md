---
title: Trees and binary search trees
group: Data structures
order: 8
description: Learn tree structure, traversal, binary search trees and AVL balancing.
---

A tree connects nodes in a branching hierarchy.

A probability tree helps us follow several possible outcomes of an experiment. Instead of writing one long list of possibilities, we draw a branch for each choice and attach the next choices to that branch. A computer tree organises information in much the same shape. The links need not represent probabilities; they might represent folders, ranges of keys or parts of a calculation. The useful feature is that a large problem can be separated into smaller branches.

So far we've used linked lists, where each node takes us to the next one. Now we'll let a node lead to several other nodes. Once we arrange the collection into branches, choosing a branch can rule out a large part of the collection.

A **tree** is a connected structure without cycles. In this chapter we use rooted trees: we choose one node as the starting point and organise the other nodes below it. Binary search trees use this structure to maintain a collection of keys in sorted order.

~~~tikz A binary search tree with seven nodes
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {8};
\node[dsa node] (b) at (-2,-1.2) {4};
\node[dsa node] (c) at (2,-1.2) {12};
\node[dsa node] (d) at (-3,-2.4) {2};
\node[dsa node] (e) at (-1,-2.4) {6};
\node[dsa node] (f) at (1,-2.4) {10};
\node[dsa node] (g) at (3,-2.4) {14};
\foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

| Lesson | Purpose |
| --- | --- |
| [Tree structure](/DSA-Guide/Trees/Structure/) | Nodes, branches, depth, height and binary tree shapes |
| [Tree traversal](/DSA-Guide/Trees/Traversal/) | Visit every node using recursion, stacks and queues |
| [Binary search trees](/DSA-Guide/Trees/Binary-Search-Trees/) | Search, insert and delete keys |
| [AVL trees](/DSA-Guide/Trees/AVL-Trees/) | Keep a search tree short using rotations |
| [Red-black trees](/DSA-Guide/Trees/Red-Black-Trees/) | Balance with colours, insert and delete, compare with AVL trees |
| [Applications](/DSA-Guide/Trees/Applications/) | Ordered sets, range queries and five worked problems |

We'll draw on [recursion](/DSA-Guide/Recursion/), [linked nodes](/DSA-Guide/Node-Based-Data-Structures/), [stacks and queues](/DSA-Guide/Stacks-and-Queues/) and [algorithm analysis](/DSA-Guide/Algorithm-Analysis/) as we go. When we reach [Heaps](/DSA-Guide/Heaps/) in the next chapter, we'll arrange a binary tree according to a different rule.

For interactive practice, try [VisuAlgo's BST demonstration](https://visualgo.net/en/bst) and [AVL demonstration](https://visualgo.net/en/avl). The static diagrams here explain the reasoning; the external tools let you experiment with different keys and operation sequences.
