---
title: Heaps
group: Data structures
order: 90
description: Represent binary heaps, construct them efficiently and maintain priority queues.
---

Binary search trees from the [Trees chapter](/DSA-Guide/Trees/) maintain ordered collections of keys.

Repeatedly retrieving the smallest or largest value does not require maintaining the entire collection in sorted order.

Imagine a computer with several tasks waiting to run. Each task has a priority, and new tasks can arrive at any time. The computer needs to select the task with the highest priority, remove it and then select the next highest-priority task. Maintaining a completely sorted collection would provide more information than we need. A heap maintains just enough ordering to make an extreme value immediately accessible.

<!-- dsa-anchor: binary-heaps -->

## A. Binary heaps

A binary heap combines two properties:

- A complete binary tree shape.
- An ordering rule between parents and their children.

As described in [Tree structure](/DSA-Guide/Trees/Structure/), a complete binary tree fills each level before starting the next, with the final level filled from left to right.

~~~heap
{"values":[18,12,7,5,9,2],"highlight":[0],"caption":"A max-heap. The largest value is stored at the root."}
~~~

There are two common types of binary heap.

| Type | Parent-child rule | Root contains |
| --- | --- | --- |
| Max-heap | $\text{Parent}\ge\text{child}$ | Largest value |
| Min-heap | $\text{Parent}\le\text{child}$ | Smallest value |

Unlike a binary search tree, a heap does not separate smaller and larger keys into different subtrees. The pictured max-heap contains 7 in its right subtree and 9 in its left subtree. This is allowed because the heap property does not require siblings or separate subtrees to be ordered relative to one another. This weaker ordering is sufficient when we only need to access an extreme value.

<!-- dsa-anchor: what-a-heap-supports -->

## B. What a heap supports

| Operation | Binary heap time |
| --- | --- |
| Inspect the root | $\Theta(1)$ |
| Insert a value | $O(\log(n+1))$ |
| Remove the root | $O(\log(n+1))$ |
| Build a heap from an array | $\Theta(n)$ |
| Search for an arbitrary value | $O(n)$ worst case |

Here $n$ is the number of elements. The insertion bound excludes occasional dynamic-array resizing. The complete tree shape allows us to store a binary heap directly in an array, without allocating separate nodes or storing child references. We will first develop this representation and learn how to construct a heap. We will then use heaps to implement priority queues, where elements are removed according to priority rather than arrival order.

~~~context
{
  "title": "From heaps to shortest paths",
  "image": "dijkstra",
  "caption": "Edsger W. Dijkstra, Dutch computer scientist and originator of the shortest-path algorithm that bears his name.",
  "paragraphs": [
    "Imagine a navigation program that is exploring possible routes through a city. It must repeatedly select the unprocessed location with the smallest known distance from its starting point.",
    "A min-heap can provide this operation efficiently in modern implementations of Dijkstra's algorithm. The heap does not need to maintain every location in sorted order; it needs to make the smallest tentative distance accessible."
  ],
  "reference": {
    "label": "Further reading: Dijkstra’s algorithm",
    "url": "https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm"
  }
}
~~~