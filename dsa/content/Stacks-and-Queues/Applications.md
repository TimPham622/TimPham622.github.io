---
title: Stack and queue worked problems
order: 90
description: Apply stacks, queues and monotonic structures to interview problems.
---

These problems apply ordinary stacks and queues, followed by monotonic stacks.

<!-- dsa-anchor: 20-valid-parentheses -->

## A. 20. Valid Parentheses

[LeetCode 20 — Easy](https://leetcode.com/problems/valid-parentheses/)

Determine whether a string of brackets closes every bracket in the correct order.

::: solution Solution

Instead of storing opening brackets, store the closing bracket each opening bracket expects. For input {([])}, the stack changes as follows.

| Read | Stack, bottom to top |
| --- | --- |
| { | } |
| ( | }, ) |
| [ | }, ), ] |
| ] | }, ) |
| ) | } |
| } | empty |

Input ([)] fails at the first closing parenthesis, since the expected closing bracket at the top is ]. An empty stack before a closing bracket also means failure.

~~~pseudocode
FUNCTION valid(s)
    stack ← CREATE_STACK()
    FOR EACH c IN s
        IF c = '('
            stack.PUSH(')')
        ELSE IF c = '['
            stack.PUSH(']')
        ELSE IF c = '{'
            stack.PUSH('}')
        ELSE
            IF stack.EMPTY()
                RETURN false
            IF stack.POP() ≠ c
                RETURN false
    RETURN stack.EMPTY()
~~~

Each character is read at most once and causes at most one push or pop. For $n$ characters, time is $O(n)$, and extra storage is $O(n)$ because all characters might be openings.

C++17

~~~cpp
// Match each closing bracket with the latest unmatched opening.
class Solution {
public:
    bool isValid(std::string s) {
        std::stack<char> st;
        for (char c : s) {
            if (c == '(') {
                st.push(')');
            } else if (c == '[') {
                st.push(']');
            } else if (c == '{') {
                st.push('}');
            } else {
                if (st.empty() || st.top() != c) {
                    return false;
                }
                st.pop();
            }
        }
        return st.empty();
    }
};
~~~

Python

~~~python
# Match each closing bracket with the latest unmatched opening.
class Solution:
    def isValid(self, s: str) -> bool:
        st = []
        for c in s:
            if c == "(":
                st.append(")")
            elif c == "[":
                st.append("]")
            elif c == "{":
                st.append("}")
            elif not st or st.pop() != c:
                return False
        return not st
~~~
:::

<!-- dsa-anchor: 682-baseball-game -->

## B. 682. Baseball Game

[LeetCode 682 — Easy](https://leetcode.com/problems/baseball-game/)

Evaluate a sequence of score-record operations and return the sum of the remaining scores.

::: solution Solution

Maintain a record of scores. An integer adds that score; `C` cancels the latest score, `D` adds double the latest score, and `+` adds the sum of the two latest scores. Return the total of the final record. The input guarantees that the required earlier scores exist.

The operations always refer to the last one or two scores. Use the back of an array as a stack. Reading the second-from-last entry is convenient here, so we use a vector or list directly rather than a restricted stack adaptor.

| Operation | Score record |
| --- | --- |
| 4 | 4 |
| 3 | 4, 3 |
| + | 4, 3, 7 |
| `C` | 4, 3 |
| `D` | 4, 3, 6 |

The cancelled 7 no longer counts. The remaining scores total 13.

~~~pseudocode
FUNCTION score(operations)
    scores ← []
    FOR EACH op IN operations
        IF op = 'C'
            REMOVE_LAST(scores)
        ELSE IF op = 'D'
            APPEND 2 × LAST(scores) TO scores
        ELSE IF op = '+'
            n ← LENGTH(scores)
            APPEND scores[n-1] + scores[n-2] TO scores
        ELSE
            APPEND INTEGER(op) TO scores
    RETURN SUM(scores)
~~~

Each operation requires constant amortised work for the array operations. Summing the remaining record takes at most another $n$ visits for $n$ input operations. Time is $O(n)$ and auxiliary space is $O(n)$ under the fixed-size arithmetic model.

C++17

~~~cpp
// Keep previous scores to evaluate or undo operations.
class Solution {
public:
    int calPoints(std::vector<std::string>& operations) {
        std::vector<int> scores;
        for (const auto& op : operations) {
            if (op == "C") {
                scores.pop_back();
            } else if (op == "D") {
                scores.push_back(2 * scores.back());
            } else if (op == "+") {
                auto n = scores.size();
                scores.push_back(scores[n - 1] + scores[n - 2]);
            } else {
                scores.push_back(std::stoi(op));
            }
        }
        long long total = 0;
        for (int score : scores) {
            total += score;
        }
        return total;
    }
};
~~~

Python

~~~python
# Keep previous scores to evaluate or undo operations.
class Solution:
    def calPoints(self, operations: list[str]) -> int:
        scores = []
        for op in operations:
            if op == "C":
                scores.pop()
            elif op == "D":
                scores.append(2 * scores[-1])
            elif op == "+":
                scores.append(scores[-1] + scores[-2])
            else:
                scores.append(int(op))
        total = 0
        for score in scores:
            total += score
        return total
~~~
:::

<!-- dsa-anchor: 933-number-of-recent-calls -->

## C. 933. Number of Recent Calls

[LeetCode 933 — Easy](https://leetcode.com/problems/number-of-recent-calls/)

For each timestamp, count the calls within the preceding 3000 milliseconds, including the current call.

::: solution Solution

Each call supplies a timestamp $t$ in milliseconds, strictly greater than the previous one. Count the calls in the inclusive interval from $t - 3000$ to $t$.

Because timestamps arrive in increasing order, the oldest timestamp is at the front of a queue. Once it is older than the lower endpoint, it will never belong to any later interval. Remove it.

| New timestamp | Earliest allowed | Remaining timestamps | Count |
| --- | --- | --- | --- |
| 100 | $-2900$ | 100 | 1 |
| 200 | $-2800$ | 100, 200 | 2 |
| 3100 | 100 | 100, 200, 3100 | 3 |
| 3201 | 201 | 3100, 3201 | 2 |

At timestamp 3100 the call at 100 is still allowed. Use a strict less-than comparison when removing old calls.

~~~pseudocode
q ← CREATE_QUEUE()

FUNCTION ping(t)
    q.ENQUEUE(t)
    WHILE NOT q.EMPTY() AND q.FRONT() < t - 3000
        q.DEQUEUE()
    RETURN q.SIZE()
~~~

One call can remove several old timestamps, so its individual cost need not be constant. Across $n$ calls, each timestamp is inserted once and removed at most once. There are at most $2n$ such operations, giving $O(1)$ amortised time per call. Extra space is proportional to the number of timestamps kept. Because this problem uses distinct integer milliseconds and an inclusive 3000 ms interval, at most 3001 timestamps can remain after a call.

C++17

~~~cpp
// Discard requests outside the inclusive time window.
class RecentCounter {
    std::queue<int> q;

public:
    RecentCounter() = default;

    int ping(int t) {
        q.push(t);
        while (!q.empty() && q.front() < t - 3000) {
            q.pop();
        }
        return static_cast<int>(q.size());
    }
};
~~~

Python

~~~python
# Discard requests outside the inclusive time window.
class RecentCounter:
    def __init__(self):
        self.q = deque()

    def ping(self, t: int) -> int:
        self.q.append(t)
        while self.q and self.q[0] < t - 3000:
            self.q.popleft()
        return len(self.q)
~~~
:::

<!-- dsa-anchor: a-739-daily-temperatures -->

## D. 739. Daily Temperatures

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

<!-- dsa-anchor: b-901-online-stock-span -->

## E. 901. Online Stock Span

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

<!-- dsa-anchor: c-84-largest-rectangle-in-histogram -->

## F. 84. Largest Rectangle in Histogram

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
