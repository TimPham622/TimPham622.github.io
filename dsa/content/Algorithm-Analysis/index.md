---
title: Algorithm analysis
group: Foundations
order: 1
description: Measure how the work and memory requirements of a program grow with the size of its input.
---

Suppose we are writing a program to process the marks of students in a school. It works perfectly when there are twenty students. Would the same program still be practical if it were used to process the marks of every student in the state?

An **algorithm** is a sequence of instructions for solving a problem. More than one algorithm may solve the same problem correctly, but they can require very different amounts of work or memory.

We could time a program using a clock, but this would tell us how it performed on one particular computer with one particular input. Instead, we will develop a way to describe how its requirements change as the input grows.

| Quantity | What we measure |
| --- | --- |
| Time complexity | How the number of operations grows |
| Space complexity | How the amount of memory needed grows |

We will begin with small programs that read numbers, repeat instructions and store results. There is no need to know any particular searching or sorting algorithm. We assume only basic familiarity with variables, lists or arrays, conditions, loops and the mathematics of functions, sequences and logarithms.

::: note A model, not a stopwatch
Complexity describes growth under stated assumptions. It is not a prediction of an exact runtime in seconds or an exact number of bytes on a particular computer.
:::

The time complexity lesson introduces Big O, Big Omega and Big Theta. The space complexity lesson uses the same mathematical ideas to measure storage.
