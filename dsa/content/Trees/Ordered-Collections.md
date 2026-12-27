---
title: Ordered collections
order: 50
description: Use ordered sets and maps, range queries and standard library collections.
---

Binary search trees maintain order, and balancing guarantees short search paths. These properties help solve problems involving sorted keys, neighbouring values and ranges.

## A. Ordered collections

Sets and maps describe the operations available on a collection, rather than how the collection is stored. In the [Hash Tables chapter](/DSA-Guide/Hash-Tables/), we implemented these collections using hash tables. A balanced binary search tree provides another implementation, with an additional property: its keys remain ordered as elements are inserted and removed.

<!-- dsa-anchor: when-order-matters -->

Suppose we maintain a collection of examination marks.

~~~array
{"values":[32,45,51,58,64,72,85,93]}
~~~

We might ask several different questions about these marks.

| Question | Operation | Answer |
| --- | --- | --- |
| Does 58 exist? | Membership | Yes |
| What is the smallest mark? | Minimum | 32 |
| What is the largest mark? | Maximum | 93 |
| What is the first mark at least 60? | Lower bound | 64 |
| What is the first mark greater than 64? | Upper bound | 72 |
| What is the largest mark below 60? | Predecessor | 58 |
| Which marks lie between 50 and 75? | Range query | 51, 58, 64, 72 |

A hash table is particularly useful for answering the membership question. The remaining questions depend on the relative ordering of keys. Without an additional ordered structure, a hash table may need to examine every key to answer them. A binary search tree can instead use its ordering rule to eliminate subtrees that cannot contain the answer.

### Finding a lower bound

::: definition Lower bound
The lower bound of a key $x$ is the smallest stored key greater than or equal to $x$, if such a key exists.
:::

Find the lower bound of 60 in the following binary search tree.

~~~tikz Finding the smallest key greater than or equal to 60
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {64};
  \node[dsa node,dsa highlight] (b) at (-2,-1.2) {45};
  \node[dsa node] (c) at (2,-1.2) {85};
  \node[dsa node] (d) at (-3,-2.4) {32};
  \node[dsa node,dsa highlight] (e) at (-1,-2.4) {51};
  \node[dsa node] (f) at (1,-2.4) {72};
  \node[dsa node] (g) at (3,-2.4) {93};
  \node[dsa node,dsa highlight] (h) at (-.3,-3.6) {58};

  \foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g,e/h}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

At node 64, we have found a qualifying key. However, there may be a smaller qualifying key in its left subtree. We remember 64 as our current candidate and continue searching left.

| Current key | Candidate | Next direction |
| ---: | ---: | --- |
| 64 | 64 | Left |
| 45 | 64 | Right |
| 51 | 64 | Right |
| 58 | 64 | Right |

The search ends when we reach a missing child.

Our best candidate is 64.

~~~pseudocode
FUNCTION lower_bound(root, x)
    candidate ← NONE
    node ← root

    WHILE node ≠ NONE
        IF node.key ≥ x
            candidate ← node
            node ← node.left
        ELSE
            node ← node.right

    RETURN candidate
~~~

Unlike ordinary search, finding a qualifying key does not necessarily end the search. We remember that key and continue looking for a better candidate.

The algorithm follows a single path, taking $O(h+1)$ time and $O(1)$ auxiliary space. In a balanced search tree, the time is $O(\log(n+1))$. An upper-bound search works similarly, but requires the candidate key to be strictly greater than $x$.

## B. Range queries

A lower-bound search finds one key satisfying a condition. A range query finds every key between two boundaries.

::: definition Range query
Given two boundaries $low$ and $high$, an inclusive range query reports every stored key $x$ satisfying

$$
low\le x\le high.
$$
:::

<!-- dsa-anchor: starting-with-inorder-traversal -->

### Finding and reporting the range

Inorder traversal visits the keys of a binary search tree in sorted order. One way to answer a range query is to perform an inorder traversal and report only the keys within the range. However, this still examines every node. The BST ordering rule allows us to avoid some of that work.

<!-- dsa-anchor: eliminating-subtrees -->

Report all keys between 4 and 10.

~~~tikz Reporting the keys in the inclusive range from 4 to 10
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {8};
  \node[dsa node,dsa highlight] (b) at (-2,-1.2) {4};
  \node[dsa node] (c) at (2,-1.2) {12};
  \node[dsa node,opacity=.35] (d) at (-3,-2.4) {2};
  \node[dsa node,dsa highlight] (e) at (-1,-2.4) {6};
  \node[dsa node,dsa highlight] (f) at (1,-2.4) {10};
  \node[dsa node,opacity=.35] (g) at (3,-2.4) {14};

  \foreach \x/\y in {a/b,a/c,b/e,c/f}{
    \draw[dsa edge] (\x)--(\y);
  }

  \draw[dsa edge,dashed,opacity=.35] (b)--(d);
  \draw[dsa edge,dashed,opacity=.35] (c)--(g);

  \node[dsa index] at (-3,-3.2) {Skipped};
  \node[dsa index] at (3,-3.2) {Skipped};
\end{tikzpicture}
~~~

At node 4, every key in its left subtree is smaller than the lower boundary. There is no reason to visit that subtree. At node 12, every key in its right subtree is larger than the upper boundary. We can skip that subtree as well.

The general rules are:

| Condition | Action |
| --- | --- |
| $node.key>low$ | Explore the left subtree |
| $low\le node.key\le high$ | Report the current key |
| $node.key<high$ | Explore the right subtree |

These rules assume distinct keys, as in our BST implementations.

<!-- dsa-anchor: range-reporting-algorithm -->

We modify inorder traversal so that each recursive call is made only when its subtree might contain a qualifying key.

~~~pseudocode
PROCEDURE report_range(node, low, high)
    IF node = NONE
        RETURN

    IF node.key > low
        report_range(node.left, low, high)

    IF low ≤ node.key ≤ high
        VISIT node.key

    IF node.key < high
        report_range(node.right, low, high)
~~~

Because we retain the inorder visit order, the reported keys are sorted.

For the previous example, the result is `[4, 6, 8, 10]`.

### Counting the work

Let $k$ be the number of keys within the requested range.

The algorithm must visit all $k$ matching nodes because each one contributes to the result. It may also visit non-matching nodes while locating the boundaries of the range. These non-matching nodes lie along the search paths towards the lower and upper boundaries. Each boundary path has length at most $h+1$.

The total time is therefore

$$
O(h+1+k).
$$

For a balanced binary search tree,

$$
O(\log(n+1)+k).
$$

This is an example of an output-sensitive time complexity: the running time depends partly on the number of results produced.

| Situation | Cost in a balanced BST |
| --- | --- |
| No matching keys | $O(\log(n+1))$ |
| A small number of matching keys | $O(\log(n+1)+k)$ |
| Every key matches | $\Theta(n)$ |

Even a perfectly balanced tree cannot report all $n$ keys in logarithmic time. Producing the output itself requires linear time. The recursive calls require $O(h+1)$ auxiliary space. If we collect the reported keys in an array, the output requires another $\Theta(k)$ space.

~~~context
{
  "title": "Database range queries",
  "paragraphs": [
    "An online shop may need to find all orders placed during a selected week, or all products within a price range. A database index can organise the corresponding keys so that the database can locate the start of a range and read matching entries in order.",
    "PostgreSQL offers B-tree indexes, which use branching search trees designed to store many keys per node. These indexes support both exact matches and range comparisons. Keeping keys ordered makes a range query possible without scanning every unrelated record."
  ],
  "image": "servers",
  "caption": "Computer servers housed in equipment racks, CSIRO ScienceImage, 2012.",
  "reference": {
    "label": "PostgreSQL: index types",
    "url": "https://www.postgresql.org/docs/18/indexes-types.html"
  }
}
~~~

## C. Library choices

We now have several ways to implement a collection of keys.

The appropriate structure depends on which operations we perform most often.

| Operation | Hash table | Balanced BST | Sorted array |
| --- | --- | --- | --- |
| Membership | Expected $O(1)$ | $O(\log(n+1))$ | $O(\log(n+1))$ |
| Insertion | Expected amortised $O(1)$ | $O(\log(n+1))$ | $O(n)$ |
| Deletion by key | Expected $O(1)$ | $O(\log(n+1))$ | $O(n)$ |
| Lower bound | $O(n)$ | $O(\log(n+1))$ | $O(\log(n+1))$ |
| Report a range | $O(n)$ | $O(\log(n+1)+k)$ | $O(\log(n+1)+k)$ |
| Traverse in sorted order | $O(n\log n)$ | $\Theta(n)$ | $\Theta(n)$ |

The hash table bounds assume suitable hashing and controlled load factors. The balanced BST and sorted array bounds are worst-case bounds. For hash tables, reporting a range in sorted order may require additional sorting of the matching keys.

### C++ ordered collections

C++ provides both hash-based and ordered associative containers.

| Collection | Hash-based | Ordered |
| --- | --- | --- |
| Set | `std::unordered_set` | `std::set` |
| Map | `std::unordered_map` | `std::map` |

The ordered containers guarantee logarithmic key search and ordinary single-key updates. They are commonly implemented using red-black trees, although the C++ standard does not require a particular tree implementation.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    set<int> marks = {32, 45, 51, 58, 64, 72, 85, 93};

    auto it = marks.lower_bound(60);

    if (it != marks.end()) {
        cout << *it << "\n";
    }
~~~

~~~cpp-test
    assert(it != marks.end() && *it == 64);
~~~

~~~cpp-continue
}
~~~

The function `lower_bound` returns an iterator referring to the first key greater than or equal to the requested key. If no qualifying key exists, it returns `end()`. We can also use iterators to report an entire range.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    set<int> marks = {32, 45, 51, 58, 64, 72, 85, 93};

    auto first = marks.lower_bound(50);
    auto last = marks.upper_bound(75);

    for (auto it = first; it != last; ++it) {
        cout << *it << " ";
    }
~~~

~~~cpp-test
    assert((vector<int>(first, last) == vector<int>{51, 58, 64, 72}));
~~~

~~~cpp-continue
}
~~~

The lower bound locates the beginning of the range. The upper bound locates the first key after the range.

Iterating between them reports `51 58 64 72`. The total time is $O(\log(n+1)+k)$ for $k$ reported keys. Use the container's member functions `lower_bound` and `upper_bound` rather than applying the generic binary-search algorithms to its iterators.

### Python sorted collections

Python's built-in `set` and `dict` are hash-based. The standard library does not provide a general balanced-tree ordered set or map. However, we can maintain a sorted list and use the `bisect` module to locate keys and range boundaries.

~~~python
from bisect import bisect_left, bisect_right

marks = [32, 45, 51, 58, 64, 72, 85, 93]

i = bisect_left(marks, 60)

if i < len(marks):
    print(marks[i])

first = bisect_left(marks, 50)
last = bisect_right(marks, 75)

print(marks[first:last])
~~~

~~~python-test
assert i == 4
assert marks[i] == 64
assert marks[first:last] == [51, 58, 64, 72]
~~~

The functions return integer positions rather than iterators. Both boundary searches take logarithmic time. However, inserting or removing an element from the middle of a list may require shifting many other elements.

~~~python
from bisect import bisect_left

marks = [32, 45, 51, 58, 64, 72, 85, 93]

x = 60
i = bisect_left(marks, x)

if i == len(marks) or marks[i] != x:
    marks.insert(i, x)
~~~

~~~python-test
assert marks == [32, 45, 51, 58, 60, 64, 72, 85, 93]
~~~

Finding the insertion position takes logarithmic time. Making room for the new element takes linear time in the worst case. A sorted list is therefore useful when searches are frequent but updates are relatively uncommon.

<!-- dsa-anchor: further-reference -->

- [C++ ordered sets](https://en.cppreference.com/w/cpp/container/set)
- [C++ ordered maps](https://en.cppreference.com/w/cpp/container/map)
- [Python bisect](https://docs.python.org/3/library/bisect.html)

Continue to [Tree worked problems](/DSA-Guide/Trees/Applications/).
