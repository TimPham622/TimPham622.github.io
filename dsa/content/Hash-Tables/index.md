---
title: Hash tables
group: Data structures
order: 7
description: Use maps and sets to find information quickly, understand collisions, and solve introductory interview problems.
---

A hash table uses a hash function to locate stored keys.

With an array, we can access an entry directly if we know its index. With a linked list, we can follow references from one node to the next. But what if we know the value that identifies a record rather than its position?

Suppose we have a school register and want to find a student's locker number using their student ID. We could search through the records one at a time. Instead, can we use the ID itself to work out where to look?

A hash table uses a hash function to determine where to look for a key in an array. We can use this to associate keys with values in a map, or to keep track of which keys are present in a set.

Under suitable hashing and load assumptions, hash tables support expected constant-time lookup and deletion, and expected amortised constant-time insertion. This makes them useful when we repeatedly need to find values, count occurrences or test membership.

| Lesson | Purpose |
| --- | --- |
| Understanding hash tables | Develop hashing from direct addressing and introduce maps and sets |
| Collisions and efficiency | Resolve collisions and analyse operation costs |
| Implementing hash tables | Implement collision resolution and use standard library maps and sets |
| Interview applications | Apply hash tables to common problem-solving patterns |

As with [Stacks and Queues](/DSA-Guide/Stacks-and-Queues/), we will distinguish between the operations an abstract data type provides and the structure used to implement them. Hash tables build on indexed storage from [Arrays](/DSA-Guide/Arrays/) and can use linked structures from [Node-based data structures](/DSA-Guide/Node-Based-Data-Structures/) to handle collisions.