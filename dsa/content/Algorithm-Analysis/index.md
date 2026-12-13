---
title: Algorithm analysis
group: Foundations
order: 1
description: Measure how the work and memory requirements of a program grow with the size of its input.
---

Suppose we are writing a program to process the marks of students in a school. It works perfectly when there are twenty students. Would the same program still be practical if it were used to process the marks of every student in the state?

An **algorithm** is a sequence of instructions for solving a problem. More than one algorithm may solve the same problem correctly, but they can require very different amounts of work or memory.

For example, suppose you want to find whether a particular student ID appears in a list. You could read each ID until you find it. Alternatively, if the records are organised differently, you might be able to find it much more quickly. Both methods can return the correct answer. The question is what happens when the list gets larger.

In this chapter we will use small examples like adding marks or comparing pairs of marks. We will not assume that you know the faster method yet. First we need a way to describe the cost of each method.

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


