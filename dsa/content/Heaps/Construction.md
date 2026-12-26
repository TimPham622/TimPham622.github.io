---
title: Constructing a binary heap
order: 10
description: Represent binary heaps in arrays, repair the heap property using sift down and derive linear-time bottom-up construction.
---

We have seen that a heap maintains an extreme value without keeping every element sorted. We will now develop an array representation that supports this behaviour and an algorithm that converts an arbitrary array into a heap.

## A. Comparing representations

Return to the task scheduler from the chapter introduction. The seven tasks have the following priorities.

~~~heap
{"values":[4,10,3,5,1,8,2],"arrayOnly":true,"highlight":[1],"caption":"Seven tasks stored in an unordered array."}
~~~

<!-- dsa-anchor: an-unordered-array -->

We can append a new priority without maintaining any ordering. However, finding the largest priority requires examining the entire array. Once we find it, we can replace it with the last element and shorten the array. Since the array is unordered, we do not need to shift the remaining elements. The expensive part is finding the largest value.

<!-- dsa-anchor: a-sorted-array -->

Alternatively, we could keep the priorities sorted in ascending order.

~~~heap
{"values":[1,2,3,4,5,8,10],"arrayOnly":true,"highlight":[6],"caption":"The largest priority is available at the end of a sorted array."}
~~~

Inspecting or removing the largest value now takes constant time. However, inserting a new priority may require shifting many elements.

For example, inserting 6 requires making room between 5 and 8.

~~~heap
{"values":[1,2,3,4,5,6,8,10],"arrayOnly":true,"highlight":[5,6,7],"caption":"Inserting 6 requires moving 8 and 10."}
~~~

Binary search can locate the insertion position in logarithmic time, but it does not eliminate the cost of shifting elements.

<!-- dsa-anchor: a-binary-heap -->

A heap uses a weaker ordering rule that avoids maintaining a fully sorted sequence.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0],"caption":"The same priorities arranged as a max-heap."}
~~~

The largest value remains immediately accessible. As we will see in the Priority queues lesson, adding or removing a value requires repairing only a path through the tree.

| Representation | Inspect largest | Insert | Remove largest |
| --- | --- | --- | --- |
| Unordered dynamic array | $\Theta(n)$ | $O(1)$ amortised | $\Theta(n)$ |
| Sorted dynamic array | $\Theta(1)$ | $O(n)$ | $\Theta(1)$ |
| Binary max-heap | $\Theta(1)$ | $O(\log(n+1))$ | $O(\log(n+1))$ |

The sorted array is arranged in ascending order. Heap insertion and array removal costs exclude any occasional array resizing. The heap is particularly useful when insertions and removals are both frequent. To understand how it achieves these costs, we first need to examine its shape and ordering rule.

## B. The heap property

A binary heap has two independent requirements: a shape requirement and an ordering requirement.

<!-- dsa-anchor: the-shape-requirement -->

### Shape and ordering requirements

A binary heap must be a complete binary tree. Every level of a complete binary tree is full except possibly the last, which fills from left to right.

~~~heap
{"values":[10,5,8,4,1,3],"highlight":[5],"caption":"A complete binary tree with a partially filled final level."}
~~~

From the [Tree structure lesson](/DSA-Guide/Trees/Structure/#d-shape-matters), we know that a non-empty complete binary tree containing $n$ nodes has height

$$
h=\lfloor\log_2 n\rfloor.
$$

This shape gives us two useful properties:

- Every root-to-leaf path has logarithmic length.
- The tree can be stored in an array without gaps.

We will use both properties when developing heap algorithms.

<!-- dsa-anchor: the-ordering-requirement -->

::: definition Binary max-heap
A binary max-heap is a complete binary tree in which every parent is greater than or equal to each of its children.
:::

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0],"caption":"A complete binary tree satisfying the max-heap property."}
~~~

The ordering requirement applies to every parent-child connection. It does not require the left child to be smaller than the right child, or the keys in one subtree to be smaller than those in another.

<!-- dsa-anchor: why-the-root-is-a-maximum -->

### Why the root matters

Consider the path from the root to the node containing 3.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0,2,5],"caption":"Every step away from the root preserves or decreases the value."}
~~~

The heap property gives us

$$
10\ge 8\ge 3.
$$

The same reasoning applies to every path starting at the root.

More generally, for any node $v$, consider its path from the root:

$$
v_0,v_1,\ldots,v_k=v.
$$

The max-heap property guarantees

$$
v_0.value\ge v_1.value\ge\cdots\ge v_k.value.
$$

Therefore, the root's value is at least as large as the value of every other node. The maximum is available without performing a search.

<!-- dsa-anchor: a-maximum-root-is-not-sufficient -->

::: example Heap check
Consider these two complete binary trees.

~~~heap
{"values":[10,5,8,4,1,3,2],"caption":"Tree A."}
~~~

~~~heap
{"values":[10,5,8,9,1,3,2],"highlight":[1,3],"caption":"Tree B."}
~~~

Are both trees valid max-heaps?

Solution

Tree $A$ is a valid max-heap. Tree $B$ is not. Although its root contains the largest value, the parent 5 is smaller than its child 9. The heap property must hold throughout the entire tree.
:::

<!-- dsa-anchor: min-heaps -->

### Min-heaps and binary search trees

::: definition Binary min-heap
A binary min-heap is a complete binary tree in which every parent is less than or equal to each of its children.
:::

~~~heap
{"values":[1,4,2,10,5,8,3],"highlight":[0],"caption":"A min-heap stores a minimum at the root."}
~~~

The same path argument shows that the root of a min-heap contains a minimum. We will develop our construction algorithms using max-heaps. Reversing the comparisons produces the corresponding min-heap algorithms. Duplicate values are allowed in both types of heap.

<!-- dsa-anchor: heaps-and-binary-search-trees -->

| Property | Binary search tree | Binary heap |
| --- | --- | --- |
| Shape | May vary | Complete |
| Ordering | Between a node and its subtrees | Between a parent and its children |
| Duplicate keys | Depends on implementation | Allowed |
| Root value | Not necessarily an extreme | Minimum or maximum |
| Arbitrary key search | $O(h+1)$ | $O(n)$ worst case |

A heap trades the ability to perform efficient arbitrary key searches for a simpler ordering rule and direct access to an extreme value.

## C. Storing the tree in an array

In the Trees chapter, we represented binary trees using nodes containing left and right child references. A complete binary tree allows a simpler representation. Breadth-first traversal visits nodes level by level, from left to right. If we store the nodes of a complete binary tree in this order, their positions form a continuous sequence with no gaps.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[1,3,4],"caption":"Level-order numbering gives the array representation of a complete binary tree."}
~~~

The array is the tree's representation. We do not need to allocate a separate tree alongside it. Because the shape is fixed by the number of elements, the position of a node determines the positions of its children. Consider the nodes at index 1 and index 2. Their children occupy positions 3 and 4, then positions 5 and 6. Each new parent accounts for two more child positions.

Write the child positions in a table:

| Parent index | Left child index | Right child index |
| --- | --- | --- |
| 0 | 1 | 2 |
| 1 | 3 | 4 |
| 2 | 5 | 6 |
| 3 | 7 | 8 |

The left column starts at 1 and increases by 2 for every new parent. The right child is always one position after the left child. These formulas identify potential children; the child actually exists only if its index is inside the array.

There are $i$ parent positions before index $i$, and each accounts for two child positions. Since index 0 is reserved for the root, the first child position for parent $i$ is $2i+1$. The next position is $2i+2$.

::: rule Zero-based indexing
$$
\begin{aligned}
\operatorname{left}(i)&=2i+1\\
\operatorname{right}(i)&=2i+2\\
\operatorname{parent}(i)&=\left\lfloor\frac{i-1}{2}\right\rfloor,\quad i>0.
\end{aligned}
$$

A child exists only when its index is less than the array length $n$. The root has no parent.
:::

To see where the parent formula comes from, solve the two child equations for $i$. If a child index is $j$, the parent is either $(j-1)/2$ or $(j-2)/2$. Taking the floor of $(j-1)/2$ gives the correct integer in both cases.

The floor symbol $\lfloor x\rfloor$ means round down to the nearest integer. For left children, $j=2i+1$, so $(j-1)/2=i$ exactly. For right children, $j=2i+2$, so $(j-1)/2=i+\frac12$. Rounding that down also gives $i$. This lets us use a single formula for either type of child.

::: example Parent and child indices
In a heap of seven elements, find the children of index 2 and the parent of index 4.

Solution

$$
\begin{aligned}
\operatorname{left}(2)&=2(2)+1=5\\
\operatorname{right}(2)&=2(2)+2=6\\
\operatorname{parent}(4)&=\lfloor(4-1)/2\rfloor=1.
\end{aligned}
$$

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[2,5,6],"caption":"Indices 5 and 6 are the children of index 2."}
~~~
:::

For a max-heap the ordering can now be expressed directly in terms of the array $A$:

$$
A_{\lfloor(i-1)/2\rfloor}\geq A_i,\qquad 1\leq i<n.
$$

There is no need to store the tree separately. The array positions tell us where to find the children.

<!-- dsa-anchor: changing-the-size-of-the-tree -->

Appending a value to the array creates the next available position in the complete binary tree.

~~~heap
{"values":[10,5,8,4,1,3],"caption":"A complete binary tree containing six values."}
~~~

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[6],"caption":"Appending a value fills the next available tree position."}
~~~

Similarly, removing the last array element removes the rightmost node on the deepest level. Both operations preserve completeness. However, appending a value does not necessarily preserve the heap ordering rule. This distinction will be important when we implement priority queue operations.

<!-- dsa-anchor: expressing-the-heap-property-in-an-array -->

Every non-root node has a parent at index

$$
\left\lfloor\frac{i-1}{2}\right\rfloor.
$$

The max-heap property can therefore be expressed directly using array indices:

$$
A_{\lfloor(i-1)/2\rfloor}\ge A_i,
\qquad 1\le i<n.
$$

A min-heap reverses this inequality. Checking the heap property requires only the array and its length. No child references are needed.

## D. Repairing a heap: sift down

<!-- dsa-anchor: the-problem -->

### Sift down

Suppose both child subtrees of a node are valid max-heaps, but the node itself violates the heap property.

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[0,1,2],"caption":"Both child subtrees are heaps, but their parent is too small."}
~~~

We want to repair the entire subtree without rebuilding either of its child subtrees. The operation that performs this repair is called sift down. Which child should we swap with 4? If we choose 8, the new root is still smaller than 10. Choosing the larger child, 10, establishes the correct ordering at the root.

~~~heap
{"values":[10,4,8,5,1,3,2],"highlight":[1,3],"caption":"After swapping 4 and 10. The violation has moved down one level."}
~~~

The swap may create a new violation below. Here 4 is smaller than 5, so we swap them as well.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[3],"caption":"The entire tree now satisfies the max-heap property."}
~~~

This operation is called sift down (sometimes called down-heap or heapify at a node).

::: rule Sift down
Compare the current node with its existing children. If neither child is larger, stop. Otherwise swap with the larger child, move to that child's old position and repeat.

The child subtrees must already be heaps before the operation begins.
:::

<!-- dsa-anchor: the-algorithm -->

At each step, identify the larger existing child. If the current value is at least as large as that child, the heap property is satisfied and the repair is complete. Otherwise, swap the two values and continue from the child's position.

~~~pseudocode
PROCEDURE sift_down(A, i)
    n ← LENGTH(A)

    WHILE 2 × i + 1 < n
        child ← 2 × i + 1
        right ← child + 1

        IF right < n AND A[right] > A[child]
            child ← right

        IF A[i] ≥ A[child]
            RETURN

        SWAP A[i], A[child]
        i ← child
~~~

The loop condition guarantees that a left child exists. A right child may not exist, so we check its index before reading its value.

<!-- dsa-anchor: why-sift-down-works -->

### Correctness and complexity

Before each iteration, both child subtrees of the current node are valid heaps.

When we promote the larger child:

- Its value is at least as large as the other child's value.
- Its value is larger than the displaced parent's value.

The ordering at the original parent position is therefore repaired.

The displaced value may violate the heap property at its new position, but the remaining subtrees are unchanged. We continue repairing this single path until the displaced value reaches a valid position or a leaf.

::: note
Sift down does not repair an arbitrary unordered subtree. It assumes that both child subtrees already satisfy the heap property.
:::

<!-- dsa-anchor: counting-the-work -->

Each iteration performs a constant number of comparisons and at most one swap. After a swap, the current position moves one level deeper into the tree. If the subtree has height $t$, sift down requires at most $t$ downward moves. Its running time is therefore $O(t+1)$.

Since a complete binary tree has logarithmic height, the worst-case running time for a single sift-down operation is

$$
O(\log(n+1)).
$$

The iterative algorithm uses $O(1)$ auxiliary space.

## E. Bottom-up heap construction

Sift down can repair a subtree when both of its child subtrees are already heaps. An arbitrary array does not necessarily satisfy this requirement. Calling sift down on the root alone is therefore insufficient.

<!-- dsa-anchor: starting-with-the-smallest-subtrees -->

### Starting at the last parent

Every leaf is already a valid heap because it has no children. This gives us a starting point. We can repair the internal nodes from the bottom upwards, ensuring that both child subtrees are heaps before repairing their parent. This is similar to computing subtree heights using postorder traversal. However, the array representation lets us process the nodes in reverse index order without using recursion.

<!-- dsa-anchor: finding-the-last-parent -->

A node at index $i$ has a left child at index

$$
2i+1.
$$

It is therefore an internal node precisely when

$$
2i+1<n.
$$

Since the indices are integers,

$$
2i\le n-2.
$$

For $n\ge 2$, the largest possible parent index is

$$
\left\lfloor\frac{n}{2}\right\rfloor-1.
$$

All positions from $\lfloor n/2\rfloor$ onwards are leaves.

~~~heap
{"values":[4,10,3,5,1,8,2],"highlight":[0,1,2],"caption":"The first three positions are internal nodes."}
~~~

~~~heap
{"values":[4,10,3,5,1,8,2],"highlight":[3,4,5,6],"caption":"The remaining positions are leaves and require no repair."}
~~~

We can therefore begin at the last parent and work backwards through the array.

<!-- dsa-anchor: constructing-a-heap-step-by-step -->

### Constructing a heap

::: example Bottom-up construction
Build a max-heap from the original task priorities:

~~~heap
{"values":[4,10,3,5,1,8,2],"caption":"The initial array does not satisfy the max-heap property."}
~~~

Solution

There are seven elements, so the last parent is at index

$$
\left\lfloor\frac{7}{2}\right\rfloor-1=2.
$$

We will sift down indices 2, 1 and 0, in that order.

**Step 1: Repair the subtree rooted at index 2.**

~~~heap
{"values":[4,10,3,5,1,8,2],"highlight":[2,5,6],"caption":"Compare the value 3 with its children, 8 and 2."}
~~~

The larger child is 8. Since 3 is smaller than 8, swap them.

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[2,5],"caption":"The subtree rooted at index 2 now satisfies the heap property."}
~~~

The displaced value has reached a leaf, so no further repair is needed.

**Step 2: Repair the subtree rooted at index 1.**

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[1,3,4],"caption":"Compare the value 10 with its children, 5 and 1."}
~~~

The value 10 is already larger than both children. No swap is needed. Both subtrees below the root are now valid max-heaps.

**Step 3: Repair the subtree rooted at index 0.**

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[0,1,2],"caption":"Compare the root with its children, 10 and 8."}
~~~

The larger child is 10, so swap it with 4.

~~~heap
{"values":[10,4,8,5,1,3,2],"highlight":[0,1],"caption":"The ordering at the root is repaired, but 4 may still violate the heap property."}
~~~

Continue sifting down from index 1. The value 4 is smaller than its child 5, so swap them.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[1,3],"caption":"The displaced value reaches a leaf. The entire tree is now a max-heap."}
~~~

The final array is

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0],"caption":"The completed max-heap."}
~~~

Notice that the array is not sorted. It satisfies the parent-child ordering rule, which is sufficient to guarantee that the maximum is at the root.
:::

<!-- dsa-anchor: the-construction-algorithm -->

~~~pseudocode
PROCEDURE build_max_heap(A)
    FOR i FROM FLOOR(LENGTH(A) / 2) - 1 DOWN TO 0
        sift_down(A, i)
~~~

The algorithm modifies the given array in place. For an empty array or an array containing one element, there are no internal nodes, so the loop performs no iterations.

### Why the algorithm works

Before processing index $i$, every subtree rooted at a greater index is already a valid heap. This is initially true because all positions after the last parent are leaves.

Both children of index $i$ have greater indices than $i$.

Their subtrees are therefore already heaps, which satisfies the precondition for sift down.

After calling sift down, the subtree rooted at index $i$ is also a heap. This property is preserved as we move backwards through the array.

When index 0 has been processed, the subtree rooted at the root is a heap. That subtree is the entire tree. This method is known as bottom-up heap construction, or Floyd's heap construction algorithm.

~~~context
{
  "title": "A faster way to build the heap",
  "paragraphs": [
    "The binary heap appeared in J. W. J. Williams's 1964 heapsort algorithm. Later that year Robert W. Floyd published a bottom-up construction method that builds a heap in linear time.",
    "This is the method we have just developed. The useful insight is that a node near the bottom of the tree has very little distance to travel, so charging every node for the full height of the tree overestimates the work."
  ],
  "reference": {
    "label": "Further reading: Functional correctness of C implementations of Dijkstra’s, Kruskal’s and Prim’s algorithms (section 5.4)",
    "url": "https://link.springer.com/chapter/10.1007/978-3-030-81688-9_37"
  }
}
~~~

## F. Analysing construction

A single sift-down operation takes at most logarithmic time. Bottom-up construction calls sift down on approximately half of the nodes.

Multiplying these two bounds gives an upper bound of

$$
O(n\log n).
$$

However, this overestimates the work. Most nodes cannot move all the way down the height of the tree.

<!-- dsa-anchor: different-nodes-have-different-repair-costs -->

### Repair costs and downward moves

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[3,4,5,6],"caption":"Leaves have height zero and require no downward moves."}
~~~

The height of a node is the maximum number of edges from that node to a descendant leaf. This height determines how far a value can move during sift down.

Consider a perfect binary tree. Approximately half its nodes are leaves, a quarter are parents of leaves, and an eighth are one level above those parents. As the possible repair distance increases, the number of nodes that can incur that cost decreases geometrically.

~~~tikz Maximum sift-down work at different subtree heights
\begin{tikzpicture}
  \foreach \y/\w/\lab in {
    0/4/{Height 0: no downward moves},
    1/2/{Height 1: at most one move},
    2/1/{Height 2: at most two moves},
    3/.5/{Height 3: at most three moves}
  }{
    \draw[fill=dsablue,draw=dsablueedge]
      (0,\y*.72) rectangle (\w,\y*.72+.48);
    \node[anchor=west,font=\small]
      at (\w+.15,\y*.72+.24) {\lab};
  }
\end{tikzpicture}
~~~

| Subtree height | Approximate fraction of nodes | Maximum downward moves |
| --- | --- | --- |
| 0 | $1/2$ | 0 |
| 1 | $1/4$ | 1 |
| 2 | $1/8$ | 2 |
| 3 | $1/16$ | 3 |

We should count the possible downward moves across all nodes rather than charge every node for the full tree height.

<!-- dsa-anchor: counting-possible-downward-moves -->

Consider the seven-node tree from our worked example.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0,1,2],"caption":"Three nodes have sufficient height for at least one downward move."}
~~~

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0],"caption":"Only the root has sufficient height for a second downward move."}
~~~

Instead of counting the maximum repair cost of each node separately, we can count how many nodes can incur each additional downward move.

| Downward move | Number of eligible starting nodes |
| --- | ---: |
| First move | 3 |
| Second move | 1 |

The total number of downward moves is therefore bounded by

$$
3+1=4.
$$

The same result can be obtained by adding the individual subtree heights:

$$
2+1+1=4.
$$

These are two ways of counting the same possible work.

~~~tikz Counting possible downward moves by node and by distance
\begin{tikzpicture}
  \node[anchor=east,font=\small] at (-.2,1.5) {Index 0};
  \node[anchor=east,font=\small] at (-.2,.75) {Index 1};
  \node[anchor=east,font=\small] at (-.2,0) {Index 2};

  \foreach \x/\y in {0/1.5,1/1.5,0/.75,0/0}{
    \draw[fill=dsablue,draw=dsablueedge]
      (\x,\y-.25) rectangle (\x+.8,\y+.25);
  }

    \node[font=\small,align=center] at (.4,2.3) {First\\move};
    \node[font=\small,align=center] at (1.4,2.3) {Second\\move};

  \node[dsa index] at (2.5,1.5) {2};
  \node[dsa index] at (2.5,.75) {1};
  \node[dsa index] at (2.5,0) {1};

  \node[dsa index] at (.4,-.65) {3};
  \node[dsa index] at (1.4,-.65) {1};

  \node[anchor=west,font=\small] at (2.8,.75) {By node};
  \node[font=\small] at (.9,-1.15) {By distance};
\end{tikzpicture}
~~~

Each square represents one possible downward move. Counting across the rows gives the maximum repair cost of each node. Counting down the columns gives the number of nodes that can perform each additional move. A particular sift-down operation may stop earlier, so this is an upper bound rather than an exact count of the swaps performed. Counting by distance will give us a simpler expression for a tree of arbitrary size.

<!-- dsa-anchor: generalising-the-count -->

### Generalising and summing the work

Consider a node at array index $i$.

Its left child is at index

$$
2i+1.
$$

Following the left child twice gives

$$
2(2i+1)+1=4i+3.
$$

Following the left child three times gives

$$
2(4i+3)+1=8i+7.
$$

We can rewrite these expressions to reveal a pattern.

| Distance $k$ | Leftmost descendant index |
| --- | --- |
| 1 | $2(i+1)-1$ |
| 2 | $4(i+1)-1$ |
| 3 | $8(i+1)-1$ |
| $k$ | $2^k(i+1)-1$ |

After following the left child $k$ times, the resulting index is

$$
2^k(i+1)-1.
$$

This is the leftmost possible descendant of node $i$ at distance $k$. Because the tree is complete, if this position does not exist, none of the other descendant positions at that distance can exist either.

A descendant at distance $k$ therefore exists precisely when

$$
2^k(i+1)-1<n.
$$

Since the indices and array length are integers, this is equivalent to

$$
2^k(i+1)\le n.
$$

Dividing by $2^k$ gives

$$
i+1\le\frac{n}{2^k}.
$$

The possible starting indices are consequently

$$
0,1,\ldots,\left\lfloor\frac{n}{2^k}\right\rfloor-1.
$$

There are exactly

$$
\left\lfloor\frac{n}{2^k}\right\rfloor
$$

nodes with sufficient subtree height to move down at least $k$ levels.

::: example Counting eligible nodes
Consider a complete binary tree containing 13 nodes.

~~~heap
{"values":[20,18,16,14,12,10,8,6,5,4,3,2,1],"highlight":[0,1,2,3,4,5],"caption":"Six internal nodes can perform at least one downward move."}
~~~

For the first downward move, the number of eligible nodes is

$$
\left\lfloor\frac{13}{2}\right\rfloor=6.
$$

~~~heap
{"values":[20,18,16,14,12,10,8,6,5,4,3,2,1],"highlight":[0,1,2],"caption":"Three nodes have sufficient height for two downward moves."}
~~~

For the second downward move, the number is

$$
\left\lfloor\frac{13}{4}\right\rfloor=3.
$$

~~~heap
{"values":[20,18,16,14,12,10,8,6,5,4,3,2,1],"highlight":[0],"caption":"Only the root has sufficient height for three downward moves."}
~~~

For the third downward move, the number is

$$
\left\lfloor\frac{13}{8}\right\rfloor=1.
$$

No node can move down four levels.

The total number of possible downward moves is therefore

$$
6+3+1=10.
$$

This bound depends on the shape of the tree, not the initial arrangement of its values.
:::

<!-- dsa-anchor: summing-the-work -->

Let $W$ be the total number of downward moves performed during construction.

Recall from [Tree structure](/DSA-Guide/Trees/Structure/#d-shape-matters) that a non-empty complete binary tree has height

$$
h=\lfloor\log_2 n\rfloor.
$$

No node can move down more than $h$ levels.

Adding the number of eligible nodes for each possible downward distance gives

$$
W\le
\sum_{k=1}^{\lfloor\log_2 n\rfloor}
\left\lfloor\frac{n}{2^k}\right\rfloor.
$$

Removing the floor operations can only increase the bound.

$$
W\le
\sum_{k=1}^{\lfloor\log_2 n\rfloor}
\frac{n}{2^k}.
$$

Since $n$ is constant with respect to $k$, we can factor it out.

$$
W\le
n\sum_{k=1}^{\lfloor\log_2 n\rfloor}
\frac{1}{2^k}.
$$

Expanding the sum gives

$$
W\le n\left(
\frac12+\frac14+\frac18+\cdots+\frac{1}{2^h}
\right).
$$

This is a finite geometric series with common ratio $1/2$. We can bound it using the corresponding infinite geometric series.

$$
\frac12+\frac14+\frac18+\cdots
=
\frac{1/2}{1-1/2}
=
1.
$$

Therefore,

$$
W\le n.
$$

The total number of downward moves across the entire construction is at most linear in the number of elements.

<!-- dsa-anchor: counting-the-remaining-work -->

Counting swaps alone is not sufficient to determine the running time. A sift-down call also performs comparisons, even if the current value is already in a valid position.

The construction algorithm calls sift down on each of the

$$
\left\lfloor\frac{n}{2}\right\rfloor
$$

internal nodes.

Each call has constant initial and final overhead, and each downward move requires constant work.

The total running time is therefore bounded by

$$
O\left(
\left\lfloor\frac{n}{2}\right\rfloor+W
\right).
$$

Since $W\le n$,

$$
O\left(
\left\lfloor\frac{n}{2}\right\rfloor+n
\right)
=
O(n).
$$

Even when the input is already a heap, this algorithm still examines every internal node.

For sufficiently large $n$, the number of internal nodes is proportional to $n$, giving a matching lower bound of

$$
\Omega(n).
$$

Combining the upper and lower bounds, bottom-up heap construction takes

$$
\boxed{\Theta(n)}
$$

time.

This is a tight bound for the algorithm, regardless of whether the initial array is already a heap.

<!-- dsa-anchor: auxiliary-space -->

### Space and construction costs

The construction algorithm rearranges the original array. Sift down uses a fixed number of variables and does not allocate additional nodes or arrays. The outer construction loop also requires only a fixed number of variables.

The auxiliary space complexity is therefore

$$
\boxed{O(1)}.
$$

The array itself occupies $\Theta(n)$ space, but this is the storage for the input rather than additional working memory.

<!-- dsa-anchor: comparing-construction-methods -->

Another way to construct a heap is to begin with an empty heap and insert the elements individually. Each insertion may require moving the new value towards the root, a distance of at most logarithmic length. Over $n$ insertions, the worst-case running time is $\Theta(n\log n)$. We will develop this insertion operation in the next lesson.

| Construction method | Worst-case time |
| --- | --- |
| Repeated insertion | $\Theta(n\log n)$ |
| Bottom-up construction | $\Theta(n)$ |

Bottom-up construction is preferable when all the initial values are already available. Repeated insertion is useful when values arrive over time and the heap property must be maintained after each arrival.

::: note
A logarithmic upper bound for an individual operation does not imply that performing $n$ such operations must take $\Theta(n\log n)$ time. For bottom-up heap construction, the maximum cost of each sift-down call depends on its starting position. Counting the work across all positions gives a tighter linear bound.
:::

## G. Implementations

The construction algorithm requires two functions:

| Function | Purpose |
| --- | --- |
| `sift_down` | Repair one subtree whose child subtrees are already heaps |
| `build_max_heap` | Repair every internal node in reverse index order |

Both functions modify the original array.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

void sift_down(vector<int>& a, int i) {
    int n = static_cast<int>(a.size());

    while (i < n / 2) {
        int child = 2 * i + 1;
        int right = child + 1;

        if (right < n && a[right] > a[child]) {
            child = right;
        }

        if (a[i] >= a[child]) {
            return;
        }

        swap(a[i], a[child]);
        i = child;
    }
}

void build_max_heap(vector<int>& a) {
    int n = static_cast<int>(a.size());

    for (int i = n / 2 - 1; i >= 0; i--) {
        sift_down(a, i);
    }
}
~~~

~~~cpp-test
int main() {
    vector<int> a{4, 10, 3, 5, 1, 8, 2};
    build_max_heap(a);

    assert((a == vector<int>{10, 5, 8, 4, 1, 3, 2}));
    assert(is_heap(a.begin(), a.end()));

    vector<int> empty;
    build_max_heap(empty);
    assert(empty.empty());

    vector<int> single{7};
    build_max_heap(single);
    assert((single == vector<int>{7}));

    vector<int> duplicates{3, 1, 3, 2, 3};
    build_max_heap(duplicates);
    assert(is_heap(duplicates.begin(), duplicates.end()));

    vector<int> negative{-5, -2, -8, -1};
    build_max_heap(negative);
    assert(is_heap(negative.begin(), negative.end()));
    assert(negative.front() == -1);
}
~~~

The condition `i < n / 2` identifies internal nodes. It is equivalent to checking whether the left child exists.

The array is passed by reference, so both functions modify the caller's array directly. This implementation assumes that the array length fits within an `int`.

### Python

~~~python
def sift_down(a, i):
    n = len(a)

    while i < n // 2:
        child = 2 * i + 1
        right = child + 1

        if right < n and a[right] > a[child]:
            child = right

        if a[i] >= a[child]:
            return

        a[i], a[child] = a[child], a[i]
        i = child


def build_max_heap(a):
    for i in range(len(a) // 2 - 1, -1, -1):
        sift_down(a, i)
~~~

~~~python-test
def is_max_heap(a):
    for i in range(1, len(a)):
        parent = (i - 1) // 2

        if a[parent] < a[i]:
            return False

    return True


a = [4, 10, 3, 5, 1, 8, 2]
build_max_heap(a)

assert a == [10, 5, 8, 4, 1, 3, 2]
assert is_max_heap(a)

empty = []
build_max_heap(empty)
assert empty == []

single = [7]
build_max_heap(single)
assert single == [7]

duplicates = [3, 1, 3, 2, 3]
build_max_heap(duplicates)
assert is_max_heap(duplicates)

negative = [-5, -2, -8, -1]
build_max_heap(negative)
assert is_max_heap(negative)
assert negative[0] == -1
~~~

Python's `range(start, stop, step)` excludes the stopping value. Using a stopping value of `-1` and a step of `-1` allows the loop to process index 0 before terminating. The list is mutable, so both functions modify the original list.

### Standard library construction

We do not normally need to implement heap construction ourselves. Both C++ and Python provide library functions for rearranging an existing array into a heap.

| Operation | C++ | Python |
| --- | --- | --- |
| Build a max-heap | `std::make_heap` | `heapq.heapify_max` (3.14+) |
| Build a min-heap | `std::make_heap` with `greater<int>()` | `heapq.heapify` |

#### C++17

The default ordering of `std::make_heap` constructs a max-heap.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a{4, 10, 3, 5, 1, 8, 2};

    make_heap(a.begin(), a.end());
}
~~~

To construct a min-heap, supply a different comparison function.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a{4, 10, 3, 5, 1, 8, 2};

    make_heap(a.begin(), a.end(), greater<int>());

}
~~~

#### Python

Python's `heapq.heapify` constructs a min-heap.

~~~python
import heapq

a = [4, 10, 3, 5, 1, 8, 2]
heapq.heapify(a)
~~~

~~~python-test
assert a[0] == 1
~~~

Python 3.14 and later also provide a max-heap construction function.

~~~python
import heapq

a = [4, 10, 3, 5, 1, 8, 2]
heapq.heapify_max(a)
~~~

All these construction functions rearrange the existing array in place and take linear time.

::: note
A heap is not a unique arrangement of its values. Different correct construction algorithms may produce different arrays containing the same elements. We should generally test whether the heap property holds rather than expect a particular arrangement.
:::

For further reference, see [C++ make_heap](https://en.cppreference.com/w/cpp/algorithm/make_heap) and [Python heapq](https://docs.python.org/3/library/heapq.html).


We can now convert an arbitrary array into a valid binary heap in linear time. However, rebuilding the entire heap whenever a value arrives or leaves would require linear work after every update. The complete tree shape and the heap property allow us to do better.

In the next lesson, we will use sift down and a complementary operation called sift up to maintain an existing heap in logarithmic time. These operations allow a heap to implement a priority queue.

Continue to [Priority queues](/DSA-Guide/Heaps/Priority-Queues/).