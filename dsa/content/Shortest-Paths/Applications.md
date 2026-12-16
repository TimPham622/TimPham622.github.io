---
title: Shortest-path worked problems
order: 90
---

Each problem changes what a route's cost means. In an ordinary network it is the sum of travel times. A flight limit adds a constraint on the number of edges, so a new state must retain that count. A maximum-effort path instead measures the largest single step. Before choosing Dijkstra or Bellman–Ford, write down how the cost of an extended route is calculated. That is the network version of choosing the correct objective function in an optimisation problem.

We'll put the preceding shortest-path algorithms to work in these examples. You can check them locally with the C++ main functions and Python assertions. For a submission, use the Solution class and the imports it needs instead.

## A. 743. Network Delay Time

[LeetCode 743 — Medium](https://leetcode.com/problems/network-delay-time/)

Find how long a signal takes to reach every node in a directed network, or return -1 if any node cannot be reached.

::: solution Solution
Each edge has a nonnegative delay. Find the earliest arrival time at every vertex using Dijkstra, then take the maximum of these times. The maximum matters because the last receiver determines when everyone has received the signal. If a vertex still has infinite distance, it is unreachable. With links $1\to 2$ cost 2, $2\to 3$ cost 1, and $1\to 3$ cost 5, node 3 receives the signal after 3 rather than 5.

~~~pseudocode
BUILD weighted adj
d ← DIJKSTRA(adj,start)
IF any vertex has infinite distance
    RETURN -1
RETURN maximum distance
~~~

$O((V+E) \log(E+2))$ time and $O(V+E)$ storage, including adjacency and the lazy heap.

**C++17**

~~~cpp
#include <algorithm>
#include <cassert>
#include <functional>
#include <queue>
#include <vector>
using namespace std;
class Solution{
public:
    int networkDelayTime(vector<vector<int>>& times,int n,int k){
        vector<vector<pair<int,int>>>g(n+1);
        for(auto& e:times)g[e[0]].push_back({e[1],e[2]});
        const int INF=1000000000;vector<int>d(n+1,INF);d[k]=0;
        priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>>q;q.push({0,k});
        while(!q.empty()){
            auto [du,u]=q.top();q.pop();if(du!=d[u])continue;
            for(auto [v,w]:g[u])if(du+w<d[v]){d[v]=du+w;q.push({d[v],v});}
        }
        int ans=*max_element(d.begin()+1,d.end());return ans==INF?-1:ans;
    }
};
int main(){vector<vector<int>>e{{1,2,2},{2,3,1},{1,3,5}};assert(Solution().networkDelayTime(e,3,1)==3);assert(Solution().networkDelayTime(e,4,1)==-1);}
~~~

**Python**

~~~python
import heapq
class Solution:
    def networkDelayTime(self,times,n,k):
        g=[[] for _ in range(n+1)]
        for u,v,w in times:g[u].append((v,w))
        d=[float("inf")]*(n+1);d[k]=0;q=[(0,k)]
        while q:
            du,u=heapq.heappop(q)
            if du!=d[u]:continue
            for v,w in g[u]:
                if du+w<d[v]:d[v]=du+w;heapq.heappush(q,(d[v],v))
        ans=max(d[1:])
        return -1 if ans==float("inf") else ans
e=[[1,2,2],[2,3,1],[1,3,5]]
assert Solution().networkDelayTime(e,3,1)==3
assert Solution().networkDelayTime(e,4,1)==-1
~~~
:::

## B. 787. Cheapest Flights Within K Stops

[LeetCode 787 — Medium](https://leetcode.com/problems/cheapest-flights-within-k-stops/)

Find the minimum cost from a source to a destination with at most $k$ intermediate stops.

::: solution Solution
At most $k$ stops means at most $k+1$ flights. Adapt Bellman–Ford: each pass must read only distances from the preceding pass. If we update in place, a single pass could use several flights and break the limit. For flights $A\to B$ cost 1, $B\to C$ cost 1 and $A\to C$ cost 5, zero stops allows only the direct cost 5. One stop allows the cost 2 route.

~~~pseudocode
d ← infinity except d[source]=0
REPEAT k+1 TIMES
    next ← copy of d
    FOR (u,v,w) IN edges
        next[v] ← MIN(next[v],d[u]+w)
    d ← next
RETURN d[target] or -1
~~~

$O((k+1)(V+E))$ time, $O(V)$ auxiliary space. The copy preserves the number-of-flights restriction.

**C++17**

~~~cpp
#include <algorithm>
#include <cassert>
#include <vector>
using namespace std;
class Solution{
public:
    int findCheapestPrice(int n,vector<vector<int>>& f,int s,int t,int k){
        const int INF=1000000000;vector<int>d(n,INF);d[s]=0;
        for(int i=0;i<=k;++i){
            auto next=d;
            for(auto& e:f)if(d[e[0]]!=INF)next[e[1]]=min(next[e[1]],d[e[0]]+e[2]);
            d.swap(next);
        }
        return d[t]==INF?-1:d[t];
    }
};
int main(){vector<vector<int>>f{{0,1,1},{1,2,1},{0,2,5}};assert(Solution().findCheapestPrice(3,f,0,2,0)==5);assert(Solution().findCheapestPrice(3,f,0,2,1)==2);}
~~~

**Python**

~~~python
class Solution:
    def findCheapestPrice(self,n,f,s,t,k):
        d=[float("inf")]*n;d[s]=0
        for _ in range(k+1):
            next_d=d.copy()
            for u,v,w in f:next_d[v]=min(next_d[v],d[u]+w)
            d=next_d
        return -1 if d[t]==float("inf") else d[t]
f=[[0,1,1],[1,2,1],[0,2,5]]
assert Solution().findCheapestPrice(3,f,0,2,0)==5
assert Solution().findCheapestPrice(3,f,0,2,1)==2
~~~
:::

## C. 1631. Path With Minimum Effort

[LeetCode 1631 — Medium](https://leetcode.com/problems/path-with-minimum-effort/)

Find a grid path minimising the largest absolute height difference along any step.

::: solution Solution
The cost of a route is now its largest individual step, rather than the sum. Extending a route cannot reduce that largest value. Dijkstra's minimum-first reasoning still works with candidate=`max(current effort, edge difference)`. A route with step differences 2,3,1 has effort 3. A direct step of difference 5 is worse even though it uses fewer moves.

~~~pseudocode
effort[start] ← 0
pq ← (0,start)
WHILE pq not empty
    (d,u) ← POP_MIN
    IF d is stale CONTINUE
    IF u is goal RETURN d
    FOR each adjacent v
        candidate ← MAX(d,ABS(height[u]-height[v]))
        IF candidate < effort[v]
            effort[v] ← candidate
            PUSH (candidate,v)
~~~

There are $O(RC)$ grid vertices and edges. Time $O(RC \log(RC+1))$, working space $O(RC)$.

**C++17**

~~~cpp
#include <algorithm>
#include <cassert>
#include <cstdlib>
#include <functional>
#include <queue>
#include <tuple>
#include <vector>
using namespace std;
class Solution{
public:
    int minimumEffortPath(vector<vector<int>>& h){
        int R=h.size(),C=h[0].size();
        vector<vector<int>>d(R,vector<int>(C,1000000000));d[0][0]=0;
        using T=tuple<int,int,int>;priority_queue<T,vector<T>,greater<T>>q;q.push({0,0,0});
        int dr[]={1,-1,0,0},dc[]={0,0,1,-1};
        while(!q.empty()){
            auto [cost,r,c]=q.top();q.pop();if(cost!=d[r][c])continue;
            if(r==R-1&&c==C-1)return cost;
            for(int i=0;i<4;++i){int x=r+dr[i],y=c+dc[i];if(x<0||x>=R||y<0||y>=C)continue;
                int nd=max(cost,abs(h[x][y]-h[r][c]));
                if(nd<d[x][y]){d[x][y]=nd;q.push({nd,x,y});}}
        }
        return -1;
    }
};
int main(){vector<vector<int>>h{{1,2,2},{3,8,2},{5,3,5}};assert(Solution().minimumEffortPath(h)==2);}
~~~

**Python**

~~~python
import heapq
class Solution:
    def minimumEffortPath(self,h):
        R,C=len(h),len(h[0])
        d=[[float("inf")]*C for _ in h];d[0][0]=0;q=[(0,0,0)]
        while q:
            cost,r,c=heapq.heappop(q)
            if cost!=d[r][c]:continue
            if (r,c)==(R-1,C-1):return cost
            for x,y in [(r+1,c),(r-1,c),(r,c+1),(r,c-1)]:
                if 0<=x<R and 0<=y<C:
                    nd=max(cost,abs(h[x][y]-h[r][c]))
                    if nd<d[x][y]:d[x][y]=nd;heapq.heappush(q,(nd,x,y))
assert Solution().minimumEffortPath([[1,2,2],[3,8,2],[5,3,5]])==2
~~~
:::
