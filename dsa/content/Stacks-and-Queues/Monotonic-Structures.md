---
title: Monotonic stacks and queues
order: 10
description: Keep only useful candidates for next-greater and sliding-window queries.
---

In the previous section, we explored how stacks and queues restrict the order in which items are added and removed. We can build upon these restrictions by introducing another rule: maintaining the items in increasing or decreasing order. A sequence is monotonic if its values consistently move in one direction, either increasing or decreasing (with equal values permitted in the non-strict case).

A monotonic stack maintains this ordering by removing items from the top whenever adding a new item would violate the ordering rule. A monotonic queue uses a deque to maintain a similar ordering while also allowing older items to be removed from the front. These techniques are useful when solving problems where certain items are no longer needed once we encounter a new value. By removing these items, we can avoid repeatedly searching through the same elements.

## A. Finding the next greater element

Suppose we are given an array and want to find the first strictly greater value to the right of each element. We refer to this as the next greater element problem. Consider the array `[2, 1, 4, 3]`. The next greater element of both `2` and `1` is `4`, while `4` and `3` have no greater element to their right.

One approach is to start at each element and scan towards the right until we find a greater value. However, if the array is in decreasing order, we would need to inspect every remaining element for each position. This gives us a worst-case time complexity of $O(n^2)$. Instead, consider what happens if we scan the array only once, from left to right. We can use a stack to store the indices of elements whose next greater element has not yet been found.

Whenever we encounter a value greater than the element represented by the top of the stack, we have found its next greater element. We record the answer and remove that index from the stack. We repeat this until the stack is empty or the value represented by its top is greater than or equal to the current value. We then push the current index onto the stack, as we have not yet found its next greater element.

By following this process, the values represented by the indices in our stack remain in non-increasing order from bottom to top. This is an example of a monotonic stack.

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
## B. Analysing the time complexity

Looking at the pseudocode above, you might assume that the nested `WHILE` loop gives us a time complexity of $O(n^2)$. However, we need to consider how many times the inner loop executes across the entire algorithm, rather than looking at the loops individually.

Every index is pushed onto the stack exactly once. Once an index is removed, it is never added back to the stack. Therefore, across the entire scan, we perform:

- Exactly $n$ push operations.
- At most $n$ pop operations.

Although a single iteration may remove several items from the stack, the total number of stack operations is at most $2n$. Assuming amortised constant-time stack operations, this gives us an overall time complexity of $O(n)$. This is another example of amortised analysis, where we consider the total cost of a sequence of operations rather than the worst-case cost of each operation individually.

In the worst case, such as when the array is in decreasing order, every index remains in the stack until the scan finishes. Therefore, the auxiliary space complexity is $O(n)$. The same technique can be adapted to find the next smaller, previous greater or previous smaller element. Depending on the problem, we change the direction of traversal, the comparison condition, or when we record the answer.

## C. Sliding-window maximum

So far, we have used a monotonic stack to remove items that are no longer needed. We can apply a similar technique using a deque, which allows us to remove items from both ends. Recall from the fixed-size window lesson that we can maintain the sum of a window by subtracting the outgoing value and adding the incoming value. However, what happens if we want to maintain the maximum instead of the sum?

Suppose we are given an array and want to find the maximum value in every contiguous window of size $k$. One approach is to scan all $k$ elements whenever the window moves. This requires $O(k)$ time per window, giving us a worst-case time complexity of $O(nk)$.

Instead, we can consider which elements are still useful when finding the maximum. Take the array `[4, 2, 5, 1, 3]` with a window of size $3$. When we encounter `5`, neither `4` nor `2` can be the maximum of any subsequent window that contains them. This is because `5` is greater than both values and, having appeared later, will remain in the window for longer.

We can therefore remove `4` and `2` from our collection of possible maximum values. This is similar to the monotonic stack technique we used earlier. However, there is another condition we need to consider: an element may leave the window even if we have not encountered a greater value.

A stack only allows us to remove items from one end. By using a deque, we can handle both conditions:

- Remove indices from the front when they are no longer within the current window.
- Remove indices from the back when their corresponding values are smaller than or equal to the incoming value.

We then add the current index to the back of the deque. By following this process, the values represented by the indices in our deque remain in strictly decreasing order from front to back. The front therefore always represents the maximum value of the current window. When two values are equal, we keep the newer index because it will remain in the window for longer.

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

<!-- dsa-anchor: time-and-space-complexity -->

Just as with the monotonic stack, every index is added to the deque exactly once and removed at most once. Although we can remove items from either end, the total number of deque operations remains proportional to $n$. Assuming constant or amortised constant-time deque operations, the overall time complexity is $O(n)$. Since the deque only stores indices belonging to the current window, it contains at most $k$ indices. Therefore, the auxiliary space complexity is $O(k)$, excluding the output array.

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

