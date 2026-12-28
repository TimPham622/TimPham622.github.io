---
title: Space complexity
order: 20
description: Derive total and auxiliary memory requirements, including temporary arrays and recursion stacks.
---

In the [previous lesson](/DSA-Guide/Algorithm-Analysis/Time-Complexity/), we counted how the amount of work grows with the input size. We can analyse memory requirements in a similar way.

Space complexity describes how much memory an algorithm needs as its input grows.

## A. Counting stored values

Recall the program that finds the total marks of a class.

~~~pseudocode
total ← 0
FOR EACH mark IN marks
    total ← total + mark
END FOR
~~~

Each time we add a mark, we replace the value of `total`. Whether the array contains 10 marks or 10,000 marks, we still only need one variable to store the running total.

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

The input array grows as the number of marks increases, but the extra memory needed by the algorithm stays the same.

::: definition Total and auxiliary space
Total space measures the peak storage in use, including the input, working storage and any output retained in memory.

Auxiliary space measures the peak additional working storage needed by the algorithm. In this guide, we exclude the input and required output.
:::

Some references include newly allocated output in auxiliary space. We state output space separately so that the distinction is clear.

Assuming each number occupies a fixed amount of memory, an array of $n$ marks uses $\Theta(n)$ space. The summation algorithm uses $\Theta(1)$ auxiliary space and produces a single value of $\Theta(1)$ output space. Including the input, the total space is $\Theta(n)$.

::: example Input, working and output space

Suppose the array contains 100 marks. Count one storage cell per mark and one for the running total, ignoring fixed-size loop variables.

| Kind of storage | Cells |
| --- | ---: |
| Input | 100 |
| Running total and result | 1 |
| Total | 101 |

The running total becomes the final answer, so we only count it once. If the array grows to 1,000 marks, the total increases to 1,001 cells, but the additional storage remains constant.

:::

## B. Why we count the peak

Consider a variable that is created inside a loop and discarded at the end of each iteration.

~~~pseudocode
FOR EACH mark IN marks
    adjusted ← mark + 1
    // Use adjusted, then discard it.
END FOR
~~~

Although the loop runs $n$ times, only the current adjusted mark needs to be stored at any one time. The time complexity is $\Theta(n)$, but the auxiliary space remains $\Theta(1)$.

Now suppose we need to keep all the adjusted marks in a separate array. We already know how many values the result will contain, so we can allocate enough space for them in advance.

~~~pseudocode
n ← LENGTH(marks)
adjusted ← NEW ARRAY[n]

FOR i ← 0 TO n - 1
    adjusted[i] ← marks[i] + 1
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

The new array needs $\Theta(n)$ storage. How we classify that storage depends on its purpose.

| Purpose of the new array | Auxiliary space | Output space |
| --- | --- | --- |
| The adjusted array is the required output | $\Theta(1)$ | $\Theta(n)$ |
| It is a temporary array used to calculate a single value | $\Theta(n)$ | $\Theta(1)$ |

In both cases, the total space is $\Theta(n)$.

::: rule Counting storage
Count the maximum amount of memory needed at the same time. Memory that is discarded and reused in later iterations does not accumulate.
:::

We usually count fixed-size stored values rather than exact bytes. Implementation details such as references and reserved array capacity can affect the actual memory usage. We will explore some of these details in the [Arrays chapter](/DSA-Guide/Arrays/).

## C. Constant, linear and quadratic storage

In the previous lesson, we counted pairs of students who received identical marks. Suppose we now want to store the result of every comparison instead of just returning the number of matching pairs.

We can use a square table where entry $(i,j)$ is 1 if students $i$ and $j$ received the same mark, and 0 otherwise.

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

The following example has four distinct marks, so the only matching entries are on the diagonal.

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

The table contains $n$ rows of $n$ entries each, giving $n^2$ stored values. Filling the table takes $\Theta(n^2)$ time and the result requires $\Theta(n^2)$ output space.

::: example Comparison table

For marks `[7, 4, 7]`, we obtain the following table.

| Row / column | 0 | 1 | 2 |
| --- | ---: | ---: | ---: |
| 0 | 1 | 0 | 1 |
| 1 | 0 | 1 | 0 |
| 2 | 1 | 0 | 1 |

There are five entries containing 1, but all nine entries must be stored. The amount of space depends on the size of the table.

:::

::: example Time and space

Compare two programs that examine every ordered pair of marks.

| Operation | Time | Auxiliary space | Output space |
| --- | --- | --- | --- |
| Count matching pairs | $\Theta(n^2)$ | $\Theta(1)$ | $\Theta(1)$ |
| Store every comparison in a table | $\Theta(n^2)$ | $\Theta(1)$ | $\Theta(n^2)$ |

The first program has $\Theta(n)$ total space including the input. The second has $\Theta(n^2)$ total space because it retains the table.

:::

Nested loops can therefore take quadratic time while using constant auxiliary space.

## D. Reusing storage and modifying an input

In Section B, we allocated a new array because we wanted to preserve the original marks. If we are allowed to modify the input, we can instead update each mark directly.

~~~pseudocode
FOR i ← 0 TO LENGTH(marks) - 1
    marks[i] ← marks[i] + 1
END FOR
~~~

We have updated the marks **in place**, using $\Theta(n)$ time and $\Theta(1)$ auxiliary space. This approach requires permission to modify the input.

When we finish using temporary storage, we can reuse that memory. Our analysis counts live storage, even if a runtime retains released memory internally.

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

Function calls also require memory. When one function calls another, the original call must retain enough information to resume after the new call returns. We refer to the information associated with each call, such as its local variables and where to resume execution, as a **call frame**.

These frames are stored on the call stack. A new function call adds a frame, and a returning function removes its frame. We will explore this in more detail in the [Recursion chapter](/DSA-Guide/Recursion/Call-Stack/).

Consider the following function, which calls itself to count down from a nonnegative integer $n$.

~~~pseudocode
FUNCTION count_down(n)
    IF n = 0 THEN
        RETURN 0
    END IF

    RETURN 1 + count_down(n - 1)
END FUNCTION
~~~

When we call `count_down(3)`, the call cannot return until `count_down(2)` returns. The same applies to each subsequent call until we reach zero.

| Event | Unfinished calls, oldest first |
| --- | --- |
| Start `count_down(3)` | 3 |
| Call `count_down(2)` | 3, 2 |
| Call `count_down(1)` | 3, 2, 1 |
| Call `count_down(0)` | 3, 2, 1, 0 |
| Return 0 | 3, 2, 1 |
| Return 1 | 3, 2 |
| Return 2 | 3 |
| Return 3 | None |

The maximum memory is needed when `count_down(0)` is reached, because all four calls still have active frames.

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

For an initial argument $n$, there are $n+1$ frames at the deepest point. If each frame uses constant space, the auxiliary space is $\Theta(n)$ as $n$ grows. The time complexity is also $\Theta(n)$ because the work per call outside the recursive call is constant.

The same count could be calculated with a loop using constant auxiliary space, or obtained directly from $n$. Here, we are using recursion to observe how unfinished calls occupy memory.

::: note Recursion assumptions
We assume each active call has its own frame. Some language implementations can optimise function calls, and available stack memory may limit the number of calls that a program can make.
:::

## F. Logarithmic and branching recursion

Suppose a recursive function halves its argument on every call.

~~~pseudocode
FUNCTION levels(n)
    IF n ≤ 1 THEN
        RETURN 0
    END IF

    RETURN 1 + levels(FLOOR(n / 2))
END FUNCTION
~~~

Starting with $n=16$, the arguments are 16, 8, 4, 2 and 1, giving five active frames. Since the argument halves on every call, there are $\lfloor\log_2 n\rfloor+1$ frames at the deepest point for $n\geq1$. The time and auxiliary space both grow as $\Theta(\log n)$.

Now recall the exponential-time function from the [time complexity lesson](/DSA-Guide/Algorithm-Analysis/Time-Complexity/#g-exponential-time).

~~~pseudocode
FUNCTION count_plans(n)
    IF n = 0 THEN
        RETURN 1
    END IF

    RETURN count_plans(n - 1) + count_plans(n - 1)
END FUNCTION
~~~

Although this function makes $2^{n+1}-1$ calls, the two recursive branches are evaluated one after another. Once the first branch finishes, its frames can be removed before the second branch begins.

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

For $n=3$, there are 15 calls in total, but at most four are active at the same time. The highlighted path represents these four frames.

In general, the deepest path contains $n+1$ calls. Assuming sequential execution, fixed-size values and constant work and storage per call outside its recursive calls, the time complexity is $\Theta(2^n)$ and the auxiliary space is $\Theta(n)$.

If we instead stored all $2^n$ plans as sequences of $n$ choices, the required output space would become $\Theta(n2^n)$.

::: rule Recursive space
Count the maximum number of simultaneously active calls and the storage retained by each. With constant-size frames, the stack space is proportional to the maximum call depth.
:::

## G. Combining time and space analysis

The following table compares the costs of the operations we have studied. Except for the recursive functions, assume the input is an already stored array of $n$ fixed-size values. Reading the first value requires a nonempty array.

| Operation | Time | Auxiliary space | Output space |
| --- | --- | --- | --- |
| Read first value | $\Theta(1)$ | $\Theta(1)$ | $\Theta(1)$ |
| Sum all values | $\Theta(n)$ | $\Theta(1)$ | $\Theta(1)$ |
| Produce an adjusted copy | $\Theta(n)$ | $\Theta(1)$ | $\Theta(n)$ |
| Count equal pairs | $\Theta(n^2)$ | $\Theta(1)$ | $\Theta(1)$ |
| Produce a comparison table | $\Theta(n^2)$ | $\Theta(1)$ | $\Theta(n^2)$ |
| Count levels recursively | $\Theta(\log n)$ | $\Theta(\log n)$ | $\Theta(1)$ |
| Count two-choice plans recursively | $\Theta(2^n)$ | $\Theta(n)$ | $\Theta(1)$ |

For the recursive examples, $n$ is the value of the initial argument. We continue to assume fixed-size arithmetic and storage, ignoring the extra cost of arbitrarily large integers.

### A final worked example

::: example Temporary arrays

Suppose an algorithm performs $n$ passes and creates a temporary array of length $n$ on each pass.

If the array is discarded after each pass, only $n$ temporary values are needed at one time, giving $\Theta(n)$ auxiliary space. If all arrays are retained until the end, the algorithm stores $n^2$ values and needs $\Theta(n^2)$ auxiliary space.

Both versions take $\Theta(n^2)$ time to construct the arrays.

:::

To analyse an algorithm, identify the input size and count its operations for the time complexity. For the space complexity, count the storage that must remain in memory at the same moment, and state whether the bound includes the input and output.

We will use these ideas in the [Arrays chapter](/DSA-Guide/Arrays/) to compare the costs of working with indexed sequences.
