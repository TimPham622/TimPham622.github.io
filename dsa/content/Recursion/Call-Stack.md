---
title: The call stack
order: 20
description: Follow call frames, suspended work, returning values and iterative alternatives.
---

The call stack keeps track of active function calls.

## A. What a function call remembers

Each active function call has its own frame.

On paper, if we're evaluating $f(g(h(2)))$, we'd start with $h(2)$. We still have to apply $g$ and then $f$ once that value comes back. That's the order of work in a nested function call too, although the computer may also have local variables, parameters and a program location to keep track of.

~~~tikz An outer calculation waits for two inner calculations
\begin{tikzpicture}
\node[dsa cell,minimum width=3cm] (a) at (0,0) {$f(\phantom{00})$ waits};
\node[dsa cell,minimum width=3cm] (b) at (0,-1.1) {$g(\phantom{00})$ waits};
\node[dsa cell,dsa highlight,minimum width=3cm] (c) at (0,-2.2) {$h(2)$ active};
\draw[dsa arrow] (a.west)--++(-.6,0)|-(b.west);
\draw[dsa arrow] (b.west)--++(-.6,0)|-(c.west);
\draw[dsa arrow] (c.east)--++(.7,0)|-(b.east);
\draw[dsa arrow] (b.east)--++(.7,0)|-(a.east);
\node[font=\scriptsize] at (-2.6,-1.1){calls};
\node[font=\scriptsize] at (2.7,-1.1){returns};
\end{tikzpicture}
~~~

When a function calls another function, the caller has to remember where to continue and the values it still needs. A call frame represents this information for one invocation of a function. It includes its own local variables, parameters and the information needed to resume the caller.

The [stack ADT](/DSA-Guide/Stacks-and-Queues/) uses last-in, first-out ordering. Function calls follow that ordering: the most recent unfinished call returns first.

Follow `factorial(3)` from the previous lesson. Every call runs the same function, but each has its own parameter. The call with $n=3$ is still there while a separate call with $n=2$ runs.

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

At the deepest point we have `factorial(3)`, `factorial(2)`, `factorial(1)` and `factorial(0)` active at once. The last call can return immediately. In this sequential example, only that call is executing; the other three are waiting.

## B. Unwinding

Unwinding returns control through unfinished calls.

When `factorial(0)` returns 1, its frame is no longer needed. `factorial(1)` resumes, computes $1 \cdot  1$ and returns 1. Then `factorial(2)` resumes and returns 2. Finally `factorial(3)` returns 6.

~~~tikz Three successive stack states during unwinding, with the returned values one and two shown between them
\begin{tikzpicture}
\foreach \x/\nmax in {0/1,3/0}{
  \node[dsa cell,minimum width=1.9cm] at (\x,0) {factorial(3)};
  \node[dsa cell,minimum width=1.9cm] at (\x,.7) {factorial(2)};
}
\node[dsa cell,dsa highlight,minimum width=1.9cm] at (0,1.4) {factorial(1)};
\node[dsa cell,dsa highlight,minimum width=1.9cm] at (6,0) {factorial(3)};
\draw[dsa arrow] (1.05,.7)--node[above,font=\scriptsize]{1}(1.95,.7);
\draw[dsa arrow] (4.05,0)--node[above,font=\scriptsize]{2}(4.95,0);
\node[dsa index] at (0,-.6) {3 active};
\node[dsa index] at (3,-.6) {2 active};
\node[dsa index] at (6,-.6) {1 active};
\end{tikzpicture}
~~~

This process of finishing calls and returning to their callers is called unwinding. Work can happen before the recursive call, after it returns, or both.

~~~pseudocode
PROCEDURE trace(n)
    IF n = 0
        RETURN
    PRINT n
    trace(n-1)
    PRINT n
~~~

When we run trace(3), we see the first print as each call begins and the second print as that call finishes.

~~~text
3 2 1 1 2 3
~~~

## C. Recursion depth and space

Recursion depth measures how many calls are active at once.

If the first call starts at $n$ and each call subtracts one until zero, there are $n+1$ calls. They are simultaneously active immediately before the base case returns.

With constant-size frames, the peak auxiliary space is therefore $\Theta(n+1)$. Each frame performs a fixed amount of work, so the time is also $\Theta(n+1)$. For growing positive $n$ these are usually written $\Theta(n)$.

The number of active calls is not necessarily the total number of calls. A function that recursively processes two smaller problems may complete the first branch before starting the second. The total work can be far larger than the maximum number of active frames. The [next lesson](/DSA-Guide/Recursion/Recursive-Algorithms/) analyses that case.

Python enforces a recursion limit and normally raises `RecursionError` when it is exceeded. C++ has no portable fixed recursion limit; exhausting stack resources can cause program failure. Avoid deeply recursive linear algorithms when a simple loop can do the same work.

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

Iteration can evaluate some recursive computations without retaining call frames.

When a recurrence calculates a loan balance, a calculator can fill a table forwards instead of requesting month twelve, then month eleven, and so on. Both orders evaluate the same recurrence. The forwards version knows the initial balance and only needs the previous result at each step. A recursive program might have to remember many suspended requests. This is one reason a loop can be simpler for a linear sequence even when recursion is an attractive mathematical description.

For factorial, all we need to remember is the product accumulated so far. A loop can multiply by each integer from 1 through $n$ without keeping unfinished calls.

~~~pseudocode
FUNCTION factorial_iterative(n)
    result ← 1
    FOR i FROM 1 TO n
        result ← result × i
    RETURN result
~~~

The loop and recursive factorial perform a linear number of multiplications. The loop has constant auxiliary space under the fixed-size arithmetic model. The recursive version uses linear auxiliary space unless the implementation changes the call structure through optimisation.

Sometimes the pending work cannot be reduced to a single value so easily. We can then store it explicitly using a stack. To reproduce trace($n$), push the values during the descending phase, then pop them in reverse order.

~~~pseudocode
PROCEDURE trace_iterative(n)
    s ← CREATE_STACK()
    FOR i FROM n DOWN TO 1
        PRINT i
        s.PUSH(i)
    WHILE NOT s.EMPTY()
        PRINT s.POP()
~~~

Both traces take linear time and linear working space. The explicit stack replaces the recursive call stack; it does not eliminate the need to remember unfinished work. This pattern will be useful in tree traversal.

## E. Implementations

The trace functions collect the displayed values so that we can compare their outputs. The output array is separate from auxiliary space.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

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
