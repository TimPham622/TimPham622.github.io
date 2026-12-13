---
title: Algorithm analysis
group: Foundations
order: 1
description: Measure how the work and memory requirements of a program grow with the size of its input.
---

Algorithm analysis goes through the idea of how programs run. How do programs handle when there is less input? What happens when it undergoes through a crazy amount of load? Essentially, how do algorithms grow in "speed" as input increases.

We can bring in the example of a student database. 

If you want to find whether a particular student ID appears, you could do an approach where you read each ID until you find it. That seems quite stupid if your data is structured like that, so suppose you have found a better approach. Both methods can return the correct answer, but algorithm analysis is what what happens when the list gets larger. 

Algorithm analysis can be thought of through finding a way to describe the cost of each method.....so how is that measured? 

We could time a program using a clock, but this would tell us how it performed on one particular computer with one particular input. So we need to find a way to make it valid for all programs. No need for this blazingly fast program to annihilate this uni student's program in speed. Instead, we will develop a way to describe how its requirements change as the input grows.

| Quantity | What we measure |
| --- | --- |
| Time complexity | How the number of operations grows |
| Space complexity | How the amount of memory needed grows |

This measurement is arbitrary since we are only focusing on the 'rate' on how it grows.....just like calculus!

The time complexity lesson introduces Big O, Big Omega and Big Theta. The space complexity lesson uses the same mathematical ideas to measure storage.


