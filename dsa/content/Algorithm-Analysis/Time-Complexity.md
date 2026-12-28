---
title: Time complexity
order: 10
description: Derive common growth rates from operation counts, including asymptotic notation and input-dependent cases.
---

Time complexity describes how the amount of work an algorithm performs grows as its input becomes larger.

## A. Counting the work

Suppose a teacher wants to find the total marks of a class. The marks are stored in an array, and we can calculate the total by reading each mark and adding it to a running total.

~~~pseudocode
total ← 0
FOR EACH mark IN marks
    total ← total + mark
END FOR
~~~

Let $n$ be the number of marks. For the input $[7,4,9,6]$, we obtain the following results.

| Mark read | Total after addition |
| ---: | ---: |
| 7 | 7 |
| 4 | 11 |
| 9 | 20 |
| 6 | 26 |

The addition is performed exactly $n$ times. If the class doubles in size, the teacher has twice as many marks to read and add.

::: definition Input size
The input size measures the amount of input an algorithm receives. Here, $n$ represents the number of marks. In other problems, it could represent the number of characters, rows or records.
:::

The algorithm also performs work to initialise the total and move through the array. Assuming each of these basic operations takes constant time, we can model the total work as

$$
T(n)=an+b,\qquad a>0,\ b\geq 0.
$$

For example, $T(n)=3n+2$ represents three units of work per mark and two fixed units of overhead. The exact constants depend on how we count the operations, but the work still grows linearly with $n$.

Counting operations gives us a way to compare algorithms without depending on the speed of a particular computer.

~~~context
{
  "title": "Measuring database queries",
  "paragraphs": [
    "An online shop might ask its database to find every order placed by a particular customer. PostgreSQL estimates the work of different ways to answer a request before choosing how to run it.",
    "Its EXPLAIN ANALYZE command also measures execution time and counts the rows processed. Estimated work and measured time are different quantities: time depends on the machine, available memory and other activity."
  ],
  "reference": {
    "label": "PostgreSQL: using EXPLAIN",
    "url": "https://www.postgresql.org/docs/18/using-explain.html"
  }
}
~~~

## B. Growth rates

Consider three different tasks involving the same nonempty array of marks.

~~~pseudocode
first ← marks[0]

total ← 0
FOR EACH mark IN marks
    total ← total + mark
END FOR

FOR EACH x IN marks
    FOR EACH y IN marks
        COMPARE x AND y
    END FOR
END FOR
~~~

The first statement reads one mark. The next loop adds every mark once. The nested loops compare every mark with every mark, including itself.

~~~tikz One mark per student versus a grid of pair comparisons
\begin{tikzpicture}
\foreach \i in {0,...,3}{
\node[dsa cell,minimum width=.55cm] at (.65*\i,0) {};
\foreach \j in {0,...,3}{\node[dsa cell,minimum width=.55cm,minimum height=.55cm] at (4+.65*\i,-.65*\j) {};}
}
\node[font=\small] at (1,-.8) {One per record};
\node[font=\small] at (5,-2.7) {One per ordered pair};
\end{tikzpicture}
~~~

| Input size $n$ | One read | Add all marks | Compare all ordered pairs |
| ---: | ---: | ---: | ---: |
| 4 | 1 | 4 | 16 |
| 8 | 1 | 8 | 64 |
| 16 | 1 | 16 | 256 |
| 32 | 1 | 32 | 1024 |

When $n$ doubles, the first count stays the same, the second doubles, and the third quadruples. We call these constant, linear and quadratic growth.

As the input grows, we are mainly interested in the growth rate of the work. Asymptotic notation gives us a way to describe it without keeping every constant or smaller term.

<!-- dsa-anchor: big-o-an-eventual-upper-bound -->

### Big O, Omega and Theta

Consider an algorithm with an operation count of $T(n)=2n+3$.

Big O describes an eventual upper bound. For every $n\geq2$, we have $2n+3\leq4n$. This means that $T(n)=O(n)$.

<!-- dsa-anchor: big-omega-an-eventual-lower-bound -->

Big Omega describes an eventual lower bound. Since $T(n)\geq n$ for $n\geq1$, we also have $T(n)=\Omega(n)$.

<!-- dsa-anchor: big-theta-a-tight-growth-bound -->

Big Theta describes a tight growth bound. For $n\geq2$, both bounds hold together:

$$
n\leq 2n+3\leq4n.
$$

~~~tikz The function T(n)=2n+3 lies between n and 4n for every integer n at least 2.
\begin{tikzpicture}[x=0.85cm,y=0.23cm]
  \draw[dsa arrow] (0,0)--(8.1,0) node[right] {$n$};
  \draw[dsa arrow] (0,0)--(0,30.5) node[above] {Work};
  \foreach \x in {2,4,6,8}{\draw[dsa edge] (\x,0.25)--(\x,-0.25) node[below] {$\x$};}
  \foreach \y in {10,20,30}{\draw[dsa edge] (0.08,\y)--(-0.08,\y) node[left] {$\y$};}
  \fill[dsablue,opacity=.65] (2,2)--(7,7)--(7,28)--(2,8)--cycle;
  \draw[dsaedge,dashed] (2,0)--(2,8);
  \draw[dsablueedge,thick] (0,0)--(7,28) node[right] {$4n$};
  \draw[dsaamberedge,thick] (0,3)--(7,17) node[right] {$2n+3$};
  \draw[dsablueedge,thick] (0,0)--(7,7) node[right] {$n$};
  \node[below,dsatext,font=\scriptsize] at (2,-2) {$n_0=2$};
\end{tikzpicture}
~~~

The amber line represents $T(n)$, while the blue lines are its lower and upper bounds. Since both bounds grow linearly, $T(n)=\Theta(n)$.

| Notation | Meaning |
| --- | --- |
| $O(g(n))$ | An upper bound on growth |
| $\Omega(g(n))$ | A lower bound on growth |
| $\Theta(g(n))$ | A tight bound on growth |

Here, $g(n)$ is a comparison function such as $1$, $n$ or $n^2$. We could also describe linear work as $O(n^2)$, but $\Theta(n)$ gives a more precise description.

### Mathematical details (optional)

For nonnegative functions $T(n)$ and $g(n)$, these bounds must hold from some input size $n_0$ onwards. The constants are positive and independent of $n$.

::: definition Big O
$T(n)=O(g(n))$ if there is a constant $c>0$ such that

$$
T(n)\leq c\,g(n)\qquad(n\geq n_0).
$$
:::

::: definition Big Omega
$T(n)=\Omega(g(n))$ if there is a constant $c>0$ such that

$$
c\,g(n)\leq T(n)\qquad(n\geq n_0).
$$
:::

::: definition Big Theta
$T(n)=\Theta(g(n))$ if there are constants $c_1,c_2>0$ such that

$$
c_1g(n)\leq T(n)\leq c_2g(n)\qquad(n\geq n_0).
$$
:::

For the example above, we can choose $c_1=1$, $c_2=4$ and $n_0=2$. This is enough to prove the tight bound $\Theta(n)$.

Similarly, $n^2+3n+5$ has $\Theta(n^2)$ growth because, for $n\geq1$,

$$
n^2\leq n^2+3n+5\leq9n^2.
$$

Constant factors and lower-order terms do not change the asymptotic growth class.

::: note Bounds vs cases
Big O describes an upper bound, while Big Omega describes a lower bound. Either notation can be used to describe best-case, average-case or worst-case running times. We will look at these cases in Section I.
:::

~~~context
{
  "title": "Standardising asymptotic notation",
  "image": "knuth",
  "caption": "Donald Knuth, whose 1976 article advocated consistent asymptotic notation for algorithm analysis.",
  "paragraphs": [
    "In a 1976 article, Donald Knuth argued for separate notation for upper bounds, lower bounds and bounds that agree up to constant factors. His concern was that using Big O to express a lower bound could make the meaning of a complexity statement ambiguous."
  ],
  "reference": {
    "label": "Knuth, Big Omicron and big Omega and big Theta (1976)",
    "url": "https://danluu.com/knuth-big-o.pdf"
  }
}
~~~

## C. Constant and linear time

Reading the first mark of a nonempty array takes $\Theta(1)$ time because the number of operations is independent of the array's length.

Reading and adding every mark takes $\Theta(n)$ time. Suppose we make one pass through the marks to find their total and another pass to count how many are above a threshold. Together, the two loops perform $2n$ iterations, so the total time is still $\Theta(n)$.

::: rule Consecutive operations
Add the costs of consecutive operations. When these costs are expressed using the same input size, the fastest-growing term determines the overall growth. For example, $n^2+5n+10=\Theta(n^2)$.
:::

::: example Two input sizes

Suppose we read every item in an array of length $n$, followed by every item in a second array of length $m$.

The total work is $\Theta(n+m)$. We can only simplify this to $\Theta(n)$ if we know that $m=O(n)$, for example, if both arrays have the same length.

:::

## D. Quadratic time

Suppose the teacher now wants to count pairs of students who received identical marks. We can compare each mark with all marks that come after it in the array, so that each pair is checked once.

~~~pseudocode
pairs ← 0
n ← LENGTH(marks)

FOR i ← 0 TO n - 1
    FOR j ← i + 1 TO n - 1
        IF marks[i] = marks[j] THEN
            pairs ← pairs + 1
        END IF
    END FOR
END FOR
~~~

For five students, the first student's mark is compared with four others, the second with three, and so on.

~~~tikz A triangular grid for five students shows one comparison per unordered pair.
\begin{tikzpicture}[x=0.8cm,y=0.8cm]
  \foreach \i in {0,...,4}{
    \node[dsa index] at (-0.65,-\i) {\i};
    \node[dsa index] at (\i,0.65) {\i};
    \foreach \j in {0,...,4}{
      \ifnum\j>\i
        \node[dsa cell,minimum width=7mm,minimum height=7mm] at (\j,-\i) {$\times$};
      \else
        \draw[gray!40] (\j-0.35,-\i-0.35) rectangle (\j+0.35,-\i+0.35);
      \fi
    }
  }
  \node[left] at (-0.95,-2) {$i$};
  \node[above] at (2,0.9) {$j$};
\end{tikzpicture}
~~~

The number of comparisons forms an arithmetic series.

$$
\begin{aligned}
T(n)&=(n-1)+(n-2)+\cdots+1\\
&=\frac{n(n-1)}{2}\\
&=\frac12n^2-\frac12n.
\end{aligned}
$$

Although the inner loop becomes shorter on each iteration, the dominant term is still $n^2$. More precisely, for $n\geq2$, we have

$$
\frac{n^2}{4}\leq T(n)\leq\frac{n^2}{2}.
$$

The number of comparisons therefore has a tight bound of $\Theta(n^2)$.

Matrix addition gives another example. Adding two $n\times n$ matrices requires one addition for each of their $n^2$ corresponding entries, giving $\Theta(n^2)$ time.

::: example Consecutive and nested loops

Two consecutive loops of length $n$ perform $n+n=2n$ iterations, giving $\Theta(n)$ time.

If one loop of length $n$ runs inside another, the total is $n\times n=n^2$, giving $\Theta(n^2)$ time.

Nested loops do not always take quadratic time. Their complexity depends on how many times each loop runs.

:::

## E. Logarithmic time

Suppose we want to find how many times a collection of $n$ records can be divided in half before only one remains. We only need to track the remaining size.

~~~pseudocode
// Assume n ≥ 1
steps ← 0

WHILE n > 1
    n ← FLOOR(n / 2)
    steps ← steps + 1
END WHILE
~~~

Starting with 16 records, we divide the remaining size by two four times.

~~~tikz Starting at 16, the remaining size halves four times until it reaches one.
\begin{tikzpicture}[node distance=0.55cm]
  \node[dsa cell,minimum width=1.2cm] (a) {16};
  \node[dsa cell,right=of a,minimum width=1.2cm] (b) {8};
  \node[dsa cell,right=of b,minimum width=1.2cm] (c) {4};
  \node[dsa cell,right=of c,minimum width=1.2cm] (d) {2};
  \node[dsa cell,dsa highlight,right=of d,minimum width=1.2cm] (e) {1};
  \draw[dsa arrow] (a)--(b);
  \draw[dsa arrow] (b)--(c);
  \draw[dsa arrow] (c)--(d);
  \draw[dsa arrow] (d)--(e);
  \node[dsa index,below=2mm of a] {0};
  \node[dsa index,below=2mm of b] {1};
  \node[dsa index,below=2mm of c] {2};
  \node[dsa index,below=2mm of d] {3};
  \node[dsa index,below=2mm of e] {4};
\end{tikzpicture}
~~~

Why does repeatedly halving the input lead to a logarithm?

After $k$ halvings, ignoring rounding for the moment, the remaining size is $n/2^k$. If $n$ is a power of two, we reach one when

$$
\begin{aligned}
\frac{n}{2^k}&=1\\
n&=2^k\\
k&=\log_2 n.
\end{aligned}
$$

A logarithm tells us how many times we must multiply by the base to reach a given value. Here, $\log_2 n$ tells us how many times we can halve $n$ when $n$ is a power of two.

~~~tikz Exponential decay of candidate count over successive halvings
\begin{tikzpicture}[x=1.1cm,y=.16cm]
\draw[dsa arrow] (0,0)--(5.3,0) node[right]{step};
\draw[dsa arrow] (0,0)--(0,17) node[above]{candidates};
\foreach \x/\y in {0/16,1/8,2/4,3/2,4/1}{
\draw[dsa edge,dashed] (\x,0)--(\x,\y);
\fill[dsaamberedge] (\x,\y) circle (2pt);
\node[above right,font=\scriptsize] at (\x,\y) {\y};
\node[below,font=\scriptsize] at (\x,0) {\x};
}
\draw[dsa edge,thick] (0,16)--(1,8)--(2,4)--(3,2)--(4,1);
\end{tikzpicture}
~~~

For any positive integer $n$, using integer division, the loop runs exactly $\lfloor\log_2 n\rfloor$ times. If each iteration does constant work, its time complexity is $\Theta(\log n)$.

The base of the logarithm does not affect the asymptotic growth rate, since

$$
\log_b n=\frac{\log_2 n}{\log_2 b},\qquad b>1.
$$

For a fixed base $b$, the denominator is constant, so we usually write $\log n$ without specifying its base.

::: example Doubling

A counter starts at 1 and doubles while it is less than 32. It takes the values 1, 2, 4, 8 and 16 before reaching 32.

There are five iterations because $2^5=32$. For a positive limit $n$, this loop takes $\lceil\log_2 n\rceil$ iterations.

:::

::: example Halving an odd number

With integer division, repeated halving gives

$$
13\to6\to3\to1.
$$

There are three steps because $2^3\leq13<2^4$, so $\lfloor\log_2 13\rfloor=3$.

:::

## F. Linearithmic time

Now suppose we perform a full pass through the $n$ marks each time we halve the remaining size.

~~~pseudocode
n ← LENGTH(marks)
visits ← 0
remaining ← n

WHILE remaining > 1
    FOR EACH mark IN marks
        visits ← visits + 1
    END FOR
    remaining ← FLOOR(remaining / 2)
END WHILE
~~~

The outer loop runs $\lfloor\log_2 n\rfloor$ times, and the inner loop visits all $n$ items each time.

$$
T(n)=n\lfloor\log_2 n\rfloor=\Theta(n\log n).
$$

For eight marks, there are three passes of eight visits, giving 24 visits in total.

Notice that we process all $n$ marks in every pass. If we only processed the remaining half at each level, the work would instead be $n+n/2+n/4+\cdots$, which is less than $2n$ for powers of two and gives $\Theta(n)$ time.

## G. Exponential time

Suppose a school is considering $n$ optional activities. For each activity, it has two choices: include it or exclude it. Every additional activity doubles the number of possible plans.

~~~tikz A branching tree for three yes-or-no choices has eight final plans.
\begin{tikzpicture}[level distance=1.25cm,
  level 1/.style={sibling distance=5.2cm},
  level 2/.style={sibling distance=2.6cm},
  level 3/.style={sibling distance=1.3cm},
  every node/.style={dsa node,minimum size=7mm,font=\scriptsize},
  edge from parent/.style={dsa edge}]
\node {Start}
 child {node {0}
   child {node {00} child {node {000}} child {node {001}}}
   child {node {01} child {node {010}} child {node {011}}}}
 child {node {1}
   child {node {10} child {node {100}} child {node {101}}}
   child {node {11} child {node {110}} child {node {111}}}};
\end{tikzpicture}
~~~

There are $2^n$ possible plans. An algorithm that examines every plan must visit at least $2^n$ possibilities.

We can model this with a function that calls itself twice. This is an example of recursion, which we will study in the [Recursion chapter](/DSA-Guide/Recursion/).

~~~pseudocode
FUNCTION count_plans(n)
    IF n = 0 THEN
        RETURN 1
    END IF

    RETURN count_plans(n - 1) + count_plans(n - 1)
END FUNCTION
~~~

Each call branches into two smaller calls until $n=0$. The total number of calls is

$$
1+2+4+\cdots+2^n=2^{n+1}-1.
$$

Assuming constant work per call outside its recursive calls, this gives $\Theta(2^n)$ time. If we only wanted the number of plans, calculating $2^n$ directly would avoid enumerating all the choices.

## H. Comparing growth rates

The following table compares operation counts for the growth rates we have introduced.

| $n$ | $1$ | $\log_2 n$ | $n$ | $n\log_2 n$ | $n^2$ | $2^n$ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 0 | 1 | 0 | 1 | 2 |
| 4 | 1 | 2 | 4 | 8 | 16 | 16 |
| 8 | 1 | 3 | 8 | 24 | 64 | 256 |
| 16 | 1 | 4 | 16 | 64 | 256 | 65,536 |
| 32 | 1 | 5 | 32 | 160 | 1,024 | 4,294,967,296 |

~~~tikz Representative growth curves from input size 1 to 8, with values above 64 omitted from the plotting window.
\begin{tikzpicture}[x=0.82cm,y=0.092cm]
  \draw[gray!25] (0,0) grid[xstep=1,ystep=16] (8,64);
  \draw[dsa arrow] (0,0)--(8.5,0) node[right] {$n$};
  \draw[dsa arrow] (0,0)--(0,68) node[above] {Work};
  \foreach \x in {2,4,6,8}{\node[below,font=\scriptsize] at (\x,0) {\x};}
  \foreach \y in {16,32,48,64}{\node[left,font=\scriptsize] at (0,\y) {\y};}
  \begin{scope}
    \clip (0,0) rectangle (8,64);
    \draw[gray,thick,domain=1:8,samples=60] plot (\x,{1});
    \draw[dsablueedge,thick,dashed,domain=1:8,samples=60] plot (\x,{ln(\x)/ln(2)});
    \draw[teal!70!black,thick,domain=1:8,samples=60] plot (\x,{\x});
    \draw[dsaamberedge,thick,domain=1:8,samples=60] plot (\x,{\x*ln(\x)/ln(2)});
    \draw[blue!65!black,thick,domain=1:8,samples=60] plot (\x,{\x*\x});
    \draw[red!60!black,thick,domain=1:6,samples=60] plot (\x,{pow(2,\x)});
  \end{scope}
  \foreach \yy/\col/\lab in {60/gray/$1$,53/dsablueedge/$\log_2 n$,46/teal!70!black/$n$,39/dsaamberedge/$n\log_2 n$,32/blue!65!black/$n^2$,25/red!60!black/$2^n$}{
    \draw[\col,thick] (9,\yy)--(9.6,\yy);
    \node[right,font=\small] at (9.7,\yy) {\lab};
  }
\end{tikzpicture}
~~~

For sufficiently large inputs, these functions grow in the following order, from slowest to fastest:

$$
1,\quad \log n,\quad n,\quad n\log n,\quad n^2,\quad 2^n.
$$

However, constants can still matter for small inputs. Suppose two algorithms solve the same problem, with operation counts of $100n$ and $n^2$.

| Input size $n$ | Linear $100n$ | Quadratic $n^2$ | Fewer operations |
| ---: | ---: | ---: | --- |
| 10 | 1,000 | 100 | Quadratic |
| 50 | 5,000 | 2,500 | Quadratic |
| 100 | 10,000 | 10,000 | Equal |
| 1,000 | 100,000 | 1,000,000 | Linear |

Although the first algorithm has a better asymptotic growth rate, it performs more operations when $n<100$. This is why time complexity helps us understand how algorithms scale, while actual performance also depends on constants, overhead and input size.

~~~context
{
  "title": "Searching large collections",
  "paragraphs": [
    "An online service may need to detect duplicate product identifiers. Comparing every pair works for a small product list, but the number of comparisons grows quadratically.",
    "A program can instead keep identifiers it has already seen in a set. The Hash Tables chapter explains how such lookup can work."
  ]
}
~~~

## I. Best, average and worst cases

Two inputs of the same size can require different amounts of work. Suppose we want to check whether a particular mark exists in the array. We stop as soon as we find it.

~~~pseudocode
FUNCTION contains(marks, target)
    FOR EACH mark IN marks
        IF mark = target THEN
            RETURN TRUE
        END IF
    END FOR

    RETURN FALSE
END FUNCTION
~~~

Let $n\geq1$ be the number of marks. Counting comparisons with the target gives the following cases.

| Case | Comparisons | Tight bound |
| --- | ---: | --- |
| Best: target is first | 1 | $\Theta(1)$ |
| Worst: target is last or absent | $n$ | $\Theta(n)$ |
| Average: target occurs once and each position is equally likely | $(n+1)/2$ | $\Theta(n)$ |

Under the stated average-case assumption, each possible comparison count from 1 to $n$ has the same probability. The expected number of comparisons is

$$
E[T]=\frac{1+2+\cdots+n}{n}=\frac{n+1}{2}.
$$

::: example Average comparisons

If there are eight marks and the target is equally likely to be at any position, the expected number of comparisons is $(8+1)/2=4.5$.

A single search always performs a whole number of comparisons. The value 4.5 is the average over the possible inputs.

:::

The average case depends on how likely each input is. For example, if the target is always first, the average is one comparison. We cannot generally determine the average from the best and worst cases alone.

When no case is specified, we commonly report a worst-case upper bound. It is better to make the assumption explicit.

## J. Putting the method together

When analysing an algorithm, identify its input size, count how often its main operations run, and then simplify the resulting expression using asymptotic notation.

::: example Dependent loops

Consider the following loops for a positive integer $n$.

~~~pseudocode
visits ← 0

FOR i ← 1 TO n
    j ← i
    WHILE j > 1
        visits ← visits + 1
        j ← FLOOR(j / 2)
    END WHILE
END FOR
~~~

The inner loop halves its counter until it reaches one. For each value $i$, it runs $\lfloor\log_2 i\rfloor$ times. The total number of visits is

$$
T(n)=\sum_{i=1}^n\lfloor\log_2 i\rfloor.
$$

Each term is at most $\log_2 n$, so the total is $O(n\log n)$.

For a lower bound, consider the iterations where $i\geq n/2$. There are at least $n/2$ of them, and each contributes at least $\log_2 n-2$ visits. For $n\geq16$, this gives

$$
T(n)\geq\frac{n}{2}(\log_2 n-2)\geq\frac{n}{4}\log_2 n.
$$

We therefore have both an upper and a lower bound proportional to $n\log n$, giving $\Theta(n\log n)$.

:::

Time complexity tells us how the amount of work grows. An algorithm also needs memory, which we will analyse in the [next lesson](/DSA-Guide/Algorithm-Analysis/Space-Complexity/). These growth rates will help us compare algorithms in [sorting](/DSA-Guide/Sorting-Fundamentals/) and study the limits of efficient computation in [Computational complexity](/DSA-Guide/Computational-Complexity/).
