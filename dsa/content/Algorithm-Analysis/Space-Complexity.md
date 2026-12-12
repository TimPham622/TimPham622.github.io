---
title: Space complexity
order: 20
description: Derive total and auxiliary memory requirements, including temporary arrays and recursion stacks.
---

## A. Counting stored values

Return to the problem of adding a class's marks. The marks are already in an array of length $n$. The program needs the array and a variable for the running total.

~~~cpp
long long total = 0;
for (int mark : marks) {
    total += mark;
}
~~~

~~~python
total = 0
for mark in marks:
    total += mark
~~~

The loop runs $n$ times, but it does not create $n$ separate totals. The old value of total is replaced each time. The current mark and loop state also require only a fixed amount of storage in our model.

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

## B. Why we count the peak

A variable declared inside a loop may be created many times during execution, but if only one instance exists at any moment, its peak space is constant.

~~~cpp
for (int mark : marks) {
    int adjusted = mark + 1;
    // Use adjusted, then discard it.
    (void)adjusted;
}
~~~

~~~python
for mark in marks:
    adjusted = mark + 1
    # Use adjusted, then replace it on the next iteration.
~~~

Both loops perform linear work. Neither retains all the adjusted marks.

Now suppose we actually want to retain all the adjusted values for later processing, without changing the original array.

~~~cpp
std::vector<int> adjusted;
adjusted.reserve(marks.size());
for (int mark : marks) {
    adjusted.push_back(mark + 1);
}
~~~

~~~python
adjusted = []
for mark in marks:
    adjusted.append(mark + 1)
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

The time is $\Theta(n)$ under the usual amortised constant-time append model; C++ reserve prevents repeated growth in the example. The total space is $\Theta(n)$ in either case.

::: rule Counting storage
Count values that are simultaneously retained. Do not add the storage used by every iteration unless those values all remain in memory.
:::

Our counts use logical cells rather than exact bytes. Python lists hold references to objects; C++ vectors store elements of their declared type. Real memory usage also includes metadata, allocator overhead and capacity. These details matter for exact memory measurements, but the growth model is sufficient when each element needs a bounded amount of space.

## C. Constant, linear and quadratic storage

We have seen constant extra storage for a running total and linear storage for a copy of the input. What would cause quadratic storage?

Suppose we want to record whether every pair of students has matching marks. Instead of returning one count as in the time lesson, we retain a square table in which row $i$ and column $j$ refer to students $i$ and $j$.

~~~cpp
std::size_t n = marks.size();
std::vector<std::vector<int>> same(n, std::vector<int>(n, 0));
for (std::size_t i = 0; i < n; ++i) {
    for (std::size_t j = 0; j < n; ++j) {
        same[i][j] = (marks[i] == marks[j]);
    }
}
~~~

~~~python
n = len(marks)
same = [[0 for _ in range(n)] for _ in range(n)]
for i in range(n):
    for j in range(n):
        same[i][j] = int(marks[i] == marks[j])
~~~

The Python comprehension creates a separate list for each row. This avoids accidentally sharing a single mutable row across all rows.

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

::: example Comparing two programs
One program compares every ordered pair of marks and counts equal pairs. Another stores the result of every comparison in a table. Compare the time and space requirements.

**Solution**

Both make $n^2$ comparisons and take $\Theta(n^2)$ time.

The first retains a scalar count, so its auxiliary space is $\Theta(1)$ and total space is $\Theta(n)$ including the input. The second retains an $n$ by $n$ table. Its output and total space are $\Theta(n^2)$, while its additional working storage outside the table is constant.
:::

## D. Reusing storage and modifying an input

If the caller permits changing the original marks, there may be no need to allocate a second array at all.

~~~cpp
for (int& mark : marks) {
    ++mark;
}
~~~

~~~python
for i in range(len(marks)):
    marks[i] += 1
~~~

In C++, the ampersand makes mark a reference to the actual element rather than a copy. In Python, the assignment by index replaces the element in the existing list.

The original array is updated in place. Both versions take $\Theta(n)$ time and use $\Theta(1)$ auxiliary space. This solution is not appropriate if the caller needs the original marks unchanged.

Temporary storage can also be reused. If we create a temporary array, finish using it, discard it, and then create another of the same size, their peak combined requirement is not the sum of both allocations, provided the first is no longer live. Actual runtimes may retain released memory internally; the model counts live storage.

~~~context
{"title":"When extra memory is worthwhile","paragraphs":["Suppose a reporting programme repeatedly needs the total of the same unchanged set of marks. Keeping the computed total allows later requests to read it directly instead of adding every mark again.","This is a small example of trading storage for time. The saved result must be updated or discarded when the marks change, otherwise it may become incorrect. More complicated applications use the same idea with many stored results."]}
~~~

## E. Function calls and the call stack

A function call needs enough information to continue after the function returns. This generally includes local variables, arguments and the place to resume execution. We will represent this information as a **stack frame**.

A call stack records the function calls that have started but not yet finished. When one function calls another, the second frame is added. When it returns, its frame can be removed. The last frame added is the first one removed.

Consider counting down recursively. The function returns the number of positive integers from $n$ down to 1.

~~~cpp
int count_down(int n) {
    if (n == 0) return 0;
    return 1 + count_down(n - 1);
}
~~~

~~~python
def count_down(n):
    if n == 0:
        return 0
    return 1 + count_down(n - 1)
~~~

Assume $n$ is nonnegative and small enough for the language's integer and recursion limits. The call with $n=3$ cannot finish until the call with $n=2$ returns, and so on.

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

::: note A recursion model
Compiler transformations may eliminate or change calls. Python also limits recursion depth in ordinary execution. We are analysing the source-level call structure assuming each unfinished call has a frame; we are not predicting the exact memory of a particular compiler or interpreter.
:::

## F. Logarithmic and branching recursion

What if a function divides its argument by two on each call?

~~~cpp
int levels(int n) {
    if (n <= 1) return 0;
    return 1 + levels(n / 2);
}
~~~

~~~python
def levels(n):
    if n <= 1:
        return 0
    return 1 + levels(n // 2)
~~~

For $n=16$, the arguments are 16, 8, 4, 2 and 1. There are five active frames at the deepest point.

In general, for $n\geq1$ the peak number of frames is $\lfloor\log_2 n\rfloor+1$. Both the time and auxiliary space therefore grow as $\Theta(\log n)$ for large $n$.

Now return to the two-branch counting function from the time lesson.

~~~python
def count_plans(n):
    if n == 0:
        return 1
    return count_plans(n - 1) + count_plans(n - 1)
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

If the program instead stored all $2^n$ plans, it would have exponential output space. Storing each plan explicitly as a length-$n$ sequence of choices would require $\Theta(n2^n)$ output cells.

::: rule Analysing recursive space
For sequential recursion, count the maximum number of simultaneously active calls and the storage retained by each. The total number of calls measures work, not necessarily peak memory.
:::

## G. Combining time and space analysis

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

::: example Repeated temporary arrays
Suppose a program builds a temporary array of $n$ values for each of $n$ passes, using it and discarding it before the next pass. Compare this with keeping every array until all passes finish.

**Solution**

Both programs construct $n$ arrays of length $n$, so the construction work is $\Theta(n^2)$.

In the first program, only one temporary array is retained at a time. Peak extra storage is $\Theta(n)$.

In the second, all $n$ arrays remain in memory. Peak extra storage becomes $\Theta(n^2)$.

The same number of allocations over the whole run does not imply the same space complexity.
:::

When analysing a new program, first decide what $n$ measures and what operations you are counting. Derive the time bound from their repetitions. Then identify what remains in memory at the same moment, including temporary storage and call frames. State whether the bound is total or auxiliary space, and whether it includes the output.

These ideas will let us compare implementations of data structures and algorithms in later chapters.
