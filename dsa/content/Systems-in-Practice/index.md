---
title: Building small systems
group: Applications
order: 40
description: Combine familiar data structures into three small working systems.
---

Suppose we now stop asking what a hash table or heap does *on its own* and ask what we can build by combining them. We already know how to find a key, preserve arrival order, and choose an item by priority. The next step is to decide which behaviour the system needs, then give each part of that behaviour a suitable data structure.

We will build three small systems. They share a useful pattern: **one structure finds or orders records; another structure tells us what to do next**. The challenge is keeping those structures in agreement after every operation.

| Lesson | Main structures | Central rule | Level |
| --- | --- | --- | --- |
| [LRU cache](/DSA-Guide/Systems-in-Practice/LRU-Cache/) | Hash map, doubly linked list | Remove the least recently used entry | Easy |
| [Matching engine](/DSA-Guide/Systems-in-Practice/Matching-Engine/) | Ordered price levels, FIFO queues, hash set | Best price first; earliest order at that price | Medium |
| [Task scheduler](/DSA-Guide/Systems-in-Practice/Task-Scheduler/) | Hash maps, graph, priority queue | Run the highest-priority *ready* task | Medium |

An implementation is not the whole production system. We will use single-threaded code, small integer inputs and explicit APIs so you can see the underlying algorithm. The cache omits expiration and persistence. The matching engine handles limit orders, not a trading venue's complete rule book. The scheduler chooses an execution order; it does not measure wall-clock running time.

Each lesson first works through an example, derives language-neutral pseudocode, and finishes with a complete **C++17** program and a complete **Python** program. The programs include assertions so you can run them directly.

The necessary background appears in [Hash tables](/DSA-Guide/Hash-Tables/), [Doubly linked lists](/DSA-Guide/Node-Based-Data-Structures/Doubly-Linked-Lists/), [Priority queues](/DSA-Guide/Heaps/Priority-Queues/), [Binary search](/DSA-Guide/Searching/), and [Graph traversal](/DSA-Guide/Graphs/). You can return to those chapters whenever an operation here feels unfamiliar.
