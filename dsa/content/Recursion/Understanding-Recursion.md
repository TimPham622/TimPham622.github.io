---
title: Understanding recursion
order: 10
description: Derive base cases, recursive cases and correct termination.
---

A recursive function needs a smaller subproblem and a stopping case.

## A. A smaller version of the same problem

When approaching a problem recursively, we want to ask ourselves: if we already knew the answer to a smaller version of this problem, how could we use it to solve the current one?

Consider finding the sum of an array. Previously, we would have approached this problem by iterating through the array and adding each entry to a running total. However, we can express the same problem recursively. Suppose we already know the sum of the first $n-1$ entries. To find the sum of the first $n$ entries, we only need to add the final entry.

Let $S_n$ represent the sum of the first $n$ entries of a zero-indexed array $a$. We can express this relationship as

$$
S_n = S_{n-1} + a_{n-1}, \qquad n > 0
$$

Notice that we have expressed the original problem in terms of a smaller instance of itself. However, we still need to determine when to stop. The smallest instance of this problem is an empty collection of entries, whose sum is already known:

$$
S_0 = 0
$$

Together, these equations give us everything we need to describe the problem recursively. Consider the array `[4, 7, 2]`. To find the sum of all three entries, we need the sum of the first two entries plus `2`. To find the sum of the first two entries, we need the sum of the first entry plus `7`. This continues until we reach the empty prefix, whose sum is `0`. We can translate this mathematical relationship directly into pseudocode.

~~~pseudocode
FUNCTION sum_first(a, n)
    IF n = 0
        RETURN 0

    smaller ← sum_first(a, n - 1)
    RETURN a[n - 1] + smaller
~~~

We assume $0 \leq n \leq \operatorname{length}(a)$. Notice that we pass the same array into each recursive call. We only reduce the value of $n$ to describe a smaller instance of the problem, so there is no need to copy the array.

::: definition Base and recursive cases
A **base case** solves an instance of the problem directly, without making another recursive call.

A **recursive case** expresses the solution in terms of one or more smaller instances of the same problem.
:::

In our example, $n=0$ is the base case because we already know the sum of zero entries. Every other call belongs to the recursive case, where we use the result of `sum_first(a, n - 1)` to calculate the current sum. Having a base case alone is not enough to guarantee termination. Each recursive call must also make progress towards a stopping condition. Here, every recursive call reduces $n$ by one, so we are guaranteed to eventually reach zero.

We have now described how to solve the problem recursively, but we have not yet considered how the computer keeps track of these unfinished calculations. To understand this, we need to return to the call stack introduced in the previous chapter.

## B. Calls and returns

Now that we know how to express a problem recursively, we need to understand how the computer executes these recursive calls. When a function calls itself, the current call does not restart or disappear. Instead, its execution is suspended while the new call is carried out. Each call has its own parameters and local variables, even though they are executing the same function.

Recall our discussion of the call stack in the previous chapter. Each function call creates an entry on the call stack, known as a **stack frame**, which keeps track of the information needed for that particular call. Consider what happens when we call `sum_first(a, 3)`. The function needs the result of `sum_first(a, 2)` before it can complete its own calculation. This continues until we reach the base case, while each unfinished call remains on the call stack.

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

Once we reach the base case, no further recursive calls are needed. The function returns its result to the previous call, which can now resume its execution and complete its own calculation. As each function returns, its stack frame is removed from the call stack. This process is known as **stack unwinding**. Notice how this follows the LIFO rule from the previous chapter: the most recently added stack frame is the first to be removed.

| Call | Work after the smaller call returns | Result |
| --- | --- | --- |
| `sum_first(a,0)` | Base case | 0 |
| `sum_first(a,1)` | $4 + 0$ | 4 |
| `sum_first(a,2)` | $7 + 4$ | 11 |
| `sum_first(a,3)` | $2 + 11$ | 13 |

Notice that each returned value becomes part of the calculation performed by its caller. In our pseudocode, the variable `smaller` receives the result of the recursive call, which we then use to calculate the current sum. Returning a value allows the calling function to use that value in another calculation. Printing a value only displays it and does not pass it back to the caller. The original call finishes only after all the recursive calls it depends on have returned.

## C. Designing a recursive function

Now that we understand how recursive calls are executed, we can focus on how to design a recursive function ourselves. When solving a problem recursively, we do not need to mentally trace every recursive call before writing the function. Instead, we can focus on the relationship between the current problem and a smaller instance of it.

Before writing a recursive function, consider the following questions:

1. **What does the function return?** Define precisely what the function should calculate for a given input.
2. **What is the base case?** Identify an instance of the problem that can be solved directly.
3. **What is the smaller problem?** Determine how we can reduce the current problem while keeping its purpose the same.
4. **How do we use the smaller result?** Assume the recursive call returns the correct answer for the smaller problem, then determine how to use that answer to solve the current one.

Let's apply this process to another mathematical problem.

::: example Factorial
For a nonnegative integer $n$, $n!$ is the product of the positive integers up to $n$, with $0! = 1$.

$$
n!=n\times(n-1)!
$$

We can now apply the questions introduced above to design our recursive function.

| Question | Answer |
| --- | --- |
| What does the function return? | The factorial of a nonnegative integer $n$. |
| What is the base case? | When $n=0$, return $1$. |
| What is the smaller problem? | Calculate the factorial of $n-1$. |
| How do we use the smaller result? | Multiply the returned value by $n$. |

Notice that we do not need to know how `factorial(n - 1)` calculates its result when designing the current call. We only need to know what it promises to return.

We can now translate these answers directly into pseudocode.
~~~pseudocode
FUNCTION factorial(n)
    IF n = 0
        RETURN 1
    RETURN n × factorial(n-1)
~~~

For $n=3$ the answer is 3 times the result for 2, which is 2 times the result for 1, which is 1 times the result for 0. Substitution gives $3 \cdot  2 \cdot  1 \cdot  1 = 6$.
:::

This approach allows us to reason about a recursive function without having to follow every individual call. We focus on solving the current instance of the problem, assuming that the smaller instance is solved correctly.

However, this assumption raises two important questions: how do we know that the recursive calls will eventually stop, and how do we know that they will return the correct result? We will explore these questions in the following section.

## D. Termination and correctness

In the previous section, we designed a recursive function by assuming that the smaller recursive call returns the correct result. We now need to justify that assumption.

For a recursive algorithm to be correct, it must eventually terminate and produce the expected result for every valid input.

<!-- dsa-anchor: termination -->

Having a base case does not necessarily mean that a recursive function will terminate. We also need to ensure that every chain of recursive calls eventually reaches a stopping condition.

Consider our factorial function. Its base case is $n=0$, and every recursive call reduces $n$ by one. Since $n$ is a nonnegative integer, it cannot continue decreasing indefinitely without reaching zero.

Consider what would happen if we changed the function:

| Change | Consequence |
| --- | --- |
| Call `factorial(n + 1)` instead | Positive inputs move away from the base case |
| Use only $n=1$ as the base case | An initial input of zero never reaches the base case |
| Call `factorial(n)` without changing the input | The problem never becomes smaller |

In each of these cases, some inputs cause the function to continue making recursive calls without reaching a stopping condition. As more calls accumulate on the call stack, the program may eventually exceed its recursion limit or run out of stack space.

When designing a recursive function, we should identify a measure of the remaining problem, such as the number of entries left to process, and ensure that this measure decreases towards a stopping condition with every recursive call.

<!-- dsa-anchor: correctness -->

Knowing that a recursive function terminates does not tell us whether it returns the correct result. To establish this, we can use a mathematical technique known as **induction**. Recall how we designed our recursive functions in the previous section: we assumed that the smaller recursive call returned the correct result and focused on how to use that result to solve the current problem.

Mathematical induction provides a way to justify this reasoning. For our recursive sum function, we need to establish two things:

- **Base case:** Show that the function returns the correct result when $n=0$.
- **Inductive step:** Assume that the function returns the correct result for $n-1$, and show that this implies it returns the correct result for $n$.

For the base case, the sum of zero entries is zero, which is exactly what our function returns. For the inductive step, assume that `sum_first(a, n - 1)` correctly returns the sum of the first $n-1$ entries:

$$
S_{n-1}=a_0+a_1+\cdots+a_{n-2}
$$

Our function then adds the final entry, giving

$$
S_n=S_{n-1}+a_{n-1}
$$

Substituting the assumed result gives

$$
S_n=a_0+a_1+\cdots+a_{n-2}+a_{n-1}
$$

This is precisely the sum of the first $n$ entries. Therefore, if the smaller call returns the correct result, the current call also returns the correct result. Since the base case is correct, induction establishes correctness for every valid value of $n$. Notice that we did not need to trace every recursive call or test every possible input. We only needed to establish that the base case is correct and that correctness carries from the smaller problem to the larger one. This is why, when designing a recursive function, we can focus on the relationship between the current problem and its smaller instances rather than mentally expanding every recursive call.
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
