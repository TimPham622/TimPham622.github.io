---
title: Algorithms
group: Algorithms
order: 12
description: Understand why the steps we choose matter when solving a problem.
---

An algorithm is a precise procedure for solving a problem or completing a task.

## A. Why the steps matter

Different algorithms can solve the same problem with very different amounts of work.

Suppose we're looking for the number 17 in a sorted list containing 3, 8, 12, 17 and 24. We could read from the beginning until we find it. Or we could look at the middle value, 12, and notice that 17 cannot be anywhere before it. We can then ignore that part of the list.

Both approaches can find the right value. The second uses a property of the input, its sorted order, to avoid unnecessary work. On a short list the difference hardly matters, but when the list grows it can make a big difference. We'll study this idea properly in [Searching algorithms](/DSA-Guide/Searching/).

## B. Thinking about an algorithm

A useful algorithm needs a clearly defined task and a method that produces the intended result.

I'd start by working out what information we have, what answer we need and which steps will get us there. We also need to consider what happens when the input is empty, or when the value we're looking for isn't there. For the problems in this guide, the method must finish and give the correct result for every allowed input.

The [Algorithm analysis](/DSA-Guide/Algorithm-Analysis/) chapter gives us a way to compare the work and memory required by different approaches. The data structures we've studied also affect which approaches are available. For instance, an ordered sequence lets us rule out a whole range of values at once.

We'll begin with [Bit manipulation](/DSA-Guide/Bit-Manipulation/), looking at how operations on binary digits can solve small problems directly. Later chapters cover searching, sorting, networks and ways to break a problem into smaller parts.
