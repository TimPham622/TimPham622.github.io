---
title: Time complexity
order: 10
description: Derive common growth rates from operation counts, including asymptotic notation and input-dependent cases.
---

## A. Counting the work

Imagine that a teacher wants the sum of the marks in a class. The marks are already stored in an array. To add them, we begin at zero and visit one mark at a time.

An array stores values in a row of numbered positions. The number of values is its length. Positions usually start at 0 in programming, but here we do not need their numbers because we visit every value in order.

In pseudocode, the arrow ← means assign a new value to a variable. The instruction FOR EACH repeats the indented instructions once for each item. The instruction total ← total + mark reads the old total, adds the current mark and replaces the old total with the result.

~~~pseudocode
total ← 0
FOR EACH mark IN marks
    total ← total + mark
END FOR
~~~

Let $n$ be the number of marks. For the small input $[7,4,9,6]$, trace the running total.

| Mark read | Total after addition |
| --- | --- |
| 7 | 7 |
| 4 | 11 |
| 9 | 20 |
| 6 | 26 |

The statement that adds a mark runs exactly $n$ times. If we double the number of marks, we double the number of additions.

There is one addition for the first mark, one for the second and so on. If there are four marks, there are four additions; if there are forty marks, there are forty additions. We count the additions because their number changes as the input changes. We do not count the value of the sum itself: a mark of 90 does not require ninety visits to the array.

There is also other work: initialising the total, moving through the array and testing whether another item exists. In a simplified model where each of these operations takes a fixed amount of work, the total count has the form

$$
T(n)=an+b,\qquad a>0,\ b\geq 0.
$$

We do not need to decide exactly how many machine instructions each addition takes. The constant $a$ accounts for the work per item; $b$ accounts for fixed overhead.

For instance, imagine that our counting model charges three units of work for each mark and two units to set up and finish the loop. Then $T(n)=3n+2$. When the input increases by one mark, the count increases by three. The choice of three and two is illustrative; the useful conclusion is that the work grows in direct proportion to the number of marks.

::: definition Input size
The input size is a quantity that measures the amount of input. Here $n$ is the number of marks. In another problem it might count characters, rows, or some other clearly specified quantity.
:::

For this chapter we assume that arithmetic on fixed-size numbers, comparing two such numbers, reading one array element by index and assigning a variable each take constant work. We assume that all numbers are small enough for their arithmetic to be treated as fixed-size. We analyse operations expressed in pseudocode, not compiler optimisations or exact CPU instructions.

~~~context
{"title":"Why not just measure seconds?","paragraphs":["Two computers can take different amounts of time to add the same marks. Running the same code twice may also give different timings because other programs are using the processor.","Counting work lets us compare how programs scale independently of those particular conditions. Timing actual programs is still useful when constant factors, memory access and hardware matter. The two methods answer different questions."]}
~~~

## B. From operation counts to growth rates

Suppose two implementations have operation counts $3n+5$ and $20n+100$. One performs more work in this model, but both grow proportionally to $n$ as the input becomes large.

Now consider a program whose work is $n^2+3n+5$. Dividing by $n^2$ gives

$$
\frac{n^2+3n+5}{n^2}=1+\frac{3}{n}+\frac{5}{n^2}.
$$

As $n$ increases, the two fractions approach zero. The $n^2$ term determines the eventual growth. The same reasoning shows why constant multipliers do not change a growth class.

The next three symbols give us precise ways to describe that growth. Think of a graph where the horizontal axis is input size and the vertical axis is work. We want to compare the shape of the work curve with a simpler function, such as $n$ or $n^2$. We are allowed to multiply the simpler function by a constant and ignore a finite number of small inputs.

The word **asymptotic** means that we are interested in how functions behave as the input becomes large. It does not mean that small inputs do not matter in practice.

### Big O: an eventual upper bound

::: definition Big O
For nonnegative functions $T(n)$ and $g(n)$, we write $T(n)=O(g(n))$ if there exist constants $c>0$ and $n_0$ such that

$$
0\leq T(n)\leq c\,g(n)\qquad\text{for all integers }n\geq n_0.
$$

In words, a fixed multiple of $g(n)$ eventually bounds the work from above.
:::

The multiple $c$ and threshold $n_0$ are fixed; neither is allowed to grow with $n$. The notation does not mean that the two functions are equal.

For example, let $T(n)=3n+5$. Choose $c=4$ and $n_0=5$. For every $n\geq5$, the extra 5 is no larger than $n$, so $3n+5\leq4n$. This proves $T(n)=O(n)$. We did not have to find the smallest possible constant; any fixed constant that works is enough.

Choosing $c=n$ would not prove a linear upper bound, because the multiplier would then change whenever the input size changed.

### Big Omega: an eventual lower bound

::: definition Big Omega
We write $T(n)=\Omega(g(n))$ if there exist constants $c>0$ and $n_0$ such that

$$
0\leq c\,g(n)\leq T(n)\qquad\text{for all integers }n\geq n_0.
$$

A fixed positive multiple of $g(n)$ eventually bounds the work from below.
:::

For the same $T(n)=3n+5$, we have $T(n)\geq 3n$ for every positive $n$. Therefore $T(n)=\Omega(n)$. A lower bound says the work cannot grow more slowly than this comparison function, apart from constant factors.

### Big Theta: a tight growth bound

::: definition Big Theta
We write $T(n)=\Theta(g(n))$ if there exist constants $c_1,c_2>0$ and $n_0$ such that

$$
0\leq c_1g(n)\leq T(n)\leq c_2g(n)
\qquad(n\geq n_0).
$$

This means that $T(n)$ has the same asymptotic order of growth as $g(n)$.
:::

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

::: example Establishing a tight bound
Show that $T(n)=2n+3$ is $\Theta(n)$.

**Solution**

For $n\geq 2$, we have $3\leq 2n$. Therefore

$$
n\leq 2n+3\leq 4n.
$$

We can choose $c_1=1$, $c_2=4$ and $n_0=2$. This establishes both an upper and a lower bound of order $n$, so $T(n)=\Theta(n)$.
:::

The same function is also $O(n^2)$, since a quadratic eventually bounds a linear function. That upper bound is valid but less informative. Programmers often say "Big O of $n$" when they mean a tight upper bound. In this guide we use $\Theta$ when we have established matching upper and lower bounds.

Here is how to read the three conclusions for $T(n)=2n+3$:

| Statement | What it says |
| --- | --- |
| $O(n)$ | For sufficiently large inputs, the work is no more than a fixed multiple of $n$. |
| $\Omega(n)$ | For sufficiently large inputs, the work is at least a fixed multiple of $n$. |
| $\Theta(n)$ | Both statements hold; the work grows linearly. |

An upper bound may be loose. For example, saying a trip takes at most a day might be true when the trip actually takes an hour. Big Theta is useful when we want to describe the growth more closely.

::: note Bounds and cases are different ideas
Big O is not a synonym for worst case. Big Omega is not a synonym for best case. Each is a type of mathematical bound. We can describe the growth of a best-case, worst-case or average-case function using any of these notations.
:::

## C. Constant and linear time

Sometimes a program needs just the first mark, rather than every mark. Assuming the array is not empty:

~~~pseudocode
first ← marks[0]
~~~

This reads one item no matter how many marks are stored. It has $\Theta(1)$ time.

When the entire array must be processed, the loop in Section A performs $n$ additions. It has $\Theta(n)$ time.

What if we need two passes, one to compute the total and another to count the marks above a threshold? The two loops run one after the other. For one unit of work per iteration, the count is $n+n=2n$. Both passes together still have $\Theta(n)$ time.

::: rule Consecutive operations
Add the costs of consecutive operations. For a fixed number of terms, the fastest-growing term determines the overall asymptotic growth.
:::

::: example Two different input sizes
A program reads every item in an array of length $n$, then every item in a second array of length $m$. It performs one operation per item. Find the time complexity.

**Solution**

The first loop does $n$ operations. The second does $m$. The total is $n+m$, so the work is $\Theta(n+m)$.

We cannot simply call the answer $\Theta(n)$ unless we know how $m$ depends on $n$. For example, if the second array always has the same length as the first, $m=n$ and the answer becomes $\Theta(2n)=\Theta(n)$. Keeping both variables is more informative when the arrays can have independent lengths.
:::

## D. Quadratic time

Suppose we want to count pairs of different students whose marks have the same value. We can compare every student with every student after them in the array, so each unordered pair is examined once.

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

Notice that the inner loop becomes shorter each time the outer loop moves forward. To see why the arithmetic series formula applies, write the counts forwards and backwards:

$$
\begin{aligned}
S&=1+2+\cdots+(n-1),\\
S&=(n-1)+(n-2)+\cdots+1.
\end{aligned}
$$

Adding the two rows gives $n$ in each of the $n-1$ positions. Thus $2S=n(n-1)$, and dividing by two gives the formula above.

For $n\geq2$, we also have $n-1\geq n/2$. Hence $n^2/4\leq n(n-1)/2\leq n^2/2$. This supplies both a lower and upper bound proportional to $n^2$, rather than just assuming the leading term is enough.

::: example Comparing two loop patterns
Compare the work of two independent loops of length $n$ with two nested loops, each of length $n$.

**Solution**

Independent loops run $n+n=2n$ iterations in total, giving $\Theta(n)$.

In nested loops, the inner loop runs $n$ times for each of the $n$ outer iterations. The total is $n\times n=n^2$, giving $\Theta(n^2)$.

Nested loops are not automatically quadratic. Their actual iteration counts determine the answer.
:::

## E. Logarithmic time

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

If $n=2^k$, then after $k$ halvings the remaining size is 1:

$$
\frac{n}{2^k}=1
\quad\Longrightarrow\quad
k=\log_2 n.
$$

With integer division, for every integer $n\geq 1$ the loop runs exactly $\lfloor\log_2 n\rfloor$ times. Including the initialisation and final condition, its growth for large $n$ is $\Theta(\log n)$.

Changing the base of a logarithm multiplies it by a constant:

$$
\log_b n=\frac{\log_2 n}{\log_2 b},\qquad b>1.
$$

That is why the base is normally omitted in asymptotic notation.

::: example A doubling loop
How many iterations occur when a counter starts at 1 and doubles while it is less than 32?

**Solution**

The values at the beginning of the iterations are 1, 2, 4, 8 and 16. When the counter becomes 32, the condition fails. There are five iterations because $2^5=32$.

For an arbitrary positive limit $n$, this pattern takes $\lceil\log_2 n\rceil$ iterations, so it has logarithmic growth.
:::

::: example Halving an odd number
Start with 13 records. Each step divides the remaining number by 2 and rounds down. How many steps are needed to reach 1?

**Solution**

~~~pseudocode
remaining ← 13
remaining ← FLOOR(remaining / 2)  // 6
remaining ← FLOOR(remaining / 2)  // 3
remaining ← FLOOR(remaining / 2)  // 1
~~~

There are three steps. Since $2^3=8\leq13<16=2^4$, we have $3\leq\log_2 13<4$. The floor of the logarithm is 3, just as the trace shows.

More generally, after $k$ steps the remaining size is $\lfloor n/2^k\rfloor$. The first time this equals 1 is when $2^k\leq n<2^{k+1}$. Taking logarithms gives $k\leq\log_2 n<k+1$, so $k=\lfloor\log_2 n\rfloor$.
:::

## F. Linearithmic time

What happens if we need to process every one of $n$ records at each level of a repeated halving process? We can model this with an outer loop that counts levels and an inner loop that visits all records.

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

This is a simple counting model for work spread over levels. It is not necessary to know any particular algorithm that uses this pattern.

To read $n\log n$, say "n times log n". The logarithm tells us how many rounds occur; $n$ tells us how much work occurs in one round. The technical name for this growth is **linearithmic** time, but the expression itself is more useful than memorising the name.

If we instead processed only the remaining half at each round, the total would be $n+n/2+n/4+\cdots$, which is less than $2n$ for powers of two. That is linear, not $n\log n$. The difference is how much work we perform inside each round.

## G. Exponential time

Suppose a school is considering whether to offer each of $n$ optional activities. For each activity there are two choices: include it or exclude it.

With one activity there are two possible plans. With two there are four, and with three there are eight. Each added activity doubles the number of plans.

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

For a small demonstration we can count them by a function that calls itself. A **recursive function** is a function that calls itself on a smaller problem until a stopping condition is reached.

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

A single recursive call does not automatically mean exponential work. Exponential work in this example comes from making two calls at every non-final step. If we made only one smaller call each time, there would be just one chain of calls of length $n+1$. In the space lesson we will see why the branching tree is important for counting time but does not directly tell us the memory needed.

## H. Comparing growth rates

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
{"title":"A programme that works on a classroom may fail at scale","paragraphs":["The quadratic pair-comparison program may be entirely adequate for a single class. If we use the same approach for a large school system, the work increases much faster than the number of records.","The purpose of comparing growth rates is to recognise when a working program will become impractical as its input increases. We can then investigate a more efficient method rather than simply using a faster computer."]}
~~~

## I. Best, average and worst cases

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

The average-case row assumes a particular probability distribution.

This means we must say how likely each input is. For example, if the target is always the first mark, the average number of comparisons is one. The average is not automatically halfway between the best and worst cases. Under that assumption each of the comparison counts $1,2,\ldots,n$ occurs with probability $1/n$. The expected count is

$$
\begin{aligned}
E[T]&=\frac{1+2+\cdots+n}{n}\\
&=\frac{n(n+1)}{2n}\\
&=\frac{n+1}{2}.
\end{aligned}
$$

::: example An array of eight marks
Under the equally likely successful-position assumption, find the average number of comparisons.

**Solution**

The possible counts are 1 through 8, with equal probability. Their sum is 36, so the expected number of comparisons is $36/8=4.5$.

An individual run never performs half a comparison. The value 4.5 is an average over possible inputs.
:::

If the target can be absent, or some positions are more likely than others, the distribution and expected value change. For example, if the probability of an absent target is $p$ and successful positions remain equally likely, the expected comparison count is

$$
p n+(1-p)\frac{n+1}{2}.
$$

We cannot infer an average-case bound from best and worst cases alone. When no case is specified in a coding problem, a worst-case upper bound is a common convention; state your assumption.

## J. Putting the method together

::: example Analysing a dependent inner loop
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

**Solution**

The inner loop runs $\lfloor\log_2 i\rfloor$ times. Its length depends on the outer index, so the count is

$$
T(n)=\sum_{i=1}^n \lfloor\log_2 i\rfloor.
$$

Every term is at most $\log_2 n$, giving $O(n\log n)$.

For a lower bound, consider only the last half of the terms. Their indices are at least $n/2$, so each of those terms is at least $\log_2(n/2)-1=\log_2 n-2$. To make the lower bound explicit, take $n\geq16$. Then $\log_2 n\geq4$, so $\log_2 n-2\geq\frac12\log_2 n$. At least $n/2$ indices are at least $n/2$. Their contribution alone is therefore at least

$$
\frac n2\cdot\frac12\log_2 n=\frac14n\log_2 n.
$$

This is a fixed positive multiple of $n\log_2 n$, giving $\Omega(n\log n)$.

Combining the bounds, the result is $\Theta(n\log n)$.
:::

The process is to identify the input size, choose the work to count, derive the number of repetitions and simplify the resulting expression. A bound on execution time tells us nothing by itself about how much memory the program needs. That is the subject of the [next lesson](/DSA-Guide/Algorithm-Analysis/Space-Complexity/).
