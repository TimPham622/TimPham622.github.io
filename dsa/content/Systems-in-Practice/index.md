---
title: Building small systems
group: Applications
order: 40
description: Combine familiar data structures into three small working systems.
---

Real systems combine data structures to manage several operations efficiently.

Suppose we now stop asking what a hash table or heap does *on its own* and ask what we can build by combining them. We already know how to find a key, preserve arrival order, and choose an item by priority. The next step is to decide which behaviour the system needs, then give each part of that behaviour a suitable data structure.

Now we'll bring some of these ideas together in three small systems. In each one, we'll use two structures: **one finds or orders records; the other tells us what to do next**. As we work through the operations, we'll need to make sure the two structures still agree after every change.

| Lesson | Main structures | Central rule | Level |
| --- | --- | --- | --- |
| [LRU cache](/DSA-Guide/Systems-in-Practice/LRU-Cache/) | Hash map, doubly linked list | Remove the least recently used entry | Easy |
| [Matching engine](/DSA-Guide/Systems-in-Practice/Matching-Engine/) | Ordered price levels, FIFO queues, hash set | Best price first; earliest order at that price | Medium |
| [Task scheduler](/DSA-Guide/Systems-in-Practice/Task-Scheduler/) | Hash maps, graph, priority queue | Run the highest-priority *ready* task | Medium |

I'll keep these examples single-threaded, with small integer inputs and explicit APIs, so we can concentrate on the algorithms rather than the rest of a production system. Our cache won't handle expiration or persistence. We'll handle limit orders in the matching engine rather than implement an entire trading venue. The scheduler will choose an execution order without measuring wall-clock running time.

We'll work through an example first and then express the algorithm in pseudocode. At the end of each lesson you'll find complete **C++17** and **Python** programs with assertions, so you can run them yourself.

The necessary background appears in [Hash tables](/DSA-Guide/Hash-Tables/), [Doubly linked lists](/DSA-Guide/Node-Based-Data-Structures/Doubly-Linked-Lists/), [Priority queues](/DSA-Guide/Heaps/Priority-Queues/), [Binary search](/DSA-Guide/Searching/), and [Graph traversal](/DSA-Guide/Graphs/). You can return to those chapters whenever an operation here feels unfamiliar.
