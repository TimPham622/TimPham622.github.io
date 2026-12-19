---
title: Understanding recursion
order: 10
description: Derive base cases, recursive cases and correct termination.
---

A recursive function needs a smaller subproblem and a stopping case.

## A. A smaller version of the same problem

A recursive case expresses the answer using a smaller instance of the problem.

Suppose we want the total cost of a row of numbered items. If we know the cost of all except the last, we only need to add the final item. Let $S_n$ be the sum of the first $n$ costs. Then

$$
S_n=S_{n-1}+a_{n-1},\qquad S_0=0.
$$

Notice that the two equations do different jobs. The first makes the problem smaller. The second lets us actually finish a calculation without asking for another one. We'd keep asking for smaller sums indefinitely if we left that second equation out. We already have a recursive case and a base case, without having written any code.

We could sum an array by adding its entries in a loop, as we've done before. Here I'd like to describe that same sum differently: to add the first $n$ entries, take the sum of the first $n-1$ and add the last entry.

Take `[4, 7, 2]`. To get the sum of all three entries, we need 2 plus the sum of the first two. That second sum is 7 plus the sum of the first entry. We eventually reach the empty prefix, whose sum is 0.

~~~pseudocode
FUNCTION sum_first(a, n)
    IF n = 0
        RETURN 0
    smaller ← sum_first(a, n - 1)
    RETURN a[n - 1] + smaller
~~~

We assume $0\le n\le \operatorname{length}(a)$. The function calls itself with a smaller value of $n$, but the same array. It does not need to copy the array.

::: definition Base and recursive cases
A base case answers a problem directly, without another recursive call. A recursive case uses the result of one or more smaller instances of the problem to obtain its own answer.
:::

Here $n=0$ is the base case. Every other call reduces $n$ by one, so after finitely many calls it reaches zero.

## B. Calls and returns

The instructions after a recursive call cannot run until that call has returned. Follow `sum_first(a,3)`:

~~~tikz Calls descend from n=3 to n=0; return values ascend from zero to thirteen
\begin{tikzpicture}
\foreach \i/\n/\v in {0/3/13,1/2/11,2/1/4,3/0/0}{
  \node[dsa cell,minimum width=2.7cm] (n\i) at (0,-1.05*\i) {sum\_first(\n)};
  \node[dsa cell,minimum width=1.4cm] (r\i) at (4,-1.05*\i) {\v};
}
\node[dsa index] at (0,.6) {Calls};
\node[dsa index] at (4,.6) {Returned values};
\foreach \i/\j in {0/1,1/2,2/3}{
  \draw[dsa arrow] (n\i)--(n\j);
  \draw[dsa arrow] (r\j)--(r\i);
}
\draw[dsa arrow] (n3)--(r3);
\end{tikzpicture}
~~~

| Call | Work after the smaller call returns | Result |
| --- | --- | --- |
| `sum_first(a,0)` | Base case | 0 |
| `sum_first(a,1)` | $4 + 0$ | 4 |
| `sum_first(a,2)` | $7 + 4$ | 11 |
| `sum_first(a,3)` | $2 + 11$ | 13 |

Keep in mind that when we return a value, we're giving the caller something it can use in another calculation. If we merely print that value, we're displaying it instead.

## C. Designing a recursive function

Before writing code, decide precisely what a call promises to return. For `sum_first`, it returns the sum of the first $n$ entries. Then identify a directly solvable case and a smaller problem with the same promise. Finally show how the smaller answer gives the original answer.

::: example Factorial
For a nonnegative integer $n$, $n!$ is the product of the positive integers up to $n$, with $0! = 1$.

$$
n!=n\times(n-1)!
$$

The smaller problem computes the factorial of $n-1$. Multiplying its result by $n$ gives the required product.

~~~pseudocode
FUNCTION factorial(n)
    IF n = 0
        RETURN 1
    RETURN n × factorial(n-1)
~~~

For $n=3$ the answer is 3 times the result for 2, which is 2 times the result for 1, which is 1 times the result for 0. Substitution gives $3 \cdot  2 \cdot  1 \cdot  1 = 6$.
:::

## D. Termination and correctness

A recursive algorithm must terminate and return the correct result.

Mathematical induction provides a way to check a recursive algorithm. For a nonnegative integer input, first check the base result. Next assume the function works for the smaller size it calls. Under that assumption, show that its remaining work produces the correct larger answer. For the sum above, if $S_{n-1}$ really is the sum of the first $n-1$ values, adding the next value gives exactly the first $n$.

There is a separate termination question: does the input move towards the base case on every branch? A recursive equation can be mathematically meaningful without giving a terminating implementation. We need both the induction reasoning and the decreasing measure of the remaining problem.

::: why The inductive step

For the recursive sum, assume the smaller call returns $a_0+\cdots+a_{n-2}$. The larger call adds $a_{n-1}$, giving $a_0+\cdots+a_{n-1}$. The empty sum is zero, so the base case is correct. Repeating the inductive argument proves the result for every nonnegative integer $n$.

We did not have to expand every call to establish correctness. Induction lets us reason about the rule once.

:::

A recursive function is not automatically correct just because it has a base case. The recursive arguments must move towards a base case on every possible path. For our examples the nonnegative integer $n$ decreases, so it cannot decrease forever without reaching zero.

If factorial called `factorial(n+1)`, positive inputs would move away from zero. If its base case were $n=1$ instead of $n=0$, input zero would miss the stopping condition. In both cases a chain of calls could grow until the implementation reports an error or runs out of stack space.

A useful way to reason about correctness is to assume the smaller call fulfils its stated promise, then check that the caller combines the result correctly. Together with a correct base case and termination, this establishes the result for larger inputs.

## E. Implementations

These examples accept valid inputs. The C++ factorial uses a fixed-size signed integer, so we restrict the demonstration to $n$ at most 20. Python integers can grow larger, although very large factorials need more arithmetic work and storage than the fixed-size model assumes.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Add the last entry to the smaller prefix sum.
long long sum_first(const std::vector<int>& a, int n) {
    if (n == 0) {
        return 0;
    }
    return a[n - 1] + sum_first(a, n - 1);
}

// Multiply the current number by the smaller factorial.
long long factorial(int n) {
    if (n == 0) {
        return 1;
    }
    return n * factorial(n - 1);
}
~~~

~~~cpp-test
int main() {
    std::vector<int> a{4, 7, 2};
    assert(sum_first(a, 3) == 13);
    assert(sum_first(a, 0) == 0);
    assert(factorial(0) == 1 && factorial(3) == 6);
    assert(factorial(5) == 120);
}
~~~

### Python

~~~python
# Add the last entry to the smaller prefix sum.
def sum_first(a, n):
    if n == 0:
        return 0
    return a[n - 1] + sum_first(a, n - 1)


# Multiply the current number by the smaller factorial.
def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)
~~~

~~~python-test
a = [4, 7, 2]
assert sum_first(a, 3) == 13
assert sum_first(a, 0) == 0
assert factorial(0) == 1 and factorial(3) == 6
assert factorial(5) == 120
~~~

The next lesson examines where the unfinished work is kept while the smaller function runs.
