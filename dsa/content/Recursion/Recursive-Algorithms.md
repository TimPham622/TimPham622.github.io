---
title: Recursive algorithms
order: 30
description: Analyse recursive work using recurrences, call trees and a preview of memoisation.
---

Recursive algorithms solve smaller problems and combine their results.

## A. Counting recursive work

We can use a recurrence to work out the cost of a recursive algorithm as well as its result. If we have one smaller task and one extra action, we can write $T(n)=T(n-1)+1$. The work goes up by a fixed amount per step, much like an arithmetic sequence. Two independent recursive calls can instead produce a branching geometric sequence. I find it useful to look at the number of calls at each depth and the amount of work done by each.

A recursive function describes how to solve a problem using smaller problems. We can describe its running time in the same way. A recurrence relation expresses a quantity in terms of its values at smaller inputs.

Let $T(n)$ be the number of calls made by `sum_first(a,n)`, including the original call. Each call with positive $n$ makes one smaller call, so

$$
T(0)=1,\qquad T(n)=1+T(n-1).
$$

Substitute the relation repeatedly:

$$
\begin{aligned}
T(n)&=1+T(n-1)\\
&=2+T(n-2)\\
&=3+T(n-3)\\
&=n+T(0)\\
&=n+1.
\end{aligned}
$$

Since each call performs constant work, the time is $\Theta(n+1)$ and so is the peak working space. These bounds assume fixed-size values and no copying of the input array.

## B. Reducing the problem by half

Binary search halves the search range after each unsuccessful comparison.

Suppose our array is sorted. I'd compare the target with its middle entry first. If the target is smaller, it can only be in the left half; if it's larger, we only need to look in the right half.

This method is called binary search. Use a half-open interval $[lo, hi)$: lo is included and hi is excluded. When lo equals hi the search range is empty.

~~~pseudocode
FUNCTION search(a, x, lo, hi)
    IF lo = hi
        RETURN -1
    mid ← lo + FLOOR((hi-lo)/2)
    IF a[mid] = x
        RETURN mid
    IF x < a[mid]
        RETURN search(a,x,lo,mid)
    RETURN search(a,x,mid+1,hi)
~~~

~~~tikz Searching for 9 in a sorted array of eight values, discarding one half at each comparison
\begin{tikzpicture}
\foreach \r/\start/\stop/\mid in {0/0/7/4,1/0/3/2,2/3/3/3}{
  \foreach \i/\v in {0/1,1/3,2/5,3/9,4/12,5/15,6/18,7/22}{
    \ifnum\i<\start
      \node[dsa cell,fill=black!5,draw=black!20,text=black!40,minimum width=.75cm] at (.75*\i,-.95*\r) {\v};
    \else
      \ifnum\i>\stop
        \node[dsa cell,fill=black!5,draw=black!20,text=black!40,minimum width=.75cm] at (.75*\i,-.95*\r) {\v};
      \else
        \ifnum\i=\mid
          \node[dsa cell,dsa highlight,minimum width=.75cm] at (.75*\i,-.95*\r) {\v};
        \else
          \node[dsa cell,minimum width=.75cm] at (.75*\i,-.95*\r) {\v};
        \fi
      \fi
    \fi
  }
}
\end{tikzpicture}
~~~

In the example we compare 12, then 5, then 9. After each unsuccessful comparison we're left with at most half the entries we had before. Starting with $n$ entries, that means we have at most $n/2^k$ after $k$ such comparisons.

To reach a range containing at most one entry, require

$$
\begin{aligned}
\frac{n}{2^k}&\le 1\\
n&\le 2^k\\
\log_2 n&\le k.
\end{aligned}
$$

Thus the worst-case number of comparisons grows logarithmically. The recursive version uses $O(\log(n+1))$ time and working space, with a constant amount of work for the empty case. The iterative version keeps just the bounds and uses constant working space.

## C. Branching recursion and divide and conquer

Divide and conquer splits a problem into smaller independent parts.

Suppose a long list of measurements is divided between two students. Each calculates the sum of their half and then we add the two answers. Neither student needs to know the individual values in the other's half. We can repeat this division until each person has one measurement. At each depth the halves are disjoint; their lengths add to the original length. This partition into independent tasks is why branching does not automatically imply exponential work.

~~~tikz A total is assembled from disjoint groups of observations
\begin{tikzpicture}
\node[dsa cell] (a) at (0,0) {All observations};
\node[dsa cell] (b) at (-2,-1.2) {First half};
\node[dsa cell] (c) at (2,-1.2) {Second half};
\foreach \x/\v/\p in {-3/1/b,-1/2/b,1/3/c,3/4/c}{
\node[dsa cell,dsa highlight] (n\v) at (\x,-2.4) {Group \v};
\draw[dsa edge] (\p)--(n\v);
}
\draw[dsa edge] (a)--(b) (a)--(c);
\end{tikzpicture}
~~~

Some problems require answers from more than one smaller problem. To sum an array, we could split it into two non-overlapping ranges, sum each range and add their results.

~~~pseudocode
FUNCTION split_sum(a, lo, hi)
    IF lo = hi
        RETURN 0
    IF hi-lo = 1
        RETURN a[lo]
    mid ← lo + FLOOR((hi-lo)/2)
    left ← split_sum(a,lo,mid)
    right ← split_sum(a,mid,hi)
    RETURN left + right
~~~

This is an example of divide and conquer: divide the problem into smaller parts, solve each part and combine their results.

~~~tikz The eight entries are divided into disjoint ranges until every range contains one entry
\begin{tikzpicture}[level distance=1cm,
level 1/.style={sibling distance=4.2cm},
level 2/.style={sibling distance=2.1cm},
level 3/.style={sibling distance=1.05cm},
every node/.style={dsa cell,minimum width=.85cm,font=\scriptsize},
edge from parent/.style={dsa edge}]
\node {[0,8)}
 child {node {[0,4)}
   child {node {[0,2)} child {node {[0,1)}} child {node {[1,2)}}}
   child {node {[2,4)} child {node {[2,3)}} child {node {[3,4)}}}}
 child {node {[4,8)}
   child {node {[4,6)} child {node {[4,5)}} child {node {[5,6)}}}
   child {node {[6,8)} child {node {[6,7)}} child {node {[7,8)}}}};
\end{tikzpicture}
~~~

The diagram is a recursion tree: a node represents one call and its children represent the calls it makes. For $n=8$, the level counts are 1, 2, 4 and 8. There are 15 calls in total, but only four simultaneously active calls at the deepest point.

For $n$ a power of two, let $C(n)$ count calls, including leaves. Then

$$
C(1)=1,\qquad C(n)=1+2C(n/2).
$$

At level $j$ there are $2^j$ calls. The last level is $h=\log_2 n$. Therefore

$$
\begin{aligned}
C(n)&=1+2+\cdots+2^h\\
&=2^{h+1}-1\\
&=2n-1.
\end{aligned}
$$

The same count holds for any positive $n$ here: there are $n$ single-entry leaves, and every other call has exactly two children. The calls form a full binary tree. If there are $I$ internal calls, the $2I$ child connections also equal the total number of calls minus one, so $2I=I+n-1$, giving $I=n-1$.

Each call does constant work apart from its recursive calls, so the time is $\Theta(n)$ and the maximum stack depth is $O(\log(n+1))$. A loop sums the array in the same time with constant working space, so recursion is not an improvement for this particular problem.

In [Efficient sorting](/DSA-Guide/Efficient-Sorting/#d-merge-sort), merge sort will also split its input into halves, but its combining step needs linear work in the size of the current part. At every level the parts together contain $n$ entries. With logarithmically many levels, the work becomes $\Theta(n\log n)$ rather than $\Theta(n)$.

## D. Repeated subproblems

Memoisation stores answers to repeated subproblems.

Contrast that division with a recurrence where the next term uses the previous two terms. Writing the entire expression out repeatedly can ask for the same earlier term many times. A calculator's sequence table avoids that by keeping the terms it has already calculated. The computer can also keep a table of previously returned results. The distinction is not recursion versus loops; it is independent work versus repeatedly evaluating the same state.

The Fibonacci sequence begins with F(0)=0 and F(1)=1. Each later term is the sum of the previous two:

$$
F(n)=F(n-1)+F(n-2).
$$

A direct translation calls the same function twice.

~~~pseudocode
FUNCTION fib(n)
    IF n ≤ 1
        RETURN n
    RETURN fib(n-1) + fib(n-2)
~~~

~~~tikz The call tree for fib(4) repeats fib(2) in two different branches
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {4};
\node[dsa node] (b) at (-2,-1.2) {3};
\node[dsa node,dsa highlight] (c) at (2,-1.2) {2};
\node[dsa node,dsa highlight] (d) at (-3,-2.4) {2};
\node[dsa node] (e) at (-1,-2.4) {1};
\node[dsa node] (f) at (1.3,-2.4) {1};
\node[dsa node] (g) at (2.7,-2.4) {0};
\node[dsa node] (h) at (-3.7,-3.6) {1};
\node[dsa node] (i) at (-2.3,-3.6) {0};
\foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g,d/h,d/i}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

The call `fib(2)` appears twice. Its answer is identical both times, but the direct function calculates it again.

The number of calls satisfies $C(0)=C(1)=1$ and $C(n)=1+C(n-1)+C(n-2)$. Each non-base call creates two children; since a path has at most $n+1$ calls, the total work has the upper bound $O(2^n)$. This is an upper bound, not a tight growth rate. The longest chain is linear in $n$, so peak working space is $\Theta(n)$ for growing $n$.

Unlike `split_sum`, these smaller problems overlap. We can save each answer the first time we calculate it and reuse that answer on later calls. This technique is called memoisation.

~~~pseudocode
FUNCTION fib_memo(n, memo)
    IF n ≤ 1
        RETURN n
    IF memo[n] is known
        RETURN memo[n]
    memo[n] ← fib_memo(n-1,memo) + fib_memo(n-2,memo)
    RETURN memo[n]
~~~

Start with $n+1$ unknown entries. Each non-base argument is calculated only once; later calls return its saved answer. Each calculation requests two smaller results, so the total number of calls and the work are linear in $n$. The memo array needs $O(n)$ storage, and the stack still needs $O(n)$ space. Under fixed-size arithmetic the time is $O(n)$.

~~~context
{"title":"Caching function results","paragraphs":["Python provides functools.lru_cache, which can remember the result of a function for a given set of arguments. When the same arguments are used again, the saved result can be returned without repeating the calculation.","This is useful for functions whose results depend only on their arguments. It is the same idea as saving Fibonacci values, but the library manages the cache. The Dynamic Programming chapter will develop memoisation and bottom-up computation more fully."],"reference":{"label":"Python documentation: functools","url":"https://docs.python.org/3/library/functools.html#functools.lru_cache"}}
~~~

## E. Comparing recursive patterns

Recursive time and space depend on branching and depth.

| Pattern | Example | Time | Peak working space |
| --- | --- | --- | --- |
| One call on $n-1$ | Sum of $n$ entries | $\Theta(n)$ | $\Theta(n)$ |
| One call on half | Binary search | $O(\log(n+1))$ | $O(\log(n+1))$ |
| Two calls on disjoint halves | Split sum | $\Theta(n)$ | $O(\log(n+1))$ |
| Two overlapping calls | Direct Fibonacci | $O(2^n)$ | $\Theta(n)$ |
| Reuse overlapping results | Memoised Fibonacci | $O(n)$ | $O(n)$ |

The table assumes sequential calls, fixed-size values and no unnecessary copies of input. Empty inputs need constant work. When a function allocates a temporary array or other storage, include that storage in addition to its call frames. Copying a whole subarray can change the complexity, so our examples pass ranges instead.

## F. Implementations

The examples implement recursive binary search, split sum and memoised Fibonacci. The integer Fibonacci examples are intended for small $n$ (at most 92 for C++ signed 64-bit results). In Python, growing integer sizes also affect arithmetic costs for very large $n$.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Discard the half that cannot contain the target.
int search(const std::vector<int>& a, int x, int lower_limit, int upper_limit) {
    if (lower_limit == upper_limit) {
        return -1;
    }
    int mid = lower_limit + (upper_limit - lower_limit) / 2;
    if (a[mid] == x) {
        return mid;
    }
    if (x < a[mid]) {
        return search(a, x, lower_limit, mid);
    }
    return search(a, x, mid + 1, upper_limit);
}

// Split the range and combine the two partial sums.
long long split_sum(const std::vector<int>& a, int lower_limit, int upper_limit) {
    if (lower_limit == upper_limit) {
        return 0;
    }
    if (upper_limit - lower_limit == 1) {
        return a[lower_limit];
    }
    int mid = lower_limit + (upper_limit - lower_limit) / 2;
    return split_sum(a, lower_limit, mid) + split_sum(a, mid, upper_limit);
}

// Cache results before returning to earlier calls.
long long fib_memo(int n, std::vector<long long>& memo) {
    if (n <= 1) {
        return n;
    }
    if (memo[n] != -1) {
        return memo[n];
    }
    long long left = fib_memo(n - 1, memo);
    long long right = fib_memo(n - 2, memo);
    return memo[n] = left + right;
}
~~~

~~~cpp-test
int main() {
    std::vector<int> a{1, 3, 5, 9, 12, 15, 18, 22};
    assert(search(a, 9, 0, 8) == 3);
    assert(search(a, 8, 0, 8) == -1);
    assert(search(a, 1, 0, 0) == -1);
    assert(split_sum(a, 0, 8) == 85);
    assert(split_sum(a, 0, 0) == 0);
    assert(split_sum(a, 0, 3) == 9);
    std::vector<long long> memo(11, -1);
    assert(fib_memo(10, memo) == 55 && fib_memo(0, memo) == 0);
}
~~~

### Python

~~~python
# Discard the half that cannot contain the target.
def search(a, x, lower_limit, upper_limit):
    if lower_limit == upper_limit:
        return -1
    mid = lower_limit + (upper_limit - lower_limit) // 2
    if a[mid] == x:
        return mid
    if x < a[mid]:
        return search(a, x, lower_limit, mid)
    return search(a, x, mid + 1, upper_limit)


# Split the range and combine the two partial sums.
def split_sum(a, lower_limit, upper_limit):
    if lower_limit == upper_limit:
        return 0
    if upper_limit - lower_limit == 1:
        return a[lower_limit]
    mid = lower_limit + (upper_limit - lower_limit) // 2
    return split_sum(a, lower_limit, mid) + split_sum(a, mid, upper_limit)


# Cache results before returning to earlier calls.
def fib_memo(n, memo):
    if n <= 1:
        return n
    if memo[n] is None:
        memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]
~~~

~~~python-test
a = [1, 3, 5, 9, 12, 15, 18, 22]
assert search(a, 9, 0, 8) == 3
assert search(a, 8, 0, 8) == -1
assert search(a, 1, 0, 0) == -1
assert split_sum(a, 0, 8) == 85
assert split_sum(a, 0, 0) == 0
assert split_sum(a, 0, 3) == 9
memo = [None] * 11
assert fib_memo(10, memo) == 55 and fib_memo(0, memo) == 0
~~~

## G. Worked problems

### 1342. Number of Steps to Reduce a Number to Zero

[LeetCode 1342 — Easy](https://leetcode.com/problems/number-of-steps-to-reduce-a-number-to-zero/)

Starting with a nonnegative integer, halve it when it is even and subtract one when it is odd. Return the number of operations required to reach zero.

::: solution Solution
When num is zero no operations remain. Otherwise perform one operation and add one to the answer for the smaller number.

~~~pseudocode
FUNCTION steps(num)
    IF num = 0
        RETURN 0
    IF num is even
        RETURN 1 + steps(num/2)
    RETURN 1 + steps(num-1)
~~~

For 14 the sequence is $14 \to  7 \to  6 \to  3 \to  2 \to  1 \to  0$. There are six operations. Every positive input decreases. An odd value becomes even after one subtraction, so at most two operations are needed before the value has been at least halved or has reached zero.

Time and working space are $O(\log(n+1)+1)$ for original number $n$. An iterative version could count operations using constant space.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Reduce even numbers by half and odd numbers by one.
class Solution {
public:
    int numberOfSteps(int num) {
        if (num == 0) {
            return 0;
        }
        if (num % 2 == 0) {
            return 1 + numberOfSteps(num / 2);
        }
        return 1 + numberOfSteps(num - 1);
    }
};
~~~

Python

~~~python
# Reduce even numbers by half and odd numbers by one.
class Solution:
    def numberOfSteps(self, num):
        if num == 0:
            return 0
        if num % 2 == 0:
            return 1 + self.numberOfSteps(num // 2)
        return 1 + self.numberOfSteps(num - 1)
~~~
:::

### 69. Sqrt(x)

[LeetCode 69 — Easy](https://leetcode.com/problems/sqrtx/)

Return the greatest nonnegative integer whose square does not exceed $x$.

::: solution Solution
The answer for $x=20$ is 4 because $4^2=16$ and $5^2=25$. Search integer candidates in the inclusive interval [0,$x$]. If the middle candidate is too large, discard it and everything larger. Otherwise remember it implicitly by continuing to search for a larger valid candidate.

~~~pseudocode
FUNCTION solve(x, lo, hi)
    IF lo > hi
        RETURN hi
    mid ← lo + FLOOR((hi-lo)/2)
    IF mid × mid ≤ x
        RETURN solve(x,mid+1,hi)
    RETURN solve(x,lo,mid-1)

RETURN solve(x,0,x)
~~~

The interval contains the boundary between valid and invalid candidates. When it is empty, hi is the last valid candidate. For $x=0$ the first candidate zero is valid and the next call returns zero. Use a wider C++ integer for the product to avoid overflowing a 32-bit int.

Each call halves the number of candidates, so time and working space are $O(\log(x+1)+1)$.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Narrow the range to the greatest feasible integer root.
class Solution {
    int solve(int x, long long lower_limit, long long upper_limit) {
        if (lower_limit > upper_limit) {
            return static_cast<int>(upper_limit);
        }
        long long mid = lower_limit + (upper_limit - lower_limit) / 2;
        if (mid * mid <= x) {
            return solve(x, mid + 1, upper_limit);
        }
        return solve(x, lower_limit, mid - 1);
    }

public:
    int mySqrt(int x) {
        return solve(x, 0, x);
    }
};
~~~

Python

~~~python
# Narrow the range to the greatest feasible integer root.
class Solution:
    def mySqrt(self, x):
        def solve(lower_limit, upper_limit):
            if lower_limit > upper_limit:
                return upper_limit
            mid = lower_limit + (upper_limit - lower_limit) // 2
            if mid * mid <= x:
                return solve(mid + 1, upper_limit)
            return solve(lower_limit, mid - 1)

        return solve(0, x)
~~~
:::

### 509. Fibonacci Number

[LeetCode 509 — Easy](https://leetcode.com/problems/fibonacci-number/)

Return the nth Fibonacci number, with F(0)=0 and F(1)=1.

::: solution Solution
The recurrence in section $D$ already describes the answer. The direct recursive function repeats subproblems, so keep a memo array containing one entry for each argument from zero to $n$. The missing marker -1 cannot be a Fibonacci result.

~~~pseudocode
FUNCTION fib(n)
    IF n ≤ 1
        RETURN n
    IF memo[n] ≠ -1
        RETURN memo[n]
    memo[n] ← fib(n-1) + fib(n-2)
    RETURN memo[n]
~~~

For $n=5$, the results stored for arguments 2, 3, 4 and 5 are 1, 2, 3 and 5. Each argument needs to be calculated only once. Time and auxiliary space are $O(n+1)$. A loop keeping the last two results can reduce the working storage to constant space; dynamic programming will explain that progression.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Memoise Fibonacci values to avoid repeated recursive work.
class Solution {
    int solve(int n, std::vector<int>& memo) {
        if (n <= 1) {
            return n;
        }
        if (memo[n] != -1) {
            return memo[n];
        }
        int left = solve(n - 1, memo);
        int right = solve(n - 2, memo);
        memo[n] = left + right;
        return memo[n];
    }

public:
    int fib(int n) {
        std::vector<int> memo(n + 1, -1);
        return solve(n, memo);
    }
};
~~~

Python

~~~python
# Memoise Fibonacci values to avoid repeated recursive work.
class Solution:
    def fib(self, n):
        memo = [-1] * (n + 1)

        def solve(k):
            if k <= 1:
                return k
            if memo[k] == -1:
                memo[k] = solve(k - 1) + solve(k - 2)
            return memo[k]

        return solve(n)
~~~
:::

The [Node-based data structures chapter](/DSA-Guide/Node-Based-Data-Structures/) now extends our arrays and references to linked nodes. Later, the [Tree traversal lesson](/DSA-Guide/Trees/Traversal/) applies recursive calls to entire branches and shows how to replace them with an explicit stack.

[Dynamic programming](/DSA-Guide/Dynamic-Programming/) develops repeated subproblems, state design and bottom-up tabulation in more detail.
