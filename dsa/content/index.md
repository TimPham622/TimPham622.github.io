---
title: DSA Guide
description: Study data structures and algorithms through mathematical explanations, diagrams and C++17 and Python implementations.
---

Data structures organise information; algorithms process it.

Many mathematical ideas have direct applications in algorithms: an exponential function describes repeated halving, a recurrence calculates a balance, a moving average reuses observations, and a network represents connections. Data structures and algorithms turn such ideas into procedures that a computer can carry out. Throughout the guide, familiar mathematical situations and everyday examples motivate the method before the formal rules and implementation.

A data structure is a way of organising information so that a program can use it efficiently. An algorithm is a set of instructions for solving a problem using that information.

Start with [Algorithm analysis](/DSA-Guide/Algorithm-Analysis/). It explains how to compare the work and memory needed by different programs. The [Introduction to data structures](/DSA-Guide/Introduction-to-Data-Structures/) explains why the way we organise information matters. Next, [Arrays](/DSA-Guide/Arrays/) introduces indexed sequences, their operations, two pointers, sliding windows, prefix sums and difference arrays. [Stacks, queues and abstract data types](/DSA-Guide/Stacks-and-Queues/) explains how a collection's operations determine the order in which we use its values, including monotonic stacks and queues. [Recursion](/DSA-Guide/Recursion/) explains smaller subproblems, function calls and recursive complexity. [Node-based data structures](/DSA-Guide/Node-Based-Data-Structures/) introduces linked storage, alternative implementations of stacks and queues, and fast and slow pointers. [Hash tables](/DSA-Guide/Hash-Tables/) shows how to find information by a key without reading an entire collection. [Trees and binary search trees](/DSA-Guide/Trees/) introduces branching, traversal, ordered keys, AVL trees and red-black trees. [Heaps](/DSA-Guide/Heaps/) explains how to repeatedly select the smallest or largest item as new items arrive. [Tries](/DSA-Guide/Tries/) organise strings by their shared prefixes.

The Algorithms group begins with [Algorithms](/DSA-Guide/Introduction-to-Algorithms/), an introduction to why the steps we choose matter. It continues with [Bit manipulation](/DSA-Guide/Bit-Manipulation/) and [Searching algorithms](/DSA-Guide/Searching/), followed by [Sorting fundamentals](/DSA-Guide/Sorting-Fundamentals/), [Efficient sorting](/DSA-Guide/Efficient-Sorting/) and [Non-comparison sorting](/DSA-Guide/Non-Comparison-Sorting/). [Sorting worked problems](/DSA-Guide/Sorting-Worked-Problems/) brings together techniques from all three sorting chapters. [Representing connections](/DSA-Guide/Representing-Connections/) prepares for [Graphs](/DSA-Guide/Graphs/). [Greedy algorithms](/DSA-Guide/Greedy-Algorithms/) introduces permanent choices before [Shortest paths](/DSA-Guide/Shortest-Paths/), [Disjoint-set union](/DSA-Guide/Disjoint-Set-Union/) and [Minimum spanning trees](/DSA-Guide/Minimum-Spanning-Trees/). [Dynamic programming](/DSA-Guide/Dynamic-Programming/) expands the recursion chapter's memoisation preview. [Backtracking and heuristic search](/DSA-Guide/Backtracking-and-Search/) explores decisions, Sudoku and A*.

Advanced topics develops [Probabilistic data structures](/DSA-Guide/Probabilistic-Data-Structures/) and [Computational complexity](/DSA-Guide/Computational-Complexity/), including $P$, NP, reductions, SAT and TSP.

The Applications group is the next step after the individual techniques: [Building small systems](/DSA-Guide/Systems-in-Practice/) combines data structures in an LRU cache, a price–time matching engine and a dependency-aware task scheduler. Each lesson derives one algorithm and ends with executable C++17 and Python implementations. These examples are small systems, not full production services.

You don't need to know any of these structures before we begin. I'll assume you're familiar with variables, arrays, loops and conditions, as well as some algebra, sequences and logarithms. We'll introduce the technical terms as we need them.

I'd start by reading the explanation and tracing the worked example, before opening either implementation. We use pseudocode to describe the same instructions without committing to C++ or Python syntax.

For the problems with collapsible solutions, you'll find the reasoning alongside the code inside the solution.

