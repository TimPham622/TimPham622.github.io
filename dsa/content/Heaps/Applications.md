---
title: Heap worked problems
order: 90
description: Apply priority queues to repeated extreme-value selection and streaming ranks.
---

These problems apply priority queues to repeated extreme-value selection and streaming ranks.

<!-- dsa-anchor: 1046-last-stone-weight -->

## A. 1046. Last Stone Weight

[LeetCode 1046 — Easy](https://leetcode.com/problems/last-stone-weight/)

Repeatedly smash the two heaviest stones, returning the remaining stone weight or zero.

::: solution Solution

Two heaviest stones are selected repeatedly. Equal stones disappear; otherwise their positive weight difference is returned to the collection. Find the weight left, or zero if none remains.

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

Complexity: $O(n\log(n+1))$ time, including linear heap construction, and $O(n)$ extra storage.

C++17

~~~cpp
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

Python

~~~python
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

:::

<!-- dsa-anchor: 2558-take-gifts-from-the-richest-pile -->

## B. 2558. Take Gifts From the Richest Pile

[LeetCode 2558 — Easy](https://leetcode.com/problems/take-gifts-from-the-richest-pile/)

Return the total number of gifts after $k$ operations that replace a largest pile with the integer part of its square root.

::: solution Solution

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

The running total may exceed the range of a C++ `int`, so use `long long`. Python's isqrt returns the exact integer square root. Complexity: $O(n+k\log(n+1))$ time and $O(n)$ extra storage for $n$ piles. The heap size stays constant.

C++17

~~~cpp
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

Python

~~~python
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

:::

<!-- dsa-anchor: 703-kth-largest-element-in-a-stream -->

## C. 703. Kth Largest Element in a Stream

[LeetCode 703 — Easy](https://leetcode.com/problems/kth-largest-element-in-a-stream/)

After each insertion, return the $k$th largest value seen so far, counting duplicates.

::: solution Solution

Maintain a collection of scores arriving over time. After each new score, report the $k$th largest score among all those seen so far, counting duplicates.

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

Complexity: For $n$ initial scores, construction takes $O(n\log(k+1))$ time. Each add takes $O(\log(k+1))$ time, and the queue stores $O(k)$ scores. We use $\log(k+1)$ to include the constant-time case $k=1$.

C++17

~~~cpp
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

Python

~~~python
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

:::
