---
title: Arrays
group: Data structures
order: 3
description: Use indexed sequences, common operations, two pointers, sliding windows, prefix sums and grids.
---

An array stores a sequence of values that we access by index.

When you enter measurements into a calculator's statistics list, each observation gets a position. You can refer to the third observation without naming every observation separately. An array is the same idea made available to a program.

We can also look at a time-series table this way. Each time has a corresponding measurement. If the measurements are equally spaced in time, we can often store the values in order and use their indices to tell which time they belong to.

Imagine we're recording a temperature every day at a weather station. We might want the reading from a particular day, or we might want to add tomorrow's reading and find the warmest three-day period. If we gave each day its own variable, we'd have to keep changing the program as the number of days grew.

An **array** stores values in numbered positions. Knowing a position lets us read or change its value directly.

~~~array
{"values":[18,21,19,24,22],"highlight":[2],"caption":"The third reading is at index 2."}
~~~

I'll use array for the general idea of an indexed sequence here. In practice, we'll work with C++ vectors and Python lists, which can grow and offer similar operations even though they store things differently.

| Lesson | Purpose |
| --- | --- |
| [Array operations](/DSA-Guide/Arrays/Operations/) | Indexing, traversal, insertion, deletion and operation costs |
| [Array patterns](/DSA-Guide/Arrays/Patterns/) | Two pointers, sliding windows and prefix sums |
| [Two-dimensional arrays](/DSA-Guide/Arrays/Two-Dimensional/) | Rows, columns and nested collections |
| [Advanced array patterns](/DSA-Guide/Arrays/Advanced-Patterns/) | Read/write pointers, variable windows, prefix frequencies, difference arrays and rectangle sums |

The [Algorithm Analysis chapter](/DSA-Guide/Algorithm-Analysis/) explains the complexity notation. This chapter focuses on using arrays, not managing memory manually. The next lesson, [Stacks, queues and abstract data types](/DSA-Guide/Stacks-and-Queues/), builds on these operations. Hash Tables and Heaps use indexed storage too.
