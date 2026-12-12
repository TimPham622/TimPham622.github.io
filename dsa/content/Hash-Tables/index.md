---
title: Hash tables
group: Data structures
order: 5
description: Use maps and sets to find information quickly, understand collisions, and solve introductory interview problems.
---

Suppose a school wants to look up a student's locker number from their student ID. If the records are kept in an ordinary list, we might have to inspect every record before finding the right one. We want to find a record using its ID without scanning the whole list.

A **hash table** is a data structure that uses a function of a key to decide where to store and retrieve information. It can implement a map (key-value associations) or a set (unique keys).

Under suitable hashing and load assumptions, lookup, insertion and deletion take expected constant time, apart from occasional resizing. This makes hash tables particularly useful for interview problems involving membership, counts and relationships between values.

| Lesson | Purpose |
| --- | --- |
| Understanding hash tables | Motivate direct addressing, maps, sets and hashing |
| Collisions and efficiency | Derive collision resolution and analyse storage and work |
| Implementing hash tables | Write both strategies, then use the standard library API |
| Interview applications | Recognise three common patterns and solve three Easy problems |

We assume familiarity with indexed arrays and the [Algorithm Analysis chapter](/DSA-Guide/Algorithm-Analysis/). An array is a sequence of indexed positions; with zero-based indexing, an array of length $m$ has positions 0 through $m-1$. No prior knowledge of linked lists, trees or probability beyond an intuitive idea of an average is required.

We will use pseudocode for the derivations. The complete language-specific implementations appear together after the concepts have been established. Detailed probabilistic hashing and specialised techniques are outside this introductory chapter.
