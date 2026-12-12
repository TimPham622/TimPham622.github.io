---
title: Heaps
group: Data structures
order: 10
---

A binary heap is a complete binary tree whose values obey a local ordering rule. It is commonly used to implement a priority queue.

~~~heap
{"values":[18,12,7,5,9,2],"highlight":[0],"caption":"A max-heap. The largest value is stored at the root."}
~~~

In a **max-heap**, a parent is at least as large as either of its children. In a **min-heap**, a parent is at most as large as either child.

A heap is not necessarily sorted. Its ordering is just strong enough to make one extreme value immediately available.

| Operation | Binary heap time |
| --- | --- |
| Inspect the minimum or maximum | $O(1)$ |
| Insert a value | $O(\log n)$, excluding occasional array resizing |
| Remove the root | $O(\log n)$ |
| Build a heap from an array | $O(n)$ |
| Search for an arbitrary value | $O(n)$ in the worst case |

Here $n$ is the number of elements.
