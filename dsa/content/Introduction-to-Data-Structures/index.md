---
title: Introduction to data structures
group: Data structures
order: 20
description: Understand why the way we store information matters.
---

A data structure organises information so we can use it in a particular way.

## A. Why the way we store things matters

The way we organise data affects how much work we need to do.

Imagine keeping a list of student names and marks. If we want to read every mark, a list works quite well. If we often need to find one student's mark by their ID, it helps to organise the records by ID instead. The information hasn't changed, but the way we access it has.

This is why there are so many different data structures. Each gives us a particular way of storing and working with information. We usually care about a few operations: reading, finding, adding, changing and removing values. A structure that makes one operation cheap may make another more expensive, either in time or memory.

## B. Choosing a data structure

The operations a program needs help us choose how to organise its data.

| If we need to ... | A structure worth considering |
| --- | --- |
| Read a value by its position | Array |
| Retrieve the most recently added item first | Stack |
| Process items in the order they arrive | Queue |
| Find a record by its key | Hash table |
| Represent a hierarchy | Tree |

We don't need to know how these work yet. For now, notice that the choice depends on what the program actually does with its data. A stack, for example, describes the order in which we add and remove items; there can be different ways to store those items internally. We'll return to that distinction in [Stacks, queues and abstract data types](/DSA-Guide/Stacks-and-Queues/).

We'll start with [Arrays](/DSA-Guide/Arrays/), where we can give each value a position and see how even a simple arrangement affects the work our program has to do.
