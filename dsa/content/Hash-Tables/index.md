---
title: Hash tables
group: Data structures
order: 6
description: Use maps and sets to find information quickly, understand collisions, and solve introductory interview problems.
---

Suppose a school wants to look up a student's locker number from their student ID. If the records are kept in an ordinary list, we might have to inspect every record before finding the right one. We want to find a record using its ID without scanning the whole list.

A **hash table** helps us store and find information using a key, such as a student ID. It works by turning the key into a number that tells the program where to start looking in an array.

For example, a map could store student ID 12 with locker number 31. The student ID is the key and the locker number is the value. A set could store only the IDs of students who have submitted a form. In both cases we want to find a key quickly, even when there are many keys.

Under suitable hashing and load assumptions, lookup, insertion and deletion take expected constant time, apart from occasional resizing. This makes hash tables particularly useful for interview problems involving membership, counts and relationships between values.

Expected constant time means that, under the assumptions we will explain, the average amount of work does not grow with the number of stored keys. A particular lookup can still be slow. We will see why keys sometimes lead to the same position and how the table handles that problem before relying on the complexity claim.

| Lesson | Purpose |
| --- | --- |
| Understanding hash tables | Motivate direct addressing, maps, sets and hashing |
| Collisions and efficiency | Derive collision resolution and analyse storage and work |
| Implementing hash tables | Write both strategies, then use the standard library API |
| Interview applications | Recognise three common patterns and solve three Easy problems |

We assume familiarity with [Arrays](/DSA-Guide/Arrays/), [Algorithm Analysis](/DSA-Guide/Algorithm-Analysis/) and the distinction between an ADT and its implementation introduced in [Stacks and Queues](/DSA-Guide/Stacks-and-Queues/). An array is a sequence of indexed positions; with zero-based indexing, an array of length $m$ has positions 0 through $m-1$. The [Node-based data structures chapter](/DSA-Guide/Node-Based-Data-Structures/) introduces linked lists, which are one possible way to store colliding keys. Our implementation uses resizable array buckets. No knowledge of trees or advanced probability is required.

We will use pseudocode for the derivations. The complete language-specific implementations appear together after the concepts have been established. Detailed probabilistic hashing and specialised techniques are outside this introductory chapter.
