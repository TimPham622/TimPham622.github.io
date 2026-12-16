---
title: Dynamic programming worked problems
order: 90
---

Think of a recurrence table with an exact meaning for every entry. For stairs the entry is a count of ways. For nonadjacent selection it is a maximum value. For equal-sum partition it is a yes/no answer. The arithmetic changes, but the reasoning is the same: split the possibilities into cases, express each using previously solved states, and combine them using addition, maximum or logical OR as appropriate.

We'll use dynamic programming in a few practical problems. The C++ main functions and Python assertions are there so we can check the examples locally. When submitting to LeetCode, use the named class and the imports it needs.

## A. 70. Climbing Stairs

[LeetCode 70 — Easy](https://leetcode.com/problems/climbing-stairs/)

Count the ways to climb $n$ stairs by taking one or two steps.

::: solution Solution
The final move comes from either step $n-1$ or $n-2$. Their counts can be added because the two final moves describe distinct sequences. There is one way to reach step zero and one way to reach step one. For four stairs the counts are 1,1,2,3,5. Keep the two most recent values rather than a full array.

~~~pseudocode
a ← 1; b ← 1
FOR i FROM 2 TO n
    (a,b) ← (b,a+b)
RETURN b
~~~

$O(n)$ time and $O(1)$ working space for fixed-size counts.

**C++17**

~~~cpp
#include <cassert>
class Solution{
public:
    int climbStairs(int n){
        int a=1,b=1;
        for(int i=2;i<=n;++i){int c=a+b;a=b;b=c;}
        return b;
    }
};
int main(){assert(Solution().climbStairs(4)==5);}
~~~

**Python**

~~~python
class Solution:
    def climbStairs(self,n):
        a=b=1
        for _ in range(2,n+1):a,b=b,a+b
        return b
assert Solution().climbStairs(4)==5
~~~
:::

## B. 198. House Robber

[LeetCode 198 — Medium](https://leetcode.com/problems/house-robber/)

Maximise the sum of selected values without selecting neighbouring positions.

::: solution Solution
For each prefix, either leave its last entry out and retain the previous best, or take it and add the best result from two positions earlier. On `[2,7,9,3,1]`, prefix answers are 2,7,11,11,12. Choosing 9 does not force us to take 7 as well. The state includes only the prefix length because earlier decisions can be replaced by their best result.

~~~pseudocode
older ← 0; previous ← 0
FOR x IN a
    current ← MAX(previous,older+x)
    older ← previous; previous ← current
RETURN previous
~~~

$O(n)$ time, $O(1)$ working space.

**C++17**

~~~cpp
#include <algorithm>
#include <cassert>
#include <vector>
using namespace std;
class Solution{
public:
    int rob(vector<int>& a){
        int older=0,prev=0;
        for(int x:a){int cur=max(prev,older+x);older=prev;prev=cur;}
        return prev;
    }
};
int main(){vector<int>a{2,7,9,3,1};assert(Solution().rob(a)==12);}
~~~

**Python**

~~~python
class Solution:
    def rob(self,a):
        older=prev=0
        for x in a:older,prev=prev,max(prev,older+x)
        return prev
assert Solution().rob([2,7,9,3,1])==12
~~~
:::

## C. 416. Partition Equal Subset Sum

[LeetCode 416 — Medium](https://leetcode.com/problems/partition-equal-subset-sum/)

Decide whether positive integers can be split into two subsets with equal sums.

::: solution Solution
If the total is odd, equal halves are impossible. Otherwise ask whether a subset reaches half the total. `reachable[c]` records whether a subset of the items processed so far has sum $c$. When we consider a new value $x$, a sum $c$ can be reached by keeping the old subset or adding $x$ to a subset with sum $c-x$. Scan downwards so $x$ cannot be reused. For `[1,5,11,5]`, one subset is `[11]` and the other `[1,5,5]`.

~~~pseudocode
IF total is odd RETURN false
W ← total/2
possible ← W+1 false values
possible[0] ← true
FOR x IN a
    FOR c FROM W DOWN TO x
        possible[c] ← possible[c] OR possible[c-x]
RETURN possible[W]
~~~

$O(nW)$ time and $O(W)$ working space, pseudo-polynomial in the target sum.

**C++17**

~~~cpp
#include <cassert>
#include <numeric>
#include <vector>
using namespace std;
class Solution{
public:
    bool canPartition(vector<int>& a){
        int sum=accumulate(a.begin(),a.end(),0);if(sum%2)return false;
        int W=sum/2;vector<bool>d(W+1);d[0]=true;
        for(int x:a)for(int c=W;c>=x;--c)d[c]=d[c]||d[c-x];
        return d[W];
    }
};
int main(){vector<int>a{1,5,11,5},b{1,2,3,5};assert(Solution().canPartition(a));assert(!Solution().canPartition(b));}
~~~

**Python**

~~~python
class Solution:
    def canPartition(self,a):
        total=sum(a)
        if total%2:return False
        W=total//2;d=[False]*(W+1);d[0]=True
        for x in a:
            for c in range(W,x-1,-1):d[c]=d[c] or d[c-x]
        return d[W]
assert Solution().canPartition([1,5,11,5])
assert not Solution().canPartition([1,2,3,5])
~~~
:::
