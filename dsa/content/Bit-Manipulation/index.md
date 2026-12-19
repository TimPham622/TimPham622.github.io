---
title: Bit manipulation
group: Algorithms
order: 12
description: Work with binary digits, masks, flags, XOR and set bits.
---

Bit manipulation works directly with the bits of an integer.


Say we're writing a program that keeps track of whether a file is readable, writable or executable. Each property is a yes or no. We could use a separate boolean for each, but we can also put them into individual bits of one integer. We'll look at how to read and change those bits.

## A. Binary representation

Binary represents integers using powers of two.

When we expand a decimal number as a polynomial in powers of ten, each digit contributes its place value. Binary uses powers of two instead. Polynomial notation makes the structure clear: if the digits are $b_0,b_1,\ldots,b_{w-1}$, the represented nonnegative value is

$$
x=b_0+2b_1+2^2b_2+\cdots+2^{w-1}b_{w-1}.
$$

Each coefficient can only be zero or one. Since the place values form a geometric sequence, adding one more position doubles the number of possible patterns. When we shift the bits, we move each coefficient to a different power without changing their order.

Take the decimal number 507. We read that as 5 hundreds, no tens and 7 ones. In binary we're going to do much the same thing, except with powers of two. Each position contains zero or one, which we call a bit.

~~~array
{"values":[1,0,1,1],"highlight":[0,2,3],"caption":"Binary 1011, with place values 8, 4, 2, 1 from left to right."}
~~~

The number is $8+0+2+1=11$. We number bits from the right, starting at zero. Bit $i$ has place value $2^i$. Leading zeroes do not change the number.

A fixed-width unsigned integer with $w$ bits can represent numbers from zero to $2^w-1$. C++ provides fixed-width unsigned types such as `uint32_t`. Python integers can grow as needed, so for fixed-width operations we explicitly keep only the lowest $w$ bits.

## B. Bitwise operations

The operations below compare matching bits independently. AND gives one only when both inputs are one; OR gives one when either input is one; XOR gives one when the inputs differ.

| $a$ | $b$ | `a AND b` | `a OR b` | `a XOR b` |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 |

~~~tikz Bitwise AND of 1011 and 0110 is 0010
\begin{tikzpicture}
\foreach \i/\a/\b/\c in {0/1/0/0,1/0/1/0,2/1/1/1,3/1/0/0}{
\node[dsa cell,minimum width=.8cm] at (.8*\i,0) {\a};
\node[dsa cell,minimum width=.8cm] at (.8*\i,-.8) {\b};
\node[dsa cell,dsa highlight,minimum width=.8cm] at (.8*\i,-1.8) {\c};
}
\draw[dsa edge] (-.45,-1.35)--(2.85,-1.35);
\node[left,font=\small] at (-.5,-.8) {AND};
\end{tikzpicture}
~~~

In C++ and Python the operators are `&`, `|` and `^`. NOT (`~`) flips every bit in the chosen width. Do not confuse bitwise AND with logical AND (`&&` in C++, `and` in Python): logical operations test truth values, while bitwise operations produce integer bit patterns. In Python, `~x` equals $-x-1$; to see the four-bit complement of $x$, use `(~x) & 15`.

## C. Shifts and masks

Shifts move bits; masks select or modify particular bits.

Moving a nonnegative integer's binary digits one position left multiplies its value by two, provided no significant bits are lost. Moving right discards the lowest bit and divides by two, rounding down. Write `x << i` and `x >> i` for these shifts. In C++ use unsigned values and shift counts smaller than the width.

A mask is a bit pattern that selects positions. To make a mask with only bit $i$ set, shift 1 left by $i$ positions. For example bit 2 uses mask $0100_2$.

| Operation on $x$ | Expression |
| --- | --- |
| Test bit $i$ | `(x & mask) != 0` |
| Set bit $i$ | `x OR mask` |
| Clear bit $i$ | `x AND (NOT mask)` |
| Toggle bit $i$ | `x XOR mask` |

If $x=1011_2$ and the mask is $0100_2$, OR gives $1111_2$. If we clear bit 1 using mask $0010_2$, we keep all the other bits and get $1001_2$. Testing and changing one flag takes constant work for fixed-width integers.

~~~context
{
  "title": "File permissions",
  "paragraphs": [
    "A file system keeps permissions that say whether a user may read, write or execute a file. Each permission can be represented by one bit, so a single integer can hold several independent yes/no properties.",
    "Python's stat module exposes constants for permission bits. Testing a particular permission amounts to combining the stored mode with the appropriate mask.",
    "The permission controls in a file manager correspond to individual bits in the stored mode. Changing one permission can leave the others unchanged by applying the corresponding bit mask."
  ],
  "reference": {
    "label": "Python stat documentation",
    "url": "https://docs.python.org/3/library/stat.html"
  },
  "image": "permissions",
  "caption": "File permissions for the Bash executable in Ubuntu."
}
~~~

## D. XOR cancellation

A bit XOR itself becomes zero, and a bit XOR zero stays unchanged. Because XOR can be applied in any order, pairs of equal integers cancel out. If every value in an array occurs exactly twice except one, XOR every entry to recover that single value.

~~~pseudocode
answer ← 0
FOR x IN a
    answer ← answer XOR x
RETURN answer
~~~

For `[6,4,6]`, the two 6 values cancel and leave 4. This uses linear time and constant working space. The promise about occurrences is essential: if several values occur an odd number of times, the result is their combined XOR rather than a list of them.

## E. Counting set bits and powers of two

A set bit is a one. The integer 12 is $1100_2$ in binary and has two set bits. One way to count is to test the lowest bit, then shift right until the number is zero.

Another useful operation is `x AND (x-1)`. Subtracting one changes the lowest set bit to zero and the trailing zeroes to ones. The AND with the original value clears that lowest set bit and leaves the higher bits unchanged.

| $x$ | $x-1$ | `x AND (x-1)` |
| --- | --- | --- |
| `1100` | `1011` | `1000` |
| `1000` | `0111` | `0000` |

~~~pseudocode
FUNCTION count_bits(x)
    count ← 0
    WHILE x ≠ 0
        x ← x AND (x-1)
        count ← count+1
    RETURN count
~~~

The loop runs once per set bit, at most $w$ times for a $w$-bit number. A positive power of two has exactly one set bit. Therefore $x$ is a power of two precisely when $x$ is positive and `x AND (x-1)` is zero. The positivity check matters because zero also gives zero in that expression.

## F. Bitsets and subsets

A bitset represents membership using one bit per possible element.

Think of a survey with yes/no answers for several activities. Each respondent's selections can be represented by a set, or by a row of zeroes and ones. The bit pattern is just the second representation packed into an integer. Testing whether two people both chose an activity corresponds to intersection (AND); whether either chose it corresponds to union (OR). This gives a direct computational meaning to set operations rather than treating the bitwise symbols as isolated tricks.

A collection of at most $w$ items can use one bit for each item. To represent a subset, set the bits of the included items. The OR of two masks represents their union; AND represents intersection; XOR represents items appearing in exactly one of the two sets.

With three items $A$, $B$, $C$, mask `101` represents $A$ and $C$ if bit zero corresponds to $A$. There are $2^3$ possible masks, from `000` through `111`. More generally, enumerating every $n$-bit mask visits all $2^n$ subsets. It is useful for small $n$, but remains exponential. This connects to [Backtracking](/DSA-Guide/Backtracking-and-Search/) and later state representations in DP. Python has arbitrary-size integers, but that does not remove the exponential number of subsets.

## G. Implementations

For the C++ examples use 32-bit unsigned integers and bit indices from 0 through 31. Python examples use nonnegative integers and the same 32-bit width for complements. Subset enumeration is restricted to small $n$.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

using U = uint32_t;

// Use bit masks to manipulate individual positions.
bool test(U x, int i) {
    return (x & (U(1) << i)) != 0;
}

U set_bit(U x, int i) {
    return x | (U(1) << i);
}

U clear_bit(U x, int i) {
    return x & ~(U(1) << i);
}

U toggle(U x, int i) {
    return x ^ (U(1) << i);
}

// Clear the lowest set bit on each iteration.
int count_bits(U x) {
    int count = 0;
    while (x != 0) {
        x = x & (x - 1);
        count++;
    }
    return count;
}

// A power of two has exactly one set bit.
bool power_two(U x) {
    return x != 0 && (x & (x - 1)) == 0;
}

// XOR cancels equal pairs.
U single(const vector<U>& a) {
    U x = 0;
    for (U v : a) {
        x ^= v;
    }
    return x;
}

// Use each mask to encode a subset.
vector<vector<int>> subsets(int n) {
    vector<vector<int>> out;
    for (U m = 0; m < (U(1) << n); ++m) {
        vector<int> s;
        for (int i = 0; i < n; i++) {
            if (test(m, i)) {
                s.push_back(i);
            }
        }
        out.push_back(s);
    }
    return out;
}
~~~

~~~cpp-test
int main() {
    assert(test(11, 1) && !test(11, 2));
    assert(set_bit(11, 2) == 15 && clear_bit(11, 1) == 9 && toggle(11, 2) == 15);
    assert(count_bits(12) == 2 && count_bits(0) == 0 && count_bits(~U(0)) == 32);
    assert(power_two(8) && !power_two(0) && !power_two(12));
    assert(single({6, 4, 6}) == 4);
    assert(subsets(3).size() == 8 && subsets(0).size() == 1);
}
~~~

### Python
~~~python
# Use bit masks to manipulate individual positions.
MASK = (1 << 32) - 1


def test(x, i):
    return (x & (1 << i)) != 0


def set_bit(x, i):
    return x | (1 << i)


def clear_bit(x, i):
    return x & ~(1 << i)


def toggle(x, i):
    return x ^ (1 << i)


def complement(x):
    return (~x) & MASK


# Clear the lowest set bit on each iteration.
def count_bits(x):
    n = 0
    while x:
        x &= x - 1
        n += 1
    return n


# A power of two has exactly one set bit.
def power_two(x):
    return x > 0 and (x & (x - 1)) == 0


# XOR cancels equal pairs.
def single(a):
    x = 0
    for v in a:
        x ^= v
    return x


# Use each mask to encode a subset.
def subsets(n):
    result = []
    for mask in range(1 << n):
        chosen = []
        for i in range(n):
            if test(mask, i):
                chosen.append(i)
        result.append(chosen)
    return result
~~~

~~~python-test
assert test(11, 1) and not test(11, 2)
assert set_bit(11, 2) == 15 and clear_bit(11, 1) == 9 and toggle(11, 2) == 15
assert count_bits(12) == 2 and count_bits(0) == 0 and count_bits(complement(0)) == 32
assert power_two(8) and not power_two(0) and not power_two(12)
assert single([6, 4, 6]) == 4
assert len(subsets(3)) == 8 and subsets(0) == [[]]
~~~


