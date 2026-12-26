---
title: The call stack
order: 20
description: Follow call frames, suspended work, returning values and iterative alternatives.
---

In the previous lesson, we learnt how to design recursive functions by expressing a problem in terms of smaller instances of itself. When reasoning about correctness, we assumed that the smaller recursive call would return the correct result and focused on how to use that result.

When the program executes, however, each of these calls has to take place. If a function calls itself before it has finished executing, how does the computer remember what the earlier call was doing? How does it know which values belong to each call and where execution should resume when a call returns?

Recall the [stack ADT](/DSA-Guide/Stacks-and-Queues/) from the Stacks and Queues chapter. Its last-in, first-out (LIFO) ordering makes it useful for managing unfinished function calls. Understanding how the call stack works will help us understand the memory requirements and practical limitations of recursive algorithms.

## A. Function calls and stack frames

When a function calls another function, it may still have work to complete after the called function returns.

Consider the following functions:

~~~pseudocode
FUNCTION f(x)
    result ← g(x)
    RETURN result + 1

FUNCTION g(x)
    result ← h(x)
    RETURN result × 2

FUNCTION h(x)
    RETURN x + 3
~~~

When we call `f(2)`, the function calls `g(2)` before it can complete its calculation. The call to `f` is temporarily suspended while `g` executes. Similarly, when `g(2)` calls `h(2)`, it must wait for the result before continuing.

The program needs to remember the state of each unfinished call. A **stack frame**, also known as a call frame, represents one invocation of a function. It keeps track of information such as the call's parameters, local variables and where execution should resume. In the usual call stack model, each new function call adds a frame to the top of the stack. When the function returns, its frame is removed and execution resumes in the caller.

~~~tikz Active stack frames while h(2) executes, with the newest call at the top
\begin{tikzpicture}
\node[dsa cell,minimum width=5cm] (a) at (0,0) {$f(2)$: waiting for $g(2)$};
\node[dsa cell,minimum width=5cm] (b) at (0,1.1) {$g(2)$: waiting for $h(2)$};
\node[dsa cell,dsa highlight,minimum width=5cm] (c) at (0,2.2) {$h(2)$: executing};
\draw[dsa arrow] (a.west)--++(-.6,0)|-(b.west);
\draw[dsa arrow] (b.west)--++(-.6,0)|-(c.west);
\draw[dsa arrow] (c.east)--++(.7,0)|-(b.east);
\draw[dsa arrow] (b.east)--++(.7,0)|-(a.east);
\node[font=\scriptsize] at (-3.9,1.1){calls};
\node[font=\scriptsize] at (4.0,1.1){returns};
\node[dsa index,above] at (0,2.7){Top};
\node[dsa index,below] at (0,-.5){Oldest call};
\end{tikzpicture}
~~~

Notice how the frames follow the LIFO rule. The most recently called function completes first, and the earlier calls resume in reverse order. Unlike the stacks we maintained in the previous chapter, the call stack is managed automatically by the language implementation.

<!-- dsa-anchor: stack-frames-in-recursion -->

The same behaviour occurs when a function calls itself. Recall our recursive implementation of factorial:

~~~pseudocode
FUNCTION factorial(n)
    IF n = 0
        RETURN 1
    RETURN n × factorial(n - 1)
~~~

When `factorial(3)` calls `factorial(2)`, the original call has not yet finished. It still needs to multiply the returned value by 3. Although both calls execute the same function, they have separate stack frames. The parameter $n$ in the original call remains 3, while the newer call has its own value of $n=2$. As further recursive calls are made, more frames are added to the call stack until we reach the base case.

~~~tikz Four active call frames at the base case of factorial(3), with factorial(0) on top
\begin{tikzpicture}
\foreach \i/\n/\task in {0/3/{waiting to multiply by 3},1/2/{waiting to multiply by 2},2/1/{waiting to multiply by 1},3/0/{returns 1}}{
  \ifnum\i=3
    \node[dsa cell,dsa highlight,minimum width=5.1cm,minimum height=.8cm] at (0,.8*\i) {\(\mathrm{n}=\n\): \task};
  \else
    \node[dsa cell,minimum width=5.1cm,minimum height=.8cm] at (0,.8*\i) {\(\mathrm{n}=\n\): \task};
  \fi
}
\node[dsa index,right] at (2.65,2.4) {Top};
\node[dsa index,below] at (0,-.45) {Oldest call};
\end{tikzpicture}
~~~

At this point, all four calls are active, meaning that they have started but have not yet returned. In this sequential example, only the call at the top of the stack is currently executing. The other three are waiting for the results of their recursive calls.

## B. Unwinding

Once a recursive call returns, its caller can resume execution from where it previously stopped. In our factorial example, `factorial(0)` reaches the base case and returns 1. Its frame is removed from the call stack, leaving `factorial(1)` at the top. This call can now compute $1 \cdot 1$ and return 1. Then `factorial(2)` resumes and returns 2, and finally `factorial(3)` returns 6. The process of returning through unfinished function calls and removing their frames from the call stack is known as **unwinding**.

~~~tikz Three successive stack states during unwinding, with the returned values one and two shown between them
\begin{tikzpicture}
\node[dsa cell,minimum width=1.9cm] at (0,0) {factorial(3)};
\node[dsa cell,minimum width=1.9cm] at (0,.7) {factorial(2)};
\node[dsa cell,dsa highlight,minimum width=1.9cm] at (0,1.4) {factorial(1)};
\node[dsa cell,minimum width=1.9cm] at (3,0) {factorial(3)};
\node[dsa cell,dsa highlight,minimum width=1.9cm] at (3,.7) {factorial(2)};
\node[dsa cell,dsa highlight,minimum width=1.9cm] at (6,0) {factorial(3)};
\draw[dsa arrow] (1.05,.7)--node[above,font=\scriptsize]{1}(1.95,.7);
\draw[dsa arrow] (4.05,0)--node[above,font=\scriptsize]{2}(4.95,0);
\node[dsa index] at (0,-.6) {3 active};
\node[dsa index] at (3,-.6) {2 active};
\node[dsa index] at (6,-.6) {1 active};
\end{tikzpicture}
~~~

<!-- dsa-anchor: work-before-and-after-a-recursive-call -->

So far, our factorial function has performed its multiplication after the recursive call returns. However, we can also perform work before making a recursive call.

Consider the following procedure:

~~~pseudocode
PROCEDURE trace(n)
    IF n = 0
        RETURN
    PRINT n
    trace(n - 1)
    PRINT n
~~~

Both PRINT instructions use the same local value of $n$, but they execute at different stages of the recursion. The first PRINT executes before the next recursive call is made. The second PRINT cannot execute until that recursive call has returned.

When we call `trace(3)`, the output is:

~~~text
3 2 1 1 2 3
~~~

The first half of the output is produced as new frames are added to the call stack. The second half is produced as the stack unwinds. The value zero is never printed because the base case returns before either PRINT instruction. Notice that the values appear in reverse order during unwinding. This follows from the LIFO behaviour of the call stack.

The position of an instruction relative to a recursive call determines when that instruction executes. We will make use of this behaviour when exploring tree traversal and backtracking in later chapters.

## C. Recursion depth and space

Recursive functions can require additional memory even when we do not explicitly create a data structure ourselves. Every unfinished function call occupies a frame on the call stack.

We refer to the maximum number of simultaneously active calls during an execution as the **maximum recursion depth**. Here, we count the initial call and the base-case call as frames.

Consider our factorial function. Starting with a nonnegative integer $n$, each recursive call reduces the input by one until it reaches zero. Immediately before the base case returns, the call stack contains the frames for

$$
n,\ n-1,\ n-2,\ \ldots,\ 1,\ 0
$$

There are therefore $n+1$ active frames at the deepest point of the recursion. Assuming each frame requires a constant amount of memory, the auxiliary space complexity is $\Theta(n)$. There are also $n+1$ calls in total. Each performs a constant amount of work outside its recursive call, assuming constant-cost arithmetic. The time complexity is therefore $\Theta(n)$.

<!-- dsa-anchor: total-calls-and-maximum-recursion-depth -->

In the factorial example, the total number of function calls and the maximum recursion depth are equal. However, when a function makes multiple recursive calls, the first recursive call can finish before the next one begins.

Consider a function that makes two recursive calls, one after the other, at each non-base case. The diagram below represents seven calls made during the entire execution. When the call labelled $D$ is executing, only $A$, $B$ and $D$ are active.

~~~tikz Seven calls are made in total, but only the three highlighted calls are active when D executes
\begin{tikzpicture}
\node[dsa cell,dsa highlight,minimum width=1.2cm] (a) at (0,2.4) {A};
\node[dsa cell,dsa highlight,minimum width=1.2cm] (b) at (-2,1.2) {B};
\node[dsa cell,minimum width=1.2cm] (c) at (2,1.2) {C};
\node[dsa cell,dsa highlight,minimum width=1.2cm] (d) at (-3,0) {D};
\node[dsa cell,minimum width=1.2cm] (e) at (-1,0) {E};
\node[dsa cell,minimum width=1.2cm] (f) at (1,0) {F};
\node[dsa cell,minimum width=1.2cm] (g) at (3,0) {G};
\draw[dsa arrow] (a.south)--(b.north);
\draw[dsa arrow] (a.south)--(c.north);
\draw[dsa arrow] (b.south)--(d.north);
\draw[dsa arrow] (b.south)--(e.north);
\draw[dsa arrow] (c.south)--(f.north);
\draw[dsa arrow] (c.south)--(g.north);
\end{tikzpicture}
~~~

The total number of calls can be much larger than the number of calls active at any one time. When analysing recursive algorithms, we need to distinguish the following quantities:

| Quantity | What it helps us determine |
| --- | --- |
| Total number of calls | How often the function executes |
| Work performed per call | The cost of processing each recursive instance |
| Maximum recursion depth | The maximum number of simultaneously active frames |
| Memory required per frame | The storage required by each active call |

Time complexity depends on the total work performed across all calls. Call stack space depends on the maximum memory occupied by simultaneously active frames. When the frames are constant in size, the call stack space is proportional to the maximum recursion depth. The [next lesson](/DSA-Guide/Recursion/Recursive-Algorithms/) analyses recursive algorithms that make multiple recursive calls.

<!-- dsa-anchor: practical-limitations-of-recursion -->

In the previous lesson, we established that every chain of recursive calls must eventually reach a stopping condition. However, even a correctly terminating recursive algorithm can require more stack space than the implementation allows.

Python enforces a recursion limit and normally raises `RecursionError` when it is exceeded. C++ has no portable fixed recursion limit; exhausting the available stack space can cause the program to fail. An algorithm can therefore be mathematically correct but still fail on a sufficiently large input. When choosing between recursion and iteration, we need to consider the resources required by each approach.

~~~context
{
  "title": "Debugging function calls",
  "paragraphs": [
    "When a program fails, a debugger can show the chain of active function calls that led to the failure. A programmer can select a frame to inspect its local variables and find the call that supplied an unexpected input.",
    "A command-line debugger such as LLDB can display a backtrace: a list of the active frames, starting with the most recent one. That is useful when a recursive function unexpectedly calls itself too many times.",
    "Python Tutor provides a step-by-step visual debugger for Python and C++. Its stack view shows each active invocation separately, making recursive calls and return values easier to follow."
  ],
  "reference": {
    "label": "Python Tutor: interactive execution visualiser",
    "url": "https://pythontutor.com/visualize.html"
  },
  "image": "lldb",
  "caption": "LLDB debugger, version 13.0.1."
}
~~~

## D. Replacing recursion with iteration

Now that we understand why recursive calls require additional memory, we can consider whether we need to store all that information.

<!-- dsa-anchor: maintaining-an-accumulated-result -->

Consider factorial again. The recursive implementation begins with $n$ and works towards zero before performing its multiplications as the call stack unwinds.

However, we already know the value of $0!$. We can start with this value and progressively calculate the product until we reach $n!$.

~~~pseudocode
FUNCTION factorial_iterative(n)
    result ← 1
    FOR i FROM 1 TO n
        result ← result × i
    RETURN result
~~~

Rather than keeping unfinished multiplications in separate stack frames, the iterative implementation maintains a single variable containing the product calculated so far. Both implementations perform a linear number of multiplications, but their auxiliary space requirements differ.

| Implementation | Time complexity | Auxiliary space |
| --- | --- | --- |
| Recursive factorial | $\Theta(n)$ | $\Theta(n)$ |
| Iterative factorial | $\Theta(n)$ | $\Theta(1)$ |

These complexities assume constant-cost arithmetic, fixed-size stored values and no optimisation that eliminates recursive frames. When working with arbitrarily large integers, the cost of storing and multiplying them also needs to be considered.

In this example, iteration reduces the auxiliary space because we can represent the necessary intermediate information using a constant number of variables.

<!-- dsa-anchor: replacing-the-call-stack-with-an-explicit-stack -->

Replacing recursion with iteration does not always eliminate the memory required to store unfinished work. Recall our `trace` procedure. Each recursive call remembers its own value of $n$ so that it can print that value again after the smaller call returns. We can reproduce the same behaviour by explicitly storing those values in a stack.

~~~pseudocode
PROCEDURE trace_iterative(n)
    s ← CREATE_STACK()
    FOR i FROM n DOWN TO 1
        PRINT i
        s.PUSH(i)
    WHILE NOT s.EMPTY()
        PRINT s.POP()
~~~

The first loop reproduces the work performed as recursive calls are made, pushing each value onto the stack for later use. The second loop reproduces the unwinding process by removing those values in reverse order.

Assuming efficient stack operations, the two implementations have the following complexities, excluding any storage used to collect the output:

| Implementation | Time complexity | Auxiliary space |
| --- | --- | --- |
| Recursive trace | $\Theta(n)$ | $\Theta(n)$ |
| Trace using an explicit stack | $\Theta(n)$ | $\Theta(n)$ |

The recursive implementation relies on the language's call stack, while the iterative implementation manages its own stack.

For this particular example, we could also reproduce the output using two ordinary loops with constant auxiliary space. The purpose of the explicit stack here is to demonstrate how we can reproduce recursive execution ourselves. In more complex algorithms, such as tree traversal, the information required to resume unfinished work may not be so easily reconstructed. We can use an explicit stack to retain that information without relying on recursive calls.

## E. Implementations

The following implementations demonstrate the two approaches to replacing recursion with iteration: maintaining an accumulated result and storing unfinished work explicitly. For the trace functions, we collect the values in an output array rather than printing them so that we can compare the results of both implementations. Our auxiliary space comparisons exclude the memory required to store that output. We assume that all inputs are nonnegative integers. For C++, we also assume that all intermediate arithmetic results fit within the chosen numeric type.

### C++17

~~~cpp
#include <cassert>
#include <stack>
#include <vector>

// Accumulate the product without recursive calls.
long long factorial_iterative(int n) {
    long long result = 1;
    for (int i = 1; i <= n; ++i) {
        result *= i;
    }
    return result;
}

// Record values before and after the recursive call.
void trace(int n, std::vector<int>& out) {
    if (n == 0) {
        return;
    }
    out.push_back(n);
    trace(n - 1, out);
    out.push_back(n);
}

// Store pending work explicitly to reproduce unwinding.
std::vector<int> trace_iterative(int n) {
    std::vector<int> out;
    std::stack<int> s;
    for (int i = n; i >= 1; --i) {
        out.push_back(i);
        s.push(i);
    }
    while (!s.empty()) {
        out.push_back(s.top());
        s.pop();
    }
    return out;
}
~~~

~~~cpp-test
int main() {
    std::vector<int> out;
    trace(3, out);
    assert((out == std::vector<int>{3, 2, 1, 1, 2, 3}));
    assert(trace_iterative(3) == out);
    assert(trace_iterative(0).empty());
    assert(factorial_iterative(0) == 1 && factorial_iterative(5) == 120);
}
~~~

### Python

~~~python
# Accumulate the product without recursive calls.
def factorial_iterative(n):
    result = 1
    for i in range(1, n + 1):
        result *= i
    return result


# Record values before and after the recursive call.
def trace(n, out):
    if n == 0:
        return
    out.append(n)
    trace(n - 1, out)
    out.append(n)


# Store pending work explicitly to reproduce unwinding.
def trace_iterative(n):
    out, s = [], []
    for i in range(n, 0, -1):
        out.append(i)
        s.append(i)
    while s:
        out.append(s.pop())
    return out
~~~

~~~python-test
out = []
trace(3, out)
assert out == trace_iterative(3) == [3, 2, 1, 1, 2, 3]
assert trace_iterative(0) == []
assert factorial_iterative(0) == 1 and factorial_iterative(5) == 120
~~~
