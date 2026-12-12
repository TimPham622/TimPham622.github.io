---
title: Constructing a binary heap
order: 10
---

## A. Why use a heap?

Suppose we're writing a task scheduler. Every task has a priority, and we want to process the task with the highest priority first.

Let's represent seven tasks by their priorities:

~~~heap
{"values":[4,10,3,5,1,8,2],"arrayOnly":true,"highlight":[1],"caption":"An unordered array of priorities."}
~~~

We could search through the entire array each time we want the most urgent task. For $n$ tasks, finding the largest value takes $O(n)$ time.

What if we keep the tasks sorted?

~~~heap
{"values":[1,2,3,4,5,8,10],"arrayOnly":true,"highlight":[6],"caption":"The same priorities, sorted in ascending order."}
~~~

Now the largest value is at the end. We can inspect it in constant time, and we can remove it from the end without shifting the other tasks. But when a new task arrives, inserting it in the correct position can require shifting many elements.

The important observation is that we don't need the entire array to be sorted. We only need to know where the largest value is, and we need to maintain that information efficiently as tasks arrive and leave.

| Representation | Find largest | Insert | Remove largest |
| --- | --- | --- | --- |
| Unordered dynamic array | $O(n)$ | $O(1)$ amortised | $O(n)$ |
| Sorted dynamic array (ascending) | $O(1)$ | $O(n)$ | $O(1)$ |
| Binary max-heap | $O(1)$ | $O(\log n)$* | $O(\log n)$ |

*The heap insertion bound excludes occasional dynamic-array resizing. These are worst-case operation costs unless stated otherwise. For an unordered array, removal can swap the largest value with the last element once its position is known.*

A heap gives us a useful compromise. Instead of sorting every pair of elements, we arrange them in a tree and impose a much weaker ordering.


~~~context
{
  "title": "Simulating an airport",
  "image": "kci-tower",
  "caption": "Air traffic control tower at Kansas City International Airport, photographed in July 2008.",
  "paragraphs": [
    "Suppose we are simulating an airport. Aircraft arrive, gates become available and departures occur at different times. Each of these events can be represented by a timestamp.",
    "A discrete-event simulator can use a min-heap to select the earliest scheduled event, process it, then insert any new events created by that operation. This is a model of airport operations, not a claim about the software used by the pictured tower."
  ]
}
~~~

## B. The shape and ordering of a heap

A **binary tree** is a tree in which each node has at most two children. The top node is the root. A node without children is a leaf.

A **complete binary tree** has every level filled except possibly the last, which is filled from left to right.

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

Notice that 5 is to the left of 8. That is perfectly legal: the heap property says nothing about the relative order of siblings.

::: example Recognising a heap
Consider these two complete binary trees.

~~~heap
{"values":[10,5,8,4,1,3,2],"caption":"Tree A."}
~~~

~~~heap
{"values":[10,5,8,9,1,3,2],"highlight":[1,3],"caption":"Tree B. Compare the highlighted parent and child."}
~~~

**Solution**

Tree A is a max-heap. Tree B is not, even though its root contains the largest element. The parent 5 is smaller than its child 9.
:::

A **min-heap** reverses the inequality. Its root contains the smallest value. Everything we develop for max-heaps can be adapted to min-heaps by reversing the comparisons.

~~~heap
{"values":[1,4,2,10,5,8,3],"highlight":[0],"caption":"A min-heap."}
~~~

## C. Storing the tree in an array

We could allocate a separate object for every node and store pointers to its children. But because the tree is complete, there is a simpler representation: write the nodes level by level, from left to right.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[1,3,4],"caption":"The tree and array are two views of the same data. Indices appear next to the nodes and above the array."}
~~~

Consider the nodes at index 1 and index 2. Their children occupy positions 3 and 4, then positions 5 and 6. Each new parent accounts for two more child positions.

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

::: example Finding relatives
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

::: example Bottom-up heap construction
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

Now both subtrees below the root are heaps. Sift down the root, as we did in Section D.

~~~heap
{"values":[10,4,8,5,1,3,2],"highlight":[0,1],"caption":"Step 4. Swap 4 with the larger child, 10."}
~~~

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[1,3],"caption":"Step 5. Swap 4 with 5. The complete tree is a max-heap."}
~~~

The final array is $[10,5,8,4,1,3,2]$.
:::

Each time we inspect a parent, its children have greater array indices and have already been processed (or are leaves). This is why walking backwards establishes the heap property for larger and larger subtrees until it holds for the whole tree.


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

A complete tree of height $h$ has between $2^h$ and $2^{h+1}-1$ nodes, where height counts edges from the root to the deepest leaf. Thus its height is

$$
h=\lfloor\log_2 n\rfloor\qquad(n\geq 1).
$$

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

A useful way to bound the work in any complete tree is to count nodes that can move down at least one level, at least two levels, and so on. At most $\lfloor n/2^k\rfloor$ nodes can move down $k$ levels.

The total number of downward steps is therefore bounded by

$$
\begin{aligned}
\sum_{k=1}^{\lfloor\log_2 n\rfloor}\left\lfloor\frac{n}{2^k}\right\rfloor
&\leq n\left(\frac12+\frac14+\frac18+\cdots\right)\\
&=n.
\end{aligned}
$$

The infinite geometric series has sum 1. There are also at most $n/2$ initial parent inspections, each with constant overhead. Hence bottom-up construction takes $O(n)$ time.

The worst-case number of operations grows linearly with the array length. Using iterative sift down, the algorithm also requires only $O(1)$ auxiliary space: it rearranges the given array in place.

## G. C++ implementation

We now have everything needed to write the algorithm. Sift down chooses the larger existing child and swaps only when necessary. The outer loop starts at the last parent and works backwards.

~~~cpp
#include <iostream>
#include <vector>
#include <utility>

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

The standard library also provides std::make_heap (in the algorithm header). Its default ordering constructs a max-heap.

~~~cpp
#include <algorithm>
#include <vector>

std::vector<int> a{4, 10, 3, 5, 1, 8, 2};
std::make_heap(a.begin(), a.end());
~~~

This library example is a snippet, rather than a complete program. Different correct heap implementations need not produce identical arrays.

## H. Python implementation

The same algorithm translates almost line for line into Python.

~~~python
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

Python's heapq module traditionally builds **min-heaps**. Python 3.14 and later also provide heapify_max.

~~~python
import heapq

a = [4, 10, 3, 5, 1, 8, 2]
heapq.heapify(a)  # min-heap
~~~

For a max-heap in Python 3.14 or later:

~~~python
import heapq

a = [4, 10, 3, 5, 1, 8, 2]
heapq.heapify_max(a)
~~~

A heap gives us fast access to one extreme value without sorting everything. Building the initial heap is the first step; maintaining the heap as values arrive or leave uses related operations, sift up and sift down.
