---
title: Algorithm analysis
group: Foundations
order: 1
description: Measure how the work and memory requirements of a program grow with the size of its input.
---

Algorithm analysis measures how resource requirements grow with input size.

Think about two different mobile plans. One has a fixed monthly fee; another charges for each gigabyte used. We could write a function for each plan and compare their graphs. We would not choose a plan from a single bill: the better plan depends on how much data we use.

Programs have costs that depend on input size too. We can treat the number of operations as a function of the amount of data. Comparing those functions tells us which method will cope better when the input grows. This is the mathematical idea behind algorithm analysis, and it applies even before we choose a programming language.

Suppose a school has a register of student IDs. We want to check whether a particular ID exists. One method reads the IDs one at a time. Another takes advantage of their order, if they have already been sorted. Both methods can give the correct answer. To compare them, we need to ask how the amount of work changes as the register grows.

Timing a program on a clock is useful in practice, but the result depends on the particular computer, input and implementation. Here we count operations and storage requirements instead. The count describes the algorithm under a stated model, so we can compare growth without needing to choose one particular machine.

| Quantity | What we measure |
| --- | --- |
| Time complexity | How the number of operations grows |
| Space complexity | How the amount of memory needed grows |

The important connection to calculus is that we compare how cost grows as input size changes. We do not have to differentiate a running-time function to analyse an algorithm. Instead, we identify the terms that matter most for large inputs.

The time complexity lesson introduces Big O, Big Omega and Big Theta. The space complexity lesson uses the same mathematical ideas to measure storage.


