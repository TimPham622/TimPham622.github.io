---
title: Heaps
group: Data structures
order: 10
---
In simple terms, a heap is designed to keep track of the single highest/lowest item, and you don't care about the rest. Hence, it is faster.

Imagine a competition with many scores arriving at different times. We do not necessarily need a complete leaderboard after each new score; we may only need the current winner. That is a smaller question than sorting all scores. A heap is designed to maintain that answer while allowing new values and removals. The structure keeps just enough ordering to locate the extreme value quickly.

Imagine that a computer has several jobs waiting to run, and each job has an urgency score. It needs to select the most urgent job, then select the next most urgent job after new jobs arrive. Sorting the entire waiting list after every change would do more work than necessary.

A **heap** is a way to organise values so that the largest or smallest is always easy to find. Recall the binary tree terminology from [Tree structure](/DSA-Guide/Trees/Structure/). A binary heap uses a complete binary tree with a weaker ordering rule than a BST: it compares parents with children, rather than placing all smaller keys in one subtree and all larger keys in the other.

~~~heap
{"values":[18,12,7,5,9,2],"highlight":[0],"caption":"A max-heap. The largest value is stored at the root."}
~~~

In a **max-heap**, a parent is at least as large as either of its children. In a **min-heap**, a parent is at most as large as either child.

A heap is not necessarily sorted. Its ordering is just strong enough to make one extreme value immediately available.

For example, in the pictured max-heap, 18 is at the top. The 7 on the right is smaller than the 9 elsewhere in the tree. That is allowed: the rule compares a parent with its own children, not every possible pair. We only need the rule to ensure that the top value is the largest.

The [Arrays chapter](/DSA-Guide/Arrays/) explains indexed access, appending and removing the last value. The construction lesson shows how to create this arrangement in an array. The priority queue lesson shows how to add and remove items without rebuilding the entire heap.

| Operation | Binary heap time |
| --- | --- |
| Inspect the minimum or maximum | $O(1)$ |
| Insert a value | $O(\log n)$, excluding occasional array resizing |
| Remove the root | $O(\log n)$ |
| Build a heap from an array | $O(n)$ |
| Search for an arbitrary value | $O(n)$ in the worst case |

Here $n$ is the number of elements.

~~~context
{
  "title": "From heaps to shortest paths",
  "image": "dijkstra",
  "caption": "Edsger W. Dijkstra, Dutch computer scientist and originator of the shortest-path algorithm that bears his name.",
  "paragraphs": [
    "Imagine a navigation program that is exploring possible routes through a city. It must repeatedly select the unprocessed location with the smallest known distance from its starting point.",
    "A min-heap can provide this operation efficiently in modern implementations of Dijkstra's algorithm. The heap does not need to sort all locations; it only needs to make the smallest tentative distance accessible. Dijkstra's original algorithm predates the binary heap."
  ],
  "reference": {
    "label": "Further reading: Dijkstra’s algorithm",
    "url": "https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm"
  }
}
~~~

