---
title: Greedy worked problems
order: 90
---

These problems use greedy choices to maximise an attainable result.

An optimisation question in mathematics often begins by identifying what must be maximised and what constraints must remain true. The same habit helps with these problems. Look for a choice that cannot reduce the best attainable result. For cookies it is an allocation choice; for intervals it is the earliest finishing time; for jumps it is a reachable boundary. The explanation of why a choice is safe is more useful than the label greedy on its own.

## A. 455. Assign Cookies

[LeetCode 455 — Easy](https://leetcode.com/problems/assign-cookies/)

Give at most one cookie to each child, maximising the number satisfied by cookies of sufficient size.

::: solution Solution
Sort children by required size and cookies by size. Use the smallest cookie that can satisfy the least demanding remaining child. Smaller cookies cannot satisfy any remaining child, so discard them. Giving a larger cookie when a smaller one would work can only reduce later options. For requirements `[1,2,3]` and cookies `[1,2]`, satisfy two.

~~~pseudocode
SORT requirements and cookies
i ← 0
FOR size IN cookies
    IF i < number of children AND size ≥ requirement[i]
        i ← i+1
RETURN i
~~~

$O(n \log n + m \log m)$ time for sorting; constant scan storage.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Give the smallest sufficient cookie to the least demanding child.
class Solution {
public:
    int findContentChildren(vector<int>& g, vector<int>& s) {
        sort(g.begin(), g.end());
        sort(s.begin(), s.end());
        size_t i = 0;
        for (int x : s) {
            if (i < g.size() && x >= g[i]) {
                ++i;
            }
        }
        return i;
    }
};
~~~

Python

~~~python
# Give the smallest sufficient cookie to the least demanding child.
class Solution:
    def findContentChildren(self, g, s):
        g = sorted(g)
        i = 0
        for x in sorted(s):
            if i < len(g) and x >= g[i]:
                i += 1
        return i
~~~
:::

## B. 435. Non-overlapping Intervals

[LeetCode 435 — Medium](https://leetcode.com/problems/non-overlapping-intervals/)

Remove as few intervals as possible so the remaining ones do not overlap.

::: solution Solution
Removing the fewest is equivalent to keeping the most. Apply earliest-finish scheduling. In [`[1,2]`,`[2,3]`,`[3,4]`,`[1,3]`], the first three can be kept, so one removal is enough. Finishing earlier leaves at least as many choices for later intervals.

~~~pseudocode
SORT by finish
keep ← 0; end ← -INFINITY
FOR (s,f) IN intervals
    IF s ≥ end
        keep ← keep+1; end ← f
RETURN n-keep
~~~

$O(n \log n)$ time and constant scan storage, apart from sorting.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Keep the compatible interval that finishes earliest.
class Solution {
    static bool earlierFinish(const vector<int>& a, const vector<int>& b) {
        return a[1] < b[1];
    }

public:
    int eraseOverlapIntervals(vector<vector<int>>& a) {
        sort(a.begin(), a.end(), earlierFinish);
        int end = numeric_limits<int>::min(), keep = 0;
        for (const vector<int>& interval : a) {
            if (interval[0] >= end) {
                keep++;
                end = interval[1];
            }
        }
        return int(a.size()) - keep;
    }
};
~~~

Python

~~~python
# Keep the compatible interval that finishes earliest.
class Solution:
    def eraseOverlapIntervals(self, a):
        end = float("-inf")
        keep = 0

        def finish(interval):
            return interval[1]

        for start, finish_time in sorted(a, key=finish):
            if start >= end:
                keep += 1
                end = finish_time
        return len(a) - keep
~~~
:::

## C. 55. Jump Game

[LeetCode 55 — Medium](https://leetcode.com/problems/jump-game/)

Decide whether the last position can be reached when each value gives the maximum forward jump length.

::: solution Solution
We need not commit to a particular jump. Track the farthest reachable index. All positions up to it are reachable because any shorter jump is allowed. Scan left to right; if the next index exceeds the frontier, no earlier reachable position can extend the frontier to it. For `[2,3,1,1,4]`, position zero reaches up to 2, then position one extends the frontier to 4.

~~~pseudocode
far ← 0
FOR i FROM 0 TO n-1
    IF i > far RETURN false
    far ← MAX(far,i+a[i])
RETURN true
~~~

$O(n)$ time and $O(1)$ auxiliary space.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Track the farthest position reachable so far.
class Solution {
public:
    bool canJump(vector<int>& a) {
        int far = 0;
        for (int i = 0; i < int(a.size()); ++i) {
            if (i > far) {
                return false;
            }
            far = max(far, i + a[i]);
        }
        return true;
    }
};
~~~

Python

~~~python
# Track the farthest position reachable so far.
class Solution:
    def canJump(self, a):
        far = 0
        for i in range(len(a)):
            if i > far:
                return False
            far = max(far, i + a[i])
        return True
~~~
:::
