---
title: Graph traversal worked problems
order: 90
---

Treat each of these problems as a network first. A route exists when two locations belong to the same connected group. A grid of land cells is a network even if no edges were supplied explicitly. A prerequisite pair is a directed constraint, much like the dependencies in critical path analysis. Once the vertices and edges have been identified, the same traversal ideas can be applied to seemingly different problems.

Let's use the graph algorithms from the preceding lesson in a few worked problems. The C++ main functions and Python assertions let us test the implementations locally. For LeetCode, submit the named class with the needed headers in C++, rather than the local test program.

## A. 1971. Find if Path Exists in Graph

[LeetCode 1971 — Easy](https://leetcode.com/problems/find-if-path-exists-in-graph/)

Determine whether an undirected graph contains a path from a given source to a destination.

::: solution Solution
Build both directions of each connection. BFS discovers all vertices reachable from the source. Stop if the destination is discovered; if the queue becomes empty, there is no route. When source equals destination the zero-edge path is valid.

~~~pseudocode
BUILD undirected adj
seen[source] ← true
q ← [source]
WHILE q not empty
    u ← DEQUEUE(q)
    IF u = destination
        RETURN true
    FOR v IN adj[u]
        IF NOT seen[v]
            seen[v] ← true; ENQUEUE(q,v)
RETURN false
~~~

$O(V+E)$ time and $O(V+E)$ storage including the newly built adjacency list.

**C++17**

~~~cpp
#include <cassert>
#include <queue>
#include <vector>
using namespace std;
class Solution{
public:
    bool validPath(int n,vector<vector<int>>& edges,int s,int t){
        vector<vector<int>>g(n);
        for(auto e:edges){g[e[0]].push_back(e[1]);g[e[1]].push_back(e[0]);}
        vector<bool>seen(n);queue<int>q;q.push(s);seen[s]=true;
        while(!q.empty()){
            int u=q.front();q.pop();if(u==t)return true;
            for(int v:g[u])if(!seen[v]){seen[v]=true;q.push(v);}
        }
        return false;
    }
};
int main(){vector<vector<int>>e{{0,1},{1,2}};assert(Solution().validPath(4,e,0,2));assert(!Solution().validPath(4,e,0,3));}
~~~

**Python**

~~~python
from collections import deque
class Solution:
    def validPath(self,n,edges,s,t):
        g=[[] for _ in range(n)]
        for u,v in edges:
            g[u].append(v);g[v].append(u)
        seen={s};q=deque([s])
        while q:
            u=q.popleft()
            if u==t:return True
            for v in g[u]:
                if v not in seen:
                    seen.add(v);q.append(v)
        return False
assert Solution().validPath(4,[[0,1],[1,2]],0,2)
assert not Solution().validPath(4,[[0,1],[1,2]],0,3)
~~~
:::

## B. 200. Number of Islands

[LeetCode 200 — Medium](https://leetcode.com/problems/number-of-islands/)

Count connected groups of land cells, using horizontal and vertical connections only.

::: solution Solution
The grid is an implicit graph: each land cell is a vertex and neighbours are adjacent land cells. Scan the grid. Each unvisited land cell starts a new component. Explore it using a stack, marking a cell when pushed. A visited cell cannot start another island. Diagonal contact does not connect islands.

~~~pseudocode
count ← 0
FOR EACH cell (r,c)
    IF cell is unvisited land
        count ← count+1
        MARK cell; PUSH cell
        WHILE stack not empty
            u ← POP
            FOR EACH valid horizontal/vertical neighbour v
                IF v is unvisited land
                    MARK v; PUSH v
RETURN count
~~~

$O(RC)$ time for $R$ rows and $C$ columns. The stack can hold $O(RC)$ cells; the implementation marks the input grid in place.

**C++17**

~~~cpp
#include <cassert>
#include <vector>
#include <stack>
using namespace std;
class Solution{
public:
    int numIslands(vector<vector<char>>& g){
        if(g.empty()||g[0].empty())return 0;
        int R=g.size(),C=g[0].size(),ans=0;
        int dr[]={1,-1,0,0},dc[]={0,0,1,-1};
        for(int r=0;r<R;++r)for(int c=0;c<C;++c)if(g[r][c]=='1'){
            ++ans;stack<pair<int,int>>s;s.push({r,c});g[r][c]='0';
            while(!s.empty()){
                auto [x,y]=s.top();s.pop();
                for(int k=0;k<4;++k){
                    int i=x+dr[k],j=y+dc[k];
                    if(i>=0&&i<R&&j>=0&&j<C&&g[i][j]=='1'){g[i][j]='0';s.push({i,j});}
                }
            }
        }
        return ans;
    }
};
int main(){vector<vector<char>>g{{'1','1','0'},{'0','0','1'}};assert(Solution().numIslands(g)==2);}
~~~

**Python**

~~~python
class Solution:
    def numIslands(self,g):
        if not g or not g[0]:return 0
        R,C=len(g),len(g[0]);ans=0
        for r in range(R):
            for c in range(C):
                if g[r][c]!="1":continue
                ans+=1;g[r][c]="0";s=[(r,c)]
                while s:
                    x,y=s.pop()
                    for i,j in [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]:
                        if 0<=i<R and 0<=j<C and g[i][j]=="1":
                            g[i][j]="0";s.append((i,j))
        return ans
assert Solution().numIslands([list("110"),list("001")])==2
~~~
:::

## C. 207. Course Schedule

[LeetCode 207 — Medium](https://leetcode.com/problems/course-schedule/)

Decide whether all courses can be completed given their prerequisite pairs.

::: solution Solution
A pair [course, prerequisite] creates an edge from the prerequisite to the course. Count incoming edges and repeatedly take courses with no remaining prerequisites. If there is a cycle, none of the courses on that cycle can become the first completed course. A complete topological order exists exactly when all courses can be removed.

~~~pseudocode
BUILD adj from prerequisite to course
COMPUTE indegrees
q ← vertices with indegree zero
finished ← 0
WHILE q not empty
    u ← DEQUEUE(q); finished ← finished+1
    FOR v IN adj[u]
        indegree[v] ← indegree[v]-1
        IF indegree[v]=0
            ENQUEUE(q,v)
RETURN finished = V
~~~

$O(V+E)$ time and $O(V+E)$ storage including adjacency.

**C++17**

~~~cpp
#include <cassert>
#include <vector>
#include <queue>
using namespace std;
class Solution{
public:
    bool canFinish(int n,vector<vector<int>>& p){
        vector<vector<int>>g(n);vector<int>d(n);queue<int>q;
        for(auto e:p){g[e[1]].push_back(e[0]);++d[e[0]];}
        for(int i=0;i<n;++i)if(!d[i])q.push(i);
        int count=0;
        while(!q.empty()){int u=q.front();q.pop();++count;for(int v:g[u])if(--d[v]==0)q.push(v);}
        return count==n;
    }
};
int main(){vector<vector<int>>p{{1,0}};assert(Solution().canFinish(2,p));p.push_back({0,1});assert(!Solution().canFinish(2,p));}
~~~

**Python**

~~~python
from collections import deque
class Solution:
    def canFinish(self,n,p):
        g=[[] for _ in range(n)];d=[0]*n
        for v,u in p:g[u].append(v);d[v]+=1
        q=deque(i for i in range(n) if d[i]==0);count=0
        while q:
            u=q.popleft();count+=1
            for v in g[u]:
                d[v]-=1
                if d[v]==0:q.append(v)
        return count==n
assert Solution().canFinish(2,[[1,0]])
assert not Solution().canFinish(2,[[1,0],[0,1]])
~~~
:::
