---
title: Algorithms
group: Algorithms
order: 110
description: Understand why the steps we choose matter when solving a problem.
---

An algorithm is a precise procedure for solving a problem or completing a task. In the preceding chapters, we studied data structures and the operations they support. Arrays provide indexed access, hash tables support key-based lookup, and trees allow us to organise information through branching relationships. The focus here is on solving problems with these structures. The choice of data structure and the choice of algorithm are closely related. Organising information in a particular way can make some algorithms possible and others more efficient.

~~~context
{
  "title": "Mechanical instructions",
  "image": "jacquard-cards",
  "caption": "Punched cards on a Jacquard loom at the Museum of Science and Industry, Manchester.",
  "paragraphs": [
    "Long before electronic computers, the Jacquard loom used a sequence of punched cards to control which threads were lifted on each pass. Changing the cards changed the woven pattern without changing the machine itself."
  ],
  "reference": {
    "label": "Science Museum Group: Jacquard hand loom",
    "url": "https://collection.sciencemuseumgroup.org.uk/objects/co8405056/jacquard-hand-loom"
  }
}
~~~

## A. Why the steps matter

Different algorithms can solve the same problem while performing very different amounts of work.

Suppose we want to find the value 17 in the following sorted array.

~~~array
{"values":[3,8,12,17,24]}
~~~

One approach is to examine the values from left to right until we find the target.

~~~array
{"values":[3,8,12,17,24],"highlight":[0,1,2,3]}
~~~

This approach does not require the array to be sorted. However, if we know that the values are sorted, we can use that information. Examine the middle value first.

~~~array
{"values":[3,8,12,17,24],"highlight":[2]}
~~~

Since 17 is greater than 12, it cannot appear anywhere to the left of 12. We can eliminate that part of the array without examining its individual values. Both approaches can find the correct answer. The second approach uses a property of the input to avoid unnecessary work. This is a recurring idea in algorithm design.

| Available information | How an algorithm can use it |
| --- | --- |
| An array is sorted | Eliminate ranges of possible values |
| A binary tree satisfies the BST property | Eliminate entire subtrees |
| A heap satisfies the heap property | Access an extreme value directly |
| A trie shares common prefixes | Eliminate words with different beginnings |
| A hash table associates keys with values | Locate information without scanning the collection |

Many of the algorithms in this section will use properties of their inputs to reduce the amount of work required. Others will reorganise the input to create properties that make subsequent operations easier.

## B. Thinking about an algorithm

Before designing an algorithm, we need to understand the problem it must solve.

<!-- dsa-anchor: defining-the-problem -->

Consider the following questions.

- What information is given as input?
- What result must the algorithm produce?
- What assumptions can we make about the input?
- What happens in unusual cases, such as an empty collection or a missing value?

For example, an algorithm that searches a sorted array may rely on its ordering. If the input is not guaranteed to be sorted, the same approach may produce an incorrect result. The assumptions are part of the problem definition.

<!-- dsa-anchor: designing-the-steps -->

Once we understand the problem, we can decide how to process the available information. Sometimes the simplest approach is to examine every possible candidate. This can provide a useful starting point, even when a more efficient solution exists. We can then look for ways to reduce the work.

Can we eliminate candidates without examining them individually? Can we reuse a result that we have already computed? Can we divide the problem into smaller problems?

Different algorithmic techniques provide different answers to these questions.

<!-- dsa-anchor: correctness-and-termination -->

An algorithm must produce the required result for every allowed input. It must also finish after a finite number of steps.

Testing an implementation on examples helps us discover mistakes, but passing a collection of tests does not establish correctness for every possible input.

We should also understand why the steps produce the correct result and why the algorithm eventually terminates.

Throughout this section, we will examine the reasoning behind algorithms as well as their implementations.

<!-- dsa-anchor: efficiency -->

Once we have a correct algorithm, we can consider how much work it performs and how much additional memory it requires.

Use the tools developed in [Algorithm analysis](/DSA-Guide/Algorithm-Analysis/):

- Time and space complexity.
- Best-case, average-case and worst-case analysis.
- Asymptotic notation.
- Amortised analysis.

These allow us to compare approaches without relying on a particular computer or programming language. An efficient algorithm for one problem is not necessarily the best choice for another. The input size, available information and required operations all affect that choice.

## C. Algorithmic techniques

The following chapters develop several ways of approaching computational problems.

| Topic | Main idea |
| --- | --- |
| Bit manipulation | Work directly with the binary representation of values |
| Searching | Locate information while avoiding unnecessary examination |
| Sorting and selection | Rearrange values or identify particular ranked elements |
| Graph algorithms | Explore relationships between connected objects |
| Greedy algorithms | Make local choices that lead to a correct overall solution when the problem permits it |
| Shortest paths | Find minimum-cost routes through a network |
| Disjoint-set union | Maintain groups as connections are added |
| Minimum spanning trees | Connect vertices with minimum total edge weight |
| Dynamic programming | Store and reuse solutions to recurring subproblems |
| Backtracking and heuristic search | Explore possible solutions and use available information to guide or reduce the search |

These techniques are not independent. A shortest-path algorithm may use a heap to select its next vertex. A minimum spanning tree algorithm may use sorting and disjoint-set union. Dynamic programming may use arrays or hash tables to store previously computed results.

As we progress, we will combine familiar data structures with new algorithmic techniques. The aim is to understand why an approach works, recognise when it is applicable and determine how efficiently it solves the problem. We begin with Bit manipulation, where the representation of individual values provides opportunities to simplify computations.