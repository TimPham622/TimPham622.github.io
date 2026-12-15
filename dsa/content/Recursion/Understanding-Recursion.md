---
title: Understanding recursion
order: 10
description: Derive base cases, recursive cases and correct termination.
---

## A. A smaller version of the same problem

Suppose we have an array of numbers and want to find its sum. A loop can add the entries one at a time. There is another way to describe the same calculation: the sum of the first n entries is the last entry plus the sum of the first n-1 entries.

For the array [4, 7, 2], the sum of three entries is 2 plus the sum of the first two entries. The sum of two entries is 7 plus the sum of the first entry. The sum of an empty prefix is 0.

~~~pseudocode
FUNCTION sum_first(a, n)
    IF n = 0
        RETURN 0
    smaller ← sum_first(a, n - 1)
    RETURN a[n - 1] + smaller
~~~

We assume 0 ≤ n ≤ LENGTH(a). The function calls itself with a smaller value of n, but the same array. It does not need to copy the array.

::: definition Base and recursive cases
A base case answers a problem directly, without another recursive call. A recursive case uses the result of one or more smaller instances of the problem to obtain its own answer.
:::

Here n=0 is the base case. Every other call reduces n by one, so after finitely many calls it reaches zero.

## B. Calls and returns

The instructions after a recursive call cannot run until that call has returned. Follow sum_first(a,3):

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
| sum_first(a,0) | Base case | 0 |
| sum_first(a,1) | 4 + 0 | 4 |
| sum_first(a,2) | 7 + 4 | 11 |
| sum_first(a,3) | 2 + 11 | 13 |

Returning a value is different from printing it. The caller can use a returned value in an expression. Printing merely displays information.

## C. Designing a recursive function

Before writing code, decide precisely what a call promises to return. For sum_first, it returns the sum of the first n entries. Then identify a directly solvable case and a smaller problem with the same promise. Finally show how the smaller answer gives the original answer.

::: example Factorial
For a nonnegative integer n, n! is the product of the positive integers up to n, with 0!=1.

$$
n!=n\times(n-1)!
$$

The smaller problem computes the factorial of n-1. Multiplying its result by n gives the required product.

~~~pseudocode
FUNCTION factorial(n)
    IF n = 0
        RETURN 1
    RETURN n × factorial(n-1)
~~~

For n=3 the answer is 3 times the result for 2, which is 2 times the result for 1, which is 1 times the result for 0. Substitution gives 3 × 2 × 1 × 1 = 6.
:::

## D. Termination and correctness

A recursive function is not automatically correct just because it has a base case. The recursive arguments must move towards a base case on every possible path. For our examples the nonnegative integer n decreases, so it cannot decrease forever without reaching zero.

If factorial called factorial(n+1), positive inputs would move away from zero. If its base case were n=1 instead of n=0, input zero would miss the stopping condition. In both cases a chain of calls could grow until the implementation reports an error or runs out of stack space.

A useful way to reason about correctness is to assume the smaller call fulfils its stated promise, then check that the caller combines the result correctly. Together with a correct base case and termination, this establishes the result for larger inputs.

## E. Implementations

These examples accept valid inputs. The C++ factorial uses a fixed-size signed integer, so we restrict the demonstration to n at most 20. Python integers can grow larger, although very large factorials need more arithmetic work and storage than the fixed-size model assumes.

### C++17

~~~cpp
#include <cassert>
#include <vector>

long long sum_first(const std::vector<int>& a,int n){
    if(n==0) return 0;
    return a[n-1]+sum_first(a,n-1);
}

long long factorial(int n){
    if(n==0) return 1;
    return n*factorial(n-1);
}

int main(){
    std::vector<int> a{4,7,2};
    assert(sum_first(a,3)==13);
    assert(sum_first(a,0)==0);
    assert(factorial(0)==1 && factorial(3)==6);
    assert(factorial(5)==120);
}
~~~

### Python

~~~python
def sum_first(a,n):
    if n == 0:
        return 0
    return a[n-1] + sum_first(a,n-1)

def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n-1)

a = [4,7,2]
assert sum_first(a,3) == 13
assert sum_first(a,0) == 0
assert factorial(0) == 1 and factorial(3) == 6
assert factorial(5) == 120
~~~

The next lesson examines where the unfinished work is kept while the smaller function runs.
