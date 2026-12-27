---
title: Recursion
group: Data structures
order: 5
description: Solve smaller versions of a problem, understand call frames and analyse recursive algorithms.
---

The call stack tracks unfinished function calls, including recursive calls. Recursion solves problems by having a function call itself. Consider a savings account with an initial balance $B_0$. Each month, the account earns interest at rate $r$ and receives a deposit $d$. We can express the balance of the following month as

$$
B_{n+1}=(1+r)B_n+d
$$

To calculate the balance after three months, we first need the balance after two months. To calculate that, we need the balance after one month. Eventually, we reach the initial balance $B_0$, which is already known.

This is an example of a recurrence relation, where we define a value in terms of earlier values. At each step, we are solving a smaller instance of the same problem until we reach one whose answer we already know. We can apply this same idea to programming through a technique called **recursion**.

Recursion is a technique in which a function calls itself to solve smaller instances of the same problem. Instead of solving the entire problem directly, we express its solution in terms of smaller problems. However, just as our savings account example eventually reaches the known initial balance, a recursive function needs a condition under which it stops calling itself. We refer to this as the **base case**.

Every chain of recursive calls must eventually reach a stopping condition for the algorithm to terminate. As we work through this chapter, we will explore how to express problems recursively and how the call stack keeps track of unfinished function calls.

~~~tikz Searching a folder leads to smaller folder searches
\begin{tikzpicture}
\node[dsa cell,minimum width=2.1cm] (a) at (0,0) {Documents};
\node[dsa cell,minimum width=1.8cm] (b) at (-1.5,-1.3) {School};
\node[dsa cell,minimum width=1.8cm] (c) at (1.5,-1.3) {Photos};
\node[dsa cell,dsa highlight,minimum width=1.8cm] (d) at (-1.5,-2.6) {Maths};
\foreach \x/\y in {a/b,a/c,b/d}{\draw[dsa arrow] (\x)--(\y);}
\end{tikzpicture}
~~~

~~~context
{
  "title": "Searching a folder hierarchy",
  "image": "directory-tree",
  "caption": "Konqueror file manager displaying a directory hierarchy.",
  "paragraphs": [
    "A file search that includes subfolders must visit the contents of each folder and continue into its children. Python provides os.walk for visiting every directory in a directory hierarchy and obtaining the names of its files and subdirectories.",
    "Recursion provides a natural way to describe this task: process the current folder, then solve the same task for each subfolder. Later, tree traversal applies this idea to nodes connected in branches."
  ],
  "reference": {
    "label": "Python documentation: os.walk",
    "url": "https://docs.python.org/3/library/os.html#os.walk"
  }
}
~~~

The [Stacks and Queues lesson](/DSA-Guide/Stacks-and-Queues/) established the last-in, first-out ordering of stacks. This chapter explains how that ordering applies to unfinished function calls. The [Algorithm Analysis chapter](/DSA-Guide/Algorithm-Analysis/) introduced the cost of recursive examples; here we derive and implement the technique itself.

| Lesson | Purpose |
| --- | --- |
| [Understanding recursion](/DSA-Guide/Recursion/Understanding-Recursion/) | Base cases, smaller problems, returning values and termination |
| [The call stack](/DSA-Guide/Recursion/Call-Stack/) | Call frames, suspended execution, unwinding and iterative alternatives |
| [Recursive algorithms](/DSA-Guide/Recursion/Recursive-Algorithms/) | Recurrences, branching, divide and conquer and memoisation |
| [Recursion worked problems](/DSA-Guide/Recursion/Applications/) | Apply recursive algorithms to interview problems |

Recursion is an algorithmic technique, introduced here alongside the data structures it helps us use. The later linked-list, tree and graph lessons build on it. Dynamic programming will extend the idea of reusing answers to smaller problems.
