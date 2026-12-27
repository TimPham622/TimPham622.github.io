---
title: Advanced array patterns
order: 40
description: Extend read/write pointers, variable windows and prefix frequencies to difference arrays and rectangle sums.
---

These techniques extend array scans to changing ranges and repeated updates.


Two pointers, fixed-length windows and running totals from the [Array patterns lesson](/DSA-Guide/Arrays/Patterns/) can carry information forward from the processed part of the array. This avoids redoing the whole calculation at each position.

## A. Two pointers moving in the same direction

Read and write pointers let us update a sequence in place.

In the pair-sum example we moved the two indices towards one another, but there's no reason they have to move in opposite directions. Take the sorted array `[1,1,2,2,4]`. We want to remove the repeated values in the array itself. I'll use `read` for the next entry we're inspecting and `write` for the next position in the result. Everything before `write` already belongs to the answer. When we encounter a new value, copy it into that position and advance `write`. If it's a repeat, just move `read`.

~~~array
{"values":[1,1,2,2,4],"highlight":[1],"caption":"The second 1 is a duplicate. Read moves; write stays."}
~~~

~~~array
{"values":[1,2,2,2,4],"highlight":[1,2],"caption":"The first 2 is copied to index 1. The completed prefix is [1,2]."}
~~~

| Value read | Action | Completed prefix |
| --- | --- | --- |
| 1 | Keep | 1 |
| 1 | Skip | 1 |
| 2 | Keep | 1,2 |
| 2 | Skip | 1,2 |
| 4 | Keep | 1,2,4 |

~~~pseudocode
FUNCTION unique_prefix(a)
    write ← 0
    FOR read FROM 0 TO LENGTH(a)-1
        IF write = 0 OR a[read] ≠ a[write-1]
            a[write] ← a[read]
            write ← write+1
    RETURN write
~~~

The returned length tells us how much of the array is meaningful; the remaining entries are not part of the answer. We never overwrite a value that has not been read, because `write` is at most `read`. Time is linear and extra space is constant. The same read/write idea can filter out unwanted values or move zeroes to the end while preserving other values.

## B. Variable-size sliding windows

A variable-size window expands or shrinks to satisfy a condition.

Find the longest substring without repeated characters. Start with lowercase English letters, so an array of 26 counters can record how many times each letter occurs. Counter zero belongs to `a`, counter one to `b`, and so on. No hash table is needed.

A straightforward method starts at each character, then extends to the right until a character repeats. There can be up to $n$ extensions for each of $n$ starting positions, giving $O(n^2)$ time if the alphabet is allowed to grow with the input. Much of the work is repeated between neighbouring starting positions.

Instead, keep the current valid window. For `"abca"`, add `a`, `b` and `c`. Adding the last `a` gives two occurrences of `a`, so remove characters from the left until the duplicate is gone. The window `"bca"` is now the longest valid window ending at that position.

| Right index | Added | Counts of `a`, `b`, `c` before repair | Removed | Window after repair | Best length |
| ---: | --- | --- | --- | --- | ---: |
| 0 | `a` | 1, 0, 0 | None | `a` | 1 |
| 1 | `b` | 1, 1, 0 | None | `ab` | 2 |
| 2 | `c` | 1, 1, 1 | None | `abc` | 3 |
| 3 | `a` | 2, 1, 1 | `a` | `bca` | 3 |

~~~pseudocode
FUNCTION longest_unique(s)
    left ← 0
    best ← 0
    counts ← array of 26 zeros
    FOR right FROM 0 TO LENGTH(s)-1
        i ← alphabet index of s[right]
        counts[i] ← counts[i]+1
        WHILE counts[i] > 1
            j ← alphabet index of s[left]
            counts[j] ← counts[j]-1
            left ← left+1
        best ← MAX(best,right-left+1)
    RETURN best
~~~

Each character enters the window once and leaves at most once. The total number of additions and removals is therefore at most twice the string length. This gives $O(n)$ time and $O(1)$ extra space for a fixed alphabet. The same idea works for larger alphabets with the map introduced in [Hash tables](/DSA-Guide/Hash-Tables/Applications/#d-3-longest-substring-without-repeating-characters).

## C. When shrinking a window works

Shrinking works when removing entries changes the condition predictably.

Consider finding the shortest nonempty consecutive range with sum at least target, when every entry is positive and target is positive. Extend right until the sum is large enough. Then repeatedly remove the leftmost entry while the sum is still large enough, recording the lengths before each removal.

~~~array
{"values":[2,3,1,2,4,3],"highlight":[4,5],"caption":"For target 7, the shortest qualifying window is [4,3]."}
~~~

~~~pseudocode
left ← 0; sum ← 0; best ← INFINITY
FOR right FROM 0 TO n-1
    sum ← sum+a[right]
    WHILE sum ≥ target
        best ← MIN(best,right-left+1)
        sum ← sum-a[left]
        left ← left+1
RETURN best or zero if no window qualifies
~~~

Removing a positive value can only decrease the sum. Once the sum is too small, removing more values cannot fix it. This is why we can move right again. Each index only moves forward, so time is $O(n)$.

Negative numbers break that reasoning. For target 4 and array `[-2,5]`, the total is 3, but the one-entry range `[5]` qualifies. A routine that only shrinks when its total reaches the target would miss it. Do not apply a sliding window just because a problem mentions consecutive entries. Check whether the condition behaves predictably when the window grows or shrinks.

## D. Prefix sums and unknown endpoints

Prefix sums let us find ranges with unknown endpoints.

Suppose we want to count every nonempty subarray whose sum is $k$, including negative values. If a range begins at index $l$ and ends just before index $r$, the prefix sum formula is $P[r]-P[l]$. Build the prefix array once and then examine every pair of endpoints.

~~~pseudocode
P ← prefix sums of a, starting with zero
answer ← 0
FOR r FROM 1 TO LENGTH(a)
    FOR l FROM 0 TO r-1
        IF P[r]-P[l] = k
            answer ← answer+1
RETURN answer
~~~

For [1,-1,1] and $k=1$, the prefix sums are [0,1,0,1].

~~~tikz Matching earlier prefixes of zero to right endpoints with prefix one gives three subarrays.
\begin{tikzpicture}[x=1.6cm,y=.8cm]
\foreach \i/\v in {0/0,1/1,2/0,3/1}{
\node[dsa cell] (p\i) at (\i,0) {\v};
\node[dsa index] at (\i,.65) {\i};
}
\draw[dsa arrow] (p0.south) to[bend right=25] (p1.south);
\draw[dsa arrow] (p2.south) to[bend right=25] (p3.south);
\draw[dsa arrow] (p0.north) to[bend left=35] (p3.north);
\end{tikzpicture}
~~~

| Right endpoint | Earlier prefixes examined | Matching left endpoints | Running answer |
| ---: | --- | --- | ---: |
| 1 | 0 | 0 | 1 |
| 2 | 0, 1 | None | 1 |
| 3 | 0, 1, 0 | 0, 2 | 3 |

Each comparison takes constant time, but there are quadratically many pairs. We can rearrange $P[r]-P[l]=k$ into $P[l]=P[r]-k$. Instead of checking every earlier prefix, it would be useful to know how many times the required value has appeared.

The [Hash tables lesson on array patterns](/DSA-Guide/Hash-Tables/Applications/#e-560-subarray-sum-equals-k) derives that faster method after introducing maps. The implementation here uses the quadratic prefix-pair method so it only depends on arrays.

## E. Difference arrays

A difference array records changes rather than individual values.

The relation between a sequence and its first differences is a discrete counterpart of differentiation and integration. If a payment rate increases at a date and returns to normal at a later date, we only need two change records. Adding the changes successively reconstructs the rate at every date. A difference array stores those changes rather than repeatedly updating every date inside each interval.

~~~tikz A temporary increase represented by two change markers and its accumulated level
\begin{tikzpicture}
\draw[dsa arrow] (0,0)--(5.5,0) node[right]{date};
\draw[dsa arrow] (0,-.6)--(0,2) node[above]{level};
\draw[dsa edge,very thick] (0,.25)--(1,.25)--(1,1.4)--(4,1.4)--(4,.25)--(5,.25);
\draw[dsa arrow] (1,-.7)--(1,.15);
\draw[dsa arrow] (4,-.7)--(4,.15);
\node[below,font=\small] at (1,-.7){$+v$};
\node[below,font=\small] at (4,-.7){$-v$};
\end{tikzpicture}
~~~

Suppose we want to increase every value between indices $l$ and $r-1$ by $v$, and we have many such updates before reading the final array. Changing every affected entry could be expensive.

Instead record two changes in an initially zero array $D$ of length $n+1$. Add $v$ at $l$, subtract $v$ at $r$. When we take running totals of $D$, the extra value begins at $l$ and stops at $r$.

~~~array
{"values":[0,3,0,0,-3,0],"highlight":[1,4],"caption":"Add 3 to the half-open range [1,4)."}
~~~

~~~array
{"values":[0,3,3,3,0],"highlight":[1,2,3],"caption":"A prefix sum reconstructs the increases."}
~~~

~~~pseudocode
D ← n+1 zeros
FOR EACH update (l,r,v)
    D[l] ← D[l]+v
    D[r] ← D[r]-v
running ← 0
FOR i FROM 0 TO n-1
    running ← running+D[i]
    a[i] ← a[i]+running
~~~

The two markers cost constant work per update. With $q$ updates, the complete operation needs $O(n+q)$ time and $O(n)$ auxiliary space. This works when we can process all updates before answering the final values. If sums must be queried between updates, a more specialised structure such as a Fenwick tree may be appropriate.

## F. Two-dimensional prefix sums

Two-dimensional prefix sums let us calculate rectangular totals. Think of the familiar area problem where a large region is trimmed by removing strips. If the strips overlap, the overlap is removed twice. Adding it back once corrects the result. In a pixel grid, a rectangular sum uses the same inclusion-exclusion idea, with discrete cells rather than continuous area. This reasoning explains the signs in the formula before we implement it.

An image is a grid of pixel values. To compute the sum of a rectangle repeatedly, we can extend the running-total idea to rows and columns. Let `P[r][c]` be the sum of the first $r$ rows and first $c$ columns. Allocate an extra row and column of zeros, so the formula also works at the boundary.

~~~pseudocode
FOR r FROM 0 TO R-1
    FOR c FROM 0 TO C-1
        P[r+1][c+1] ← a[r][c]+P[r][c+1]+P[r+1][c]-P[r][c]
FUNCTION rectangle(r1,c1,r2,c2)
    RETURN P[r2][c2]-P[r1][c2]-P[r2][c1]+P[r1][c1]
~~~

Adding the totals above and to the left counts the upper-left overlap twice, so subtract it once. For a query, begin with the large prefix ending at `(r2,c2)`, remove the rows above and columns to the left, then add back the corner removed twice. Both endpoints use the same half-open convention as one-dimensional prefix sums.

~~~tikz A rectangle query is the large prefix minus its top and left strips plus their overlap
\begin{tikzpicture}
\foreach \r in {0,...,3}{\foreach \c in {0,...,4}{
\node[dsa cell,minimum width=.65cm,minimum height=.65cm] at (.65*\c,-.65*\r) {};}}
\foreach \r in {1,2}{\foreach \c in {1,2,3}{
\node[dsa cell,dsa highlight,minimum width=.65cm,minimum height=.65cm] at (.65*\c,-.65*\r) {};}}
\node[dsa index] at (1.3,.7) {Columns};
\node[dsa index] at (-.75,-.98) {Rows};
\draw[dsa edge,very thick] (-.325,.325) rectangle (2.275,-1.625);
\end{tikzpicture}
~~~

Building $P$ needs $O(RC)$ time and storage; each rectangle sum needs constant time. This is the integral-image idea mentioned in the first patterns lesson. [OpenCV's integral image documentation](https://docs.opencv.org/4.x/d7/d1b/group__imgproc__misc.html) describes this operation.

~~~context
{
  "title": "Fast rectangle queries",
  "paragraphs": [
    "A photo editor can represent an image as a grid of pixel values. If it repeatedly needs the sum of pixel brightness in different rectangles, adding every pixel each time would repeat much of the same work.",
    "An integral image stores two-dimensional prefix sums. Four values from the extra grid are enough to obtain the sum of any axis-aligned rectangle, regardless of its size. OpenCV exposes this operation as integral."
  ],
  "image": "gimp",
  "caption": "An image displayed in GIMP.",
  "reference": {
    "label": "OpenCV: integral images",
    "url": "https://docs.opencv.org/4.x/d7/d1b/group__imgproc__misc.html"
  }
}
~~~

## G. Implementations

The examples use valid ranges, positive target and positive values for the minimum-window function, and rectangular grids. The string example assumes lowercase English letters. The prefix-pair example takes quadratic time; the map-based improvement appears in Hash tables.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

using ll = long long;

// Keep one copy of each consecutive value.
int unique_prefix(vector<int>& values) {
    int write = 0;
    for (int value : values) {
        if (write == 0 || value != values[write - 1]) {
            values[write] = value;
            write++;
        }
    }
    return write;
}

// Shrink the window until all characters are unique.
int longest_unique(const string& s) {
    vector<int> count(26, 0);
    int left = 0;
    int best = 0;

    for (int right = 0; right < s.size(); right++) {
        int letter = s[right] - 'a';
        count[letter]++;
        while (count[letter] > 1) {
            int removed = s[left] - 'a';
            count[removed]--;
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}

// Shrink each qualifying window to minimise its length.
int min_window(const vector<int>& values, ll target) {
    int n = values.size();
    int left = 0;
    int best = n + 1;
    ll sum = 0;
    for (int right = 0; right < n; right++) {
        sum += values[right];
        while (sum >= target) {
            best = min(best, right - left + 1);
            sum -= values[left];
            left++;
        }
    }
    if (best == n + 1) {
        return 0;
    }
    return best;
}

// Compare prefix sums for every pair of endpoints.
ll count_sum(const vector<int>& values, ll k) {
    int n = values.size();
    vector<ll> prefix(n + 1, 0);
    for (int i = 0; i < n; i++) {
        prefix[i + 1] = prefix[i] + values[i];
    }
    ll answer = 0;
    for (int right = 1; right <= n; right++) {
        for (int left = 0; left < right; left++) {
            if (prefix[right] - prefix[left] == k) {
                answer++;
            }
        }
    }
    return answer;
}

struct RangeUpdate {
    int left;
    int right;
    ll value;
};

// Mark range boundaries, then accumulate their effects.
vector<ll> updates(vector<ll> values, const vector<RangeUpdate>& changes) {
    vector<ll> d(values.size() + 1);
    ll run = 0;
    for (const RangeUpdate& change : changes) {
        d[change.left] += change.value;
        d[change.right] -= change.value;
    }
    for (size_t i = 0; i < values.size(); ++i) {
        run += d[i];
        values[i] += run;
    }
    return values;
}

// Build cumulative sums using inclusion-exclusion.
vector<vector<ll>> prefix2(const vector<vector<int>>& values) {
    int R = values.size();
    int C = R ? values[0].size() : 0;
    vector<vector<ll>> p(R + 1, vector<ll>(C + 1));
    for (int r = 0; r < R; ++r) {
        for (int c = 0; c < C; ++c) {
            p[r + 1][c + 1] = values[r][c] + p[r][c + 1] + p[r + 1][c] - p[r][c];
        }
    }
    return p;
}

// Subtract overlapping prefix regions to isolate the rectangle.
ll rectangle(const vector<vector<ll>>& p, int r, int c, int R, int C) {
    return p[R][C] - p[r][C] - p[R][c] + p[r][c];
}
~~~

~~~cpp-test
int main() {
    vector<int> values{1, 1, 2, 2, 4};
    int n = unique_prefix(values);
    assert(n == 3 && values[2] == 4);
    assert(longest_unique("abca") == 3 && longest_unique("") == 0);
    assert(min_window({2, 3, 1, 2, 4, 3}, 7) == 2 && min_window({1}, 2) == 0);
    assert(count_sum({1, -1, 1}, 1) == 3 && count_sum({0, 0}, 0) == 3);
    assert((updates({0, 0, 0, 0, 0}, {{1, 4, 3}}) == vector<ll>{0, 3, 3, 3, 0}));
    vector<vector<ll>> p = prefix2({{1, 2, 3}, {4, 5, 6}});
    assert(rectangle(p, 0, 1, 2, 3) == 16 && rectangle(p, 1, 1, 1, 3) == 0);
}
~~~

### Python
~~~python
# Keep one copy of each consecutive value.
def unique_prefix(values):
    w = 0
    for x in values:
        if w == 0 or x != values[w - 1]:
            values[w] = x
            w += 1
    return w


# Shrink the window until all characters are unique.
def longest_unique(s):
    count = [0] * 26
    left = 0
    best = 0
    for right in range(len(s)):
        letter = ord(s[right]) - ord("a")
        count[letter] += 1
        while count[letter] > 1:
            removed = ord(s[left]) - ord("a")
            count[removed] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best


# Shrink each qualifying window to minimise its length.
def min_window(values, target):
    left = 0
    total = 0
    best = len(values) + 1
    for right in range(len(values)):
        total += values[right]
        while total >= target:
            best = min(best, right - left + 1)
            total -= values[left]
            left += 1
    if best > len(values):
        return 0
    return best


# Compare prefix sums for every pair of endpoints.
def count_sum(values, k):
    prefix = [0]
    for value in values:
        prefix.append(prefix[-1] + value)
    answer = 0
    for right in range(1, len(prefix)):
        for left in range(right):
            if prefix[right] - prefix[left] == k:
                answer += 1
    return answer


# Mark range boundaries, then accumulate their effects.
def updates(values, changes):
    d = [0] * (len(values) + 1)
    for l, r, v in changes:
        d[l] += v
        d[r] -= v
    run = 0
    out = []
    for i, x in enumerate(values):
        run += d[i]
        out.append(x + run)
    return out


# Build cumulative sums using inclusion-exclusion.
def prefix2(values):
    R = len(values)
    C = 0
    if R > 0:
        C = len(values[0])
    p = []
    for row in range(R + 1):
        p.append([0] * (C + 1))
    for r in range(R):
        for c in range(C):
            p[r + 1][c + 1] = values[r][c] + p[r][c + 1] + p[r + 1][c] - p[r][c]
    return p


# Subtract overlapping prefix regions to isolate the rectangle.
def rectangle(p, r, c, R, C):
    return p[R][C] - p[r][C] - p[R][c] + p[r][c]
~~~

~~~python-test
values = [1, 1, 2, 2, 4]
assert unique_prefix(values) == 3 and values[:3] == [1, 2, 4]
assert longest_unique("abca") == 3 and longest_unique("") == 0
assert min_window([2, 3, 1, 2, 4, 3], 7) == 2 and min_window([1], 2) == 0
assert count_sum([1, -1, 1], 1) == 3 and count_sum([0, 0], 0) == 3
assert updates([0] * 5, [(1, 4, 3)]) == [0, 3, 3, 3, 0]
p = prefix2([[1, 2, 3], [4, 5, 6]])
assert rectangle(p, 0, 1, 2, 3) == 16 and rectangle(p, 1, 1, 1, 3) == 0
~~~

[Array worked problems](/DSA-Guide/Arrays/Applications/) applies these patterns to three interview problems.
