---
title: Space complexity
order: 20
description: Derive total and auxiliary memory requirements, including temporary arrays and recursion stacks.
---

Space complexity describes how memory requirements grow with input size.

## A. Counting stored values

The easiest way to understand space complexity is to distinguish how many times we use memory from how much memory we need at any one time.

Suppose we want to add all the marks in a class:

~~~pseudocode
total ← 0
FOR EACH mark IN marks
    total ← total + mark
END FOR
~~~
Think of `total` as a single box that stores a number. Every time we add a mark, we replace the number inside the box rather than create another box. Whether there are 10 students or 10,000 students, we still only need one variable to store the running total.

~~~tikz Four input values and a separate running total occupy a fixed number of extra storage cells.
\begin{tikzpicture}
  \foreach \i/\v in {0/7,1/4,2/9,3/6}{
    \node[dsa cell,minimum width=1.2cm] at (1.2*\i,0) {\v};
    \node[dsa index] at (1.2*\i,.65) {\i};
  }
  \node[below,font=\small] at (1.8,-.45) {Input marks};
  \node[dsa cell,dsa highlight,minimum width=1.2cm] at (6,0) {26};
  \node[below,font=\small] at (6,-.45) {Running total};
\end{tikzpicture}
~~~

If the input doubles in length, the input array doubles in size, but the extra storage for the loop does not.

::: definition Total and auxiliary space
Total space measures the peak amount of storage in use, including the input and any output retained in memory.

Auxiliary space measures the peak additional working storage needed by the algorithm, excluding the input and required output.
:::

Some references count newly allocated output as auxiliary space. In this chapter we separate required output from working storage and state its size explicitly. When a problem uses a different convention, follow that convention.

Under our fixed-size-value model, an array of $n$ numbers uses $\Theta(n)$ space. The summation program has $\Theta(n)$ total space and $\Theta(1)$ auxiliary space. Its scalar result also occupies $\Theta(1)$ space.

The word **scalar** means a single value, such as a number, rather than an array of values.

::: example Input, working and output space
Suppose the input contains 100 marks and the program keeps a running total. For illustration, count one storage cell per mark and one for the total, ignoring a few fixed-size loop variables.

**Solution**

| Kind of storage | Number of cells |
| --- | --- |
| Input | 100 |
| Working storage and result | 1 |
| Total | 101 |

The running total is also the final answer, so it is not necessary to count it twice. If the input has 1,000 marks instead, the total becomes 1,001 cells, but the additional storage is still fixed. In general, total space grows as $\Theta(n)$ and working space is bounded by $O(1)$.
:::

## B. Why we count the peak

Peak storage is the greatest amount of memory needed at one time.

Suppose you are solving a long problem on a calculator and have one sheet of working paper. You can erase and reuse the space once a calculation is finished. The amount of paper required depends on the greatest amount of working that must be visible at one time, not the total number of symbols you wrote throughout the afternoon.

A program can reuse memory in the same way. A time-series graph can record the amount of occupied space at each step. The highest point is the capacity we need. If two temporary lists are needed simultaneously, their sizes must be added at that moment; if they are used one after another, the same space can be reused.

A variable declared inside a loop may be created many times during execution, but if only one instance exists at any moment, its peak space is constant.

~~~pseudocode
FOR EACH mark IN marks
    adjusted ← mark + 1
    // Use adjusted, then discard it.
END FOR
~~~

The loop performs linear work. It does not retain all the adjusted marks.

Now suppose we actually want to retain all the adjusted values for later processing, without changing the original array.

~~~pseudocode
adjusted ← EMPTY ARRAY

FOR EACH mark IN marks
    APPEND mark + 1 TO adjusted
END FOR
~~~

~~~tikz The input array and a retained adjusted array have the same number of elements.
\begin{tikzpicture}
  \foreach \i/\v/\w in {0/7/8,1/4/5,2/9/10,3/6/7}{
    \node[dsa cell,minimum width=1.15cm] (a\i) at (1.15*\i,0) {\v};
    \node[dsa cell,dsa highlight,minimum width=1.15cm] (b\i) at (1.15*\i,-1.55) {\w};
    \draw[dsa arrow] (a\i)--(b\i);
  }
  \node[left,font=\small] at (-.65,0) {Input};
  \node[left,font=\small] at (-.65,-1.55) {New array};
\end{tikzpicture}
~~~

The newly allocated array grows to $n$ elements. If the array is the required output, it needs $\Theta(n)$ output space and the algorithm uses $\Theta(1)$ auxiliary space (excluding that output). If it is merely a temporary array used to compute a scalar answer, it requires $\Theta(n)$ auxiliary space.

The time is $\Theta(n)$ under the usual amortised constant-time append model. The total space is $\Theta(n)$ in either case.

An append adds an item at the end of an array that can grow. Occasionally the array needs a larger allocation and the old values must be copied. When capacity grows by a fixed factor, these occasional costs spread over many appends, giving constant average cost per append over the sequence. We call this **amortised** constant time. It is different from averaging over random inputs. The hash table lesson will explain this idea using a concrete doubling example.

::: rule Counting storage
Count values that are simultaneously retained. Do not add the storage used by every iteration unless those values all remain in memory.
:::

We count storage cells rather than exact bytes. An implementation may store a number directly, or store a reference that tells it where to find the number. A growing array may also reserve extra positions for future additions. These details affect the number of bytes, but a fixed-size value still contributes a fixed amount of storage in our model. These details matter for exact memory measurements, but the growth model is sufficient when each element needs a bounded amount of space.

## C. Constant, linear and quadratic storage

Storage can remain fixed, grow linearly or grow quadratically.

We have seen constant extra storage for a running total and linear storage for a copy of the input. What would cause quadratic storage?

Suppose we want to record whether every pair of students has matching marks. Instead of returning one count as in the time lesson, we retain a square table in which row $i$ and column $j$ refer to students $i$ and $j$.

~~~pseudocode
n ← LENGTH(marks)
same ← NEW ARRAY[n][n] FILLED WITH 0

FOR i ← 0 TO n - 1
    FOR j ← 0 TO n - 1
        IF marks[i] = marks[j] THEN
            same[i][j] ← 1
        ELSE
            same[i][j] ← 0
        END IF
    END FOR
END FOR
~~~

~~~tikz A four-by-four table retains one value for every ordered pair of students.
\begin{tikzpicture}[x=.8cm,y=.8cm]
  \foreach \i in {0,...,3}{
    \node[dsa index] at (-.6,-\i) {\i};
    \node[dsa index] at (\i,.6) {\i};
    \foreach \j in {0,...,3}{
      \ifnum\i=\j
        \node[dsa cell,dsa highlight,minimum width=7mm,minimum height=7mm] at (\j,-\i) {1};
      \else
        \node[dsa cell,minimum width=7mm,minimum height=7mm] at (\j,-\i) {0};
      \fi
    }
  }
  \node[left,font=\small] at (-.9,-1.5) {Row};
  \node[above,font=\small] at (1.5,.85) {Column};
\end{tikzpicture}
~~~

There are $n$ rows, each with $n$ entries, so there are $n^2$ entries. The output table requires $\Theta(n^2)$ storage. The construction needs $\Theta(n^2)$ time because it fills every cell.

If we only want a count of matching pairs, keeping the entire table is unnecessary. The count can be updated in a single variable. The same nested-loop pattern can require quadratic time and constant auxiliary space.

::: example Time and space
One program compares every ordered pair of marks and counts equal pairs. Another stores the result of every comparison in a table. Compare the time and space requirements.

**Solution**

Both make $n^2$ comparisons and take $\Theta(n^2)$ time.

The first retains a scalar count, so its auxiliary space is $\Theta(1)$ and total space is $\Theta(n)$ including the input. The second retains an $n$ by $n$ table. Its output and total space are $\Theta(n^2)$, while its additional working storage outside the table is constant.
:::

The diagram above assumes four distinct marks, so only comparisons of a student with themselves produce 1. If two students share a mark, the corresponding off-diagonal cells are also 1. The number of cells does not change.

::: example Comparison table
For marks `[7, 4, 7]`, construct the comparison table.

**Solution**

| Row / column | 0 | 1 | 2 |
| --- | --- | --- | --- |
| 0 | 1 | 0 | 1 |
| 1 | 0 | 1 | 0 |
| 2 | 1 | 0 | 1 |

For example, row 0 column 2 is 1 because the marks at positions 0 and 2 are both 7. Even though only five cells contain 1, all nine cells are stored. The space depends on the number of positions, not the number of matches.
:::

## D. Reusing storage and modifying an input

Reusing memory can reduce extra space requirements.

A recurrence relation for a reducing-balance account uses the previous balance to find the next one. If we only need the final balance, we can replace the old balance once the new one has been calculated. If we need a statement of every balance, we must retain the history. The calculation is the same, but the requested output changes the memory requirement. This distinction will return in dynamic programming.

If the caller permits changing the original marks, there may be no need to allocate a second array at all.

~~~pseudocode
FOR i ← 0 TO LENGTH(marks) - 1
    marks[i] ← marks[i] + 1
END FOR
~~~

The assignment by index replaces each element in the existing array rather than creating a separate copy.

The original array is updated in place. The algorithm takes $\Theta(n)$ time and uses $\Theta(1)$ auxiliary space. This solution is not appropriate if the caller needs the original marks unchanged.

Temporary storage can also be reused. If we create a temporary array, finish using it, discard it, and then create another of the same size, their peak combined requirement is not the sum of both allocations, provided the first is no longer live. Actual runtimes may retain released memory internally; the model counts live storage.

~~~context
{
  "title": "Browser caching",
  "paragraphs": [
    "When you revisit a webpage, the browser may already have saved its images, stylesheets and other resources. Keeping those responses can avoid downloading them again when they are still valid.",
    "The cache consumes storage in exchange for less network work and faster access. Caching instructions determine when a saved response can be reused or must be checked again."
  ],
  "reference": {
    "label": "MDN: HTTP caching",
    "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching"
  }
}
~~~

## E. Function calls and the call stack

Active function calls occupy space on the call stack.

We use the following examples to introduce peak storage. The [Recursion chapter](/DSA-Guide/Recursion/Call-Stack/) develops the execution model, return values and iterative alternatives after the stack ADT is introduced.

A function call needs enough information to continue after the function returns. This generally includes local variables, arguments and the place to resume execution. We will represent this information as a **stack frame**.

A call stack records the function calls that have started but not yet finished. When one function calls another, the second frame is added. When it returns, its frame can be removed. The last frame added is the first one removed.

Imagine placing a note for each unfinished function call on a pile. To start a new call, place its note on top. When the call returns, remove that note and continue the work written on the note beneath it. This is why the structure is called a stack.

Consider counting down recursively. The function returns the number of positive integers from $n$ down to 1.

~~~pseudocode
FUNCTION count_down(n)
    IF n = 0 THEN
        RETURN 0
    END IF

    RETURN 1 + count_down(n - 1)
END FUNCTION
~~~

Assume $n$ is nonnegative and that sufficient storage is available for the recursive calls. The call with $n=3$ cannot finish until the call with $n=2$ returns, and so on.

Follow the calls in order:

| Event | Unfinished calls, oldest first |
| --- | --- |
| Start `count_down(3)` | 3 |
| Call `count_down(2)` | 3, 2 |
| Call `count_down(1)` | 3, 2, 1 |
| Call `count_down(0)` | 3, 2, 1, 0 |
| Return 0 | 3, 2, 1 |
| Return 1 | 3, 2 |
| Return 2 | 3 |
| Return 3 | `None` |

Each waiting call needs to remember that it must add one to the result of the next call. The maximum storage occurs just before the first return.

~~~tikz At the deepest point of count_down(3), four active call frames are retained.
\begin{tikzpicture}
  \node[dsa cell,minimum width=4.2cm] (a) at (0,0) {count\_down(3)};
  \node[dsa cell,minimum width=4.2cm] (b) at (0,.8) {count\_down(2)};
  \node[dsa cell,minimum width=4.2cm] (c) at (0,1.6) {count\_down(1)};
  \node[dsa cell,dsa highlight,minimum width=4.2cm] (d) at (0,2.4) {count\_down(0)};
  \node[right,font=\small] at (2.2,2.4) {Current call};
  \draw[dsa arrow] (-2.6,0)--(-2.6,2.4) node[above,font=\small] {New calls};
  \node[below,font=\small] at (0,-.45) {Earlier calls wait for the result};
\end{tikzpicture}
~~~

There are $n+1$ active frames at the deepest point, each containing a fixed amount of information. In an ordinary call-stack model without optimisations, both time and auxiliary space are $\Theta(n)$.

The same result can be computed with an iterative loop using constant extra storage, or simply returned directly as $n$. The purpose of the recursive code is to see why unfinished calls occupy memory.

::: note Recursion assumptions
Some implementations may eliminate or change function calls through optimisation. Others impose limits on recursion depth. We are analysing the call structure expressed in pseudocode, assuming each unfinished call has a frame. We are not predicting the exact memory usage of a particular implementation.
:::

## F. Logarithmic and branching recursion

Recursive space depends on the maximum number of simultaneously active calls.

What if a function divides its argument by two on each call?

~~~pseudocode
FUNCTION levels(n)
    IF n ≤ 1 THEN
        RETURN 0
    END IF

    RETURN 1 + levels(FLOOR(n / 2))
END FUNCTION
~~~

For $n=16$, the arguments are 16, 8, 4, 2 and 1. There are five active frames at the deepest point.

In general, for $n\geq1$ the peak number of frames is $\lfloor\log_2 n\rfloor+1$. Both the time and auxiliary space therefore grow as $\Theta(\log n)$ for large $n$.

Now return to the two-branch counting function from the time lesson.

~~~pseudocode
FUNCTION count_plans(n)
    IF n = 0 THEN
        RETURN 1
    END IF

    RETURN count_plans(n - 1) + count_plans(n - 1)
END FUNCTION
~~~

It makes $2^{n+1}-1$ calls, but it does not keep all these calls active at the same time. The first recursive call finishes before the second starts. Each completed branch releases its frames.

~~~tikz A binary call tree of depth three has many calls in total, but only one root-to-leaf path is active at a time.
\begin{tikzpicture}[level distance=1.15cm,
 level 1/.style={sibling distance=4.8cm},
 level 2/.style={sibling distance=2.4cm},
 level 3/.style={sibling distance=1.2cm},
 every node/.style={dsa node,minimum size=7mm,font=\small},
 edge from parent/.style={dsa edge}]
\node[dsa highlight] {3}
 child {node[dsa highlight] {2}
   child {node[dsa highlight] {1}
      child {node[dsa highlight] {0}} child {node {0}}}
   child {node {1} child {node {0}} child {node {0}}}}
 child {node {2}
   child {node {1} child {node {0}} child {node {0}}}
   child {node {1} child {node {0}} child {node {0}}}};
\end{tikzpicture}
~~~

There are at most $n+1$ active calls on any path. Under the fixed-size arithmetic and sequential execution model, the auxiliary space is $\Theta(n)$ even though the time is $\Theta(2^n)$.

For $n=3$, the call tree contains $1+2+4+8=15$ calls. At the deepest moment, only 4 calls are waiting or running. When the left branch finishes, those calls are removed before the right branch begins. This is the difference between counting all visits in a tree and counting the longest chain of unfinished calls.

The deepest chain has $n$ edges and $n+1$ nodes. Each node represents a call with fixed-size information in our model, so the maximum memory grows with $n$, not with the total number of branches.

If the program instead stored all $2^n$ plans, it would have exponential output space. Storing each plan explicitly as a length-$n$ sequence of choices would require $\Theta(n2^n)$ output cells.

::: rule Recursive space
For sequential recursion, count the maximum number of simultaneously active calls and the storage retained by each. The total number of calls measures work, not necessarily peak memory.
:::

## G. Combining time and space analysis

Time and space measure different resource requirements.

For the following examples, the input is an already stored array of $n$ fixed-size values unless otherwise stated. Required output is reported separately.

| Operation | Time | Auxiliary space | Required output space |
| --- | --- | --- | --- |
| Read first value | $\Theta(1)$ | $\Theta(1)$ | $\Theta(1)$ |
| Sum all values | $\Theta(n)$ | $\Theta(1)$ | $\Theta(1)$ |
| Produce an adjusted copy | $\Theta(n)$ | $\Theta(1)$ | $\Theta(n)$ |
| Count equal pairs | $\Theta(n^2)$ | $\Theta(1)$ | $\Theta(1)$ |
| Produce a square comparison table | $\Theta(n^2)$ | $\Theta(1)$ | $\Theta(n^2)$ |
| Count levels recursively (scalar argument) | $\Theta(\log n)$ | $\Theta(\log n)$ | $\Theta(1)$ |
| Count two-choice plans recursively (scalar argument) | $\Theta(2^n)$ | $\Theta(n)$ | $\Theta(1)$ |

For the two scalar recursion examples, the input itself occupies a constant number of machine words under our model. If we measure input size in bits or allow integers to grow without limit, the model must be adjusted.

### A final worked example

::: example Temporary arrays
Suppose a program builds a temporary array of $n$ values for each of $n$ passes, using it and discarding it before the next pass. Compare this with keeping every array until all passes finish.

**Solution**

Both programs construct $n$ arrays of length $n$, so the construction work is $\Theta(n^2)$.

In the first program, only one temporary array is retained at a time. Peak extra storage is $\Theta(n)$.

In the second, all $n$ arrays remain in memory. Peak extra storage becomes $\Theta(n^2)$.

The same number of allocations over the whole run does not imply the same space complexity.
:::

When analysing a new program, first decide what $n$ measures and what operations you are counting. Derive the time bound from their repetitions. Then identify what remains in memory at the same moment, including temporary storage and call frames. State whether the bound is total or auxiliary space, and whether it includes the output.

These ideas will let us compare implementations of data structures and algorithms. The [Arrays chapter](/DSA-Guide/Arrays/) begins with indexed sequences and uses these costs to compare practical operations.
