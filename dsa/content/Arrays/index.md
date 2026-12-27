---
title: Arrays
group: Data structures
order: 3
description: Use indexed sequences, common operations, two pointers, sliding windows, prefix sums and grids.
---

An array stores a sequence of values that we access by index. An index essentially is the $n$'th position in the sequence. An array stores values in numbered positions. Knowing a position lets us read or change its value directly. In C++ and Python, we start the index at 0.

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
| [Array worked problems](/DSA-Guide/Arrays/Applications/) | Apply array patterns to interview problems |

The [Algorithm Analysis chapter](/DSA-Guide/Algorithm-Analysis/) explains the complexity notation. This chapter focuses on using arrays, not managing memory manually. The next lesson, [Stacks, queues and abstract data types](/DSA-Guide/Stacks-and-Queues/), builds on these operations. Hash Tables and Heaps use indexed storage too.
