---
title: Arrays
group: Data structures
order: 3
description: Use indexed sequences, common operations, two pointers, sliding windows, prefix sums and grids.
---

Suppose a weather station records a temperature each day. We want to read a particular day's temperature, add tomorrow's reading, or calculate the warmest three-day period. Separate variables would make these tasks difficult when the number of days changes.

An **array** stores values in numbered positions. Knowing a position lets us read or change its value directly.

~~~array
{"values":[18,21,19,24,22],"highlight":[2],"caption":"The third reading is at index 2."}
~~~

We use the word array for the common indexed-sequence idea. C++ vectors and Python lists are practical growing sequences with similar operations but different internal storage.

| Lesson | Purpose |
| --- | --- |
| [Array operations](/DSA-Guide/Arrays/Operations/) | Indexing, traversal, insertion, deletion and operation costs |
| [Array patterns](/DSA-Guide/Arrays/Patterns/) | Two pointers, sliding windows and prefix sums |
| [Two-dimensional arrays](/DSA-Guide/Arrays/Two-Dimensional/) | Rows, columns and nested collections |
| [Advanced array patterns](/DSA-Guide/Arrays/Advanced-Patterns/) | Read/write pointers, variable windows, prefix frequencies, difference arrays and rectangle sums |

The [Algorithm Analysis chapter](/DSA-Guide/Algorithm-Analysis/) explains the complexity notation. This chapter focuses on using arrays, not managing memory manually. The next lesson, [Stacks, queues and abstract data types](/DSA-Guide/Stacks-and-Queues/), builds on these operations. Hash Tables and Heaps use indexed storage too.
