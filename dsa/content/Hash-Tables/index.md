---
title: Hash tables
group: Data structures
order: 7
description: Use maps and sets to find information quickly, understand collisions, and solve introductory interview problems.
---

A hash table uses a hash function to locate stored keys.

In a statistics table we often count how many observations have a particular value. If the possible values are the integers one to ten, we can simply prepare ten labelled counters. But what if the values are student IDs, words or web addresses? Preparing one counter for every possible string would be impossible. We need a way to convert a key into a manageable storage position while still being able to recognise the original key. That is the problem hashing solves.

Imagine we have a school register and we know a student's ID, but want their locker number. With an ordinary list we might have to go through every record. I'd like to organise the records so we can use the ID itself to work out where to look.

A **hash table** helps us store and find information using a key, such as a student ID. It works by turning the key into a number that tells the program where to start looking in an array.

For instance, we could put student ID 12 and locker number 31 into a map. The ID is our key and 31 is the associated value. If we're only tracking who submitted a form, we can use a set of IDs. In either case, we're trying to find a key quickly as the collection grows.

Under suitable hashing and load assumptions, lookup, insertion and deletion take expected constant time, apart from occasional resizing. This makes hash tables particularly useful for interview problems involving membership, counts and relationships between values.

I want to be careful about what expected constant time means here. Under the assumptions we'll develop, the average work doesn't grow with the number of keys, but a particular lookup can still be slow. Before relying on that bound, we'll work through what happens when two keys lead to the same position.

| Lesson | Purpose |
| --- | --- |
| Understanding hash tables | Motivate direct addressing, maps, sets and hashing |
| Collisions and efficiency | Derive collision resolution and analyse storage and work |
| Implementing hash tables | Write both strategies, then use the standard library API |
| Interview applications | Recognise three common patterns and solve three Easy problems |

We assume familiarity with [Arrays](/DSA-Guide/Arrays/), [Algorithm Analysis](/DSA-Guide/Algorithm-Analysis/) and the distinction between an ADT and its implementation introduced in [Stacks and Queues](/DSA-Guide/Stacks-and-Queues/). An array is a sequence of indexed positions; with zero-based indexing, an array of length $m$ has positions 0 through $m-1$. The [Node-based data structures chapter](/DSA-Guide/Node-Based-Data-Structures/) introduces linked lists, which are one possible way to store colliding keys. Our implementation uses resizable array buckets. No knowledge of trees or advanced probability is required.

We will use pseudocode for the derivations. The complete language-specific implementations appear together after the concepts have been established. Detailed probabilistic hashing and specialised techniques are outside this introductory chapter.
