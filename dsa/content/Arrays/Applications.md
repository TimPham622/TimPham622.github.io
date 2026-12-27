---
title: Array worked problems
order: 90
description: Apply array patterns to interview problems.
---

These problems apply two pointers, sliding windows and cumulative information to arrays.

## A. 11. Container With Most Water

[LeetCode 11 — Medium](https://leetcode.com/problems/container-with-most-water/)

Choose two vertical lines that hold as much water as possible between them.

::: solution Solution

Begin with pointers at the two ends. The shorter line limits the height, and moving the taller line cannot improve the area while the shorter line stays fixed because the width decreases. Calculate the area, then move the shorter line inwards. For heights `[1,3,2,4]`, the best pair is at indices $1$ and $3$, with area $6$.

~~~pseudocode
left ← 0
right ← LENGTH(heights)-1
best ← 0
WHILE left < right
    area ← MIN(heights[left], heights[right]) × (right-left)
    best ← MAX(best, area)
    IF heights[left] ≤ heights[right]
        left ← left+1
    ELSE
        right ← right-1
RETURN best
~~~

$O(n)$ time and $O(1)$ auxiliary space.

C++17

~~~cpp
class Solution {
public:
    int maxArea(vector<int>& height) {
        int left = 0;
        int right = height.size() - 1;
        int best = 0;

        while (left < right) {
            int area = min(height[left], height[right]) * (right - left);
            best = max(best, area);

            // Only moving the shorter line can improve the height.
            if (height[left] <= height[right]) {
                left++;
            } else {
                right--;
            }
        }

        return best;
    }
};
~~~

Python

~~~python
class Solution:
    def maxArea(self, height):
        left = 0
        right = len(height) - 1
        best = 0

        while left < right:
            area = min(height[left], height[right]) * (right - left)
            best = max(best, area)

            # Only moving the shorter line can improve the height.
            if height[left] <= height[right]:
                left += 1
            else:
                right -= 1

        return best
~~~
:::

## B. 209. Minimum Size Subarray Sum

[LeetCode 209 — Medium](https://leetcode.com/problems/minimum-size-subarray-sum/)

Given positive integers, find the shortest contiguous subarray whose sum is at least the target, or return `0` if none exists.

::: solution Solution

Expand a window by including the next value. Once its sum reaches the target, record its length and remove entries from the left until the sum becomes too small. The positive values guarantee that shrinking never increases the sum. For target $7$ and `[3,1,5,2,1]`, the best window is `[5,2]`.

~~~pseudocode
left ← 0
sum ← 0
best ← LENGTH(a)+1
FOR right FROM 0 TO LENGTH(a)-1
    sum ← sum+a[right]
    WHILE sum ≥ target
        best ← MIN(best, right-left+1)
        sum ← sum-a[left]
        left ← left+1
IF best > LENGTH(a)
    RETURN 0
RETURN best
~~~

$O(n)$ time and $O(1)$ auxiliary space: each element enters and leaves the window at most once.

C++17

~~~cpp
class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {
        int n = nums.size();
        int left = 0;
        long long sum = 0;
        int best = n + 1;

        for (int right = 0; right < n; right++) {
            sum += nums[right];

            // Shrink every window that already reaches the target.
            while (sum >= target) {
                best = min(best, right - left + 1);
                sum -= nums[left];
                left++;
            }
        }

        if (best > n) {
            return 0;
        }

        return best;
    }
};
~~~

Python

~~~python
class Solution:
    def minSubArrayLen(self, target, nums):
        n = len(nums)
        left = 0
        total = 0
        best = n + 1

        for right in range(n):
            total += nums[right]

            # Shrink every window that already reaches the target.
            while total >= target:
                best = min(best, right - left + 1)
                total -= nums[left]
                left += 1

        if best > n:
            return 0

        return best
~~~
:::

## C. 238. Product of Array Except Self

[LeetCode 238 — Medium](https://leetcode.com/problems/product-of-array-except-self/)

Return an array where each entry is the product of all original entries except the one at that index, without using division.

::: solution Solution

The answer at each index is the product of the entries before it multiplied by the product of the entries after it. Store the first product in the output while scanning left to right, then multiply by the second product while scanning right to left. For `[2,3,4]`, the output is `[12,8,6]`. No division is needed, so zeros work normally.

~~~pseudocode
result ← ARRAY OF LENGTH n
prefix ← 1
FOR i FROM 0 TO n-1
    result[i] ← prefix
    prefix ← prefix × a[i]
suffix ← 1
FOR i FROM n-1 DOWN TO 0
    result[i] ← result[i] × suffix
    suffix ← suffix × a[i]
RETURN result
~~~

$O(n)$ time and $O(1)$ auxiliary space, excluding the output array.

C++17

~~~cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> result(n);
        int prefix = 1;

        // Store the product strictly before each index.
        for (int i = 0; i < n; i++) {
            result[i] = prefix;
            prefix *= nums[i];
        }

        int suffix = 1;

        // Multiply by the product strictly after each index.
        for (int i = n - 1; i >= 0; i--) {
            result[i] *= suffix;
            suffix *= nums[i];
        }

        return result;
    }
};
~~~

Python

~~~python
class Solution:
    def productExceptSelf(self, nums):
        n = len(nums)
        result = [1] * n
        prefix = 1

        # Store the product strictly before each index.
        for i in range(n):
            result[i] = prefix
            prefix *= nums[i]

        suffix = 1

        # Multiply by the product strictly after each index.
        for i in range(n - 1, -1, -1):
            result[i] *= suffix
            suffix *= nums[i]

        return result
~~~
:::
