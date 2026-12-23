---
title: Trees and binary search trees
group: Data structures
order: 8
description: Learn tree structure, traversal, binary search trees and AVL balancing.
---

In the previous chapter, we used hash tables to retrieve information associated with particular keys. However, hash tables do not generally maintain keys in sorted order. Operations such as finding the smallest key, finding the next larger key or retrieving keys within a range require a different approach.

Additionally, a linked list connects nodes in a sequence. Instead of having each node lead to the next one, we can allow a node to lead to several other nodes, forming a branching structure called a tree.

A tree is a connected structure without cycles. In this chapter, we focus on rooted trees, where one node acts as the starting point and the remaining nodes are organised into branches below it.

A binary search tree arranges keys according to their relative order. Smaller keys belong in the left subtree and larger keys belong in the right subtree. This allows us to eliminate entire branches when searching for a key.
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

Suppose we want to find the key 10 in the tree above. Since 10 is greater than 8, we follow the right branch. Since 10 is smaller than 12, we then follow the left branch and find the required key. This resembles binary search on a sorted array. Each comparison allows us to rule out part of the remaining collection. Unlike a sorted array, however, a binary search tree can insert and remove keys by changing links between nodes.

The efficiency of these operations depends on the height of the tree. A poorly arranged tree can behave much like a linked list, while a balanced search tree supports efficient searching, insertion and deletion. We will first examine how trees are structured and traversed, then develop binary search trees and explore how AVL and red-black trees maintain balance.

| Data structure | How information is organised | Main advantage |
| --- | --- | --- |
| Sorted array | Consecutive positions in sorted order | Binary search and direct indexing |
| Linked list | Nodes connected in a sequence | Local insertion and deletion |
| Hash table | Keys mapped to storage positions | Expected constant-time key lookup |
| Balanced binary search tree | Nodes arranged in ordered branches | Efficient key lookup and ordered operations |

Throughout this chapter, we will build on [recursion](/DSA-Guide/Recursion/), linked nodes, stacks and queues, and algorithm analysis.

When we reach Heaps in the next chapter, we will see how a different ordering rule allows binary trees to support priority-based operations.

For interactive practice, try [VisuAlgo's binary search tree and AVL tree demonstrations](https://visualgo.net/en/bst).