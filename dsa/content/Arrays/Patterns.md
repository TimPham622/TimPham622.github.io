---
title: Array patterns
order: 20
description: Learn two pointers, fixed-size sliding windows and prefix sums.
---
Due to the nature of arrays, there can be patterns and techniques that can be used to avoid unnecessary work and hence will be faster.

## A. Two pointers

Two pointers track two positions as we scan an array.

Suppose we have a sorted array and a target sum, and we want to find two different positions whose values add to that target. We could examine every pair, but this would take quadratic time in the worst case. Instead, we start with an index at either end of the array, which we call `left` and `right`. Although these are commonly referred to as pointers, they are simply integer positions in the array, not C++ memory addresses.

In algebra, solving $a+b=T$ means that choosing one value determines what the other must be:

$$
b=T-a
$$

Since the array is sorted, we can compare the smallest and largest remaining values to eliminate impossible solutions.

Suppose $T=10$ and our sorted array is:

$$
[1,3,4,6,8]
$$

Choose the smallest value, $a=1$. For the equation to hold:

$$
1+b=10 \implies b=9
$$

However, the largest available value is 8. Even pairing 1 with the largest value produces a sum below the target. Therefore, we can eliminate 1 entirely and move the left pointer forward.

~~~tikz Two endpoints in an ordered list; smaller partners cannot rescue the smallest value
\begin{tikzpicture}
\foreach \i/\v in {0/1,1/3,2/6,3/8}{
\node[dsa cell,minimum width=.9cm] (n\i) at (1.1*\i,0) {\v};
}
\draw[dsa arrow] (n0.north)++(0,.6)--(n0.north);
\draw[dsa arrow] (n3.north)++(0,.6)--(n3.north);
\node[font=\small] at (1.65,-.65) {Target 10: even $1+8<10$};
\end{tikzpicture}
~~~

Next, choose $a=3$:

$$
3+b=10 \implies b=7
$$

The largest remaining value is 8. Since even pairing 8 with the smallest remaining value exceeds the target, we can eliminate 8 entirely and move the right pointer backwards.

We continue narrowing the search until we find:

$$
4+6=10
$$

At each step, we compare the sum of the values at the two pointers against the target.

| Condition | Action                           | Reason                    |
| --------- | -------------------------------- | ------------------------- |
| $a+bT$    | Move the right pointer backwards | We need a smaller value   |
| $a+b=T$   | Return both positions            | A solution has been found |

The two-pointer technique uses the ordering of the array and algebraic inequalities to eliminate impossible solutions without examining every pair. This reduces the search from quadratic time, $\Theta(n^2)$, to linear time, $\Theta(n)$, in the worst case.

::: example Target sum
Find two values that add to 11 in `[1, 3, 4, 7, 9]`.

~~~array
{"values":[1,3,4,7,9],"highlight":[0,4],"caption":"Start at the two ends."}
~~~

Now look at what the sum tells us. If it's too small, the value on the left can't make the target with any of the remaining values, because we've already tried its largest available partner. So we move left one place to the right.

If the sum is too large, the same reasoning applies at the other end: even the smallest partner of the right value is too large. Move right one place to the left.

| Left index | Right index | Sum | Action |
| --- | --- | --- | --- |
| 0 | 4 | 10 | Move left |
| 1 | 4 | 12 | Move right |
| 1 | 3 | 10 | Move left |
| 2 | 3 | 11 | Found |

~~~array
{"values":[1,3,4,7,9],"highlight":[2,3],"caption":"4 and 7 form the required sum."}
~~~
:::

~~~pseudocode
FUNCTION pair_sum(A, target)
    left ← 0
    right ← LENGTH(A) - 1
    WHILE left < right
        s ← A[left] + A[right]
        IF s = target
            RETURN (left, right)
        IF s < target
            left ← left + 1
        ELSE
            right ← right - 1
    RETURN NOT_FOUND
~~~

Each unsuccessful comparison reduces the distance between the indices by one. Neither moves back outward. Time is $O(n)$ and auxiliary space is $O(1)$. The condition `left < right` prevents using the same position twice and handles empty arrays.

::: note Sorted input
This reasoning requires sorted values. Sorting an unsorted array adds its own time cost and changes positions unless original indices are kept. Hash tables offer another approach for unsorted input.
:::

## B. Sliding windows

A sliding window maintains information about a moving range.

We can see the same idea when calculating a moving average. Say we're following a three-day average of daily sales. Tomorrow's average will have two of today's observations in it, so it makes sense to keep today's total. Subtract the oldest reading and add the newest. We only need to divide by three when we actually want the average.

~~~tikz Two consecutive three-observation windows share their middle observations
\begin{tikzpicture}
\foreach \i/\v in {0/4,1/6,2/8,3/5}{\node[dsa cell,minimum width=.9cm] at (\i,0) {\v};}
\draw[dsablueedge,thick] (-.45,.5)--(-.45,.7)--(2.45,.7)--(2.45,.5);
\draw[dsaamberedge,thick] (.55,-.5)--(.55,-.7)--(3.45,-.7)--(3.45,-.5);
\node[above,font=\small] at (1,.7) {Old window};
\node[below,font=\small] at (2,-.7) {New window};
\end{tikzpicture}
~~~

Find the largest sum of three consecutive values in `[2, 1, 5, 3, 4]`. A group of consecutive entries is called a window. Adjacent windows share most of their entries.

~~~array
{"values":[2,1,5,3,4],"highlight":[0,1,2],"caption":"First window: 2 + 1 + 5."}
~~~

~~~array
{"values":[2,1,5,3,4],"highlight":[1,2,3],"caption":"Remove 2 from the sum and add 3."}
~~~

Rather than add the entire group again, subtract the value leaving the window and add the value entering it.

::: example Window sums

| Indices | Calculation | Sum |
| --- | --- | --- |
| 0–2 | $2 + 1 + 5$ | 8 |
| 1–3 | $8 - 2 + 3$ | 9 |
| 2–4 | $9 - 1 + 4$ | 12 |

The largest sum is 12.
:::

~~~pseudocode
FUNCTION max_window_sum(A, k)
    n ← LENGTH(A)
    IF k < 1 OR k > n
        RETURN NOT_FOUND
    current ← 0
    FOR i FROM 0 TO k - 1
        current ← current + A[i]
    best ← current
    FOR i FROM k TO n - 1
        current ← current - A[i-k] + A[i]
        best ← MAX(best, current)
    RETURN best
~~~

The first loop adds $k$ values and the second moves the window $n-k$ times. Since $k+(n-k)=n$, time is $\Theta(n)$ and auxiliary space is $\Theta(1)$. Recomputing each sum would cost $\Theta(k(n-k+1))$.

Initialise best with the first actual sum rather than zero, since every window could have a negative sum. This fixed-size method works with negative numbers. A variable-size window requires separate reasoning.

## C. Prefix sums

A prefix sum array stores the cumulative total of all elements up to each position in an array. 

Instead of adding the elements individually every time we want the sum between two positions, we can subtract two previously calculated totals to obtain the result. This allows us to calculate the sum of any range in constant time once the prefix sums have been computed.

The Fundamental Theorem of Calculus gives a familiar reason for storing running totals. Suppose $v(t)$ is a car's speed and $S(t)$ is accumulated distance. We find the distance over a selected time interval by subtracting the accumulated distance at its beginning from the accumulated distance at its end:

$$
\int_a^b v(t)\,dt=S(b)-S(a).
$$

Suppose we travel at a constant speed during each one-second interval. On a speed–time graph, the distance travelled during each second is represented by the area of a rectangle.

If we keep track of the total distance travelled at the end of every second, we can find the distance travelled between any two recorded times by simply subtracting their totals. There is no need to calculate and add the individual areas again. This is exactly how a prefix sum array works: we calculate and store running totals once so that we can quickly find the sum between two positions later.

::: why Accumulated distance

For the four one-second intervals in the illustration below, the distances are 5, 10, 15 and 10 metres. Their running totals, including the initial zero, are 0, 5, 15, 30 and 40 metres.

The distance between time 1 and time 3 is $30-5=25$ metres. The 5 metres travelled before time 1 cancel automatically. This is why a prefix sum query reads the totals at the two endpoints, rather than the values at those endpoints.

:::

~~~tikz Four one-second speed intervals; the middle two form a range query
\begin{tikzpicture}[x=1cm,y=.22cm]
\draw[dsa arrow] (0,0)--(4.7,0) node[right]{time};
\draw[dsa arrow] (0,0)--(0,17) node[above]{speed};
\foreach \i/\v in {0/5,1/10,2/15,3/10}{
\ifnum\i=1 \def\shade{dsaamber}\else\ifnum\i=2 \def\shade{dsaamber}\else\def\shade{dsablue}\fi\fi
\draw[fill=\shade,draw=dsablueedge] (\i,0) rectangle ({\i+1},\v);
}
\foreach \i in {0,...,4}{\node[below,font=\scriptsize] at (\i,0){\i};}
\node[font=\small] at (2,6){range};
\end{tikzpicture}
~~~

Suppose we need to answer many questions about the sum of different ranges in the same array. We can build an extra array $P$ of running totals.

Let $P[i]$ be the sum of the first $i$ entries of $A$. Set $P[0]=0$, then

$$
P[i+1]=P[i]+A[i].
$$

~~~array
{"values":[0,2,3,8,11,15],"highlight":[1,4],"caption":"Prefix sums for A = [2, 1, 5, 3, 4]."}
~~~

To find the sum from index $l$ up to, but not including, index $r$, subtract the part before the range.

$$
\operatorname{sum}(l,r)=P[r]-P[l].
$$

::: example Range sum
Find the sum of indices 1 through 3 inclusive. The exclusive end is 4. `P[4]` counts the first four entries; `P[1]` counts only the first. The answer is $11-2=9$, the sum of 1, 5 and 3.
:::

~~~pseudocode
FUNCTION build_prefix(A)
    P ← [0]
    FOR EACH x IN A
        APPEND LAST(P) + x TO P
    RETURN P

FUNCTION range_sum(P, l, r)
    RETURN P[r] - P[l]
~~~

Valid ranges satisfy $0\leq l\leq r\leq n$. Equal endpoints give an empty range with sum zero. Building $P$ takes $\Theta(n)$ time and storage, but each query takes $\Theta(1)$ time. If $A$ changes, $P$ may need rebuilding.

~~~context
{
  "title": "Image filters",
  "paragraphs": [
    "Photo-editing and computer-vision software often needs the average brightness of a small region of an image. Repeatedly adding the pixels in each region can be expensive.",
    "OpenCV offers integral images, which extend prefix sums to two dimensions. After computing running totals, the software can obtain the sum of pixels in a rectangle with a fixed number of additions and subtractions, regardless of the rectangle's size."
  ],
  "reference": {
    "label": "OpenCV: integral images",
    "url": "https://docs.opencv.org/4.x/d7/d1b/group__imgproc__misc.html"
  }
}
~~~

## D. Choosing a method

Choose a method according to what information we need.

| Problem | Method | Condition |
| --- | --- | --- |
| Find a pair with a target sum | Two pointers | Sorted values |
| Largest sum of consecutive $k$ entries | Sliding window | Fixed window size |
| Repeated range sums | Prefix sums | Unchanged values |

These methods work when the problem has the corresponding structure. They are not universal replacements for ordinary traversal.

<!-- dsa-anchor: e-c-and-python -->

## E. Implementations

The examples assume array lengths fit ordinary signed indices and sums fit the numeric type. C++ uses `long long` for sums.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Move the pointer that can bring the sum closer.
optional<pair<int, int>> pair_sum(const vector<int>& values, long long target) {
    int left = 0;
    int right = int(values.size()) - 1;
    while (left < right) {
        long long sum = values[left];
        sum += values[right];
        if (sum == target) {
            return pair<int, int>{left, right};
        }
        if (sum < target) {
            left++;
        } else {
            right--;
        }
    }
    return nullopt;
}

// Replace the outgoing entry with the incoming entry.
optional<long long> max_window_sum(const vector<int>& values, int k) {
    int n = static_cast<int>(values.size());
    if (k < 1 || k > n) {
        return nullopt;
    }
    long long current = 0;
    for (int i = 0; i < k; ++i) {
        current += values[i];
    }
    long long best = current;
    for (int i = k; i < n; ++i) {
        current -= values[i - k];
        current += values[i];
        best = max(best, current);
    }
    return best;
}

// Store sums of all prefixes, including the empty prefix.
vector<long long> build_prefix(const vector<int>& values) {
    vector<long long> p{0};
    for (int x : values) {
        p.push_back(p.back() + x);
    }
    return p;
}

// Subtract the earlier prefix to isolate the range.
long long range_sum(const vector<long long>& p, int l, int r) {
    return p[r] - p[l];
}
~~~

~~~cpp-test
int main() {
    auto result = pair_sum({1, 3, 4, 7, 9}, 11);
    assert(result && result->first == 2 && result->second == 3);
    assert(!pair_sum({}, 11));
    assert(max_window_sum({2, 1, 5, 3, 4}, 3) == 12);
    assert(max_window_sum({-5, -2, -7}, 2) == -7);
    assert(!max_window_sum({1}, 2));
    auto p = build_prefix({2, 1, 5, 3, 4});
    assert(range_sum(p, 1, 4) == 9);
    assert(range_sum(p, 2, 2) == 0);
}
~~~

### Python

~~~python
# Move the pointer that can bring the sum closer.
def pair_sum(values, target):
    left, right = 0, len(values) - 1
    while left < right:
        s = values[left] + values[right]
        if s == target:
            return left, right
        if s < target:
            left += 1
        else:
            right -= 1
    return None


# Replace the outgoing entry with the incoming entry.
def max_window_sum(values, k):
    if not 1 <= k <= len(values):
        return None
    current = 0
    for i in range(k):
        current += values[i]
    best = current
    for i in range(k, len(values)):
        current = current - values[i - k] + values[i]
        best = max(best, current)
    return best


# Store sums of all prefixes, including the empty prefix.
def build_prefix(values):
    p = [0]
    for x in values:
        p.append(p[-1] + x)
    return p


# Subtract the earlier prefix to isolate the range.
def range_sum(p, l, r):
    return p[r] - p[l]
~~~

~~~python-test
assert pair_sum([1, 3, 4, 7, 9], 11) == (2, 3)
assert pair_sum([], 11) is None
assert max_window_sum([2, 1, 5, 3, 4], 3) == 12
assert max_window_sum([-5, -2, -7], 2) == -7
assert max_window_sum([1], 2) is None
p = build_prefix([2, 1, 5, 3, 4])
assert range_sum(p, 1, 4) == 9
assert range_sum(p, 2, 2) == 0
~~~

The [next lesson](/DSA-Guide/Arrays/Two-Dimensional/) extends indexed access to rows and columns. The [Sorting fundamentals](/DSA-Guide/Sorting-Fundamentals/) lesson develops ordering and search boundaries. Sorting first can make two-pointer algorithms easier to apply; include the sorting work in the total complexity.

Continue to [Advanced array patterns](/DSA-Guide/Arrays/Advanced-Patterns/) after the two-dimensional arrays lesson for variable windows, read/write pointers, counting subarray sums and difference arrays.
