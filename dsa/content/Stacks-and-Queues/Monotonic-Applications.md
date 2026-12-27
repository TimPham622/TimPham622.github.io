---
title: Monotonic structures worked problems
order: 90
---

A monotonic stack keeps unresolved entries in an order that makes the next relevant comparison efficient.

## A. 739. Daily Temperatures

[LeetCode 739 — Medium](https://leetcode.com/problems/daily-temperatures/)

For each day, find how many days pass before a strictly warmer temperature, or `0` if there is none.

::: solution Solution

Store indices of unresolved days in a stack with nonincreasing temperatures. A warmer day resolves every colder day at the top of the stack. For temperatures `[20,18,21]`, the answer is `[2,1,0]`.

~~~pseudocode
answer ← n zeros
stack ← EMPTY
FOR i FROM 0 TO n-1
    WHILE stack is not empty AND a[i] > a[stack.top]
        j ← stack.POP()
        answer[j] ← i-j
    stack.PUSH(i)
RETURN answer
~~~

$O(n)$ time and $O(n)$ auxiliary space, excluding the output.

C++17

~~~cpp
class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        int n = temperatures.size();
        vector<int> answer(n, 0);
        stack<int> unresolved;

        for (int i = 0; i < n; i++) {
            // Resolve colder days using the current warmer day.
            while (!unresolved.empty() &&
                   temperatures[i] > temperatures[unresolved.top()]) {
                int j = unresolved.top();
                unresolved.pop();
                answer[j] = i - j;
            }

            unresolved.push(i);
        }

        return answer;
    }
};
~~~

Python

~~~python
class Solution:
    def dailyTemperatures(self, temperatures):
        answer = [0] * len(temperatures)
        unresolved = []

        for i in range(len(temperatures)):
            # Resolve colder days using the current warmer day.
            while unresolved and temperatures[i] > temperatures[unresolved[-1]]:
                j = unresolved.pop()
                answer[j] = i - j

            unresolved.append(i)

        return answer
~~~
:::

## B. 901. Online Stock Span

[LeetCode 901 — Medium](https://leetcode.com/problems/online-stock-span/)

Process prices one at a time, returning the number of consecutive days ending today whose prices are at most today’s price.

::: solution Solution

Store pairs of prices and their already-computed spans in a decreasing stack. When the current price is large enough to absorb the preceding span, pop that pair and add its span. Prices `[8,5,6,9]` produce spans `[1,1,2,4]`.

~~~pseudocode
stack ← EMPTY

FUNCTION next(price)
    span ← 1
    WHILE stack is not empty AND stack.top.price ≤ price
        span ← span+stack.POP().span
    stack.PUSH((price,span))
    RETURN span
~~~

$O(1)$ amortised time per call and $O(n)$ storage after $n$ calls. A single call can pop many entries.

C++17

~~~cpp
class StockSpanner {
    stack<pair<int, int>> prices;

public:
    StockSpanner() {}

    int next(int price) {
        int span = 1;

        // Absorb consecutive spans whose prices are no higher.
        while (!prices.empty() && prices.top().first <= price) {
            span += prices.top().second;
            prices.pop();
        }

        prices.push({price, span});
        return span;
    }
};
~~~

Python

~~~python
class StockSpanner:
    def __init__(self):
        self.prices = []

    def next(self, price):
        span = 1

        # Absorb consecutive spans whose prices are no higher.
        while self.prices and self.prices[-1][0] <= price:
            old_price, old_span = self.prices.pop()
            span += old_span

        self.prices.append((price, span))
        return span
~~~
:::

## C. 84. Largest Rectangle in Histogram

[LeetCode 84 — Hard](https://leetcode.com/problems/largest-rectangle-in-histogram/)

Find the largest rectangle consisting of consecutive unit-width histogram bars.

::: solution Solution

Keep indices of bars in nondecreasing height order. A shorter bar ends rectangles whose limiting height is at the top of the stack. After popping a bar, the new top is the left boundary excluded from this candidate rectangle; if the stack is empty, the boundary is `-1`. The current index is the right boundary, also excluded. Process a final virtual bar of height $0$ to finish the remaining positive-height rectangles. Heights `[2,1,4,4,2]` give area $8$ from the two bars of height $4$.

~~~pseudocode
stack ← EMPTY
best ← 0
FOR i FROM 0 TO n
    height ← a[i] IF i < n ELSE 0
    WHILE stack is not empty AND a[stack.top] > height
        h ← a[stack.POP()]
        left ← stack.top IF stack is not empty ELSE -1
        best ← MAX(best, h × (i-left-1))
    IF i < n
        stack.PUSH(i)
RETURN best
~~~

$O(n)$ time and $O(n)$ auxiliary space.

C++17

~~~cpp
class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size();
        stack<int> bars;
        int best = 0;

        for (int i = 0; i <= n; i++) {
            int height = 0;
            if (i < n) {
                height = heights[i];
            }

            // A shorter bar closes each taller rectangle.
            while (!bars.empty() && heights[bars.top()] > height) {
                int h = heights[bars.top()];
                bars.pop();

                int left = -1;
                if (!bars.empty()) {
                    left = bars.top();
                }

                int width = i - left - 1;
                best = max(best, h * width);
            }

            if (i < n) {
                bars.push(i);
            }
        }

        return best;
    }
};
~~~

Python

~~~python
class Solution:
    def largestRectangleArea(self, heights):
        n = len(heights)
        bars = []
        best = 0

        for i in range(n + 1):
            height = 0
            if i < n:
                height = heights[i]

            # A shorter bar closes each taller rectangle.
            while bars and heights[bars[-1]] > height:
                h = heights[bars.pop()]

                left = -1
                if bars:
                    left = bars[-1]

                width = i - left - 1
                best = max(best, h * width)

            if i < n:
                bars.append(i)

        return best
~~~
:::
