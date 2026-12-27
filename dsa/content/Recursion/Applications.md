---
title: Recursion worked problems
order: 90
description: Apply recursive reasoning and repeated subproblem techniques to interview problems.
---

These problems apply base cases, halving and memoisation to recursive algorithms.

<!-- dsa-anchor: 1342-number-of-steps-to-reduce-a-number-to-zero -->

## A. 1342. Number of Steps to Reduce a Number to Zero

[LeetCode 1342 — Easy](https://leetcode.com/problems/number-of-steps-to-reduce-a-number-to-zero/)

Count the steps to reduce a nonnegative integer to zero by halving even values and subtracting one from odd values.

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

<!-- dsa-anchor: 69-sqrt-x -->

## B. 69. Sqrt(x)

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

<!-- dsa-anchor: 509-fibonacci-number -->

## C. 509. Fibonacci Number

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
