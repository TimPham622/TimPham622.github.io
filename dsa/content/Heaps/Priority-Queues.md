---
title: Priority queues
order: 20
description: Apply binary heaps to priority queues, implement their operations, and solve introductory heap problems.
---

A priority queue retrieves items according to priority.

## A. What is a priority queue?

A priority queue selects items by priority rather than arrival time.

A queue at a hospital reception might initially follow arrival order, but a triage system has a different goal: the most urgent case should be selected next. A priority queue stores items with a comparable priority. It does not need to know the complete order of every waiting item just to identify the next one. The heap is one way to implement this behaviour. Equal priorities need a tie-breaking rule if arrival order matters.

Imagine three jobs waiting to run on a computer. A backup arrives first, a file download arrives next, and an urgent user request arrives last. If all three have the same importance, processing them in arrival order is reasonable. But if the user request is more urgent, we want to process it first.

| Job | Arrival order | Priority |
| --- | --- | --- |
| Backup | 1 | 2 |
| File download | 2 | 5 |
| User request | 3 | 9 |

An ordinary [queue](/DSA-Guide/Stacks-and-Queues/) follows first in, first out (FIFO). A priority queue instead chooses an item according to its priority. Here we will treat a larger number as a more urgent priority.

Think of the ordinary queue as a line at a checkout. A person joins the back of the line and waits for everyone ahead. A priority queue uses a different rule: a more urgent item can move ahead of earlier arrivals. For our three jobs, an ordinary queue selects Backup first, whereas the max-priority queue selects User request first. The first job does not need to have the largest number merely because it arrived first.

::: definition Priority queue
A priority queue is an abstract data type that stores items with priorities and supports inserting an item, inspecting the highest-priority item, and removing that item.

A max-priority queue selects the largest key; a min-priority queue selects the smallest key.
:::

As in the [ADT introduction](/DSA-Guide/Stacks-and-Queues/#a-abstract-data-types), a priority queue describes the operations and their behaviour. A heap is one possible implementation. We could also keep the values in a sorted array, but as we saw in the construction lesson, inserting a new value could require shifting many existing ones. A heap gives us a way to keep the highest-priority value accessible while repairing only a small part of the arrangement after a change.

~~~heap
{"values":[9,2,5],"highlight":[0],"caption":"The heap stores the three priorities, with the most urgent job at the root."}
~~~

If two jobs have the same priority, a heap does not automatically return them in arrival order. We can add an arrival number to the key if FIFO tie-breaking is required.

~~~context
{
  "title": "Print job priorities",
  "paragraphs": [
    "A shared office printer may have several documents waiting. CUPS lets each job carry a priority, so a more urgent document can move ahead of other waiting documents.",
    "This illustrates a priority queue operation: select the job with the highest priority next, while keeping the other jobs available. The job already being printed continues until it finishes."
  ],
  "reference": {
    "label": "CUPS: job priorities",
    "url": "https://www.cups.org/doc/options.html"
  }
}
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

<!-- dsa-anchor: inspecting-the-root -->

For a nonempty max-heap, the highest-priority value is simply $A_0$. Reading it does not change the heap. In the example above, reading the top returns 10. If we read the top again without making any changes, it returns 10 again. This operation is different from removing the top value, which changes what the next call returns.

## C. Inserting an item: sift up

Sift up moves a newly inserted item towards its correct position.

Imagine adding a new score to the bottom of a hierarchy whose rule is that no child outranks its parent. Only the new score can have broken the rule. If it outranks its parent, exchange them and check the next ancestor. Everywhere off that path remains valid. This is a local repair: there is no reason to revisit an unrelated branch. If a new job of priority 12 arrives, where can we put it without breaking completeness? The next vacant position is the end of the array.

::: example Insert 12
Start with the heap from Section $B$.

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

At every swap the inserted value is larger than its old parent. Moving the larger value upward preserves its relationship with the other child of that parent: the other child was no larger than the old parent, so it cannot be larger than the new one. The old parent also remains at least as large as the nodes below its new position, because they were below it before the insertion. The only possible remaining problem is with the new value's next parent. That is why we do not need to check unrelated parts of the tree.

## D. Removing the highest-priority item: sift down

Removing the root requires restoring the heap property. Removing the root leaves a gap. Moving every subsequent array element one position left would change parent-child relationships throughout the tree. Instead, move the final value into the root's position and delete its old position. This preserves completeness.

::: example Remove 12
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

The two operations repair the tree in opposite directions. Inserting a value starts at the bottom, where the only possible problem is with a parent above it. Removing the top moves a value into the root, where the possible problem is with a child below it. Both operations follow one path. Neither needs to sort the whole array.

## E. Putting the operations together

We now know how to read, insert and remove the largest value. To build a priority queue, keep an array `A` that obeys the max-heap rule. The operations below describe what the queue does. The language-specific code comes after the application example.

| Operation | Meaning |
| --- | --- |
| `EMPTY()` | Return `true` if no values are stored |
| `TOP()` | Return the highest-priority value without removing it |
| `PUSH(value)` | Add a value, then restore the heap rule |
| `POP()` | Remove and return the highest-priority value |

`TOP` and `POP` require a nonempty queue. If the queue is empty, there is no value at position 0, so the implementation reports an error instead of reading an invalid position.

~~~pseudocode
FUNCTION TOP()
    IF LENGTH(A) = 0
        REPORT EMPTY QUEUE ERROR
    RETURN A[0]

PROCEDURE PUSH(value)
    APPEND value TO A
    i ← LENGTH(A) - 1
    WHILE i > 0
        parent ← FLOOR((i - 1) / 2)
        IF A[parent] ≥ A[i]
            STOP
        SWAP A[parent], A[i]
        i ← parent

FUNCTION POP()
    result ← TOP()
    A[0] ← LAST(A)
    REMOVE_LAST(A)
    IF LENGTH(A) > 0
        SIFT_DOWN(A, 0)
    RETURN result
~~~

In `PUSH`, appending preserves the complete shape of the tree. Moving upward restores the ordering rule along the path that may have changed. In `POP`, we save the original top value before overwriting its position. Removing the last cell preserves the shape; sift down repairs the rule from the root. An empty queue after removal requires no repair.

<!-- dsa-anchor: how-much-work-does-a-priority-queue-perform -->

A complete binary tree containing $n$ elements has height $\lfloor\log_2 n\rfloor$ for $n\geq 1$. A sift moves at most one level per iteration.

| Operation | Worst-case time (heap work) |
| --- | --- |
| Read the top value | $O(1)$ |
| Insert | $O(\log n)$ |
| Remove root | $O(\log n)$ |
| Build from existing values (bottom-up) | $O(n)$ |
| Find a particular value | $O(n)$ |

An array that grows may occasionally need to copy all its values into a larger allocation. The insertion bound describes the work of moving through the heap plus the cost of appending spread over many insertions (amortised cost). The heap uses $O(n)$ storage and iterative operations require $O(1)$ auxiliary space. If all initial priorities are already available, bottom-up construction is preferable to inserting them one by one.

## F. Standard library priority queues

Standard libraries provide ready-made priority queues. In most programs we do not need to write sift up or sift down ourselves. The library does this for us.

| Operation | C++ `std::priority_queue` | Python heapq |
| --- | --- | --- |
| Default ordering | Max-heap | Min-heap |
| Insert | `push(x)` | `heappush(h, x)` |
| Inspect | `top()` | `h[0]` |
| Remove root | `pop() (returns no value)` | `heappop(h) (returns value)` |
| Test empty | `empty()` | `not h` |
| Build from existing values | Range constructor | `heapify(h)` |

C++ requires reading top before calling pop if we need the removed value. Python's heapq works directly on a list; do not use ordinary append or remove on a nonempty heap unless you restore the heap property.

The difference between the two default orderings matters. A min-heap can be used for maximum priorities by storing the negative of each priority. If $a>b$, then $-a<-b$, so the smallest negative number represents the largest original number. Convert back by negating again when reading it. Newer Python versions also have explicit max-heap operations.

## G. Application: scheduling named jobs

A scheduler can use priorities and arrival order to select waiting jobs. So far we have only stored integer priorities. In a real program we want the job itself. We can store a tuple containing the priority, arrival sequence and job name.

If two jobs have equal priority, the job with the smaller arrival number should be processed first. A tuple is a group of values stored together. Compare the priority first. If the priorities are equal, compare the arrival numbers so that the earlier job wins. Comparing a group of values from first to last is called lexicographic comparison.

::: example Equal priorities
Four jobs arrive in the following order.

| Job | Priority | Arrival number |
| --- | --- | --- |
| Backup | 2 | 0 |
| Download | 5 | 1 |
| User request | 9 | 2 |
| Print report | 5 | 3 |

Solution

The order is User request, Download, Print report, Backup. Download and Print report have equal priority, so their arrival numbers decide which is first. We can express the rule without choosing a language: the job with the larger priority wins; if priorities are equal, the job with the smaller arrival number wins. The implementations below translate this ordering into their library's comparison rule.
:::

The arrival number is unique, so the name never needs to break a tie. The priority queue selects the next waiting job; it does not by itself decide whether to interrupt a job already running.

~~~context
{
  "title": "Network simulations",
  "paragraphs": [
    "When a phone sends a message over Wi-Fi, data travels in packets. Network engineers use simulation software to study what happens when many devices send packets through the same network. Events such as packet arrivals and transmissions are assigned simulated times.",
    "The ns-3 network simulator offers a HeapScheduler that keeps future events in a binary heap. It removes the earliest event, advances the simulated clock and processes the event. New events are inserted into the heap as they are scheduled."
  ],
  "image": "router",
  "caption": "The connection ports of a home ADSL modem-router, including four Ethernet ports.",
  "reference": {
    "label": "ns-3 manual: events and scheduler types",
    "url": "https://www2.nsnam.org/docs/release/3.45/manual/html/events.html"
  }
}
~~~

## H. Implementations in C++ and Python

The following code implements the same ideas from Sections $B$ to $G$. Read the section for the language you use; there is no need to read both to understand the data structure.

### C++ implementation

From scratch. The parent index is calculated with integer division. The condition that the left child exists is equivalent to $i$ being less than half the array length, rounded down. Check whether the right child exists before reading it.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Store the maximum at the root of the heap.
class MaxPriorityQueue {
    std::vector<int> a;

public:
    bool empty() const {
        return a.empty();
    }

    int top() const {
        if (empty()) {
            throw std::out_of_range("empty queue");
        }
        return a[0];
    }

    // Append the value, then restore order towards the root.
    void push(int value) {
        a.push_back(value);
        std::size_t i = a.size() - 1;

        while (i > 0) {
            std::size_t p = (i - 1) / 2;
            if (a[p] >= a[i]) {
                break;
            }
            std::swap(a[p], a[i]);
            i = p;
        }
    }

    // Replace the root with the last value and sift down.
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
            if (a[i] >= a[child]) {
                break;
            }
            std::swap(a[i], a[child]);
            i = child;
        }
        return result;
    }
};
~~~

~~~cpp-test
int main() {
    MaxPriorityQueue q;
    for (int x : {4, 10, 3, 5, 1, 8, 2, 12}) {
        q.push(x);
    }
    assert(q.top() == 12);
    for (int x : {12, 10, 8, 5, 4, 3, 2, 1}) {
        assert(q.pop() == x);
    }
    assert(q.empty());
}
~~~

Standard library. The default `priority_queue` selects the largest value. To select the smallest, specify greater as the comparison function.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Compare the default max-heap with a min-heap.
int main() {
    std::priority_queue<int> max_q;
    for (int p : {2, 5, 9}) {
        max_q.push(p);
    }
    int largest = max_q.top();
~~~

~~~cpp-test
    assert(largest == 9);
~~~

~~~cpp-continue
    max_q.pop();

    std::priority_queue<int, std::vector<int>, std::greater<int>> min_q;
    for (int p : {2, 5, 9}) {
        min_q.push(p);
    }
    int smallest = min_q.top();
~~~

~~~cpp-test
    assert(smallest == 2);
~~~

~~~cpp-continue
}
~~~

Named jobs. Store (priority, -arrival, name). Because the queue chooses the largest tuple, a larger priority wins. If the priorities tie, the negative of the smaller arrival number is larger, so the earlier job wins.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Break priority ties by earlier arrival.
int main() {
    using Job = std::tuple<int, int, std::string>;
    std::priority_queue<Job> jobs;
    int arrival = 0;

    jobs.emplace(2, -arrival++, "Backup");
    jobs.emplace(5, -arrival++, "Download");
    jobs.emplace(9, -arrival++, "User request");
    jobs.emplace(5, -arrival++, "Print report");

    std::vector<std::string> order;
    while (!jobs.empty()) {
        order.push_back(std::get<2>(jobs.top()));
        jobs.pop();
    }
~~~

~~~cpp-test
    assert(
        (order == std::vector<std::string>{"User request", "Download", "Print report", "Backup"}));
~~~

~~~cpp-continue
}
~~~

### Python implementation

From scratch. The double slash operator performs floor division for the indices.

~~~python
# Store the maximum at the root of the heap.
class MaxPriorityQueue:
    def __init__(self):
        self.a = []

    def empty(self):
        return not self.a

    def top(self):
        if self.empty():
            raise IndexError("empty queue")
        return self.a[0]

    # Append the value, then restore order towards the root.
    def push(self, value):
        self.a.append(value)
        i = len(self.a) - 1

        while i > 0:
            p = (i - 1) // 2
            if self.a[p] >= self.a[i]:
                break
            self.a[p], self.a[i] = self.a[i], self.a[p]
            i = p

    # Replace the root with the last value and sift down.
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
~~~

~~~python-test
q = MaxPriorityQueue()
for x in [4, 10, 3, 5, 1, 8, 2, 12]:
    q.push(x)

assert q.top() == 12
result = []
for i in range(8):
    result.append(q.pop())
assert result == [12, 10, 8, 5, 4, 3, 2, 1]
assert q.empty()
~~~

Standard library. heapq is a min-heap by default. Negating priorities works across Python versions. Python 3.14 and later also provide `heapify_max`, `heappush_max` and `heappop_max`.

~~~python
import heapq

# Heapify priorities before removing the smallest.
min_q = [2, 5, 9]
heapq.heapify(min_q)
smallest = heapq.heappop(min_q)
~~~

~~~python-test
assert smallest == 2
~~~

~~~python-continue
# Negate integer priorities to simulate a max-heap.
max_q = []
for p in [2, 5, 9]:
    heapq.heappush(max_q, -p)

largest = -heapq.heappop(max_q)
~~~

~~~python-test
assert largest == 9
~~~

Named jobs. Store (-priority, arrival, name). The smallest tuple now represents the most urgent priority and, for tied priorities, the earliest arrival number.

~~~python
import heapq

# Break priority ties by earlier arrival.
jobs = []
for arrival, (priority, name) in enumerate(
    [
        (2, "Backup"),
        (5, "Download"),
        (9, "User request"),
        (5, "Print report"),
    ]
):
    heapq.heappush(jobs, (-priority, arrival, name))

order = []
while jobs:
    _, _, name = heapq.heappop(jobs)
    order.append(name)
~~~

~~~python-test
assert order == ["User request", "Download", "Print report", "Backup"]
~~~

The arrival number is unique in both implementations, so the job name is never needed to break a tie. These examples choose the next waiting job; deciding whether to interrupt a job that is already running is a separate scheduling decision.

## I. Three introductory LeetCode problems

These are three Easy problems in which a heap is a natural fit. Try each problem before opening its worked solution. The examples below are original, small inputs; follow the links for the official statements and constraints.

### 1046. Last Stone Weight

[Open problem on LeetCode](https://leetcode.com/problems/last-stone-weight/)

Two heaviest stones are selected repeatedly. Equal stones disappear; otherwise their positive weight difference is returned to the collection. Find the weight left, or zero if none remains.

::: solution Solution — Last Stone Weight
Idea. A max-heap gives us the heaviest stone at its root. Remove the root twice, compute the difference and reinsert it only if positive. Take stones of weights 9, 6, 4 and 3.

~~~heap
{"values":[9,6,4,3],"highlight":[0],"caption":"The first maximum is 9. After removing it, the next maximum is 6."}
~~~

| Removed weights | Returned weight | Remaining weights (listed in descending order) |
| --- | --- | --- |
| 9, 6 | 3 | 4, 3, 3 |
| 4, 3 | 1 | 3, 1 |
| 3, 1 | 2 | 2 |

The answer is 2. Each round reduces the number of stones by at least one, so at most $n-1$ rounds occur. At every step the heap represents exactly the stones still present, so the two removed weights are the required ones.

~~~pseudocode
FUNCTION last_stone_weight(stones)
    q ← MAX_HEAP(stones)
    WHILE q.SIZE() > 1
        a ← q.POP()
        b ← q.POP()
        IF a ≠ b
            q.PUSH(a - b)
    IF q.EMPTY()
        RETURN 0
    RETURN q.TOP()
~~~

The first removal must happen before we read the second stone. Otherwise we would read the same maximum twice. Each round removes two stones and adds back at most one, so it always makes progress.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Remove the two heaviest stones; reinsert their difference.
class Solution {
public:
    int lastStoneWeight(std::vector<int>& stones) {
        std::priority_queue<int> q(stones.begin(), stones.end());
        while (q.size() > 1) {
            int a = q.top();
            q.pop();
            int b = q.top();
            q.pop();
            if (a != b) {
                q.push(a - b);
            }
        }
        return q.empty() ? 0 : q.top();
    }
};
~~~

~~~python
import heapq
from typing import List


# Remove the two heaviest stones; reinsert their difference.
class Solution:
    def lastStoneWeight(self, stones: List[int]) -> int:
        q = []
        for stone in stones:
            q.append(-stone)
        heapq.heapify(q)
        while len(q) > 1:
            a = -heapq.heappop(q)
            b = -heapq.heappop(q)
            if a != b:
                heapq.heappush(q, -(a - b))
        if not q:
            return 0
        return -q[0]
~~~

Complexity: $O(n\log(n+1))$ time, including linear heap construction, and $O(n)$ extra storage.
:::

### 2558. Take Gifts From the Richest Pile

[Open problem on LeetCode](https://leetcode.com/problems/take-gifts-from-the-richest-pile/)

For each of $k$ operations, replace a largest pile of gifts with the integer part of its square root. Return the total number of gifts left.

::: solution Solution — Take Gifts
Idea. The next pile to update is always the largest. Remove the root, replace its value with the floor of its square root, and put the result back into the max-heap.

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

~~~pseudocode
FUNCTION pick_gifts(gifts, k)
    q ← MAX_HEAP(gifts)
    total ← SUM(gifts)
    REPEAT k TIMES
        x ← q.POP()
        y ← FLOOR(SQUARE_ROOT(x))
        total ← total - x + y
        q.PUSH(y)
    RETURN total
~~~

For example, replacing 16 with 4 decreases the total by 12. There is no need to add every pile again after each change. Unlike the stone problem, one pile is always put back, so the number of piles stays the same.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Replace the largest pile and adjust the running total.
class Solution {
public:
    long long pickGifts(std::vector<int>& gifts, int k) {
        std::priority_queue<int> q(gifts.begin(), gifts.end());
        long long total = 0;
        for (int gift : gifts) {
            total += gift;
        }
        for (int i = 0; i < k; i++) {
            int x = q.top();
            q.pop();
            int y = static_cast<int>(std::sqrt(x));
            // Correct any floating-point rounding at the boundary.
            while (1LL * (y + 1) * (y + 1) <= x) {
                ++y;
            }
            while (1LL * y * y > x) {
                --y;
            }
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


# Replace the largest pile and adjust the running total.
class Solution:
    def pickGifts(self, gifts: List[int], k: int) -> int:
        q = []
        total = 0
        for gift in gifts:
            q.append(-gift)
            total += gift
        heapq.heapify(q)
        for _ in range(k):
            x = -heapq.heappop(q)
            y = isqrt(x)
            total += y - x
            heapq.heappush(q, -y)
        return total
~~~

The running total may exceed the range of a C++ `int`, so use `long long`. Python's isqrt returns the exact integer square root. Complexity: $O(n+k\log(n+1))$ time and $O(n)$ extra storage for $n$ piles. The heap size stays constant.
:::

### 703. Kth Largest Element in a Stream

[Open problem on LeetCode](https://leetcode.com/problems/kth-largest-element-in-a-stream/)

Maintain a collection of scores arriving over time. After each new score, report the $k$th largest score among all those seen so far, counting duplicates.

::: solution Solution — Kth Largest
Idea. Keep only the $k$ largest scores seen so far in a min-heap. The smallest of these is the $k$th largest overall. Imagine sorting the scores from largest to smallest: the first $k$ scores are the ones we need to keep, and the last of those is the answer. A min-heap gives us that last value directly. A max-heap would instead give the largest kept score, which is not the value we are being asked for.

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

~~~pseudocode
PROCEDURE INSERT_SCORE(value)
    q.PUSH(value)
    IF q.SIZE() > k
        q.POP()  // Remove smallest of the kept values

FUNCTION ADD(value)
    INSERT_SCORE(value)
    RETURN q.TOP()
~~~

Start with an empty min-heap and call `INSERT_SCORE` for every initial score. Once it contains $k$ scores, the smallest kept score is the $k$th largest overall. If a new score is too small, it is the one removed; otherwise the previous smallest kept score is removed. This works even when scores are equal, because duplicate occurrences count separately.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Keep only the k largest values in a min-heap.
class KthLargest {
    int k;
    std::priority_queue<int, std::vector<int>, std::greater<int>> q;

    // Discard the smallest value when the heap exceeds k.
    void insert(int val) {
        q.push(val);
        if (q.size() > static_cast<std::size_t>(k)) {
            q.pop();
        }
    }

public:
    KthLargest(int k, std::vector<int>& nums) : k(k) {
        for (int x : nums) {
            insert(x);
        }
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


# Keep only the k largest values in a min-heap.
class KthLargest:
    def __init__(self, k: int, nums: List[int]):
        self.k = k
        self.q = []
        for x in nums:
            self._insert(x)

    # Discard the smallest value when the heap exceeds k.
    def _insert(self, val: int):
        heapq.heappush(self.q, val)
        if len(self.q) > self.k:
            heapq.heappop(self.q)

    def add(self, val: int) -> int:
        self._insert(val)
        return self.q[0]
~~~

Complexity: For $n$ initial scores, construction takes $O(n\log(k+1))$ time. Each add takes $O(\log(k+1))$ time, and the queue stores $O(k)$ scores. We use $\log(k+1)$ to include the constant-time case $k=1$.
:::

The first two problems repeatedly select an extreme value and modify the collection. The third uses a heap to remember only the part of a growing collection that matters. Next, [Tries](/DSA-Guide/Tries/) introduces shared prefixes. In the Algorithms group, [Efficient sorting](/DSA-Guide/Efficient-Sorting/#e-heapsort) uses heaps to sort arrays, and [Shortest paths](/DSA-Guide/Shortest-Paths/) uses priority queues to explore weighted networks.
