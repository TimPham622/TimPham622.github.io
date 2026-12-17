---
title: Constructing a binary heap
order: 10
---

Heap construction rearranges an array to satisfy the heap property.

## A. Why use a heap?

A heap keeps its highest or lowest value readily accessible.

Suppose we're writing a task scheduler. Every task has a priority, and we want to process the task with the highest priority first.

Let's represent seven tasks by their priorities:

~~~heap
{"values":[4,10,3,5,1,8,2],"arrayOnly":true,"highlight":[1],"caption":"An unordered array of priorities."}
~~~

We could search through the entire array each time we want the most urgent task. For $n$ tasks, finding the largest value takes $O(n)$ time.

We cannot stop just because we see a large number. If the first two priorities are 4 and 10, the 10 may still be smaller than a value later in the array. To guarantee that we found the largest, we need to compare every remaining value. Once the largest has been found, however, removing it can be done by replacing it with the last value and shortening the array, if order does not matter.

What if we keep the tasks sorted?

~~~heap
{"values":[1,2,3,4,5,8,10],"arrayOnly":true,"highlight":[6],"caption":"The same priorities, sorted in ascending order."}
~~~

Now the largest value is at the end. We can inspect it in constant time, and we can remove it from the end without shifting the other tasks. But when a new task arrives, inserting it in the correct position can require shifting many elements.

For instance, a new priority of 6 belongs between 5 and 8. To keep the array sorted, the values 8 and 10 need to move right to make space. Inserting a new smallest value could require moving every existing value. We would like a representation that avoids this full shift while still making the largest value available.

The important observation is that we don't need the entire array to be sorted. We only need to know where the largest value is, and we need to maintain that information efficiently as tasks arrive and leave.

| Representation | Find largest | Insert | Remove largest |
| --- | --- | --- | --- |
| Unordered dynamic array | $O(n)$ | $O(1)$ amortised | $O(n)$ |
| Sorted dynamic array (ascending) | $O(1)$ | $O(n)$ | $O(1)$ |
| Binary max-heap | $O(1)$ | $O(\log n)$* | $O(\log n)$ |

*The heap insertion bound excludes occasional dynamic-array resizing. These are worst-case operation costs unless stated otherwise. For an unordered array, removal can swap the largest value with the last element once its position is known.*

A heap gives us a useful compromise. Instead of sorting every pair of elements, we arrange them in a tree and impose a much weaker ordering.


## B. The shape and ordering of a heap

A binary heap is a complete binary tree with a parent-child ordering rule.

A knockout tournament illustrates why local comparisons can identify a global winner: if a contestant beats everyone who advanced from below, the winner of the tournament is an overall winner under a consistent score ordering. A heap uses a related idea but stores every value as a node, rather than storing duplicate winners at internal tournament positions. If every parent is at least as large as its children in a max-heap, following a path away from the root can never increase the value. The root must therefore be a maximum. Siblings need not be ordered at all.

Recall from [Tree structure](/DSA-Guide/Trees/Structure/#d-shape-matters) that a **complete binary tree** fills every level except possibly the last, which fills from left to right. Unlike an AVL tree, a heap requires this specific shape. Unlike a BST, it does not require the left and right subtrees to separate smaller and larger keys.

~~~heap
{"values":[10,5,8,4,1,3],"highlight":[5],"caption":"A complete tree with six nodes. The last level need not be full."}
~~~

Why require completeness? If the tree is allowed to grow into a long chain, following a path may take as many steps as there are nodes. A complete tree grows in width before it grows in height. It also lets us store the tree in an array without leaving gaps for missing nodes.

Now we add an ordering rule.

::: definition Binary max-heap
A binary max-heap is a complete binary tree in which every parent is greater than or equal to each of its children.
:::

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0],"caption":"Every parent is at least as large as its children."}
~~~

Follow a path from the root to any leaf. Each step can only decrease the value or leave it unchanged. Therefore the root is at least as large as every other value in the tree.

For example, follow the path $10 \to  8 \to  3$. We know $10 \ge  8$ and $8 \ge  3$, so $10 \ge  3$. The same argument works for any node, including one that is not a leaf. This is how a rule involving only nearby nodes gives us a guarantee about the largest value in the entire tree.

Notice that 5 is to the left of 8. That is perfectly legal: the heap property says nothing about the relative order of siblings.

::: example Heap check
Consider these two complete binary trees.

~~~heap
{"values":[10,5,8,4,1,3,2],"caption":"Tree A."}
~~~

~~~heap
{"values":[10,5,8,9,1,3,2],"highlight":[1,3],"caption":"Tree B. Compare the highlighted parent and child."}
~~~

**Solution**

Tree A is a max-heap. Tree $B$ is not, even though its root contains the largest element. The parent 5 is smaller than its child 9.
:::

A **min-heap** reverses the inequality. Its root contains the smallest value. Everything we develop for max-heaps can be adapted to min-heaps by reversing the comparisons.

~~~heap
{"values":[1,4,2,10,5,8,3],"highlight":[0],"caption":"A min-heap."}
~~~

## C. Storing the tree in an array

A binary heap can store its tree positions in a single array.

A complete tree numbers positions like a regular grid that changes width at every level. At level $d$, there can be $2^d$ positions; the levels before it contain $2^d-1$ positions. Numbering left to right makes each parent's two children consecutive positions. The simple index formulas below follow from that regular shape. They would not work for an arbitrary linked tree with missing interior nodes.

We could allocate a separate object for every node and store pointers to its children. But because the tree is complete, there is a simpler representation: write the nodes level by level, from left to right.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[1,3,4],"caption":"The tree and array are two views of the same data. Indices appear next to the nodes and above the array."}
~~~

Consider the nodes at index 1 and index 2. Their children occupy positions 3 and 4, then positions 5 and 6. Each new parent accounts for two more child positions.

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

**Solution**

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

## D. Repairing a heap: sift down

Sift down repairs a node by moving it towards the leaves.

Imagine that both child subtrees already satisfy the heap property, but their parent is too small.

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[0,1,2],"caption":"The root 4 is smaller than both its children."}
~~~

Which child should we swap with 4? If we choose 8, the new root is still smaller than 10. Choosing the larger child, 10, establishes the correct ordering at the root.

~~~heap
{"values":[10,4,8,5,1,3,2],"highlight":[1,3],"caption":"After swapping 4 and 10. The violation has moved down one level."}
~~~

The swap may create a new violation below. Here 4 is smaller than 5, so we swap them as well.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[3],"caption":"The entire tree now satisfies the max-heap property."}
~~~

This operation is called **sift down** (sometimes called down-heap or heapify at a node).

::: rule Sift down
Compare the current node with its existing children. If neither child is larger, stop. Otherwise swap with the larger child, move to that child's old position and repeat.

The child subtrees must already be heaps before the operation begins.
:::

Why does this work? When the larger child moves up, it is at least as large as the other child and the displaced parent. The only place where ordering might still be broken is farther down the path followed by the displaced value.

A leaf needs no repair because it has no children. If a node has just one child, compare only with that child. Equal values need no swap.

~~~pseudocode
PROCEDURE SIFT_DOWN(A, i)
    n ← LENGTH(A)
    WHILE 2 × i + 1 < n
        child ← 2 × i + 1
        right ← child + 1
        IF right < n AND A[right] > A[child]
            child ← right
        IF A[i] ≥ A[child]
            STOP
        SWAP A[i], A[child]
        i ← child
~~~

The variable child holds the index of the larger existing child. It starts at the left child, because the loop condition guarantees that this child exists. Only read the right child if its index is inside the array. After a swap, $i$ changes to the position of the value that moved down. We repeat from there, not from the root.

## E. Building an entire heap

We started with an arbitrary array. Sift down assumes that the child subtrees are already heaps, so calling it on the root alone is not enough.

One way to build a heap is to start with an empty array and insert each value at the end, moving it up towards the root while it is larger than its parent. This preserves completeness, but it may require a logarithmic number of swaps for each insertion.

There is another way. Since leaves are already valid heaps of size one, begin with the last non-leaf node, then work backwards to the root.

A node at index $i$ is a parent precisely when its left child exists:

$$
2i+1<n.
$$

For $n\geq 2$, the last parent is therefore at index

$$
\left\lfloor\frac{n}{2}\right\rfloor-1.
$$

Every index after this belongs to a leaf.

Here is why the floor formula works. The existence condition is $2i+1<n$. Since indices are integers, this means $2i\leq n-2$, or $i\leq\lfloor(n-2)/2\rfloor$. For integer $n\geq2$, that equals $\lfloor n/2\rfloor-1$.

For an array with 7 values, the parents have indices 0, 1 and 2. The leaves have indices 3 through 6. For an array with 6 values, the same parent indices exist, but parent 2 has only its left child.

::: example Bottom-up construction
Build a max-heap from the original priorities $[4,10,3,5,1,8,2]$.

**Solution**

There are seven elements, so the last parent is at index 2. We will sift down indices 2, 1 and 0, in that order.

~~~heap
{"values":[4,10,3,5,1,8,2],"highlight":[2,5,6],"caption":"Step 1. Inspect index 2 and its children."}
~~~

The larger child is 8. Swap 3 and 8.

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[2,5],"caption":"Step 2. The subtree rooted at index 2 is now a heap."}
~~~

Move to index 1. Its value, 10, is larger than both 5 and 1, so no swap is needed.

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[1,3,4],"caption":"Step 3. Inspect index 1; its subtree is already a heap."}
~~~

Now both subtrees below the root are heaps. Sift down the root, as we did in Section $D$.

~~~heap
{"values":[10,4,8,5,1,3,2],"highlight":[0,1],"caption":"Step 4. Swap 4 with the larger child, 10."}
~~~

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[1,3],"caption":"Step 5. Swap 4 with 5. The complete tree is a max-heap."}
~~~

The final array is $[10,5,8,4,1,3,2]$.
:::

Each time we inspect a parent, its children have greater array indices and have already been processed (or are leaves). This is why walking backwards establishes the heap property for larger and larger subtrees until it holds for the whole tree.

~~~pseudocode
PROCEDURE BUILD_MAX_HEAP(A)
    FOR i FROM FLOOR(LENGTH(A) / 2) - 1 DOWN TO 0
        SIFT_DOWN(A, i)
~~~

If the array is empty or contains only one item, the starting index is negative, so the loop has no iterations. Otherwise we start at the last parent and finish at the root. After each iteration the part of the tree below that parent is a heap. By the time we process index 0, both child subtrees already obey the rule.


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

## F. How much work does construction take?

Bottom-up heap construction takes linear time.

Imagine the layers of a triangular stack of boxes: many objects are near the bottom and few are near the top. For bottom-up heap construction the expensive repairs happen only at nodes with room to move down many levels. Approximately half the nodes are leaves and require no downward moves. The next group is roughly half as large and can move down at most one level. As we go up, the possible work per node grows, but the group size falls geometrically. We need to count work across all groups instead of multiplying the worst single repair by every node.

~~~tikz Heap construction work by level: many leaves do no repair work
\begin{tikzpicture}
\foreach \y/\w/\lab in {0/4/{Leaves: no sift},1/2/{At most one level},2/1/{At most two levels},3/.5/{At most three levels}}{
\draw[fill=dsablue,draw=dsablueedge] (0,\y*.72) rectangle (\w,\y*.72+.48);
\node[anchor=west,font=\small] at (\w+.15,\y*.72+.24) {\lab};
}
\end{tikzpicture}
~~~

A complete tree of height $h$ has between $2^h$ and $2^{h+1}-1$ nodes, where height counts edges from the root to the deepest leaf. Thus its height is

$$
h=\lfloor\log_2 n\rfloor\qquad(n\geq 1).
$$

To derive this formula, count the nodes level by level. Level 0 has one node, level 1 has at most two, and level 2 has at most four. A full tree through level $h-1$ has $1+2+\cdots+2^{h-1}=2^h-1$ nodes. To reach level $h$, we need at least one more node. A full tree through level $h$ has $2^{h+1}-1$ nodes. Thus $2^h\leq n<2^{h+1}$. Taking logarithms gives $h\leq\log_2 n<h+1$, which is exactly the floor formula.

Sifting down a single node takes at most $O(\log n)$ time. Repeated insertion therefore gives an $O(n\log n)$ upper bound for constructing a heap.

It is tempting to multiply $n$ by $\log n$ for bottom-up construction as well. But most nodes are near the bottom of the tree and cannot move very far.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[3,4,5,6],"caption":"Four of the seven nodes are leaves. They cannot sift down at all."}
~~~

In a perfect binary tree, about half the nodes have height 0, a quarter have height 1, an eighth have height 2, and so on.

| Height above the leaves | Approximate fraction of nodes | Maximum downward steps |
| --- | --- | --- |
| 0 | $1/2$ | 0 |
| 1 | $1/4$ | 1 |
| 2 | $1/8$ | 2 |
| 3 | $1/16$ | 3 |

Instead of charging every parent for the full height of the tree, count one unit for every node that can move down at least one level, another for every node that can move down at least two levels, and so on.

For example, in the seven-node tree, there are three parents that can move down at least one level, and only the root can move down two levels. Counting the possible downward moves in this way gives $3+1=4$. This is an upper bound: a particular value may stop earlier.

For the general count, consider a node at index $i$. Following the left child $k$ times reaches index $2^k(i+1)-1$. This is the leftmost possible descendant at that distance, so if it does not exist then no descendant $k$ levels below exists. For it to exist we need $2^k(i+1)-1<n$, or $i+1\leq n/2^k$. Thus at most $\lfloor n/2^k\rfloor$ nodes can move down $k$ levels.

The total number of downward steps is therefore bounded by

$$
\begin{aligned}
\sum_{k=1}^{\lfloor\log_2 n\rfloor}\left\lfloor\frac{n}{2^k}\right\rfloor
&\leq n\left(\frac12+\frac14+\frac18+\cdots\right)\\
&=n.
\end{aligned}
$$

The infinite geometric series has sum 1. There are also at most $n/2$ initial parent inspections, each with constant overhead. Hence bottom-up construction takes $O(n)$ time.

The sum is a geometric series with first term $1/2$ and ratio $1/2$. Its infinite sum is $(1/2)/(1-1/2)=1$. We use it as an upper bound because the actual tree has only finitely many levels.

The outer loop still checks every parent, even if no swaps are required. There are $\lfloor n/2\rfloor$ parents, so for large $n$ this alone requires work proportional to $n$. Together with the upper bound, the running time of this particular bottom-up algorithm is $\Theta(n)$.

The worst-case number of operations grows linearly with the array length. Using iterative sift down, the algorithm also requires only $O(1)$ auxiliary space: it rearranges the given array in place.

## G. C++ implementation

We now have everything needed to write the algorithm. Sift down chooses the larger existing child and swaps only when necessary. The outer loop starts at the last parent and works backwards.

~~~cpp
#include <iostream>
#include <vector>
#include <utility>

// Move down through the larger child until ordered.
void sift_down(std::vector<int>& a, std::size_t i) {
    const std::size_t n = a.size();

    // i < n / 2 means that a left child exists.
    while (i < n / 2) {
        std::size_t child = 2 * i + 1;
        const std::size_t right = child + 1;

        if (right < n && a[right] > a[child]) {
            child = right;
        }
        if (a[i] >= a[child]) {
            break;
        }

        std::swap(a[i], a[child]);
        i = child;
    }
}

// Repair internal nodes from the bottom upwards.
void build_max_heap(std::vector<int>& a) {
    // Count backwards without underflowing size_t.
    for (std::size_t i = a.size() / 2; i > 0; --i) {
        sift_down(a, i - 1);
    }
}

int main() {
    std::vector<int> a{4, 10, 3, 5, 1, 8, 2};
    build_max_heap(a);
    for (int value : a) {
        std::cout << value << ' ';
    }
    std::cout << '\n';
}
~~~

Output:

~~~text
10 5 8 4 1 3 2
~~~

The outer loop does nothing for an empty array or an array with a single element. In either case there are no parents to repair.

The standard library also provides `std::make_heap` (in the algorithm header). Its default ordering constructs a max-heap.

~~~cpp
#include <algorithm>
#include <vector>

// Build a max-heap in place.
std::vector<int> a{4, 10, 3, 5, 1, 8, 2};
std::make_heap(a.begin(), a.end());
~~~

This library example is a snippet, rather than a complete program. Different correct heap implementations need not produce identical arrays.

## H. Python implementation

The same algorithm translates almost line for line into Python.

~~~python
# Move down through the larger child until ordered.
def sift_down(a, i):
    n = len(a)
    while i < n // 2:
        child = 2 * i + 1
        right = child + 1

        if right < n and a[right] > a[child]:
            child = right
        if a[i] >= a[child]:
            break

        a[i], a[child] = a[child], a[i]
        i = child


# Repair internal nodes from the bottom upwards.
def build_max_heap(a):
    for i in range(len(a) // 2 - 1, -1, -1):
        sift_down(a, i)


a = [4, 10, 3, 5, 1, 8, 2]
build_max_heap(a)
print(a)
~~~

Output:

~~~text
[10, 5, 8, 4, 1, 3, 2]
~~~

Python's heapq module traditionally builds **min-heaps**. Python 3.14 and later also provide `heapify_max`.

~~~python
import heapq

# Heapify in place using the default min-heap.
a = [4, 10, 3, 5, 1, 8, 2]
heapq.heapify(a)  # min-heap
~~~

For a max-heap in Python 3.14 or later:

~~~python
import heapq

# Heapify in place using the max-heap API.
a = [4, 10, 3, 5, 1, 8, 2]
heapq.heapify_max(a)
~~~

A heap gives us fast access to one extreme value without sorting everything. Building the initial heap is the first step; maintaining the heap as values arrive or leave uses related operations, sift up and sift down. The [next lesson, Priority queues](/DSA-Guide/Heaps/Priority-Queues/), derives these operations and shows how to use them in programs.
