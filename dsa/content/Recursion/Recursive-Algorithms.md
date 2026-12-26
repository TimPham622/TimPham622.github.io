---
title: Recursive algorithms
order: 30
description: Analyse recursive work using recurrences, call trees and a preview of memoisation.
---

In the previous lessons, we learnt how to design recursive functions, reason about their correctness and understand how their calls are managed on the call stack. We also saw that recursive calls require additional memory while they remain unfinished.

We now want to understand how the time and space requirements of a recursive algorithm change as its input grows. Just as we can express the solution to a problem in terms of smaller instances, we can express the cost of solving that problem in terms of the cost of solving those smaller instances.

## A. Counting recursive work

Recall `sum_first(a, n)` from our earlier lesson on recursion. The function calculates the sum of the first $n$ entries of an array by recursively finding the sum of the first $n-1$ entries and adding the final entry.

We previously used the recurrence relation

$$
S_n=S_{n-1}+a_{n-1},\qquad S_0=0.
$$

to describe the result of the function. We can use a similar recurrence relation to describe the amount of work the function performs.

Let $T(n)$ represent the total number of function calls made by `sum_first(a, n)`, including the original call. When $n=0$, the function returns immediately without making another recursive call, so we count only the current call. For positive values of $n$, we count the current call and all the calls made by `sum_first(a, n-1)`.

We can therefore express the number of calls as

$$
T(0)=1,\qquad T(n)=1+T(n-1),\quad n>0.
$$

Notice how the structure of this recurrence follows directly from the structure of our recursive function. The base case accounts for a single function call, while the recursive case accounts for the current call and the calls required to solve the smaller problem.

To determine how the number of calls grows with $n$, we can repeatedly substitute the recurrence until we reach the base case:

$$
\begin{aligned}
T(n)&=1+T(n-1)\\
&=2+T(n-2)\\
&=3+T(n-3)\\
&\;\;\vdots\\
&=n+T(0)\\
&=n+1.
\end{aligned}
$$

Each call performs a constant amount of work outside its recursive call. Since there are $n+1$ calls in total, the time complexity is $\Theta(n)$. From our discussion of the call stack, we also know that all $n+1$ calls are present on the stack immediately before the base case returns. Assuming each call frame requires constant space and the input array is passed without copying, the auxiliary space complexity is also $\Theta(n)$.

It is important to distinguish between the total number of calls made throughout execution and the maximum number of calls present on the call stack at any one time. The former helps us determine the running time, while the latter helps us determine the space required by the call stack.

## B. Reducing the problem by half

In this example, we compare the target with 12, then 5, and finally 9. Notice that we are encountering the same pattern we studied in the [logarithmic time section](/DSA-Guide/Algorithm-Analysis/Time-Complexity/): the remaining problem size decreases by a constant factor rather than by a constant amount.

Previously, we modelled this process using a loop that repeatedly divided a number by two. Here, the number represents the size of our remaining search range, and each halving corresponds to a recursive call.

Let $T(n)$ be the maximum number of calls required to search a range of $n$ entries, including the original call. Each unsuccessful comparison leaves at most $\lfloor n/2 \rfloor$ candidates, giving the recurrence

$$
T(0)=1,\qquad T(n)=1+T(\lfloor n/2 \rfloor),\quad n>0.
$$

Compare this with the recurrence for `sum_first` from the previous section:

$$
\begin{aligned}
T_{\text{sum}}(n)&=1+T_{\text{sum}}(n-1),\\
T_{\text{search}}(n)&=1+T_{\text{search}}(\lfloor n/2 \rfloor).
\end{aligned}
$$

Both functions make at most one recursive call per invocation. However, their problem sizes decrease at different rates. Recall that after $k$ successive halvings, the remaining size is at most $n/2^k$. As we established when studying logarithmic time, the number of halvings required to reduce the problem to a constant size grows logarithmically with $n$.

Since each call performs constant work outside its recursive call, binary search has a worst-case time complexity of $\Theta(\log n)$. If the target happens to be the first middle entry we examine, the search finishes immediately, giving a best-case time complexity of $\Theta(1)$.

We can also apply what we learned about the call stack. Each recursive call creates a new frame, and the preceding calls remain unfinished until the search returns. Since there are logarithmically many calls in the worst case, the recursive implementation uses $\Theta(\log n)$ auxiliary space, assuming constant-size frames and no copying of the array.

Notice, however, that once we make the recursive call, there is no further calculation for the caller to perform. It simply returns the result of that call. We could therefore replace the recursion with a loop that updates the search boundaries, retaining the same time complexity while reducing auxiliary space to $\Theta(1)$.

So far, we have considered recursive functions that make at most one recursive call per invocation. What happens to the total work when a function makes more than one?
## C. Branching recursion and divide and conquer

A recursive function may need to solve more than one smaller problem before it can return its answer.

In the previous section, binary search divided its search range into two parts but continued searching only one of them. The sorted order allowed us to determine which part could contain the target and discard the other.

Consider our earlier problem of summing an array. Could we reduce the problem size by half here as well? Unlike binary search, we cannot discard either half, because every entry contributes to the final sum. Instead, we could calculate the sum of each half separately and then add their results. This gives us a different way of expressing the same problem we solved with `sum_first`. Rather than removing one entry at a time, we divide the array into two smaller ranges.

Using the half-open interval $[lo,hi)$ from binary search, we can express the sum as

$$
S(lo,hi)=S(lo,mid)+S(mid,hi),
$$

where

$$
mid=lo+\left\lfloor\frac{hi-lo}{2}\right\rfloor.
$$

If the range is empty, its sum is zero. If it contains only one entry, we already know its sum. Both are base cases that require no further recursive calls.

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

This approach is known as divide and conquer.

::: definition Divide and conquer
Divide and conquer is an algorithm design technique in which a problem is divided into smaller subproblems, the subproblems are solved, usually recursively, and their results are combined to solve the original problem.
:::

In `split_sum`, the dividing step determines the middle index, the recursive calls calculate the two smaller sums, and the combining step adds their results.

<!-- dsa-anchor: visualising-the-recursive-calls -->

### The recursion tree and work

Until now, our recursive examples have formed a single chain of calls. Each invocation of `split_sum`, however, may produce two further calls. We can represent these relationships using a branching diagram.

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

This diagram is called a recursion tree. Each node represents a function call, and its children represent the recursive calls it makes. A node with no children is called a leaf and, in this example, represents a base case.

Notice that two quantities change as we move down the tree. The number of calls doubles at each level, while the size of each subproblem halves.

| Depth | Number of calls | Entries per call | Total entries represented |
| ---: | ---: | ---: | ---: |
| 0 | 1 | 8 | 8 |
| 1 | 2 | 4 | 8 |
| 2 | 4 | 2 | 8 |
| 3 | 8 | 1 | 8 |

Although the number of calls grows, the ranges at each level do not overlap. Together, they still represent the original eight entries.

<!-- dsa-anchor: counting-the-recursive-work -->

Recall the recurrences we established for `sum_first` and binary search. Let $T(n)$ count the number of calls, including the original call.

For inputs whose sizes are powers of two, we can compare the recursive cases of all three algorithms as follows:

$$
\begin{aligned}
T_{\text{sum}}(n)&=1+T_{\text{sum}}(n-1),\\
T_{\text{search}}(n)&=1+T_{\text{search}}(n/2),\\
T_{\text{split}}(n)&=1+2T_{\text{split}}(n/2).
\end{aligned}
$$

Here the binary search recurrence represents the worst case. The base cases differ between the algorithms. The difference between binary search and `split_sum` is the coefficient of two. Both reduce the size of an individual subproblem by half, but `split_sum` must solve both smaller problems.

For `split_sum`, a range containing one entry requires exactly one call. Thus, for positive powers of two,

$$
T(1)=1,\qquad T(n)=1+2T(n/2),\quad n>1.
$$

We can solve this recurrence by counting the calls at each level of the recursion tree.

From our earlier study of logarithmic time, we know that repeatedly halving $n$ until it reaches one requires $\log_2 n$ steps. Let

$$
h=\log_2 n.
$$

At depth $j$, there are $2^j$ calls. Summing the number of calls across all levels gives

$$
\begin{aligned}
T(n)&=1+2+4+\cdots+2^h\\
&=2^{h+1}-1\\
&=2\cdot 2^{\log_2 n}-1\\
&=2n-1.
\end{aligned}
$$

This is a geometric series, much like the one we encountered when studying exponential time. However, there is an important difference: the depth of this tree is logarithmic in $n$, rather than linear in $n$. The number of calls doubles at each level, but there are only logarithmically many levels. The resulting total is therefore linear in the original input size. Since each call performs constant work outside its recursive calls, the total time complexity is $\Theta(n)$.

### Mathematical details (optional)

The same call count holds even when $n$ is not a power of two. For any positive $n$, the recursion eventually produces $n$ single-entry ranges. Every non-base-case call produces exactly two children, and every base-case call produces none.

Let $I$ be the number of internal calls. Since each internal call produces two children, there are $2I$ connections between calls. There are $I+n$ calls in total. Every call except the original call has exactly one parent, so there are also $I+n-1$ connections.

Equating these two counts gives

$$
\begin{aligned}
2I&=I+n-1\\
I&=n-1.
\end{aligned}
$$

Including the $n$ leaf calls, the total number of calls is

$$
T(n)=I+n=2n-1.
$$

Thus the linear time complexity holds for every positive input size, not just powers of two.

<!-- dsa-anchor: the-recursion-tree-and-the-call-stack -->

### Call stack and combining costs

Looking at the recursion tree, we might initially think that all of its calls must be stored in memory. Recall, however, what we learned about the call stack.

In our pseudocode, the call that calculates `left` must finish before the call that calculates `right` begins. Once the left call returns, its frames are no longer needed. The caller only needs to retain its returned value while calculating the right sum. The recursion tree represents all calls made throughout the execution of the algorithm. The call stack represents only those calls that are currently unfinished.

For our eight-entry example, there are 15 calls in total, but at most four are simultaneously active. These correspond to a single path from the original call to a base case. Since the problem size halves along each such path, the maximum recursion depth grows logarithmically. Assuming constant-size frames and no copying of the array, the auxiliary space complexity is therefore $\Theta(\log n)$ for growing positive $n$. We can now compare the different ways of summing the same array.

| Approach | Time complexity | Auxiliary space |
| --- | --- | --- |
| Iterative sum | $\Theta(n)$ | $\Theta(1)$ |
| `sum_first` | $\Theta(n)$ | $\Theta(n)$ |
| `split_sum` | $\Theta(n)$ | $\Theta(\log n)$ |

All three approaches perform linear work. Dividing the problem into halves reduces the maximum recursion depth compared with `sum_first`, but it does not reduce the asymptotic time complexity.

For array summation, a simple loop remains the more space-efficient approach.

<!-- dsa-anchor: what-happens-when-combining-results-requires-more-work -->

In `split_sum`, combining the results of the two recursive calls requires only one addition. This is why each call contributes a constant amount of additional work.

Suppose instead that combining two smaller results requires work proportional to the size of the current subproblem. For inputs whose sizes are powers of two, the running-time recurrence would have the form

$$
T(n)=2T(n/2)+\Theta(n).
$$

At depth $j$, there are $2^j$ subproblems, each containing $n/2^j$ entries. The total combining work at a non-leaf level is therefore

$$
2^j\cdot\Theta\left(\frac{n}{2^j}\right)=\Theta(n).
$$

We encountered this pattern in the [linearithmic time section](/DSA-Guide/Algorithm-Analysis/Time-Complexity/): linear work performed across logarithmically many levels.

The resulting time complexity is

$$
\Theta(n\log n).
$$

This is the pattern we will encounter in [merge sort](/DSA-Guide/Efficient-Sorting/#d-merge-sort). Like `split_sum`, merge sort divides an array into smaller ranges. Unlike `split_sum`, combining the smaller results requires processing the entries in those ranges.

When analysing a recursive algorithm, we therefore need to consider both the recursive calls it makes and the work it performs outside those calls.

## D. Repeated subproblems

Recursive calls may solve distinct problems or repeat problems that have already been solved.

In the previous section, `split_sum` divided an array into two non-overlapping ranges. Although each recursive call produced two smaller calls, neither branch repeated the work performed by the other. Every range in the recursion tree represented a different subproblem.

But what happens when two branches need the answer to the same smaller problem?

Consider the Fibonacci sequence, which begins with $F(0)=0$ and $F(1)=1$. Each subsequent term is the sum of the previous two:

$$
F(n)=F(n-1)+F(n-2),\qquad n\geq 2.
$$

We already know how to translate a recurrence into a recursive function. The first two terms give us our base cases, and the recurrence tells us how to obtain the answer from smaller problems.

~~~pseudocode
FUNCTION fib(n)
    IF n ≤ 1
        RETURN n
    RETURN fib(n-1) + fib(n-2)
~~~

As with `split_sum`, each non-base-case call makes two recursive calls. However, the structure of the resulting recursion tree is quite different.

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

Notice that calculating `fib(3)` requires the result of `fib(2)`. Once `fib(3)` returns, the original call to `fib(4)` requests `fib(2)` again. Both calls have the same argument and must return the same result. However, the second call repeats the calculation because the function has no record of the answer obtained by the first. This repetition becomes more pronounced as $n$ increases. Entire branches of the recursion tree may represent calculations that have already been performed elsewhere.

::: definition Overlapping subproblems
A problem has overlapping subproblems when the same smaller problem occurs more than once during its recursive decomposition.
:::

<!-- dsa-anchor: counting-the-repeated-work -->

### Repeated work and memoisation

Let $C(n)$ denote the total number of calls made by `fib(n)`, including the original call. Following the same method we used for `sum_first` and `split_sum`, we obtain

$$
C(0)=C(1)=1,
$$

and

$$
C(n)=1+C(n-1)+C(n-2),\qquad n\geq 2.
$$

Recall that `split_sum` also makes two recursive calls, but halves the problem size at each step. Its recursion tree therefore has logarithmic depth.

Here, the arguments decrease by one or two rather than by a constant factor. The longest path follows calls whose arguments decrease by one, so the maximum recursion depth is linear in $n$. Since each call produces at most two children and the depth is $O(n)$, we obtain an upper bound of $O(2^n)$ calls. The growth is exponential, although $O(2^n)$ is not a tight description of its growth rate.

Assuming constant work outside the recursive calls, the running time is also $O(2^n)$. As we established in the call stack lesson, only the calls along the current execution path need to remain active. The auxiliary space is therefore $\Theta(n)$ under the fixed-size arithmetic model.

<!-- dsa-anchor: remembering-previous-results -->

Although the recursion tree grows exponentially, consider the different arguments that can occur when calculating `fib(n)`:

$$
0,1,2,\ldots,n.
$$

There are only $n+1$ distinct subproblems. The large recursion tree arises because the same subproblems are evaluated repeatedly.

Could we avoid this repeated work by remembering the answer to each subproblem?

When a call finishes, we can store its result in an array indexed by its argument. If another call later requests the same result, we can retrieve the saved answer instead of performing the recursive calculation again. This technique is called memoisation.

::: definition Memoisation
Memoisation stores the result of a computation so that subsequent requests for the same subproblem can reuse the stored result.
:::

~~~pseudocode
FUNCTION fib_memo(n, memo)
    IF n ≤ 1
        RETURN n
    IF memo[n] is known
        RETURN memo[n]
    memo[n] ← fib_memo(n-1,memo) + fib_memo(n-2,memo)
    RETURN memo[n]
~~~

Before the initial call, we create a memo array containing $n+1$ unknown entries. Every recursive call receives the same array, so results calculated in one branch remain available to other branches. Consider what happens when we calculate `fib_memo(4,memo)`. The call that calculates $F(3)$ also calculates and stores $F(2)$. When the original call later requests $F(2)$, its answer is already available in the memo array. No further recursive calls are needed for that subproblem.

The recurrence defining the Fibonacci sequence has not changed. We have changed how its results are calculated and retained.

<!-- dsa-anchor: analysing-the-memoised-version -->

### Complexity and dynamic programming

Previously, we counted every node in the recursion tree because each call could generate further calls. With memoisation, each distinct non-base-case subproblem is fully evaluated only once. Subsequent requests for that subproblem return immediately from the memo array. There are $O(n)$ distinct subproblems. Each newly evaluated subproblem performs constant work outside its recursive calls and requests at most two smaller results. The total number of calls, including those that retrieve stored answers, is therefore $O(n)$.

Under the fixed-size arithmetic model, the running time becomes $\Theta(n)$. The memo array requires $\Theta(n)$ space, and the maximum recursion depth remains linear in $n$. The total auxiliary space is therefore $\Theta(n)$.

| Approach | Time complexity | Auxiliary space |
| --- | --- | --- |
| Direct recursion | Exponential, $O(2^n)$ | $\Theta(n)$ |
| Recursion with memoisation | $\Theta(n)$ | $\Theta(n)$ |

Memoisation introduces additional storage for previously calculated results, but avoids the repeated work responsible for the exponential running time.

~~~context
{
  "title": "Caching function results",
  "paragraphs": [
    "Python provides functools.lru_cache, which can remember the result of a function for a given set of arguments. When the same arguments are used again and the result is still cached, it can be returned without repeating the calculation.",
    "This is particularly useful when a function's result depends only on its arguments. The library manages the cache, but the underlying idea is the same as storing the Fibonacci values in our memo array."
  ],
  "reference": {
    "label": "Python documentation: functools",
    "url": "https://docs.python.org/3/library/functools.html#functools.lru_cache"
  }
}
~~~

<!-- dsa-anchor: from-recursion-to-dynamic-programming -->

The distinction between `split_sum` and `fib` is important. Both express their answers in terms of smaller problems, but only the Fibonacci example repeatedly encounters the same subproblems. For `split_sum`, each smaller problem is solved once naturally. For `fib`, we need to retain previously calculated answers to avoid solving the same problems again.

Memoisation is one way of doing this. Another possibility is to calculate the smaller results first, in an order that ensures each required result is already available. These two approaches form the basis of the methods we will study in the Dynamic Programming chapter. There, we will investigate how to identify overlapping subproblems, represent them and determine an appropriate order in which to solve them.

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

The interval contains the boundary between valid and invalid candidates. When it is empty, hi is the last valid candidate. For $x=0$ the first candidate zero is valid and the next call returns zero. Use a wider C++ integer for the product to avoid overflowing a 32-bit int. Each call halves the number of candidates, so time and working space are $O(\log(x+1)+1)$.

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

Return the $n$th Fibonacci number, with $F(0)=0$ and $F(1)=1$.

::: solution Solution
The recurrence in section $D$ already describes the answer. The direct recursive function repeats subproblems, so keep a memo array containing one entry for each argument from zero to $n$. The missing marker `-1` cannot be a Fibonacci result.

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
