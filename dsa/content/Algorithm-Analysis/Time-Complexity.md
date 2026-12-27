---
title: Time complexity
order: 10
description: Derive common growth rates from operation counts, including asymptotic notation and input-dependent cases.
---

Time complexity describes how an algorithm's work grows with input size.

## A. Counting the work

We estimate work by counting operations.

Imagine a school printing certificates. One clerk takes a pile of student records and prints one certificate for each student. Another job compares every pair of students to check for duplicate registrations. Adding one student adds one certificate, but also adds a possible comparison with every student already enrolled.

We can model how a quantity changes with the number of observations. Here the independent variable is the number of input records, and the dependent variable is the amount of work. We are building a model of a program, rather than measuring a particular computer.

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

Imagine that a teacher wants the sum of the marks in a class. The marks are already stored in an array. 

~~~pseudocode
total ← 0
FOR EACH mark IN marks
    total ← total + mark
END FOR
~~~

Let $n$ be the number of marks. For the small input $[7,4,9,6]$,

| Mark read | Total after addition |
| --- | --- |
| 7 | 7 |
| 4 | 11 |
| 9 | 20 |
| 6 | 26 |

The statement that adds a mark runs exactly $n$ times. If we double the number of marks, we double the number of additions. For this example, we essentially had to 'look' at the table 4 times for each cell, and then another process of adding. So doubling would have to give this teacher to read it 8 times! 

We count the additions because their number changes as the input changes.

There is also other work: initialising the total, moving through the array and testing whether another item exists, and perhaps a weird operation where the teacher just writes a comment at the end. I don't know. In a simplified model where each of these operations takes a fixed amount of work, the total count has the form

$$
T(n)=an+b,\qquad a>0,\ b\geq 0.
$$

Reminder that constant $a$ would just be like if the unfortunate teacher was given double the work. Or triple. Or quadruple! I feel sorry for this teacher. $b$ would just be some nonsense overhead like initialisation as stated.

So imagine:

$$
T(n)=3n+2
$$

There will be three units of work for each mark and two units to set up and finish the loop. When the input increases by one mark, the count increases by three. The work grows linearly with the number of marks, with two fixed units of overhead. 

::: definition Input size
The input size is a quantity that measures the amount of input. Here $n$ is the number of marks. In another problem it might count characters, rows, or some other clearly specified quantity.
:::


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

This will be important especially when we compare different algorithms even if they are the same time complexity.

## B. Growth rates

Growth rates describe how the number of operations changes with input size.

Return to the array of $n$ marks. Suppose we want to read the first mark, add every mark, or compare every mark with every mark (including itself). Count the reads, additions or comparisons respectively. Assume $n\geq1$.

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

The first task performs one read, the second performs $n$ additions and the third performs $n^2$ comparisons. These counts measure different tasks; they illustrate growth, rather than comparing algorithms for the same problem.

| Number of marks $n$ | One read | Add all marks | Compare all ordered pairs |
| ---: | ---: | ---: | ---: |
| 4 | 1 | 4 | 16 |
| 8 | 1 | 8 | 64 |
| 16 | 1 | 16 | 256 |
| 32 | 1 | 32 | 1024 |

Doubling $n$ leaves the first count unchanged, doubles the second and quadruples the third. We call these constant, linear and quadratic growth. Real loops have other operations too. Suppose the total work is $T(n)=2n+3$: two units per mark and three fixed setup operations. Doubling the input does not exactly double this count, but it remains proportional to $n$ for sufficiently large inputs. We want a way to describe that growth without recording every small operation.

<!-- dsa-anchor: big-o-an-eventual-upper-bound -->

### Big O, Omega and Theta

Big O describes an upper bound on growth, not a time limit in seconds. For $T(n)=2n+3$, four units per mark are enough to cover the total work whenever $n\geq2$. Thus $T(n)=O(n)$.

<!-- dsa-anchor: big-omega-an-eventual-lower-bound -->

Big Omega describes a lower bound on growth. The same loop performs at least one unit of work per mark, so $T(n)\geq n$ for $n\geq1$. Thus $T(n)=\Omega(n)$.

<!-- dsa-anchor: big-theta-a-tight-growth-bound -->

Big Theta means that both bounds use the same growth function. For $n\geq2$, our work lies between $n$ and $4n$.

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

The horizontal axis counts marks and the vertical axis counts operations. The blue lines are lower and upper bounds; the amber line is the actual count. All three grow linearly, so $T(n)=\Theta(n)$.

| Notation | Meaning |
| --- | --- |
| $O(g(n))$ | At most a constant multiple of $g(n)$ for sufficiently large $n$. |
| $\Omega(g(n))$ | At least a positive constant multiple of $g(n)$ for sufficiently large $n$. |
| $\Theta(g(n))$ | Between two positive constant multiples of $g(n)$ for sufficiently large $n$. |

Here $g(n)$ is a simpler comparison function, such as $1$, $n$ or $n^2$. A linear function is also $O(n^2)$, but that bound is less informative than $\Theta(n)$.

### Mathematical details (optional)

For nonnegative functions $T(n)$ and $g(n)$, the formal definitions use constants that do not depend on $n$.

::: definition Big O
$T(n)=O(g(n))$ if there are constants $c>0$ and $n_0$ such that

$$
0\leq T(n)\leq c\,g(n)\qquad\text{for all integers }n\geq n_0.
$$
:::

::: definition Big Omega
$T(n)=\Omega(g(n))$ if there are constants $c>0$ and $n_0$ such that

$$
0\leq c\,g(n)\leq T(n)\qquad\text{for all integers }n\geq n_0.
$$
:::

::: definition Big Theta
$T(n)=\Theta(g(n))$ if there are constants $c_1,c_2>0$ and $n_0$ such that

$$
0\leq c_1g(n)\leq T(n)\leq c_2g(n)\qquad(n\geq n_0).
$$
:::

::: example Tight bounds
For $T(n)=2n+3$, choose $c_1=1$, $c_2=4$ and $n_0=2$. Since $3\leq 2n$ whenever $n\geq2$,

$$
n\leq2n+3\leq4n.
$$

Both bounds hold for every integer $n\geq2$, proving $T(n)=\Theta(n)$.
:::

No calculus is needed. For example, when $n\geq1$, both $n$ and $1$ are at most $n^2$. Therefore

$$
n^2\leq n^2+3n+5\leq9n^2.
$$

This gives $\Theta(n^2)$ directly. A fixed multiplier or a lower-order term does not change this growth class.

::: note Bounds vs cases
Big O is not a synonym for worst case, and Big Omega is not a synonym for best case. We can describe any best-case, worst-case or average-case operation count using any of these bounds. Section I develops that distinction.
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

Constant work stays fixed; linear work grows proportionally with input size.

Sometimes a program needs just the first mark, rather than every mark. Assuming the array is not empty:

~~~pseudocode
first ← marks[0]
~~~

This reads one item no matter how many marks are stored. It has $\Theta(1)$ time. When the entire array must be processed, the loop in Section A performs $n$ additions. It has $\Theta(n)$ time.

Suppose one pass computes the total and another counts the marks above a threshold. The two loops run one after the other. For one unit of work per iteration, the count is $n+n=2n$. Both passes together still have $\Theta(n)$ time.

::: rule Consecutive operations
Add the costs of consecutive operations. For a fixed number of terms, the fastest-growing term determines the overall growth.
:::

For example, three consecutive operations may have total cost $T(n)=n^2+5n+10$. When $n\geq1$, we know $n\leq n^2$ and $1\leq n^2$, so

$$
n^2\leq T(n)\leq16n^2.
$$

The total is $\Theta(n^2)$. The two smaller terms still contribute work, but they do not change the growth class.

::: example Two input sizes
A program reads every item in an array of length $n$, then every item in a second array of length $m$. It performs one operation per item. Find the time complexity.

Solution

The first loop does $n$ operations. The second does $m$. The total is $n+m$, so the work is $\Theta(n+m)$. We cannot simply call the answer $\Theta(n)$ unless we know how $m$ depends on $n$. For example, if the second array always has the same length as the first, $m=n$ and the answer becomes $\Theta(2n)=\Theta(n)$. Keeping both variables is more informative when the arrays can have independent lengths.
:::

## D. Quadratic time

Quadratic work grows with the square of the input size.

Think of forming a round-robin tournament. Every player plays every other player once. The first player has $n-1$ opponents, the next has $n-2$ opponents whose games have not yet been counted, and so on. The pattern is an arithmetic series. Counting both directions would count each match twice, giving

$$
2M=n(n-1),\qquad M=\frac{n(n-1)}{2}.
$$

The same counting problem appears when nested loops compare each unordered pair. The factor of one-half saves work, but the dominant term is still $n^2$. It is worth deriving the count instead of assuming that every pair of nested loops is quadratic: a loop that always runs twice contributes a constant factor instead.

Suppose we want to count how many pairs of students received identical marks. For each student, we compare their mark with every subsequent student's mark in the array. This avoids counting the same pair twice or comparing a student with themselves.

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

For five students, the first student has four others after them, the next has three, and so on.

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

The number of comparisons is

$$
\begin{aligned}
T(n)&=(n-1)+(n-2)+\cdots+1\\
&=\frac{n(n-1)}2\\
&=\frac12 n^2-\frac12 n.
\end{aligned}
$$

The leading term is quadratic, so the number of comparisons is $\Theta(n^2)$. The condition inside the loop changes the number of increments, but all pairs must still be examined.

The inner loop becomes shorter each time the outer loop moves forward. To see why the arithmetic series formula applies, write the counts forwards and backwards:

$$
\begin{aligned}
S&=1+2+\cdots+(n-1),\\
S&=(n-1)+(n-2)+\cdots+1.
\end{aligned}
$$

Adding the two rows gives $n$ in each of the $n-1$ positions. Thus $2S=n(n-1)$, and dividing by two gives the formula above. For $n\geq2$, we also have $n-1\geq n/2$. Hence $n^2/4\leq n(n-1)/2\leq n^2/2$. This supplies both a lower and upper bound proportional to $n^2$, rather than just assuming the leading term is enough.

Matrix addition is a simple example of an $O(n^2)$ operation. Suppose we want to add two $n \times n$ matrices. We must add every element in the first matrix to its corresponding element in the second matrix.

$$
\begin{bmatrix}
a & b \\
c & d
\end{bmatrix}
+ 
\begin{bmatrix}
e & f \\
g & h
\end{bmatrix}
=
\begin{bmatrix}
a+e & b+f \\
c+g & d+h
\end{bmatrix}
$$
Since there are $n$ rows and $n$ columns, we perform $n^2$ additions. Therefore, matrix addition has a time complexity of $\Theta(n^2)$, where $n$ is the number of rows or columns. 

::: example Loop counts
Compare the work of two independent loops of length $n$ with two nested loops, each of length $n$.

Solution

Independent loops run $n+n=2n$ iterations in total, giving $\Theta(n)$. In nested loops, the inner loop runs $n$ times for each of the $n$ outer iterations. The total is $n\times n=n^2$, giving $\Theta(n^2)$. Nested loops are not automatically quadratic. Their actual iteration counts determine the answer.
:::

## E. Logarithmic time

Logarithmic work increases by a constant amount whenever input size doubles.

In an exponential decay model, a quantity halving at each step has the form $N_k=N_0(1/2)^k$. Searching a range by repeatedly discarding half of its candidates has exactly this structure. Ask the inverse question: how many halvings are needed before the remaining quantity is at most one? Taking logarithms undoes the exponent, so the number of steps grows with $\log_2 N_0$.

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

Suppose we are planning how many times a collection of $n$ records can be divided into roughly equal halves before only one record remains. We need only update a number representing the remaining size; we do not actually copy or split the records.

~~~pseudocode
// Assume n ≥ 1
steps ← 0

WHILE n > 1
    n ← FLOOR(n / 2)
    steps ← steps + 1
END WHILE
~~~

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
It may be far-fetched that multiplication/division is related to logarithms in algorithm analysis. Logarithms naturally arise when we repeatedly multiply or divide by a constant, because a logarithm tells us how many times a base must be multiplied to reach a particular value.

For example, repeatedly dividing 16 by 2 gives:
$$
16\xrightarrow{\div 2}8\xrightarrow{\div 2}4 \xrightarrow{\div 2}2\xrightarrow{\div 2}1
$$
We can also think of this in reverse: how many times must we multiply 1 by 2 to reach 16? This is precisely what $\log_2 16$ asks.
\\
More generally, after $k$ divisions by 2, the remaining size is:

$$
\frac{n}{2^k}
$$

Assuming $n = 2^k$, we reach 1 when:
$$
\frac{n}{2^k} = 1
\\
n= 2^k
\\
k = \log_{2}{n}
$$
If $n=2^k$, then after $k$ halvings the remaining size is 1:

With integer division, a loop that repeatedly halves $n$ until it reaches 1 runs exactly $\lfloor\log_2 n\rfloor$ times. Its asymptotic time complexity is therefore $\Theta(\log{n})$, assuming constant work per iteration.

Changing the base of a logarithm multiplies it by a constant:

$$
\log_b n=\frac{\log_2 n}{\log_2 b},\qquad b>1.
$$

Since asymptotic notation ignores constant factors, we normally omit the logarithmic base.

::: example Doubling
How many iterations occur when a counter starts at 1 and doubles while it is less than 32?

Solution

The values at the beginning of the iterations are 1, 2, 4, 8 and 16. When the counter becomes 32, the condition fails. There are five iterations because $2^5=32$.

For an arbitrary positive limit $n$, this pattern takes $\lceil\log_2 n\rceil$ iterations, so it has logarithmic growth.
:::

::: example Halving an odd number
Start with 13 records. Each step divides the remaining number by 2 and rounds down. How many steps are needed to reach 1?

Solution

~~~pseudocode
remaining ← 13
remaining ← FLOOR(remaining / 2)  // 6
remaining ← FLOOR(remaining / 2)  // 3
remaining ← FLOOR(remaining / 2)  // 1
~~~

There are three steps. Since $2^3=8\leq13<16=2^4$, we have $3\leq\log_2 13<4$. The floor of the logarithm is 3, just as the trace shows. More generally, after $k$ steps the remaining size is $\lfloor n/2^k\rfloor$. The first time this equals 1 is when $2^k\leq n<2^{k+1}$. Taking logarithms gives $k\leq\log_2 n<k+1$, so $k=\lfloor\log_2 n\rfloor$.
:::

## F. Linearithmic time

Linearithmic work combines linear processing with logarithmically many levels.

Consider a repeated halving process that visits all $n$ records at each level. We can model this with an outer loop that counts levels and an inner loop that visits all records.

Linearithmic time can very much be boiled down to either 'doing a logarithmic operation when a passthrough requires linear time' or 'doing a linear time operation when a passthrough is in logarithmic time'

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

The outer loop runs $\lfloor\log_2 n\rfloor$ times for $n\geq 1$. Each time, the inner loop visits $n$ items. Thus

$$
T(n)=n\lfloor\log_2 n\rfloor=\Theta(n\log n).
$$

For eight records there are three levels, so 24 visits occur. The expression is not$\Theta(n^2)$ because the outer loop does not run $n$ times.

If we instead processed only the remaining half at each round, the total would be $n+n/2+n/4+\cdots$, which is less than $2n$ for powers of two. That is linear, not $n\log n$. The difference is how much work we perform inside each round.

## G. Exponential time

Exponential work multiplies by a fixed factor as input size increases by one.

Suppose a school is considering whether to offer each of $n$ optional activities. For each activity there are two choices: include it or exclude it. With one activity there are two possible plans. With two there are four, and with three there are eight. Each added activity doubles the number of plans.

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

By the multiplication principle, there are $2^n$ possible plans. If an algorithm visits each plan, it must perform at least $2^n$ visits.

For a small demonstration we can count them by a function that calls itself. A recursive function calls itself. In this example each call reduces the input until a stopping condition is reached. We use it here to count the work; the [Recursion chapter](/DSA-Guide/Recursion/) will explain how to design and trace such functions after we have introduced stacks.

~~~pseudocode
FUNCTION count_plans(n)
    IF n = 0 THEN
        RETURN 1
    END IF

    RETURN count_plans(n - 1) + count_plans(n - 1)
END FUNCTION
~~~

In this deliberately inefficient example, each call branches into two smaller calls. The base case counts one completed plan. Count the calls at each depth:

$$
1+2+4+\cdots+2^n=2^{n+1}-1.
$$

So the source-level work in this model has $\Theta(2^n)$ growth. We assume that each call's arithmetic is constant work for the relevant range of values and ignore compiler transformations.

If we only want the number of plans, we should calculate $2^n$ directly instead of visiting every branch. The point of the example is to see how repeated branching produces exponential work, not to recommend this implementation.


## H. Comparing growth rates

Comparing growth rates helps us predict which algorithms scale better.

The following table compares representative functions. These are operation-count models, not measured runtimes.

| $n$ | $1$ | $\log_2 n$ | $n$ | $n\log_2 n$ | $n^2$ | $2^n$ |
| --- | --- | --- | --- | --- | --- | --- |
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

For sufficiently large inputs, the functions appear in the following increasing order of growth:

$$
1,\quad \log n,\quad n,\quad n\log n,\quad n^2,\quad 2^n.
$$

The order need not describe small inputs. A linear program with a large constant factor can be slower than a quadratic program on a small data set.

~~~context
{
  "title": "Searching large collections",
  "paragraphs": [
    "An online service may need to detect duplicate product identifiers. Comparing every pair works for a small product list, but the number of comparisons grows quadratically.",
    "A program can instead keep identifiers it has already seen in a set. The Hash Tables chapter explains how such lookup can work."
  ]
}
~~~

This can lead to some changes in expectations regarding algorithm analysis.
\\
Suppose we have two algorithms that solve the same problem:
* Algorithm $A$: $T(n) = 100n$
* Algorithm $B$: $T(n) = n^2$

Although algorithm $A$ has a better growth rate, its large constant factor makes it slower for smaller input

| Input size $n$ | Linear $100n$ | Quadratic $n^2$ | Faster Algorithm | 
| --- | --- | --- | --- |
| 10 | 1,000 | 100 | Quadratic | 
| 50 | 5,000 | 2,500 | Quadratic | 
| 100 | 10,000 | 10,000 | Equal | 
| 1,000 | 100,000 | 1,000,000 | Linear | 

Real-world example: Insertion sort, which has quadratic worst-case time complexity, can outperform merge sort, which has linearithmic time complexity, on small arrays because insertion sort has less overhead. This is why a better time complexity does not necessarily mean a faster algorithm. Asymptotic complexity describes how performance scales, rather than actual execution speed.

## I. Best, average and worst cases

Best, average and worst cases describe different input-dependent costs.

Expected value gives a way to reason about an average case. Let $X$ be the number of comparisons in a search. If a sought item is equally likely to be at any one of $n$ positions, then $X$ takes values $1,2,\ldots,n$ with probability $1/n$ each. The expected count is

$$
E(X)=\sum_{i=1}^{n}i\frac1n=\frac{n+1}{2}.
$$

This is not a prediction that every search stops halfway. It describes the mean under the stated probability model. When frequently requested records cluster near the front, the distribution changes, and so does the mean. Always ask what is being treated as random.

Sometimes two inputs of the same size cause different amounts of work. Consider checking whether a particular mark is present. We stop as soon as we find it.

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

Count comparisons with the target. Assume $n\geq 1$.

| Case | Comparisons | Tight growth |
| --- | --- | --- |
| Best: target is first | 1 | $\Theta(1)$ |
| Worst: target is last or absent | $n$ | $\Theta(n)$ |
| Average: target exists once, all positions equally likely | $(n+1)/2$ | $\Theta(n)$ |

This means we must say how likely each input is. For example, if the target is always the first mark, the average number of comparisons is one. The average is not automatically halfway between the best and worst cases. Under that assumption each of the comparison counts $1,2,\ldots,n$ occurs with probability $1/n$. The expected count is

$$
\begin{aligned}
E[T]&=\frac{1+2+\cdots+n}{n}\\
&=\frac{n(n+1)}{2n}\\
&=\frac{n+1}{2}.
\end{aligned}
$$

::: example Average comparisons
Under the equally likely successful-position assumption, find the average number of comparisons.

Solution

The possible counts are 1 through 8, with equal probability. Their sum is 36, so the expected number of comparisons is $36/8=4.5$. An individual run never performs half a comparison. The value 4.5 is an average over possible inputs.
:::

If the target can be absent, or some positions are more likely than others, the distribution and expected value change. For example, if the probability of an absent target is $p$ and successful positions remain equally likely, the expected comparison count is

$$
p n+(1-p)\frac{n+1}{2}.
$$

We cannot infer an average-case bound from best and worst cases alone. When no case is specified in a coding problem, a worst-case upper bound is a common convention; state your assumption.

## J. Putting the method together

We can count loop iterations and simplify the resulting expression.

::: example Dependent loops
Find the growth of this code, where $n$ is a positive integer and visits is a counter.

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

Solution

The inner loop runs $\lfloor\log_2 i\rfloor$ times. Its length depends on the outer index, so the count is

$$
T(n)=\sum_{i=1}^n \lfloor\log_2 i\rfloor.
$$

Every term is at most $\log_2 n$, giving $O(n\log n)$.

For a lower bound, consider only the last half of the terms. Their indices are at least $n/2$, so each of those terms is at least $\log_2(n/2)-1=\log_2 n-2$. To make the lower bound explicit, take $n\geq16$. Then $\log_2 n\geq4$, so $\log_2 n-2\geq\frac12\log_2 n$. At least $n/2$ indices are at least $n/2$. Their contribution alone is therefore at least

$$
\frac n2\cdot\frac12\log_2 n=\frac14n\log_2 n.
$$

This is a fixed positive multiple of $n\log_2 n$, giving $\Omega(n\log n)$. Combining the bounds, the result is $\Theta(n\log n)$.
:::

The process is to identify the input size, choose the work to count, derive the number of repetitions and simplify the resulting expression. A bound on execution time tells us nothing by itself about how much memory the program needs. That is the subject of the [next lesson](/DSA-Guide/Algorithm-Analysis/Space-Complexity/). The [sorting chapters](/DSA-Guide/Sorting-Fundamentals/) apply these growth rates to practical algorithms. [Computational complexity](/DSA-Guide/Computational-Complexity/) later distinguishes polynomial-time solvability from polynomial-time verification and explains NP-completeness.
