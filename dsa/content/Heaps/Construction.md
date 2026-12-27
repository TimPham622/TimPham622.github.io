---
title: Constructing a binary heap
order: 10
description: Represent binary heaps in arrays, repair the heap property using sift down and derive linear-time bottom-up construction.
---

A heap maintains an extreme value without keeping every element sorted. An array can represent this structure, and an arbitrary array can be converted into a heap.

## A. Comparing representations

Return to the task scheduler from the chapter introduction. The seven tasks have the following priorities.

~~~heap
{"values":[4,10,3,5,1,8,2],"arrayOnly":true,"highlight":[1],"caption":"Seven tasks stored in an unordered array."}
~~~

<!-- dsa-anchor: an-unordered-array -->

We can append a new priority without maintaining any ordering. Finding the largest priority requires examining the entire array, after which we can replace it with the last element and shorten the array.

<!-- dsa-anchor: a-sorted-array -->

Alternatively, we could keep the priorities sorted in ascending order. The largest value is available at the end, but inserting a new priority may require shifting many elements. For example, inserting 6 requires making room between 5 and 8.

~~~heap
{"values":[1,2,3,4,5,6,8,10],"arrayOnly":true,"highlight":[5,6,7],"caption":"Inserting 6 requires moving 8 and 10."}
~~~

Binary search can locate the insertion position in logarithmic time, but it does not eliminate the cost of shifting elements.

<!-- dsa-anchor: a-binary-heap -->

A heap uses a weaker ordering rule that avoids maintaining a fully sorted sequence.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0],"caption":"The same priorities arranged as a max-heap."}
~~~

The largest value remains immediately accessible. Adding or removing a value requires repairing only a path through the tree.

| Representation | Inspect largest | Insert | Remove largest |
| --- | --- | --- | --- |
| Unordered dynamic array | $\Theta(n)$ | $O(1)$ amortised | $\Theta(n)$ |
| Sorted dynamic array | $\Theta(1)$ | $O(n)$ | $\Theta(1)$ |
| Binary max-heap | $\Theta(1)$ | $O(\log(n+1))$ | $O(\log(n+1))$ |

The sorted array is arranged in ascending order. Heap insertion and array removal costs exclude any occasional array resizing.

## B. The heap property

A binary heap has two independent requirements: a shape requirement and an ordering requirement.

<!-- dsa-anchor: the-shape-requirement -->

<!-- dsa-anchor: shape-and-ordering-requirements -->


A binary heap must be a complete binary tree. Every level of a complete binary tree is full except possibly the last, which fills from left to right.

~~~heap
{"values":[10,5,8,4,1,3],"highlight":[5],"caption":"A complete binary tree with a partially filled final level."}
~~~

From the [Tree structure lesson](/DSA-Guide/Trees/Structure/#d-shape-matters), a non-empty complete binary tree containing $n$ nodes has height $h=\lfloor\log_2 n\rfloor$. The shape allows us to store the tree in an array without gaps.

<!-- dsa-anchor: the-ordering-requirement -->

::: definition Binary max-heap
A binary max-heap is a complete binary tree in which every parent is greater than or equal to each of its children.
:::

The ordering requirement does not require the left child to be smaller than the right child, or the keys in one subtree to be smaller than those in another.

<!-- dsa-anchor: why-the-root-is-a-maximum -->

<!-- dsa-anchor: why-the-root-matters -->


~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0,2,5],"caption":"Every step away from the root preserves or decreases the value."}
~~~

Trace the path from the root to the node containing 3. The heap property gives us $10\ge 8\ge 3$. The same reasoning applies to every path starting at the root: values cannot increase as we move down the tree. The maximum is available without performing a search.

<!-- dsa-anchor: a-maximum-root-is-not-sufficient -->

::: example Heap check

~~~heap
{"values":[10,5,8,9,1,3,2],"highlight":[1,3],"caption":"Tree B."}
~~~

Although the root contains the largest value, this is not a valid max-heap. The parent 5 is smaller than its child 9. The heap property must hold throughout the entire tree.
:::

<!-- dsa-anchor: min-heaps -->

### Min-heaps and binary search trees

::: definition Binary min-heap
A binary min-heap is a complete binary tree in which every parent is less than or equal to each of its children.
:::

~~~heap
{"values":[1,4,2,10,5,8,3],"highlight":[0],"caption":"A min-heap stores a minimum at the root."}
~~~

The same path argument shows that the root of a min-heap contains a minimum. Reversing the comparisons in our max-heap algorithms produces the corresponding min-heap algorithms. Duplicate values are allowed in both types of heap.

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

A complete binary tree can be stored in an array using breadth-first traversal order, from left to right at each level. There are no gaps, so the position of a node determines the positions of its children.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[1,3,4],"caption":"Level-order numbering gives the array representation of a complete binary tree."}
~~~

| Parent index | Left child index | Right child index |
| --- | --- | --- |
| 0 | 1 | 2 |
| 1 | 3 | 4 |
| 2 | 5 | 6 |
| 3 | 7 | 8 |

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

The floor symbol $\lfloor x\rfloor$ means round down to the nearest integer. For a left child at index $j=2i+1$, $(j-1)/2=i$. For a right child at index $j=2i+2$, $(j-1)/2=i+\frac12$. Rounding down gives the same parent index in either case.

::: example Parent and child indices

In a heap of seven elements, the children of index 2 are at indices $2(2)+1=5$ and $2(2)+2=6$. The parent of index 4 is at $\lfloor(4-1)/2\rfloor=1$.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[2,5,6],"caption":"Indices 5 and 6 are the children of index 2."}
~~~
:::

<!-- dsa-anchor: expressing-the-heap-property-in-an-array -->

For a max-heap the ordering can be expressed directly in terms of the array $A$:

$$
A_{\lfloor(i-1)/2\rfloor}\ge A_i,\qquad 1\le i<n.
$$

A min-heap reverses this inequality. The array itself is the tree's representation, so no child references are needed.

<!-- dsa-anchor: changing-the-size-of-the-tree -->

Appending a value creates the next available position in the complete binary tree.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[6],"caption":"Appending a value fills the next available tree position."}
~~~

Similarly, removing the last array element removes the rightmost node on the deepest level. Both operations preserve completeness, but appending a value may require repairing the heap property.

## D. Repairing a heap: sift down

<!-- dsa-anchor: the-problem -->

### Sift down

Suppose both child subtrees of a node are valid max-heaps, but the node itself violates the heap property.

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[0,1,2],"caption":"Both child subtrees are heaps, but their parent is too small."}
~~~

We want to repair the entire subtree without rebuilding either of its child subtrees. If we swap 4 with 8, the new root is still smaller than 10. Choosing the larger child, 10, establishes the correct ordering at the root.

~~~heap
{"values":[10,4,8,5,1,3,2],"highlight":[1,3],"caption":"After swapping 4 and 10. The violation has moved down one level."}
~~~

The swap may create a new violation below. Here 4 is smaller than 5, so we swap them as well.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[3],"caption":"The entire tree now satisfies the max-heap property."}
~~~

::: rule Sift down
Compare the current node with its existing children. If neither child is larger, stop. Otherwise swap with the larger child, move to that child's old position and repeat.

The child subtrees must already be heaps before the operation begins.
:::

<!-- dsa-anchor: the-algorithm -->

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

Before each iteration, both child subtrees of the current node are valid heaps. Promoting the larger child repairs the ordering at the original parent position: the promoted value is at least as large as its sibling and larger than the displaced parent.

The displaced value may violate the heap property at its new position, but the remaining subtrees are unchanged. We continue repairing this single path until the displaced value reaches a valid position or a leaf.

<!-- dsa-anchor: counting-the-work -->

Each iteration performs a constant number of comparisons and at most one swap. If the subtree has height $t$, sift down requires at most $t$ downward moves, giving $O(t+1)$ time. Since the complete tree has logarithmic height, the worst-case time is $O(\log(n+1))$. The iterative algorithm uses $O(1)$ auxiliary space.

## E. Bottom-up heap construction

Sift down can repair a subtree when both of its child subtrees are already heaps. Calling sift down on the root of an arbitrary array alone is therefore insufficient.

<!-- dsa-anchor: starting-with-the-smallest-subtrees -->

<!-- dsa-anchor: starting-at-the-last-parent -->


Every leaf is already a valid heap because it has no children. We can repair the internal nodes from the bottom upwards, ensuring that both child subtrees are heaps before repairing their parent.

<!-- dsa-anchor: finding-the-last-parent -->

A node at index $i$ is internal precisely when its left child exists, so $2i+1<n$. For $n\ge 2$, the largest such index is $\lfloor n/2\rfloor-1$. All positions from $\lfloor n/2\rfloor$ onwards are leaves.

~~~heap
{"values":[4,10,3,5,1,8,2],"highlight":[0,1,2],"caption":"The first three positions are internal nodes."}
~~~

We can therefore begin at the last parent and work backwards through the array.

<!-- dsa-anchor: constructing-a-heap-step-by-step -->

<!-- dsa-anchor: constructing-a-heap -->


::: example Bottom-up construction

Build a max-heap from the original task priorities:

~~~heap
{"values":[4,10,3,5,1,8,2],"caption":"The initial array does not satisfy the max-heap property."}
~~~

There are seven elements, so the last parent is at index $\lfloor 7/2\rfloor-1=2$. Sift down indices 2, 1 and 0, in that order.

**Step 1: Repair the subtree rooted at index 2.** Its larger child is 8. Since 3 is smaller than 8, swap them.

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[2,5],"caption":"The subtree rooted at index 2 now satisfies the heap property."}
~~~

**Step 2: Repair the subtree rooted at index 1.** The value 10 is already larger than both children. No swap is needed. Both subtrees below the root are now valid max-heaps.

**Step 3: Repair the subtree rooted at index 0.** Swap 4 with its larger child, 10.

~~~heap
{"values":[10,4,8,5,1,3,2],"highlight":[0,1],"caption":"The ordering at the root is repaired, but 4 may still violate the heap property."}
~~~

Continue sifting down from index 1. The value 4 is smaller than its child 5, so swap them.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[1,3],"caption":"The displaced value reaches a leaf. The entire tree is now a max-heap."}
~~~

The array is not sorted. It satisfies the parent-child ordering rule, which is sufficient to guarantee that the maximum is at the root.
:::

<!-- dsa-anchor: the-construction-algorithm -->

~~~pseudocode
PROCEDURE build_max_heap(A)
    FOR i FROM FLOOR(LENGTH(A) / 2) - 1 DOWN TO 0
        sift_down(A, i)
~~~

The algorithm modifies the given array in place. For an empty array or an array containing one element, the loop performs no iterations.

<!-- dsa-anchor: why-the-algorithm-works -->


Before processing index $i$, every subtree rooted at a greater index is already a valid heap. Both children of index $i$ have greater indices, so calling sift down satisfies its precondition and repairs the subtree at index $i$. When index 0 has been processed, the entire tree is a heap. This method is known as bottom-up heap construction, or Floyd's heap construction algorithm.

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

A single sift-down operation takes at most logarithmic time. Bottom-up construction calls sift down on approximately half of the nodes, giving an upper bound of $O(n\log n)$. However, this overestimates the work because most nodes cannot move all the way down the height of the tree.

<!-- dsa-anchor: different-nodes-have-different-repair-costs -->

### Repair costs and downward moves

The height of a node is the maximum number of edges from that node to a descendant leaf. This height determines how far a value can move during sift down.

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

Consider a perfect binary tree. Approximately half its nodes are leaves, a quarter are parents of leaves, and an eighth are one level above those parents. As the possible repair distance increases, the number of nodes that can incur that cost decreases geometrically.

<!-- dsa-anchor: counting-possible-downward-moves -->

In the seven-node tree from our worked example, three internal nodes can move down at least one level.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0,1,2],"caption":"Three nodes have sufficient height for at least one downward move."}
~~~

Only the root can move down a second level. The total number of possible downward moves is therefore at most $3+1=4$. This is the same as adding the individual subtree heights, $2+1+1=4$.

<!-- dsa-anchor: generalising-the-count -->

<!-- dsa-anchor: generalising-and-summing-the-work -->


In a complete binary tree with $n$ nodes, the number of nodes whose height is at least $k$ is $\lfloor n/2^k\rfloor$. To see why, following the left child $k$ times from index $i$ reaches index $2^k(i+1)-1$, since each step replaces $i$ by $2i+1$. This descendant exists precisely when $2^k(i+1)\le n$. Because the tree is complete, no other descendant at that distance can exist if the leftmost one does not exist.

<!-- dsa-anchor: summing-the-work -->

Let $W$ be the total number of downward moves during construction and let $h=\lfloor\log_2 n\rfloor$ be the height of the non-empty tree. The number of eligible nodes decreases by approximately half at each additional level. Therefore,

$$
\begin{aligned}
W&\le\sum_{k=1}^{h}\left\lfloor\frac{n}{2^k}\right\rfloor\\
&\le n\left(\frac12+\frac14+\frac18+\cdots\right)\\
&=n.
\end{aligned}
$$

The geometric series sums to 1, so the total number of downward moves across the entire construction is at most linear in the number of elements.

<!-- dsa-anchor: counting-the-remaining-work -->

Counting swaps alone is not sufficient to determine the running time. Each of the $\lfloor n/2\rfloor$ sift-down calls also performs constant initial and final work, even if no swap is needed. Together with the bound on downward moves, this gives $O(\lfloor n/2\rfloor+W)=O(n)$.

Even when the input is already a heap, the algorithm examines every internal node, giving a matching lower bound of $\Omega(n)$. Bottom-up heap construction therefore takes

$$
\boxed{\Theta(n)}
$$

time.

<!-- dsa-anchor: auxiliary-space -->

<!-- dsa-anchor: space-and-construction-costs -->


The algorithm rearranges the original array and uses only a fixed number of variables, so its auxiliary space complexity is $O(1)$.

<!-- dsa-anchor: comparing-construction-methods -->

Another way to construct a heap is to begin with an empty heap and insert the elements individually. Each insertion may require moving the new value towards the root, a distance of at most logarithmic length.

| Construction method | Worst-case time |
| --- | --- |
| Repeated insertion | $\Theta(n\log n)$ |
| Bottom-up construction | $\Theta(n)$ |

Bottom-up construction is preferable when all the initial values are already available. Repeated insertion is useful when values arrive over time and the heap property must be maintained after each arrival.

## G. Implementations

### Standard library construction

We do not normally need to implement heap construction ourselves. Both C++ and Python provide library functions for rearranging an existing array into a heap.

| Operation | C++ | Python |
| --- | --- | --- |
| Build a max-heap | `std::make_heap` | `heapq.heapify_max` (3.14+) |
| Build a min-heap | `std::make_heap` with `greater<int>()` | `heapq.heapify` |

<!-- dsa-anchor: c-17-2 -->

C++17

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

<!-- dsa-anchor: python-2 -->

Python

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

We can now convert an arbitrary array into a valid binary heap in linear time. However, rebuilding the entire heap whenever a value arrives or leaves would require linear work after every update. The complete tree shape and the heap property allow us to do better.

In the next lesson, we use sift down and a complementary operation called sift up to maintain an existing heap in logarithmic time. These operations allow a heap to implement a priority queue.
