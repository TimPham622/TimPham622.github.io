---
title: Searching worked problems
order: 90
description: Apply boundary searches and binary search on feasible answers.
---

These problems distinguish searching for a value, searching for a boundary and searching for a feasible answer.

## A. 704. Binary Search

[LeetCode 704 — Easy](https://leetcode.com/problems/binary-search/)

Find a target in a sorted array of distinct integers, returning its index or `-1`.

::: solution Solution

Keep the candidate interval half-open. Compare the target with the middle entry and discard the half that cannot contain it. For `[1,4,7,9]` and target $7$, the result is index $2$.

~~~pseudocode
lo ← 0
hi ← LENGTH(a)
WHILE lo < hi
    mid ← lo+FLOOR((hi-lo)/2)
    IF a[mid] = target
        RETURN mid
    IF a[mid] < target
        lo ← mid+1
    ELSE
        hi ← mid
RETURN -1
~~~

$O(\log n)$ time for non-empty arrays and $O(1)$ auxiliary space.

C++17

~~~cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0;
        int hi = nums.size();

        // All remaining candidates are in [lo, hi).
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;

            if (nums[mid] == target) {
                return mid;
            }
            if (nums[mid] < target) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }

        return -1;
    }
};
~~~

Python

~~~python
class Solution:
    def search(self, nums, target):
        lo = 0
        hi = len(nums)

        # All remaining candidates are in [lo, hi).
        while lo < hi:
            mid = lo + (hi - lo) // 2

            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid

        return -1
~~~
:::

## B. 34. Find First and Last Position of Element in Sorted Array

[LeetCode 34 — Medium](https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/)

Find the first and last positions of a target in a sorted array, or return `[-1,-1]` if it is absent.

::: solution Solution

Find the lower bound and upper bound using the same boundary algorithm. Lower bound finds the first value at least the target; upper bound finds the first value strictly greater than it. If the lower bound is not a match, the target is absent. Otherwise the last occurrence is one position before the upper bound. In `[1,3,3,3,6]`, the range of $3$ is `[1,3]`.

~~~pseudocode
FUNCTION bound(a, target, upper)
    lo ← 0
    hi ← LENGTH(a)
    WHILE lo < hi
        mid ← lo+FLOOR((hi-lo)/2)
        IF a[mid] < target OR (upper AND a[mid] = target)
            lo ← mid+1
        ELSE
            hi ← mid
    RETURN lo

first ← bound(a, target, FALSE)
IF first = LENGTH(a) OR a[first] ≠ target
    RETURN [-1,-1]
RETURN [first, bound(a, target, TRUE)-1]
~~~

$O(\log(n+1))$ time and $O(1)$ auxiliary space.

C++17

~~~cpp
class Solution {
    int bound(const vector<int>& nums, int target, bool upper) {
        int lo = 0;
        int hi = nums.size();

        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;

            // Upper bound also skips entries equal to the target.
            if (nums[mid] < target || (upper && nums[mid] == target)) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }

        return lo;
    }

public:
    vector<int> searchRange(vector<int>& nums, int target) {
        int first = bound(nums, target, false);

        if (first == int(nums.size()) || nums[first] != target) {
            return {-1, -1};
        }

        int last = bound(nums, target, true) - 1;
        return {first, last};
    }
};
~~~

Python

~~~python
class Solution:
    def searchRange(self, nums, target):
        def bound(upper):
            lo = 0
            hi = len(nums)

            while lo < hi:
                mid = lo + (hi - lo) // 2

                # Upper bound also skips entries equal to the target.
                if nums[mid] < target or (upper and nums[mid] == target):
                    lo = mid + 1
                else:
                    hi = mid

            return lo

        first = bound(False)

        if first == len(nums) or nums[first] != target:
            return [-1, -1]

        last = bound(True) - 1
        return [first, last]
~~~
:::

## C. 875. Koko Eating Bananas

[LeetCode 875 — Medium](https://leetcode.com/problems/koko-eating-bananas/)

Find the smallest positive integer eating speed that finishes all banana piles within a fixed number of hours, working on at most one pile per hour.

::: solution Solution

A pile containing $p$ bananas needs $\lceil p/k\rceil$ hours at speed $k$. Increasing the speed cannot increase the total hours, so feasibility changes from false to true. Search for the first feasible speed from $1$ to the largest pile size. With piles `[2,5,9]` and five hours, speed $4$ needs six hours but speed $5$ needs four.

~~~pseudocode
lo ← 1
hi ← MAX(piles)
WHILE lo < hi
    mid ← lo+FLOOR((hi-lo)/2)
    hours ← 0
    FOR EACH pile IN piles
        hours ← hours+CEILING(pile/mid)
    IF hours ≤ h
        hi ← mid
    ELSE
        lo ← mid+1
RETURN lo
~~~

$O(n\log(M+1))$ time, where $M$ is the largest pile size, and $O(1)$ auxiliary space.

C++17

~~~cpp
class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        int lo = 1;
        int hi = *max_element(piles.begin(), piles.end());

        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long long hours = 0;

            // Each pile needs an integer number of hours, rounded up.
            for (int pile : piles) {
                hours += (pile - 1) / mid + 1;
            }

            if (hours <= h) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }

        return lo;
    }
};
~~~

Python

~~~python
class Solution:
    def minEatingSpeed(self, piles, h):
        lo = 1
        hi = max(piles)

        while lo < hi:
            mid = lo + (hi - lo) // 2
            hours = 0

            # Each pile needs an integer number of hours, rounded up.
            for pile in piles:
                hours += (pile - 1) // mid + 1

            if hours <= h:
                hi = mid
            else:
                lo = mid + 1

        return lo
~~~
:::
