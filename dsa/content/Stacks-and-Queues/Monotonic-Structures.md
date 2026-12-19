---
title: Monotonic stacks and queues
order: 10
description: Keep only useful candidates for next-greater and sliding-window queries.
---

Monotonic stacks and deques maintain an ordered sequence of candidates.


A normal stack remembers values in arrival order. Sometimes we can remove values that will never be useful again, even before a query asks for them. A monotonic stack keeps its entries in increasing or decreasing order. A monotonic queue uses a deque to maintain a similar order while allowing old entries to leave from the front.

## A. Finding the next greater element

The next greater element is the first larger value to the right.

Imagine plotting a series of daily maximum temperatures. For each day, ask how long until the first warmer day. A day that has not yet seen a warmer day is an unresolved question. A newly observed high temperature may answer several such questions at once. If a shorter unresolved temperature sits above a taller one, it must be resolved first. That observation suggests keeping unresolved indices in decreasing order rather than searching through every day's future observations separately.

Take `[2,1,4,3]`. At each position we want the first strictly larger value to its right. If we start a separate scan from every position, a decreasing array makes us inspect nearly all the remaining entries each time.

I'd approach this with one scan from left to right, keeping a stack of indices we haven't found answers for yet. If the new value is greater than the value at the top index, we've just found the first greater value for that index. Take it off the stack and record its answer. Keep doing that until the stack is empty or its top value is at least as large as the new one.

~~~array
{"values":[2,1,4,3],"highlight":[2],"caption":"4 is the first greater value for both 1 and 2."}
~~~

| New value | Indices resolved | Stack values afterwards |
| --- | --- | --- |
| 2 | none | 2 |
| 1 | none | 2,1 |
| 4 | 1,0 | 4 |
| 3 | none | 4,3 |

As we do this, the values on the stack stay in non-increasing order from bottom to top. We keep their indices so we know exactly which answers to fill in. Equal values stay unresolved when we're looking for strictly greater values.

~~~pseudocode
FUNCTION next_greater(a)
    answer ← n entries of -1
    s ← empty stack
    FOR i FROM 0 TO n-1
        WHILE s not empty AND a[s.top] < a[i]
            j ← s.POP()
            answer[j] ← i
        s.PUSH(i)
    RETURN answer
~~~

For our example the result is `[2,2,-1,-1]`, expressed as indices. The first two positions both find index 2. The remaining two have no greater value to their right. If we need the distance instead, record $i-j$ when resolving $j$. This is the Daily Temperatures pattern.

## B. Why the nested loop is linear

A single new entry can remove many indices. But no index can be removed twice: each is added exactly once. Over the entire scan there are $n$ pushes and at most $n$ pops. Counting them together gives $O(n)$ total work even if one iteration takes $O(n)$ time. This is amortised analysis, not a promise that every individual operation is constant time. The stack may store $n$ indices, so auxiliary space is $O(n)$.

To find a previous smaller value, scan in the same direction but discard candidates at least as large as the current value; then the top is the closest earlier smaller entry. Push the current index after reading its answer. Whether equal values remain depends on whether the condition is strict.

## C. Sliding-window maximum

A monotonic deque keeps track of the largest value in a moving window.

A moving maximum is similar to a moving average, but there is no sum to subtract from. Imagine tracking the highest river level over the last week. A newer, higher observation dominates an older, lower one: while the old observation remains in the window, the newer high is present too. Keeping both as maximum candidates is unnecessary. This is the reasoning behind removing entries from the back of the deque, and expiry explains why the front can also be removed.

The [fixed-size window lesson](/DSA-Guide/Arrays/Patterns/#b-sliding-windows) maintained a sum by subtracting the outgoing value. A maximum cannot be updated by subtraction: if the largest value leaves, we need to know the next largest.

For a window of length 3, consider `[4,2,5,1,3]`. When 5 enters, both 4 and 2 become unnecessary candidates. As long as either older entry is still in the window, 5 is also there and is greater. When 5 eventually leaves, the older entries must already have left. We can safely forget them.

Keep a deque of candidate indices in decreasing value order from front to back. Before adding an entry, remove expired indices from the front and remove smaller or equal values from the back. The maximum is always the front. Keeping the newer index on ties is safe because it expires later.

~~~tikz A decreasing deque of window candidates for values 5, 3 and 1, with the maximum at the front
\begin{tikzpicture}
\node[dsa cell,dsa highlight,minimum width=1.3cm] (a) at (0,0) {5};
\node[dsa cell,minimum width=1.3cm] (b) at (1.3,0) {3};
\node[dsa cell,minimum width=1.3cm] (c) at (2.6,0) {1};
\node[dsa index,above=3mm of a] {front};
\node[dsa index,above=3mm of c] {back};
\draw[dsa arrow] (a.south) -- ++(0,-.7) node[below,font=\small]{Maximum};
\end{tikzpicture}
~~~

| New index | Active window (once full) | Candidate values | Maximum |
| --- | --- | --- | --- |
| 0 | not full | 4 | — |
| 1 | not full | 4,2 | — |
| 2 | 4,2,5 | 5 | 5 |
| 3 | 2,5,1 | 5,1 | 5 |
| 4 | 5,1,3 | 5,3 | 5 |

~~~pseudocode
FUNCTION window_max(a,k)
    q ← empty deque
    out ← []
    FOR i FROM 0 TO n-1
        WHILE q not empty AND q.front ≤ i-k
            q.POP_FRONT()
        WHILE q not empty AND a[q.back] ≤ a[i]
            q.POP_BACK()
        q.PUSH_BACK(i)
        IF i ≥ k-1
            APPEND a[q.front] TO out
    RETURN out
~~~

Every index is inserted once and removed at most once, from either end. Time is $O(n)$ and working space is $O(k)$, excluding the output. A heap with lazy removal of expired entries can also answer the question but may retain $O(n)$ entries and take $O(n \log n)$ time. For fixed-width moving extrema a monotonic deque is usually a simpler fit.

~~~context
{
  "title": "Monitoring network traffic",
  "paragraphs": [
    "A network analyser records packets as they arrive. Wireshark can display how many packets or bytes occur in successive time intervals. These counts form a sequence of measurements.",
    "If a monitoring program needs the highest count among the last k intervals, a monotonic deque can maintain that maximum without repeatedly examining every interval. It discards older counts that cannot become the maximum."
  ],
  "image": "wireshark",
  "caption": "Wireshark 3.6, a network packet analyser.",
  "reference": {
    "label": "Wireshark user guide: I/O graphs",
    "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChStatIOGraphs.html"
  }
}
~~~

## D. Implementations

The functions return indices for the next greater element, and values for window maxima. Invalid window lengths return an empty result.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Resolve pending indices when a larger value arrives.
vector<int> next_greater(const vector<int>& a) {
    vector<int> s, answer(a.size(), -1);
    for (int i = 0; i < int(a.size()); ++i) {
        while (!s.empty() && a[s.back()] < a[i]) {
            answer[s.back()] = i;
            s.pop_back();
        }
        s.push_back(i);
    }
    return answer;
}

// Discard entries that cannot be the nearest smaller value.
vector<int> previous_smaller(const vector<int>& a) {
    vector<int> s, answer(a.size(), -1);
    for (int i = 0; i < int(a.size()); ++i) {
        while (!s.empty() && a[s.back()] >= a[i]) {
            s.pop_back();
        }
        if (!s.empty()) {
            answer[i] = s.back();
        }
        s.push_back(i);
    }
    return answer;
}

// Remove expired indices and dominated values.
vector<int> window_max(const vector<int>& a, int k) {
    if (k <= 0 || k > int(a.size())) {
        return {};
    }
    deque<int> q;
    vector<int> out;
    for (int i = 0; i < int(a.size()); ++i) {
        while (!q.empty() && q.front() <= i - k) {
            q.pop_front();
        }
        while (!q.empty() && a[q.back()] <= a[i]) {
            q.pop_back();
        }
        q.push_back(i);
        if (i >= k - 1) {
            out.push_back(a[q.front()]);
        }
    }
    return out;
}
~~~

~~~cpp-test
int main() {
    assert((next_greater({2, 1, 4, 3}) == vector<int>{2, 2, -1, -1}));
    assert((next_greater({2, 2, 3}) == vector<int>{2, 2, -1}));
    assert((previous_smaller({2, 2, 1, 3}) == vector<int>{-1, -1, -1, 2}));
    assert((window_max({4, 2, 5, 1, 3}, 3) == vector<int>{5, 5, 5}));
    assert((window_max({4, 4, 1, 2}, 2) == vector<int>{4, 4, 2}));
    assert(window_max({}, 1).empty());
}
~~~

### Python
~~~python
from collections import deque


# Resolve pending indices when a larger value arrives.
def next_greater(a):
    s = []
    answer = [-1] * len(a)
    for i in range(len(a)):
        x = a[i]
        while s and a[s[-1]] < x:
            answer[s.pop()] = i
        s.append(i)
    return answer


# Discard entries that cannot be the nearest smaller value.
def previous_smaller(a):
    s = []
    answer = [-1] * len(a)
    for i in range(len(a)):
        x = a[i]
        while s and a[s[-1]] >= x:
            s.pop()
        if s:
            answer[i] = s[-1]
        s.append(i)
    return answer


# Remove expired indices and dominated values.
def window_max(a, k):
    if not 1 <= k <= len(a):
        return []
    q = deque()
    out = []
    for i in range(len(a)):
        x = a[i]
        while q and q[0] <= i - k:
            q.popleft()
        while q and a[q[-1]] <= x:
            q.pop()
        q.append(i)
        if i >= k - 1:
            out.append(a[q[0]])
    return out
~~~

~~~python-test
assert next_greater([2, 1, 4, 3]) == [2, 2, -1, -1]
assert next_greater([2, 2, 3]) == [2, 2, -1]
assert previous_smaller([2, 2, 1, 3]) == [-1, -1, -1, 2]
assert window_max([4, 2, 5, 1, 3], 3) == [5, 5, 5]
assert window_max([4, 4, 1, 2], 2) == [4, 4, 2]
assert window_max([], 1) == []
~~~

Next, [Recursion](/DSA-Guide/Recursion/) explains another use of stacks.

