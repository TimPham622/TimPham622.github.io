---
title: Bit manipulation worked problems
order: 90
description: Use bitwise operations, masks and XOR cancellation to solve problems.
---

These problems use XOR, set-bit removal and the relationship between an integer and its binary prefix.

## A. 136. Single Number

[LeetCode 136 — Easy](https://leetcode.com/problems/single-number/)

Find the value that appears once when every other value appears twice.

::: solution Solution

XOR is associative and commutative, and XORing a number with itself gives zero. Therefore the paired numbers cancel regardless of their positions. For `[4,2,4]`, the accumulated XOR is $2$.

~~~pseudocode
result ← 0
FOR value IN nums
    result ← result XOR value
RETURN result
~~~

$O(n)$ time and $O(1)$ auxiliary space.

C++17

~~~cpp
class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int result = 0;
        for (int value : nums) {
            // Equal values cancel under XOR.
            result ^= value;
        }
        return result;
    }
};
~~~

Python

~~~python
class Solution:
    def singleNumber(self, nums):
        result = 0
        for value in nums:
            # Equal values cancel under XOR.
            result ^= value
        return result
~~~
:::

## B. 191. Number of 1 Bits

[LeetCode 191 — Easy](https://leetcode.com/problems/number-of-1-bits/)

Count the set bits in a positive integer.

::: solution Solution

Subtracting one from a positive integer clears its lowest set bit and changes all the bits to its right to one. ANDing the original number with that result clears exactly the lowest set bit. For example, $101100_2$ becomes $101000_2$, then $100000_2$, then zero.

~~~pseudocode
count ← 0
WHILE n > 0
    n ← n AND (n-1)
    count ← count+1
RETURN count
~~~

If the input has $k$ set bits, the loop takes $O(k)$ time and $O(1)$ auxiliary space.

C++17

~~~cpp
class Solution {
public:
    int hammingWeight(int n) {
        int count = 0;
        while (n > 0) {
            // Clear the lowest remaining set bit.
            n &= n - 1;
            count++;
        }
        return count;
    }
};
~~~

Python

~~~python
class Solution:
    def hammingWeight(self, n):
        count = 0
        while n > 0:
            # Clear the lowest remaining set bit.
            n &= n - 1
            count += 1
        return count
~~~
:::

## C. 338. Counting Bits

[LeetCode 338 — Easy](https://leetcode.com/problems/counting-bits/)

Return the number of set bits in each integer from zero through the given limit.

::: solution Solution

Shifting a number right removes its final bit. Its set-bit count is the count for the shifted number plus the value of the removed bit. Since the shifted number is smaller, its count has already been calculated. For example, $110_2$ has the same count as $11_2$ because the removed bit is zero.

~~~pseudocode
bits ← array of n+1 zeros
FOR i FROM 1 TO n
    bits[i] ← bits[i >> 1] + (i AND 1)
RETURN bits
~~~

$O(n)$ time and $O(1)$ auxiliary space, excluding the $O(n)$ output array.

C++17

~~~cpp
class Solution {
public:
    vector<int> countBits(int n) {
        vector<int> bits(n + 1, 0);

        for (int i = 1; i <= n; i++) {
            // Reuse the count for the shorter binary prefix.
            bits[i] = bits[i >> 1] + (i & 1);
        }
        return bits;
    }
};
~~~

Python

~~~python
class Solution:
    def countBits(self, n):
        bits = [0] * (n + 1)

        for i in range(1, n + 1):
            # Reuse the count for the shorter binary prefix.
            bits[i] = bits[i >> 1] + (i & 1)
        return bits
~~~
:::
