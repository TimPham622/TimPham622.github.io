---
title: Advanced array patterns
order: 40
description: Extend two pointers, variable windows and prefix sums to practical problems.
---

These techniques extend array scans to changing ranges and repeated updates.


In the [Array patterns lesson](/DSA-Guide/Arrays/Patterns/), we used two pointers, fixed-length windows and running totals. I'd like to build on those ideas here by looking at what we can carry forward from the part of the array we've already processed. That way, we don't have to redo the whole calculation at each position.

## A. Two pointers moving in the same direction

Read and write pointers let us update a sequence in place.

In the pair-sum example we moved the two indices towards one another, but there's no reason they have to move in opposite directions. Take the sorted array `[1,1,2,2,4]`. We want to remove the repeated values in the array itself.

I'll use read for the next entry we're inspecting and write for the next position in the result. Everything before write already belongs to the answer. When we encounter a new value, copy it into that position and advance write. If it's a repeat, just move read.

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

The returned length tells us how much of the array is meaningful; the remaining entries are not part of the answer. We never overwrite a value that has not been read, because write is at most read. Time is linear and extra space is constant. The same read/write idea can filter out unwanted values or move zeroes to the end while preserving other values.

## B. Variable-size sliding windows

A variable-size window expands or shrinks to satisfy a condition.

Suppose you are comparing stretches of a time series, but the length is not fixed. You want the longest run of observations meeting a condition. If adding a new observation breaks the rule, and removing observations from the beginning can restore it, the earlier window already contains most of the information needed for the next candidate. The important question is whether shrinking a window can actually repair the condition. Unlike a fixed moving average, a variable window chooses its own length.

With a fixed window, we've decided on its length before the scan starts. For a longest consecutive range satisfying a rule, we can instead use the right index to extend the window, then remove entries at the left until the rule holds again.

Suppose we want the longest consecutive sequence of characters with no repeated character. For "abca", start with an empty window. Add `a`, `b` and `c`. The fourth character repeats `a`. Remove characters from the left until that `a` is gone, leaving "bca". We can record counts of characters to know when the window contains a repeat.

| Added character | Window before repair | Window after repair |
| --- | --- | --- |
| `a` | `a` | `a` |
| `b` | `ab` | `ab` |
| `c` | `abc` | `abc` |
| `a` | `abca` | `bca` |

~~~pseudocode
FUNCTION longest_unique(s)
    left ← 0; best ← 0
    counts ← empty map with default zero
    FOR right FROM 0 TO LENGTH(s)-1
        counts[s[right]] ← counts[s[right]]+1
        WHILE counts[s[right]] > 1
            counts[s[left]] ← counts[s[left]]-1
            left ← left+1
        best ← MAX(best,right-left+1)
    RETURN best
~~~

Before adding a character the window contains no duplicate. Only the new character can make it invalid. Removing from the left eventually makes it valid again, and the remaining window is the longest valid window ending at `right`. Every character enters once and leaves at most once. The nested loop therefore does at most $n$ removals in total, giving expected $O(n)$ time with a hash map, or worst-case $O(n)$ for a fixed byte alphabet and an array of counts.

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

A bank statement may contain both deposits and withdrawals. To find all periods in which the balance increased by exactly $k$, do not require every individual transaction to be positive. The balance at the start must be $k$ less than the balance at the end. Think of drawing the cumulative balance as a time-series plot: at each new point we are looking for earlier points on the horizontal line at height $P[r]-k$. A hash table counts how often that height has appeared. This is how an algebraic rearrangement becomes an algorithm.

The earlier prefix sum formula is $P[r]-P[l]$. Suppose we want to count every nonempty subarray whose sum is $k$, including arrays containing negative values. We do not know $l$ in advance.

Rearrange the formula:

$$
P[r]-P[l]=k
$$

$$
P[l]=P[r]-k.
$$

At each new right endpoint, ask how many earlier prefix sums equal the current prefix sum minus $k$. A map from prefix sum to occurrence count answers that question. Start with one occurrence of zero to represent the empty prefix before index zero.

For `[1,-1,1]` and $k=1$:

| Right endpoint $r$ | `P[r]` | Needed earlier prefix | New matches |
| --- | ---: | ---: | ---: |
| 1 | 1 | 0 | 1 |
| 2 | 0 | -1 | 0 |
| 3 | 1 | 0 | 2 |

There are three matching ranges. Insert the current prefix into the map only after counting earlier matches; otherwise $k=0$ would also count the empty range at the current endpoint.

~~~pseudocode
freq ← map containing (0,1)
prefix ← 0; answer ← 0
FOR EACH x IN a
    prefix ← prefix+x
    answer ← answer+freq.get(prefix-k,0)
    freq[prefix] ← freq.get(prefix,0)+1
RETURN answer
~~~

Time and extra storage are expected $O(n)$ and $O(n)$, respectively. The [Hash Tables chapter](/DSA-Guide/Hash-Tables/) explains the map used here. It is fine to read this example again after learning hash tables.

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

Two-dimensional prefix sums let us calculate rectangular totals.

Think of the familiar area problem where a large region is trimmed by removing strips. If the strips overlap, the overlap is removed twice. Adding it back once corrects the result. In a pixel grid, a rectangular sum uses the same inclusion-exclusion idea, with discrete cells rather than continuous area. This reasoning explains the signs in the formula before we implement it.

An image is a grid of pixel values. To compute the sum of a rectangle repeatedly, we can extend the running-total idea to rows and columns. Let `P[r][c]` be the sum of the first $r$ rows and first $c$ columns. Allocate an extra row and column of zeros, so the formula also works at the boundary.

~~~pseudocode
FOR r FROM 0 TO R-1
    FOR c FROM 0 TO C-1
        P[r+1][c+1] ← a[r][c]+P[r][c+1]+P[r+1][c]-P[r][c]
FUNCTION rectangle(r1,c1,r2,c2)
    RETURN P[r2][c2]-P[r1][c2]-P[r2][c1]+P[r1][c1]
~~~

Adding the totals above and to the left counts the upper-left overlap twice, so subtract it once. For a query, begin with the large prefix ending at (r2,c2), remove the rows above and columns to the left, then add back the corner removed twice. Both endpoints use the same half-open convention as one-dimensional prefix sums.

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

The examples use valid ranges, positive target and positive values for the minimum-window function, and rectangular grids. The C++ string example counts bytes; Python counts Unicode code points.

### C++17
~~~cpp
#include <algorithm>
#include <array>
#include <cassert>
#include <string>
#include <unordered_map>
#include <tuple>
#include <vector>
using namespace std;
using ll=long long;
// Keep one copy of each consecutive value.
int unique_prefix(vector<int>& a){
    int write = 0;
    for (int value : a) {
        if (write == 0 || value != a[write - 1]) {
            a[write] = value;
            write++;
        }
    }
    return write;
}
// Shrink the window until all characters are unique.
int longest_unique(const string& s){
    array<int,256> count{};int l=0,best=0;
    for(int r=0;r<int(s.size());++r){
        unsigned char c=s[r];++count[c];
        while(count[c]>1)--count[(unsigned char)s[l++]];
        best=max(best,r-l+1);
    }
    return best;
}
// Shrink each qualifying window to minimise its length.
int min_window(const vector<int>& a,ll target){
    int n = a.size();
    int left = 0;
    int best = n + 1;
    ll sum = 0;
    for (int right = 0; right < n; right++) {
        sum += a[right];
        while (sum >= target) {
            best = min(best, right - left + 1);
            sum -= a[left];
            left++;
        }
    }
    if (best == n + 1) return 0;
    return best;
}
// Count earlier prefixes differing by the target sum.
ll count_sum(const vector<int>& a,ll k){
    unordered_map<ll,ll> f{{0,1}};ll p=0,ans=0;
    for(int x:a){p+=x;ans+=f[p-k];++f[p];}
    return ans;
}
struct RangeUpdate {
    int left;
    int right;
    ll value;
};

// Mark range boundaries, then accumulate their effects.
vector<ll> updates(vector<ll> a, const vector<RangeUpdate>& changes) {
    vector<ll> d(a.size() + 1);
    ll run = 0;
    for (const RangeUpdate& change : changes) {
        d[change.left] += change.value;
        d[change.right] -= change.value;
    }
    for(size_t i=0;i<a.size();++i){run+=d[i];a[i]+=run;}
    return a;
}
// Build cumulative sums using inclusion-exclusion.
vector<vector<ll>> prefix2(const vector<vector<int>>& a){
    int R=a.size(),C=R?a[0].size():0;
    vector<vector<ll>> p(R+1,vector<ll>(C+1));
    for(int r=0;r<R;++r)for(int c=0;c<C;++c)
        p[r+1][c+1]=a[r][c]+p[r][c+1]+p[r+1][c]-p[r][c];
    return p;
}
// Subtract overlapping prefix regions to isolate the rectangle.
ll rectangle(const vector<vector<ll>>& p,int r,int c,int R,int C){
    return p[R][C]-p[r][C]-p[R][c]+p[r][c];
}
int main(){
    vector<int>a{1,1,2,2,4};int n=unique_prefix(a);assert(n==3 && a[2]==4);
    assert(longest_unique("abca")==3 && longest_unique("")==0);
    assert(min_window({2,3,1,2,4,3},7)==2 && min_window({1},2)==0);
    assert(count_sum({1,-1,1},1)==3 && count_sum({0,0},0)==3);
    assert((updates({0,0,0,0,0},{{1,4,3}})==vector<ll>{0,3,3,3,0}));
    vector<vector<ll>> p = prefix2({{1,2,3},{4,5,6}});
    assert(rectangle(p,0,1,2,3)==16 && rectangle(p,1,1,1,3)==0);
}
~~~

### Python
~~~python
# Keep one copy of each consecutive value.
def unique_prefix(a):
    w=0
    for x in a:
        if w==0 or x!=a[w-1]:
            a[w]=x
            w+=1
    return w

# Shrink the window until all characters are unique.
def longest_unique(s):
    count = {}
    left = 0
    best = 0
    for right in range(len(s)):
        char = s[right]
        if char not in count:
            count[char] = 0
        count[char] += 1
        while count[char] > 1:
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best

# Shrink each qualifying window to minimise its length.
def min_window(a,target):
    left = 0
    total = 0
    best = len(a) + 1
    for right in range(len(a)):
        total += a[right]
        while total >= target:
            best = min(best, right - left + 1)
            total -= a[left]
            left += 1
    if best > len(a):
        return 0
    return best

# Count earlier prefixes differing by the target sum.
def count_sum(a,k):
    f={0:1}
    p=ans=0
    for x in a:
        p+=x
        ans+=f.get(p-k,0)
        f[p]=f.get(p,0)+1
    return ans

# Mark range boundaries, then accumulate their effects.
def updates(a,changes):
    d=[0]*(len(a)+1)
    for l,r,v in changes:
        d[l]+=v
        d[r]-=v
    run=0
    out=[]
    for i,x in enumerate(a):
        run+=d[i]
        out.append(x+run)
    return out

# Build cumulative sums using inclusion-exclusion.
def prefix2(a):
    R = len(a)
    C = 0
    if R > 0:
        C = len(a[0])
    p = []
    for row in range(R + 1):
        p.append([0] * (C + 1))
    for r in range(R):
        for c in range(C):
            p[r+1][c+1]=a[r][c]+p[r][c+1]+p[r+1][c]-p[r][c]
    return p

# Subtract overlapping prefix regions to isolate the rectangle.
def rectangle(p,r,c,R,C):
    return p[R][C]-p[r][C]-p[R][c]+p[r][c]

a=[1,1,2,2,4]
assert unique_prefix(a)==3 and a[:3]==[1,2,4]
assert longest_unique("abca")==3 and longest_unique("")==0
assert min_window([2,3,1,2,4,3],7)==2 and min_window([1],2)==0
assert count_sum([1,-1,1],1)==3 and count_sum([0,0],0)==3
assert updates([0]*5,[(1,4,3)])==[0,3,3,3,0]
p=prefix2([[1,2,3],[4,5,6]])
assert rectangle(p,0,1,2,3)==16 and rectangle(p,1,1,1,3)==0
~~~


