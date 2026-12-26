---
title: Building small systems
group: Applications
order: 40
description: Combine data structures to implement systems with multiple operations and shared invariants.
---

Hash tables allow us to find entries by key. Linked lists allow us to move known entries without shifting other elements. Heaps allow us to select an item according to its priority. A system may need several of these operations at once.

A cache stores a limited number of entries. We need to find entries by key, but we also need to determine which entry to remove when the cache becomes full.

A hash table supports the first operation, while a doubly linked list can maintain the order needed for the second. By combining the two, we can support both operations efficiently. However, combining data structures introduces another requirement: their contents must remain consistent after every operation. In this chapter, we build three small systems.

| Lesson | Main data structures | Behaviour |
| --- | --- | --- |
| [LRU cache](/DSA-Guide/Systems-in-Practice/LRU-Cache/) | Hash map, doubly linked list | Remove the least recently used entry |
| [Matching engine](/DSA-Guide/Systems-in-Practice/Matching-Engine/) | Ordered maps, FIFO queues, hash set | Match orders according to price and arrival order |
| [Task scheduler](/DSA-Guide/Systems-in-Practice/Task-Scheduler/) | Graph, hash maps, priority queue | Select the highest-priority task whose dependencies are satisfied |

For each system, we first define its behaviour, then choose data structures that support the required operations. We also identify the invariants that must hold between those structures and examine how each operation preserves them. Our implementations will be single-threaded and store their information in memory. This allows us to concentrate on the algorithms without introducing concurrency, persistent storage or network communication.
