---
title: Greedy algorithms
group: Algorithms
order: 24
---


Suppose a program must choose which requests to schedule, which item to take next or which connection to build. Sometimes a decision that looks best right now can be made permanently, without reconsidering it later. A **greedy algorithm** makes such choices one at a time.

## A. When local choices work

A greedy algorithm is not simply an algorithm that finds a small or large value. The important question is whether making that choice can still lead to an optimal complete answer.

Consider several bookings for a single meeting room. Each booking has a start and finish time. We want to accept as many non-overlapping bookings as possible. If we choose the earliest starting booking, it might occupy the entire day. If we choose the booking with the earliest finishing time, we leave as much time as possible for later bookings.

~~~tikz Four requests, with a long request overlapping three short requests
\begin{tikzpicture}
\draw[dsa arrow] (0,0)--(7.4,0);
\foreach \x in {0,1,2,3,4,5,6,7}{\node[dsa index] at (\x,-.3){\x};}
\draw[fill=dsablue,draw=dsablueedge] (0,.35) rectangle (7,.8);
\draw[fill=dsaamber,draw=dsaamberedge] (1,1) rectangle (3,1.45);
\draw[fill=dsaamber,draw=dsaamberedge] (3,1.65) rectangle (5,2.1);
\draw[fill=dsaamber,draw=dsaamberedge] (5,2.3) rectangle (7,2.75);
\end{tikzpicture}
~~~

Choosing the long request gives one booking. Choosing the earliest finishing request leaves room for two more.

## B. Interval scheduling

Sort requests by finishing time. Keep the finish time of the last accepted request. A new request is compatible if its starting time is at least that finish time. We treat intervals as half-open: [1,3) and [3,5) do not overlap.

~~~pseudocode
SORT intervals by increasing finish
last ← -INFINITY
chosen ← []
FOR EACH (start,finish) IN intervals
    IF start ≥ last
        APPEND (start,finish) TO chosen
        last ← finish
RETURN chosen
~~~

Why is the earliest finish safe? Take any optimal schedule and look at its first booking. Replace that booking with the globally earliest finishing one. All later bookings still fit, since the replacement ends no later. The number of bookings has not decreased. Repeat the reasoning on the remaining time. This is an exchange argument: we transform an optimal answer to agree with our choice.

Sorting takes O(n log n) time; scanning takes O(n). A sorted input needs only the scan. Output storage depends on how many bookings we keep.

## C. Fractional knapsack

An application has a capacity W and items with weights and values. In the fractional version, we may take any fraction of an item and receive the same fraction of its value.

| Item | Weight | Value | Value per unit weight |
| --- | ---: | ---: | ---: |
| A | 10 | 60 | 6 |
| B | 20 | 100 | 5 |
| C | 30 | 120 | 4 |

With capacity 50, take A, then B, then 20 units of C. The result is 60+100+80=240. Every unit of capacity should go to the most valuable available unit. If a solution uses some lower-density material while higher-density material remains, exchanging equal weights cannot reduce its value.

~~~pseudocode
SORT items by decreasing value/weight
total ← 0
FOR EACH item
    take ← MIN(W,item.weight)
    total ← total + take * item.value/item.weight
    W ← W-take
    IF W = 0
        BREAK
RETURN total
~~~

Assume positive weights, nonnegative values and capacity. Time is O(n log n) for sorting and O(n) for the scan. Use cross-products to compare ratios exactly when integer arithmetic is wide enough.

## D. When greedy fails

In 0/1 knapsack we must take each item whole or not at all. For the same table, taking A and B leaves 20 capacity, too little for C. Value is 160. Taking B and C fits exactly and gives 220. The locally best density choice blocks a better complete answer.

This is why a greedy rule needs a reason it is safe. Checking a few examples is not a proof. [Dynamic programming](/DSA-Guide/Dynamic-Programming/) will solve the whole-item version by remembering the best results of smaller capacity problems.

Another counterexample: with coins of denominations 1, 3 and 4, making 6 by choosing the largest possible coin gives 4+1+1. Two 3 coins are better. A rule that works for familiar currency need not work for arbitrary denominations.

## E. Implementations

The interval example returns the maximum number of requests, and fractional knapsack returns a floating-point value. For this teaching implementation ratio comparisons use floating point; use exact cross-products if close ratios matter.

### C++17
~~~cpp
#include <algorithm>
#include <cassert>
#include <cmath>
#include <limits>
#include <utility>
#include <vector>
using namespace std;
int intervals(vector<pair<int,int>> a){
    sort(a.begin(),a.end(),[](auto x,auto y){return x.second<y.second;});
    int end=numeric_limits<int>::min(),count=0;
    for(auto [s,f]:a)if(s>=end){++count;end=f;}
    return count;
}
struct Item{double w,v;};
double fractional(vector<Item> a,double capacity){
    sort(a.begin(),a.end(),[](Item x,Item y){return x.v/x.w>y.v/y.w;});
    double value=0;
    for(auto x:a){
        double take=min(capacity,x.w);
        value+=take*x.v/x.w;capacity-=take;
        if(capacity<=0)break;
    }
    return value;
}
int main(){
    assert(intervals({{0,7},{1,3},{3,5},{5,7}})==3);
    assert(intervals({})==0);
    assert(abs(fractional({{10,60},{20,100},{30,120}},50)-240)<1e-9);
    assert(fractional({},10)==0);
}
~~~

### Python
~~~python
def intervals(a):
    end=float("-inf")
    count=0
    for s,f in sorted(a,key=lambda x:x[1]):
        if s>=end:
            count+=1
            end=f
    return count

def fractional(a,capacity):
    value=0.0
    for w,v in sorted(a,key=lambda x:x[1]/x[0],reverse=True):
        take=min(capacity,w)
        value+=take*v/w
        capacity-=take
        if capacity<=0:
            break
    return value

assert intervals([(0,7),(1,3),(3,5),(5,7)])==3
assert intervals([])==0
assert abs(fractional([(10,60),(20,100),(30,120)],50)-240)<1e-9
assert fractional([],10)==0
~~~

The next chapters use greedy decisions to select routes and connections. They explain why those choices work rather than assuming that any locally cheapest choice is always correct.
