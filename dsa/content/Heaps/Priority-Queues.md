---
title: Priority queues
order: 20
description: Apply binary heaps to priority queues, implement their operations, and solve introductory heap problems.
---

## A. What is a priority queue?

Imagine three jobs waiting to run on a computer. A backup arrives first, a file download arrives next, and an urgent user request arrives last. If all three have the same importance, processing them in arrival order is reasonable. But if the user request is more urgent, we want to process it first.

| Job | Arrival order | Priority |
| --- | --- | --- |
| Backup | 1 | 2 |
| File download | 2 | 5 |
| User request | 3 | 9 |

An ordinary queue follows **first in, first out (FIFO)**. A priority queue instead chooses an item according to its priority. Here we will treat a larger number as a more urgent priority.

::: definition Priority queue
A priority queue is an abstract data type that stores items with priorities and supports inserting an item, inspecting the highest-priority item, and removing that item.

A max-priority queue selects the largest key; a min-priority queue selects the smallest key.
:::

An abstract data type describes what operations are available, not how they are implemented. A binary heap is one way to implement a priority queue. A sorted array or a balanced search tree could also be used.

~~~heap
{"values":[9,2,5],"highlight":[0],"caption":"The heap stores the three priorities, with the most urgent job at the root."}
~~~

If two jobs have the same priority, a heap does not automatically return them in arrival order. We can add an arrival number to the key if FIFO tie-breaking is required.

~~~context
{"title":"A simplified task scheduler","paragraphs":["A scheduler makes choices about work waiting to run. If an urgent job arrives while other jobs are waiting, a priority queue can select it without sorting the entire waiting list.","Real operating-system schedulers have other concerns, such as fairness and deadlines. A heap-based scheduler is a useful model of the selection operation, rather than a complete description of an operating system."]}
~~~

## B. Using a binary heap

In the [previous lesson](/DSA-Guide/Heaps/Construction/), we constructed the max-heap below. Each parent is at least as large as its children, so the root is the largest value.

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[0],"caption":"Inspecting the most urgent value means reading array index 0."}
~~~

We will use the array representation and its zero-based indexing rules:

$$
\begin{aligned}
\operatorname{parent}(i)&=\left\lfloor\frac{i-1}{2}\right\rfloor,\quad i>0\\
\operatorname{left}(i)&=2i+1\\
\operatorname{right}(i)&=2i+2.
\end{aligned}
$$

There are two conditions to preserve after every operation: the tree must remain complete, and every parent must satisfy the heap ordering rule. We can repair these conditions locally instead of sorting the array.

### Inspecting the root

For a nonempty max-heap, the highest-priority value is simply $A_0$. Reading it does not change the heap.

## C. Inserting an item: sift up

If a new job of priority 12 arrives, where can we put it without breaking completeness? The next vacant position is the end of the array.

::: example Insert priority 12
Start with the heap from Section B.

~~~heap
{"values":[10,5,8,4,1,3,2,12],"highlight":[3,7],"caption":"Append 12 at index 7. Its parent, 4, is smaller."}
~~~

Swap it with its parent. The old parent moves down to the leaf position, and the only possible violation is now between 12 and its new parent.

~~~heap
{"values":[10,5,8,12,1,3,2,4],"highlight":[1,3],"caption":"The violation moves up to index 3."}
~~~

~~~heap
{"values":[10,12,8,5,1,3,2,4],"highlight":[0,1],"caption":"Swap with 5, then compare with 10."}
~~~

~~~heap
{"values":[12,10,8,5,1,3,2,4],"highlight":[0],"caption":"The new value reaches the root. The max-heap property is restored."}
~~~
:::

::: rule Sift up
Append the new value. While it has a parent and is larger than that parent, swap them and continue at the parent's index. Stop at the root or when the ordering is correct.
:::

Only the path from the inserted node to the root can require repair. Other subtrees have not changed.

## D. Removing the highest-priority item: sift down

Removing the root leaves a gap. Moving every subsequent array element one position left would change parent-child relationships throughout the tree. Instead, move the final value into the root's position and delete its old position. This preserves completeness.

::: example Remove priority 12
Use the heap produced by the previous example. Save 12 as the value to return and replace it with the last element, 4.

~~~heap
{"values":[4,10,8,5,1,3,2],"highlight":[0,1,2],"caption":"After moving 4 to the root, compare it with both children."}
~~~

The larger child is 10. Moving 8 up instead would leave the root smaller than its other child.

~~~heap
{"values":[10,4,8,5,1,3,2],"highlight":[1,3],"caption":"Swap 4 with 10. The displaced value is still smaller than 5."}
~~~

~~~heap
{"values":[10,5,8,4,1,3,2],"highlight":[3],"caption":"Swap 4 with 5. Return the removed value 12."}
~~~
:::

This is the same sift-down operation used in bottom-up heap construction. If the heap contained just one item, deleting it makes the queue empty; no sift is needed.

## E. Implementing a priority queue from scratch

We will implement a max-priority queue of integer keys. For a queue of records, the same operations compare the records' priority keys rather than their entire contents.

The public operations are push, top, pop and empty. Here pop returns the removed value. Calling top or pop on an empty queue is an error.

### C++ implementation

~~~cpp
#include <cassert>
#include <cstddef>
#include <stdexcept>
#include <utility>
#include <vector>

class MaxPriorityQueue {
    std::vector<int> a;

public:
    bool empty() const {
        return a.empty();
    }

    int top() const {
        if (empty()) throw std::out_of_range("empty queue");
        return a[0];
    }

    void push(int value) {
        a.push_back(value);
        std::size_t i = a.size() - 1;

        while (i > 0) {
            std::size_t p = (i - 1) / 2;
            if (a[p] >= a[i]) break;
            std::swap(a[p], a[i]);
            i = p;
        }
    }

    int pop() {
        int result = top();
        a[0] = a.back();
        a.pop_back();

        std::size_t i = 0;
        while (i < a.size() / 2) {
            std::size_t child = 2 * i + 1;
            std::size_t right = child + 1;
            if (right < a.size() && a[right] > a[child]) {
                child = right;
            }
            if (a[i] >= a[child]) break;
            std::swap(a[i], a[child]);
            i = child;
        }
        return result;
    }
};

int main() {
    MaxPriorityQueue q;
    for (int x : {4, 10, 3, 5, 1, 8, 2, 12}) q.push(x);
    assert(q.top() == 12);
    for (int x : {12, 10, 8, 5, 4, 3, 2, 1}) {
        assert(q.pop() == x);
    }
    assert(q.empty());
}
~~~

The division in the parent formula is integer division. The condition that the left child exists is equivalent to i < a.size() / 2. The code never reads a child outside the array.

### Python implementation

~~~python
class MaxPriorityQueue:
    def __init__(self):
        self.a = []

    def empty(self):
        return not self.a

    def top(self):
        if self.empty():
            raise IndexError("empty queue")
        return self.a[0]

    def push(self, value):
        self.a.append(value)
        i = len(self.a) - 1

        while i > 0:
            p = (i - 1) // 2
            if self.a[p] >= self.a[i]:
                break
            self.a[p], self.a[i] = self.a[i], self.a[p]
            i = p

    def pop(self):
        result = self.top()
        self.a[0] = self.a[-1]
        self.a.pop()

        i = 0
        while i < len(self.a) // 2:
            child = 2 * i + 1
            right = child + 1
            if right < len(self.a) and self.a[right] > self.a[child]:
                child = right
            if self.a[i] >= self.a[child]:
                break
            self.a[i], self.a[child] = self.a[child], self.a[i]
            i = child
        return result


q = MaxPriorityQueue()
for x in [4, 10, 3, 5, 1, 8, 2, 12]:
    q.push(x)

assert q.top() == 12
assert [q.pop() for _ in range(8)] == [12, 10, 8, 5, 4, 3, 2, 1]
assert q.empty()
~~~

### How much work does a priority queue perform?

A complete binary tree containing $n$ elements has height $\lfloor\log_2 n\rfloor$ for $n\geq 1$. A sift moves at most one level per iteration.

| Operation | Worst-case time (heap work) |
| --- | --- |
| Inspect root | $O(1)$ |
| Insert | $O(\log n)$ |
| Remove root | $O(\log n)$ |
| Build from existing values (bottom-up) | $O(n)$ |
| Search for an arbitrary value | $O(n)$ |

Appending to a dynamic array may occasionally require copying its elements; the insertion bound refers to heap work and the amortised append cost. The heap uses $O(n)$ storage and iterative operations require $O(1)$ auxiliary space. If all initial priorities are already available, bottom-up construction is preferable to inserting them one by one.

## F. Standard library priority queues

In most programs we do not need to write sift up or sift down ourselves. The library does this for us.

| Operation | C++ std::priority_queue | Python heapq |
| --- | --- | --- |
| Default ordering | Max-heap | Min-heap |
| Insert | push(x) | heappush(h, x) |
| Inspect | top() | h[0] |
| Remove root | pop() (returns no value) | heappop(h) (returns value) |
| Test empty | empty() | not h |
| Build from existing values | Range constructor | heapify(h) |

C++ requires reading top before calling pop if we need the removed value. Python's heapq works directly on a list; do not use ordinary append or remove on a nonempty heap unless you restore the heap property.

### C++ standard library

~~~cpp
#include <cassert>
#include <functional>
#include <queue>
#include <vector>

int main() {
    std::priority_queue<int> max_q;
    for (int p : {2, 5, 9}) max_q.push(p);
    assert(max_q.top() == 9);
    max_q.pop();

    std::priority_queue<int, std::vector<int>, std::greater<int>> min_q;
    for (int p : {2, 5, 9}) min_q.push(p);
    assert(min_q.top() == 2);
}
~~~

The second declaration specifies the stored type, underlying container, and comparison function. std::greater gives a min-priority queue.

### Python standard library

~~~python
import heapq

min_q = [2, 5, 9]
heapq.heapify(min_q)
assert heapq.heappop(min_q) == 2

# Negate integer priorities to simulate a max-heap.
max_q = []
for p in [2, 5, 9]:
    heapq.heappush(max_q, -p)

assert -heapq.heappop(max_q) == 9
~~~

Why negate the priorities? If $a>b$, then $-a<-b$. The smallest stored negative key corresponds to the largest original key. Python 3.14 and later also provide heapify_max, heappush_max and heappop_max. Negation works with older Python versions and is useful for coding platforms.

## G. Application: scheduling named jobs

So far we have only stored integer priorities. In a real program we want the job itself. We can store a tuple containing the priority, arrival sequence and job name.

If two jobs have equal priority, the job with the smaller arrival number should be processed first. The standard libraries compare tuples lexicographically, meaning that they compare the first component, then the second if the first is equal.

::: example Scheduling with ties
Four jobs arrive in the following order.

| Job | Priority | Arrival number |
| --- | --- | --- |
| Backup | 2 | 0 |
| Download | 5 | 1 |
| User request | 9 | 2 |
| Print report | 5 | 3 |

**Solution**

The order is User request, Download, Print report, Backup. Download and Print report have equal priority, so their arrival numbers decide which is first.

For C++'s max-heap, store (priority, -arrival, name). For Python's min-heap, store (-priority, arrival, name). This makes the earlier arrival win a tie in both languages.
:::

~~~cpp
#include <cassert>
#include <queue>
#include <string>
#include <tuple>

int main() {
    using Job = std::tuple<int, int, std::string>;
    std::priority_queue<Job> jobs;
    int arrival = 0;

    jobs.emplace(2, -arrival++, "Backup");
    jobs.emplace(5, -arrival++, "Download");
    jobs.emplace(9, -arrival++, "User request");
    jobs.emplace(5, -arrival++, "Print report");

    for (const std::string name :
         {"User request", "Download", "Print report", "Backup"}) {
        assert(std::get<2>(jobs.top()) == name);
        jobs.pop();
    }
}
~~~

~~~python
import heapq

jobs = []
for arrival, (priority, name) in enumerate([
    (2, "Backup"), (5, "Download"),
    (9, "User request"), (5, "Print report"),
]):
    heapq.heappush(jobs, (-priority, arrival, name))

order = []
while jobs:
    _, _, name = heapq.heappop(jobs)
    order.append(name)

assert order == ["User request", "Download", "Print report", "Backup"]
~~~

The arrival number is unique, so the name never needs to break a tie. The priority queue selects the next waiting job; it does not by itself decide whether to interrupt a job already running.

~~~context
{
  "title": "Simulating an airport",
  "image": "kci-tower",
  "caption": "Air traffic control tower at Kansas City International Airport, photographed in July 2008.",
  "paragraphs": [
    "Suppose we are simulating an airport. Aircraft arrive, gates become available and departures occur at different times. Each of these events can be represented by a timestamp.",
    "A discrete-event simulator can use a min-heap to select the earliest scheduled event, process it, then insert any new events created by that operation. This is a model of airport operations, not a claim about the software used by the pictured tower."
  ]
}
~~~

## H. Three introductory LeetCode problems

These are three Easy problems in which a heap is a natural fit. Try each problem before opening its worked solution. The examples below are original, small inputs; follow the links for the official statements and constraints.

### 1046. Last Stone Weight

[Open problem on LeetCode](https://leetcode.com/problems/last-stone-weight/)

Two heaviest stones are selected repeatedly. Equal stones disappear; otherwise their positive weight difference is returned to the collection. Find the weight left, or zero if none remains.

::: solution Show worked solution — Last Stone Weight
**Idea.** A max-heap gives us the heaviest stone at its root. Remove the root twice, compute the difference and reinsert it only if positive.

Take stones of weights 9, 6, 4 and 3.

~~~heap
{"values":[9,6,4,3],"highlight":[0],"caption":"The first maximum is 9. After removing it, the next maximum is 6."}
~~~

| Removed weights | Returned weight | Remaining weights (listed in descending order) |
| --- | --- | --- |
| 9, 6 | 3 | 4, 3, 3 |
| 4, 3 | 1 | 3, 1 |
| 3, 1 | 2 | 2 |

The answer is 2. Each round reduces the number of stones by at least one, so at most $n-1$ rounds occur. At every step the heap represents exactly the stones still present, so the two removed weights are the required ones.

~~~cpp
#include <queue>
#include <vector>

class Solution {
public:
    int lastStoneWeight(std::vector<int>& stones) {
        std::priority_queue<int> q(stones.begin(), stones.end());
        while (q.size() > 1) {
            int a = q.top(); q.pop();
            int b = q.top(); q.pop();
            if (a != b) q.push(a - b);
        }
        return q.empty() ? 0 : q.top();
    }
};
~~~

~~~python
import heapq
from typing import List

class Solution:
    def lastStoneWeight(self, stones: List[int]) -> int:
        q = [-x for x in stones]
        heapq.heapify(q)
        while len(q) > 1:
            a = -heapq.heappop(q)
            b = -heapq.heappop(q)
            if a != b:
                heapq.heappush(q, -(a - b))
        return -q[0] if q else 0
~~~

**Complexity:** $O(n\log(n+1))$ time, including linear heap construction, and $O(n)$ extra storage.
:::

### 2558. Take Gifts From the Richest Pile

[Open problem on LeetCode](https://leetcode.com/problems/take-gifts-from-the-richest-pile/)

For each of $k$ operations, replace a largest pile of gifts with the integer part of its square root. Return the total number of gifts left.

::: solution Show worked solution — Take Gifts From the Richest Pile
**Idea.** The next pile to update is always the largest. Remove the root, replace its value with the floor of its square root, and put the result back into the max-heap.

For piles 16, 9 and 4 with $k=3$:

~~~heap
{"values":[16,9,4],"highlight":[0],"caption":"The richest pile contains 16 gifts, so its replacement is 4."}
~~~

| Step | Removed pile | Replacement | Remaining piles (descending) |
| --- | --- | --- | --- |
| 1 | 16 | 4 | 9, 4, 4 |
| 2 | 9 | 3 | 4, 4, 3 |
| 3 | 4 | 2 | 4, 3, 2 |

The total is 9. Maintain a running sum: when a pile changes from $x$ to $y$, the total changes by $y-x$. The heap always contains exactly the current piles, so its root is the required maximum.

~~~cpp
#include <cmath>
#include <numeric>
#include <queue>
#include <vector>

class Solution {
public:
    long long pickGifts(std::vector<int>& gifts, int k) {
        std::priority_queue<int> q(gifts.begin(), gifts.end());
        long long total = std::accumulate(gifts.begin(), gifts.end(), 0LL);
        while (k--) {
            int x = q.top(); q.pop();
            int y = static_cast<int>(std::sqrt(x));
            // Correct any floating-point rounding at the boundary.
            while (1LL * (y + 1) * (y + 1) <= x) ++y;
            while (1LL * y * y > x) --y;
            total += y - x;
            q.push(y);
        }
        return total;
    }
};
~~~

~~~python
import heapq
from math import isqrt
from typing import List

class Solution:
    def pickGifts(self, gifts: List[int], k: int) -> int:
        q = [-x for x in gifts]
        heapq.heapify(q)
        total = sum(gifts)
        for _ in range(k):
            x = -heapq.heappop(q)
            y = isqrt(x)
            total += y - x
            heapq.heappush(q, -y)
        return total
~~~

The running total may exceed the range of a C++ int, so use long long. Python's isqrt returns the exact integer square root.

**Complexity:** $O(n+k\log(n+1))$ time and $O(n)$ extra storage for $n$ piles. The heap size stays constant.
:::

### 703. Kth Largest Element in a Stream

[Open problem on LeetCode](https://leetcode.com/problems/kth-largest-element-in-a-stream/)

Maintain a collection of scores arriving over time. After each new score, report the $k$th largest score among all those seen so far, counting duplicates.

::: solution Show worked solution — Kth Largest Element in a Stream
**Idea.** Keep only the $k$ largest scores seen so far in a min-heap. The smallest of these is the $k$th largest overall. This is why we use a min-heap even though the problem asks for a large value.

Let $k=3$ and start with scores 2, 5 and 8.

~~~heap
{"values":[2,5,8],"highlight":[0],"caption":"The smallest of the three retained scores is 2, the third largest overall."}
~~~

Insert 4. Temporarily there are four scores, so remove the smallest, 2.

~~~heap
{"values":[4,5,8],"highlight":[0],"caption":"The three largest scores are now 4, 5 and 8. The answer is 4."}
~~~

| New score | Retained scores (ascending) | Third largest |
| --- | --- | --- |
| 4 | 4, 5, 8 | 4 |
| 10 | 5, 8, 10 | 5 |
| 1 | 5, 8, 10 | 5 |

Why can discarded scores be forgotten? Once at least $k$ scores are greater than or equal to a discarded score, future insertions cannot make that discarded score necessary to determine the $k$th largest value. Duplicates are retained separately when needed.

During construction, fewer than $k$ scores may exist. Keep all of them until the heap fills. The problem guarantees that there are enough scores when an add result is requested.

~~~cpp
#include <functional>
#include <queue>
#include <vector>

class KthLargest {
    int k;
    std::priority_queue<int, std::vector<int>, std::greater<int>> q;

    void insert(int val) {
        q.push(val);
        if (q.size() > static_cast<std::size_t>(k)) q.pop();
    }

public:
    KthLargest(int k, std::vector<int>& nums) : k(k) {
        for (int x : nums) insert(x);
    }

    int add(int val) {
        insert(val);
        return q.top();
    }
};
~~~

~~~python
import heapq
from typing import List

class KthLargest:
    def __init__(self, k: int, nums: List[int]):
        self.k = k
        self.q = []
        for x in nums:
            self._insert(x)

    def _insert(self, val: int):
        heapq.heappush(self.q, val)
        if len(self.q) > self.k:
            heapq.heappop(self.q)

    def add(self, val: int) -> int:
        self._insert(val)
        return self.q[0]
~~~

**Complexity:** For $n$ initial scores, construction takes $O(n\log(k+1))$ time. Each add takes $O(\log(k+1))$ time, and the queue stores $O(k)$ scores. We use $\log(k+1)$ to include the constant-time case $k=1$.
:::

The first two problems repeatedly select an extreme value and modify the collection. The third uses a heap to remember only the part of a growing collection that matters.
