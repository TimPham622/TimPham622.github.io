---
title: Greedy worked problems
order: 90
---

An optimisation question in mathematics often begins by identifying what must be maximised and what constraints must remain true. The same habit helps with these problems. Look for a choice that cannot reduce the best attainable result. For cookies it is an allocation choice; for intervals it is the earliest finishing time; for jumps it is a reachable boundary. The explanation of why a choice is safe is more useful than the label greedy on its own.

We'll work through some practical problems using the greedy idea. I've included main functions in C++ and assertions in Python for testing locally. Submit the named class and needed imports to LeetCode, without the local test code.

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

**C++17**

~~~cpp
#include <algorithm>
#include <cassert>
#include <vector>
using namespace std;
class Solution{
public:
    int findContentChildren(vector<int>& g,vector<int>& s){
        sort(g.begin(),g.end());sort(s.begin(),s.end());size_t i=0;
        for(int x:s)if(i<g.size() && x>=g[i])++i;
        return i;
    }
};
int main(){vector<int>g{1,2,3},s{1,2};assert(Solution().findContentChildren(g,s)==2);}
~~~

**Python**

~~~python
class Solution:
    def findContentChildren(self,g,s):
        g=sorted(g);i=0
        for x in sorted(s):
            if i<len(g) and x>=g[i]:i+=1
        return i
assert Solution().findContentChildren([1,2,3],[1,2])==2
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

**C++17**

~~~cpp
#include <algorithm>
#include <cassert>
#include <limits>
#include <vector>
using namespace std;
class Solution{
public:
    int eraseOverlapIntervals(vector<vector<int>>& a){
        sort(a.begin(),a.end(),[](auto& x,auto& y){return x[1]<y[1];});
        int end=numeric_limits<int>::min(),keep=0;
        for(auto& x:a)if(x[0]>=end){++keep;end=x[1];}
        return int(a.size())-keep;
    }
};
int main(){vector<vector<int>>a{{1,2},{2,3},{3,4},{1,3}};assert(Solution().eraseOverlapIntervals(a)==1);}
~~~

**Python**

~~~python
class Solution:
    def eraseOverlapIntervals(self,a):
        end=float("-inf");keep=0
        for s,f in sorted(a,key=lambda x:x[1]):
            if s>=end:keep+=1;end=f
        return len(a)-keep
assert Solution().eraseOverlapIntervals([[1,2],[2,3],[3,4],[1,3]])==1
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

**C++17**

~~~cpp
#include <algorithm>
#include <cassert>
#include <vector>
using namespace std;
class Solution{
public:
    bool canJump(vector<int>& a){
        int far=0;
        for(int i=0;i<int(a.size());++i){if(i>far)return false;far=max(far,i+a[i]);}
        return true;
    }
};
int main(){vector<int>a{2,3,1,1,4},b{3,2,1,0,4};assert(Solution().canJump(a));assert(!Solution().canJump(b));}
~~~

**Python**

~~~python
class Solution:
    def canJump(self,a):
        far=0
        for i,x in enumerate(a):
            if i>far:return False
            far=max(far,i+x)
        return True
assert Solution().canJump([2,3,1,1,4])
assert not Solution().canJump([3,2,1,0,4])
~~~
:::
