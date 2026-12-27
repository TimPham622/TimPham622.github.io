---
title: Bit manipulation
group: Algorithms
order: 120
description: Work with binary digits, masks, flags, XOR and set bits.
---
In the Algorithms introduction, we saw that an algorithm can use properties of its input to avoid unnecessary work.

One property we have not yet considered is how individual values are represented. Computers represent integers using binary digits. By working directly with these digits, we can store multiple Boolean values in one integer, perform operations on sets and solve certain problems without additional data structures. These techniques are collectively known as bit manipulation.

## A. Binary representation

<!-- dsa-anchor: place-values -->

### Binary place values and counting

Examine how we interpret the decimal number 507. Each digit contributes a value according to its position.

$$
507=5\times10^2+0\times10^1+7\times10^0.
$$

Binary uses the same principle, but its place values are powers of two rather than powers of ten. Each position contains either zero or one. We call each binary digit a bit.

~~~tikz Binary representation of the integer 11
\begin{tikzpicture}
  \foreach \i/\b/\p/\v in {0/1/3/8,1/0/2/4,2/1/1/2,3/1/0/1}{
    \node[dsa cell,minimum width=1cm] at (1.2*\i,0) {\b};
    \node[dsa index] at (1.2*\i,.8) {$\p$};
    \node[font=\small] at (1.2*\i,-.8) {$2^{\p}$};
    \node[font=\small] at (1.2*\i,-1.4) {\v};
  }

  \node[anchor=east,font=\small] at (-.7,.8) {Bit index};
  \node[anchor=east,font=\small] at (-.7,0) {Bit};
  \node[anchor=east,font=\small] at (-.7,-.8) {Place value};
\end{tikzpicture}
~~~

The binary number $1011_2$ represents

$$
1\times8+0\times4+1\times2+1\times1=11.
$$

We number bit positions from right to left, beginning at zero. Bit $i$ has place value $2^i$.

More generally, a nonnegative integer represented by $w$ bits has value

$$
x=\sum_{i=0}^{w-1}b_i2^i,
$$

where each $b_i$ is either zero or one.

<!-- dsa-anchor: counting-in-binary -->

Each additional bit introduces another position that can independently contain zero or one.

| Decimal | Binary |
| ---: | --- |
| 0 | `000` |
| 1 | `001` |
| 2 | `010` |
| 3 | `011` |
| 4 | `100` |
| 5 | `101` |
| 6 | `110` |
| 7 | `111` |

With three bits, there are eight possible patterns.

More generally, $w$ bits produce

$$
2^w
$$

different patterns.

The smallest unsigned value has every bit set to zero. The largest has every bit set to one.

$$
1+2+4+\cdots+2^{w-1}=2^w-1.
$$

A $w$-bit unsigned integer therefore represents values in the range

$$
0\le x\le 2^w-1.
$$

### Fixed-width and arbitrary-size integers

The number of available bits depends on the integer representation.

| Representation | Available bits |
| --- | --- |
| C++ `uint8_t` | 8 |
| C++ `uint32_t` | 32 |
| C++ `uint64_t` | 64 |
| Python `int` | Grows as required |

Throughout this lesson, we primarily work with nonnegative integers. In C++, we use unsigned integers when manipulating fixed-width bit patterns. Python integers are not restricted to a fixed width. When we need to model a fixed-width representation, we explicitly select the bits belonging to that width.

::: note
Leading zeroes do not change the numerical value of an integer.

For example, `1011` and `00001011` both represent 11, but the second representation explicitly shows eight bit positions.
:::

## B. Bitwise operations

Bitwise operations apply Boolean operations independently to the corresponding bits of integers.

<!-- dsa-anchor: and-or-and-xor -->

<!-- dsa-anchor: bitwise-operators -->


| $a$ | $b$ | AND | OR | XOR |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 |

AND produces one when both input bits are one. OR produces one when at least one input bit is one. XOR, or exclusive OR, produces one when the input bits differ. When applied to integers, these rules operate independently at every bit position.

~~~tikz Applying AND, OR and XOR to the same two integers
\begin{tikzpicture}
  \foreach \x/\a/\b/\c/\d/\e in {
    0/1/0/0/1/1,
    1/0/1/0/1/1,
    2/1/1/1/1/0,
    3/1/0/0/1/1
  }{
    \node[dsa cell,minimum width=.8cm] at (\x,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\x,-.8) {\b};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\x,-2) {\c};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\x,-3) {\d};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\x,-4) {\e};
  }

  \node[anchor=east] at (-.6,0) {$x$};
  \node[anchor=east] at (-.6,-.8) {$y$};

  \draw[dsa edge] (-.45,-1.4)--(3.45,-1.4);

  \node[anchor=east,font=\small] at (-.6,-2) {AND};
  \node[anchor=east,font=\small] at (-.6,-3) {OR};
  \node[anchor=east,font=\small] at (-.6,-4) {XOR};
\end{tikzpicture}
~~~

Unlike ordinary addition, these operations do not carry information between bit positions. Each output bit depends only on the corresponding input bits.

<!-- dsa-anchor: not -->

NOT operates on a single bit pattern and reverses each bit.

~~~tikz Complementing a four-bit integer
\begin{tikzpicture}
  \foreach \x/\a/\b in {0/1/0,1/0/1,2/1/0,3/1/0}{
    \node[dsa cell,minimum width=.8cm] at (\x,0) {\a};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\x,-1.4) {\b};
  }

  \node[anchor=east] at (-.6,0) {$x$};
  \node[anchor=east,font=\small] at (-.6,-1.4) {NOT};

  \draw[dsa edge] (-.45,-.7)--(3.45,-.7);
\end{tikzpicture}
~~~

The result depends on the width of the representation.

| Width | Original value | Complement |
| --- | --- | --- |
| 4 bits | `1011` | `0100` |
| 8 bits | `00001011` | `11110100` |

Although the original numerical value is the same, the complemented values differ because different numbers of bits are reversed.

<!-- dsa-anchor: programming-language-operators -->

C++ and Python use the same symbols for these bitwise operations.

| Operation | Operator |
| --- | --- |
| AND | `&` |
| OR | `\|` |
| XOR | `^` |
| NOT | `~` |

~~~pseudocode
x ← 0b1011
y ← 0b0110

and_result ← x AND y
or_result ← x OR y
xor_result ← x XOR y
~~~

The prefix `0b` allows us to write an integer directly in binary notation. Both C++17 and Python support this notation.

<!-- dsa-anchor: bitwise-versus-logical-operations -->

Bitwise operations produce integer bit patterns. Logical operations instead interpret their operands according to their truth values.

| Operation | C++ | Python |
| --- | --- | --- |
| Bitwise AND | `&` | `&` |
| Logical AND | `&&` | `and` |
| Bitwise OR | `\|` | `\|` |
| Logical OR | `\|\|` | `or` |
| Bitwise NOT | `~` | `~` |
| Logical NOT | `!` | `not` |

For example, the bitwise AND of `0100` and `0010` is zero because they have no set bits in common. However, both integers are nonzero, so their logical conjunction is true.

::: note
Python's `and` and `or` operators return one of their operands rather than necessarily returning a Boolean value. They should not be used as replacements for bitwise operations.
:::

These operations let us select and modify individual bits.

~~~context
{
  "title": "Boolean algebra and switching circuits",
  "image": "shannon",
  "caption": "Claude Shannon, who connected Boolean algebra with the design of switching circuits.",
  "paragraphs": [
    "Claude Shannon showed how Boolean algebra could describe networks of electrical switches and relays. Logical operations could therefore be designed and simplified mathematically instead of working through every possible physical arrangement of switches."
  ],
  "reference": {
    "label": "MIT archive: A symbolic analysis of relay and switching circuits",
    "url": "https://dspace.mit.edu/entities/publication/2dffdeb7-2862-4575-8a8e-b29fb59319e5"
  }
}
~~~

## C. Shifts and masks

<!-- dsa-anchor: left-shifts -->

<!-- dsa-anchor: shifts -->


A left shift moves every bit towards a higher bit position.

~~~tikz Shifting 1011 left by one position
\begin{tikzpicture}
  \foreach \i/\a/\b in {0/0/1,1/1/0,2/0/1,3/1/1,4/1/0}{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-1.6) {\b};
  }

  \foreach \i in {1,2,3,4}{
    \draw[dsa edge,->] (\i,-.45)--({\i-1},-1.15);
  }

  \node[dsa index] at (4,-2.25) {New zero};
\end{tikzpicture}
~~~

Every bit moves from a place value of $2^i$ to $2^{i+1}$.

Since

$$
2^{i+1}=2\times2^i,
$$

the numerical value doubles, provided no significant bits are lost.

Shifting left by $k$ positions therefore gives

$$
x\ll k=x\times2^k.
$$

<!-- dsa-anchor: right-shifts -->

A right shift moves bits towards lower bit positions.

~~~tikz Shifting 1011 right by one position
\begin{tikzpicture}
  \foreach \i/\a/\b in {0/1/0,1/0/1,2/1/0,3/1/1}{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-1.6) {\b};
  }

  \foreach \i in {0,1,2}{
    \draw[dsa edge,->] (\i,-.45)--({\i+1},-1.15);
  }

  \node[dsa index] at (0,-2.25) {New zero};
  \node[dsa index,right] at (3.5,0) {Discarded};
\end{tikzpicture}
~~~

The lowest bit is discarded. For a nonnegative integer, shifting right by $k$ positions is equivalent to integer division by $2^k$.

$$
x\gg k=\left\lfloor\frac{x}{2^k}\right\rfloor.
$$

| Expression | Binary result | Decimal result |
| --- | --- | ---: |
| `11 << 1` | `10110` | 22 |
| `11 << 2` | `101100` | 44 |
| `11 >> 1` | `0101` | 5 |
| `11 >> 2` | `0010` | 2 |

For fixed-width unsigned integers, bits shifted beyond the available width are discarded. In C++, shift counts must be nonnegative and smaller than the width of the promoted left operand. We use unsigned operands and valid shift counts throughout this lesson.

<!-- dsa-anchor: creating-a-mask -->

### Mask operations

::: definition Bit mask
A bit mask is a bit pattern used to select or modify particular positions in another bit pattern.
:::

We work with bit 2 of an integer. We need a pattern containing a one at bit 2 and zeroes everywhere else.

~~~tikz Creating a mask for bit 2
\begin{tikzpicture}
  \foreach \i/\a/\b in {0/0/0,1/0/1,2/0/0,3/1/0}{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-1.5) {\b};
  }

  \draw[dsa edge,->] (3,-.45)--(1,-1.05);

  \node[anchor=east,font=\small] at (-.6,0) {1};
  \node[anchor=east,font=\small] at (-.6,-1.5) {Mask};

  \node[dsa index] at (1,-2.2) {Bit 2};
\end{tikzpicture}
~~~

Starting with the integer 1, we shift its only set bit to the required position.

$$
mask=1\ll i.
$$

For bit 2, this produces `0100`.

<!-- dsa-anchor: testing-a-bit -->

AND produces one only when both input bits are one.

For any bit $b$,

$$
b\operatorname{AND}0=0,
$$

and

$$
b\operatorname{AND}1=b.
$$

Combining a value with a mask using AND therefore removes every bit except the selected bit.

~~~tikz Testing bit 2 of 1011
\begin{tikzpicture}
  \foreach \i/\a/\b/\c in {0/1/0/0,1/0/1/0,2/1/0/0,3/1/0/0}{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-.8) {\b};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\i,-1.9) {\c};
  }

  \node[anchor=east,font=\small] at (-.6,0) {Value};
  \node[anchor=east,font=\small] at (-.6,-.8) {Mask};
  \node[anchor=east,font=\small] at (-.6,-1.9) {AND};

  \draw[dsa edge] (-.45,-1.35)--(3.45,-1.35);
\end{tikzpicture}
~~~

The result is zero, so bit 2 is not set. In code, we test whether the result is nonzero.

~~~pseudocode
x ← 0b1011
mask ← 1 << 2

is_set ← (x AND mask) ≠ 0
~~~

<!-- dsa-anchor: setting-a-bit -->

OR preserves a bit when combined with zero and sets it when combined with one.

$$
b\operatorname{OR}0=b.
$$

$$
b\operatorname{OR}1=1.
$$

We can therefore set one bit without changing the remaining bits.

~~~tikz Setting bit 2 using OR
\begin{tikzpicture}
  \foreach \i/\a/\b/\c in {0/1/0/1,1/0/1/1,2/1/0/1,3/1/0/1}{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-.8) {\b};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\i,-1.9) {\c};
  }

  \node[anchor=east,font=\small] at (-.6,0) {Value};
  \node[anchor=east,font=\small] at (-.6,-.8) {Mask};
  \node[anchor=east,font=\small] at (-.6,-1.9) {OR};

  \draw[dsa edge] (-.45,-1.35)--(3.45,-1.35);
\end{tikzpicture}
~~~

The expression is `x | mask`.

<!-- dsa-anchor: clearing-a-bit -->

To clear a bit, we want to preserve every other position. We complement the mask so that the selected position contains zero and every other position contains one.

For example, the four-bit mask for bit 1 is `0010`. Its complement is `1101`.

~~~tikz Clearing bit 1 using AND with a complemented mask
\begin{tikzpicture}
  \foreach \i/\a/\b/\c in {0/1/1/1,1/0/1/0,2/1/0/0,3/1/1/1}{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-.8) {\b};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\i,-1.9) {\c};
  }

  \node[anchor=east,font=\small] at (-.6,0) {Value};
  \node[anchor=east,font=\small] at (-.6,-.8) {NOT mask};
  \node[anchor=east,font=\small] at (-.6,-1.9) {AND};

  \draw[dsa edge] (-.45,-1.35)--(3.45,-1.35);
\end{tikzpicture}
~~~

The expression is `x & ~mask`.

<!-- dsa-anchor: toggling-a-bit -->

XOR preserves a bit when combined with zero and reverses it when combined with one.

$$
b\operatorname{XOR}0=b.
$$

$$
b\operatorname{XOR}1=1-b.
$$

We can therefore toggle a selected bit using `x ^ mask`. Applying the same toggle twice restores the original value.

<!-- dsa-anchor: summary-of-mask-operations -->

Let `mask = 1 << i`.

| Operation | Expression |
| --- | --- |
| Test bit $i$ | `(x & mask) != 0` |
| Set bit $i$ | `x \| mask` |
| Clear bit $i$ | `x & ~mask` |
| Toggle bit $i$ | `x ^ mask` |

Each operation follows directly from the Boolean truth table. For fixed-width machine integers, testing or modifying one bit takes constant time.

### Fixed-width complements in Python

Python does not restrict integers to a fixed number of bits.

Its complement operation satisfies

$$
\sim x=-x-1.
$$

To obtain a complement within a particular width, we can use another mask.

The expression

$$
(1\ll w)-1
$$

produces a pattern containing $w$ consecutive ones.

~~~pseudocode
width ← 4
mask ← (1 << width) - 1

x ← 0b1011
complement ← (NOT x) AND mask
~~~

The final AND discards all bits outside the selected width.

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

XOR has several useful mathematical properties.

For any integers $x$, $y$ and $z$,

| Property | Expression |
| --- | --- |
| Identity | $x\oplus0=x$ |
| Self-cancellation | $x\oplus x=0$ |
| Commutativity | $x\oplus y=y\oplus x$ |
| Associativity | $(x\oplus y)\oplus z=x\oplus(y\oplus z)$ |

Here $\oplus$ denotes bitwise XOR. The self-cancellation property follows directly from the truth table. Every bit agrees with itself, so XORing a value with itself produces zero at every position.

~~~tikz XORing an integer with itself
\begin{tikzpicture}
  \foreach \i/\a in {0/0,1/1,2/1,3/0}{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-.8) {\a};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\i,-1.9) {0};
  }

  \node[anchor=east] at (-.6,0) {$x$};
  \node[anchor=east] at (-.6,-.8) {$x$};
  \node[anchor=east,font=\small] at (-.6,-1.9) {XOR};

  \draw[dsa edge] (-.45,-1.35)--(3.45,-1.35);
\end{tikzpicture}
~~~

Because XOR is associative and commutative, we can regroup equal values regardless of their original positions.

<!-- dsa-anchor: finding-an-unpaired-value -->

::: example Single Number

Every element of an array appears exactly twice except one, which appears once. Find the unpaired value using linear time and constant auxiliary space.

~~~array
{"values":[6,4,6]}
~~~

Solution

One approach would be to count the occurrences of each value using a hash map. However, the problem guarantees that all values except one occur in pairs. We can use this information to avoid storing the occurrence counts.

XORing every value gives

$$
6\oplus4\oplus6.
$$

Using commutativity and associativity, we can regroup the equal values.

$$
(6\oplus6)\oplus4.
$$

The pair cancels, leaving

$$
0\oplus4=4.
$$

The same argument applies to any number of pairs.

~~~pseudocode
FUNCTION single_number(A)
    answer ← 0

    FOR EACH x IN A
        answer ← answer XOR x

    RETURN answer
~~~

| Value processed | Accumulated XOR |
| --- | --- |
| Initial value | `000` |
| `110` (6) | `110` |
| `100` (4) | `010` |
| `110` (6) | `100` |

The final result is `100`, which represents 4. Every element is processed once, and we maintain only one accumulated value. For fixed-width integers, the time complexity is $\Theta(n)$ and the auxiliary space complexity is $O(1)$.
:::

<!-- dsa-anchor: when-cancellation-works -->

The algorithm depends on the occurrence condition. More generally, values occurring an even number of times cancel completely. Values occurring an odd number of times contribute one copy to the final XOR.

If several distinct values occur an odd number of times, the result is their combined XOR. It does not identify those values individually. This is an example of using a mathematical property of an operation together with a guarantee about the input to design an algorithm.currences is essential: if several values occur an odd number of times, the result is their combined XOR rather than a list of them.

## E. Counting set bits and powers of two

::: definition Set bit
A set bit is a bit whose value is one.
:::

The number of set bits in an integer is also called its population count or Hamming weight.

For example, the binary representation of 12 is `1100`, which contains two set bits.

<!-- dsa-anchor: examining-every-bit -->

<!-- dsa-anchor: counting-set-bits -->


We can count set bits by repeatedly examining the lowest bit and shifting the integer right. The mask `1` selects bit zero.

~~~pseudocode
FUNCTION count_bits(x)
    count ← 0

    WHILE x ≠ 0
        IF (x AND 1) ≠ 0
            count ← count + 1

        x ← x >> 1

    RETURN count
~~~

For the value 12, the algorithm processes the following patterns.

| Current value | Lowest bit | Count after examination |
| --- | ---: | ---: |
| `1100` | 0 | 0 |
| `0110` | 0 | 0 |
| `0011` | 1 | 1 |
| `0001` | 1 | 2 |

The algorithm performs at most $w$ iterations for a $w$-bit integer. However, we can avoid examining zero bits individually.

<!-- dsa-anchor: subtracting-one -->

In the binary number `101100`, the lowest set bit is followed by two zeroes. When we subtract one, binary borrowing changes that lowest set bit to zero and changes the trailing zeroes to ones.

~~~tikz How subtracting one changes the lowest set bit
\begin{tikzpicture}
  \foreach \i/\a/\b in {
    0/1/1,
    1/0/0,
    2/1/1,
    3/1/0,
    4/0/1,
    5/0/1
  }{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-1.2) {\b};
  }

  \node[anchor=east] at (-.6,0) {$x$};
  \node[anchor=east] at (-.6,-1.2) {$x-1$};

  \draw[dsa edge,dashed] (2.5,.5)--(2.5,-1.7);

  \node[dsa index] at (1,-2) {Unchanged};
  \node[dsa index] at (4,-2) {Changed};

  \node[dsa index,above] at (3,.45) {Lowest set bit};
\end{tikzpicture}
~~~

All bits above the lowest set bit remain unchanged.

<!-- dsa-anchor: clearing-the-lowest-set-bit -->

Now combine the original value with the result of subtracting one.

~~~tikz Clearing the lowest set bit using AND
\begin{tikzpicture}
  \foreach \i/\a/\b/\c in {
    0/1/1/1,
    1/0/0/0,
    2/1/1/1,
    3/1/0/0,
    4/0/1/0,
    5/0/1/0
  }{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-.8) {\b};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\i,-1.9) {\c};
  }

  \node[anchor=east] at (-.6,0) {$x$};
  \node[anchor=east] at (-.6,-.8) {$x-1$};
  \node[anchor=east,font=\small] at (-.6,-1.9) {AND};

  \draw[dsa edge] (-.45,-1.35)--(5.45,-1.35);

  \node[dsa index] at (3,-2.6) {Cleared};
\end{tikzpicture}
~~~

The higher bits are preserved because they are identical in both values. The lowest set bit becomes zero because it is zero in $x-1$. The trailing bits remain zero because they were already zero in $x$.

Therefore, for any positive integer $x$,

$$
x\operatorname{AND}(x-1)
$$

clears exactly its lowest set bit.

<!-- dsa-anchor: counting-only-the-set-bits -->

Instead of shifting through every position, we can repeatedly clear one set bit.

~~~pseudocode
FUNCTION count_bits(x)
    count ← 0

    WHILE x ≠ 0
        x ← x AND (x-1)
        count ← count + 1

    RETURN count
~~~

::: example Counting set bits

Count the set bits in `101100`.

| Current value | Subtract one | Result after AND |
| --- | --- | --- |
| `101100` | `101011` | `101000` |
| `101000` | `100111` | `100000` |
| `100000` | `011111` | `000000` |

The loop performs three iterations. The original integer therefore contains three set bits.
:::

This method is commonly known as Brian Kernighan's bit-counting algorithm. If the integer contains $k$ set bits, the loop performs exactly $k$ iterations.

| Method | Number of iterations |
| --- | --- |
| Examine bits using shifts | Bit length of the integer |
| Repeatedly clear the lowest set bit | Number of set bits |

For a $w$-bit integer, both algorithms perform at most $w$ iterations. The second algorithm performs less work when relatively few bits are set.

<!-- dsa-anchor: recognising-powers-of-two -->


Compare the binary representations of positive powers of two.

| Decimal | Binary |
| ---: | --- |
| 1 | `00001` |
| 2 | `00010` |
| 4 | `00100` |
| 8 | `01000` |
| 16 | `10000` |

Every positive power of two contains exactly one set bit. Clearing that bit must therefore produce zero.

Conversely, if clearing one set bit produces zero, the original positive integer contained exactly one set bit and was a power of two. This gives the following test.

~~~pseudocode
FUNCTION is_power_of_two(x)
    RETURN x > 0 AND (x AND (x-1)) = 0
~~~

The positivity condition is necessary because zero is not a power of two.


For fixed-width integers, this test requires only a constant number of operations.

::: note
When counting iterations, we can treat the bit width $w$ as a variable. When working with a fixed-width machine integer, such as a 32-bit unsigned integer, $w$ is a constant. Python integers can grow beyond a machine word, so operations on sufficiently large integers do not necessarily take constant time.
:::

## F. Bitsets and subsets

<!-- dsa-anchor: representing-a-set-using-bits -->

### Representing and combining sets

Suppose we have a fixed collection of possible elements.

$$
U=\{A,B,C,D\}.
$$

We assign each element a bit position.

| Element | Bit index |
| --- | ---: |
| $A$ | 0 |
| $B$ | 1 |
| $C$ | 2 |
| $D$ | 3 |

A subset can then be represented by setting the bits corresponding to its members.

~~~tikz Representing the set containing A and C
\begin{tikzpicture}
  \foreach \i/\a/\b in {0/D/0,1/C/1,2/B/0,3/A/1}{
    \node[font=\small] at (\i,.8) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\b};
  }

  \node[dsa index] at (0,-.7) {3};
  \node[dsa index] at (1,-.7) {2};
  \node[dsa index] at (2,-.7) {1};
  \node[dsa index] at (3,-.7) {0};
\end{tikzpicture}
~~~

The mask `0101` represents the set $\{A,C\}$. This representation is called a bitset. Each bit independently records whether its corresponding element belongs to the set.

<!-- dsa-anchor: set-operations -->

Consider two sets.

$$
X=\{A,C\}
$$

$$
Y=\{B,C\}
$$

Their bitset representations are `0101` and `0110`.

~~~tikz Set operations using bitwise operations
\begin{tikzpicture}
  \foreach \i/\a/\b/\c/\d/\e in {
    0/0/0/0/0/0,
    1/1/1/1/1/0,
    2/0/1/0/1/1,
    3/1/0/0/1/1
  }{
    \node[dsa cell,minimum width=.8cm] at (\i,0) {\a};
    \node[dsa cell,minimum width=.8cm] at (\i,-.8) {\b};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\i,-2) {\c};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\i,-3) {\d};
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (\i,-4) {\e};
  }

  \node[anchor=east] at (-.6,0) {$X$};
  \node[anchor=east] at (-.6,-.8) {$Y$};

  \draw[dsa edge] (-.45,-1.4)--(3.45,-1.4);

  \node[anchor=east,font=\small] at (-.6,-2) {Intersection};
  \node[anchor=east,font=\small] at (-.6,-3) {Union};
  \node[anchor=east,font=\small] at (-.6,-4) {Symmetric difference};
\end{tikzpicture}
~~~

AND selects elements belonging to both sets. OR selects elements belonging to either set. XOR selects elements belonging to exactly one set.

| Set operation | Bitwise expression |
| --- | --- |
| Intersection | `x & y` |
| Union | `x \| y` |
| Symmetric difference | `x ^ y` |
| Difference $X\setminus Y$ | `x & ~y` |
| Membership of element $i$ | `(x & (1 << i)) != 0` |
| Cardinality | `count_bits(x)` |
| Is $X$ a subset of $Y$? | `(x & y) == x` |

When the entire set fits within one machine word, these operations require only a constant number of machine-word operations, apart from the explicit bit-counting loop.

### Enumerating subsets

As shown in Section A, $n$ bits have $2^n$ possible patterns. Each pattern can represent one subset of a collection containing $n$ elements. For the collection $\{A,B,C\}$, there are eight possible subsets.

| Mask | Binary | Subset |
| ---: | --- | --- |
| 0 | `000` | $\emptyset$ |
| 1 | `001` | $\{A\}$ |
| 2 | `010` | $\{B\}$ |
| 3 | `011` | $\{A,B\}$ |
| 4 | `100` | $\{C\}$ |
| 5 | `101` | $\{A,C\}$ |
| 6 | `110` | $\{B,C\}$ |
| 7 | `111` | $\{A,B,C\}$ |

Every possible subset corresponds to exactly one mask. We can therefore enumerate all subsets simply by counting from zero to $2^n-1$.

<!-- dsa-anchor: why-every-subset-appears -->

For each element, there are two independent choices. We either include it or exclude it.

~~~tikz The include-or-exclude choices for three elements
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {$\epsilon$};

  \node[dsa node] (a0) at (-3,-1.3) {0};
  \node[dsa node] (a1) at (3,-1.3) {1};

  \node[dsa node] (b00) at (-4.5,-2.6) {00};
  \node[dsa node] (b01) at (-1.5,-2.6) {01};
  \node[dsa node] (b10) at (1.5,-2.6) {10};
  \node[dsa node] (b11) at (4.5,-2.6) {11};

  \foreach \i/\lab in {0/000,1/001,2/010,3/011,4/100,5/101,6/110,7/111}{
    \node[dsa cell,minimum width=.9cm]
      (c\i) at ({1.5*\i-5.25},-3.9) {\lab};
  }

    \foreach \x/\y in {r/a0,r/a1,
        a0/b00,a0/b01,a1/b10,a1/b11,
        b00/c0,b00/c1,b01/c2,b01/c3,
        b10/c4,b10/c5,b11/c6,b11/c7}{
        \draw[dsa edge] (\x)--(\y);
    }
\end{tikzpicture}
~~~

Each complete sequence of choices corresponds to one binary pattern. Enumerating binary masks visits the same possibilities without explicitly constructing the decision tree.

<!-- dsa-anchor: the-enumeration-algorithm -->

~~~pseudocode
PROCEDURE enumerate_subsets(A)
    n ← LENGTH(A)

    FOR mask FROM 0 TO 2^n - 1
        subset ← empty list

        FOR i FROM 0 TO n - 1
            IF (mask AND (1 << i)) ≠ 0
                APPEND A[i] TO subset

        VISIT subset
~~~

The outer loop selects a particular subset. The inner loop determines which elements belong to it.

<!-- dsa-anchor: counting-the-work -->

<!-- dsa-anchor: complexity -->


The outer loop performs $2^n$ iterations. For each mask, the inner loop examines $n$ bit positions.

The total time for constructing every subset explicitly is therefore

$$
\Theta(n2^n).
$$

If we only enumerate the masks themselves, without constructing lists of their elements, the cost is $\Theta(2^n)$ under the fixed-word operation model. The difference is the work required to decode each mask into its corresponding subset.

<!-- dsa-anchor: space-requirements -->

If we process one subset at a time, we only need storage for the current subset and mask. The auxiliary space is $O(n)$. If we store all the generated subsets, the output requires $\Theta(n2^n)$ space for positive $n$. Each of the $n$ elements belongs to exactly half of the possible subsets.

The total number of stored element occurrences is therefore

$$
n2^{n-1}.
$$

This is proportional to $n2^n$.

<!-- dsa-anchor: recognising-the-exponential-cost -->

| Number of elements | Number of subsets |
| ---: | ---: |
| 5 | 32 |
| 10 | 1,024 |
| 15 | 32,768 |
| 20 | 1,048,576 |
| 30 | 1,073,741,824 |

Bit masks provide a compact representation of individual subsets. They do not reduce the number of possible subsets. Enumeration is therefore practical only when the number of elements is sufficiently small. We will encounter this representation again in [Backtracking and heuristic search](/DSA-Guide/Backtracking-and-Search/), where we explore possible choices, and in dynamic programming, where a mask can represent a state describing which elements have already been selected.

## G. Implementations

The following functions collect the techniques developed throughout this lesson.

| Function | Purpose |
| --- | --- |
| `test_bit` | Determine whether a bit is set |
| `set_bit` | Set a selected bit |
| `clear_bit` | Clear a selected bit |
| `toggle_bit` | Reverse a selected bit |
| `count_bits_shift` | Count set bits by examining each position |
| `count_bits` | Count set bits by repeatedly clearing the lowest set bit |
| `is_power_of_two` | Recognise positive powers of two |
| `single_number` | Recover an unpaired value using XOR |
| `subsets` | Enumerate subsets using bit masks |

The C++ implementation uses 32-bit unsigned integers. Bit indices must be between 0 and 31 inclusive. Subset enumeration is intended only for small collections.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

using U = uint32_t;

bool test_bit(U x, int i) {
    return (x & (U(1) << i)) != 0;
}

U set_bit(U x, int i) {
    return x | (U(1) << i);
}

U clear_bit(U x, int i) {
    return x & ~(U(1) << i);
}

U toggle_bit(U x, int i) {
    return x ^ (U(1) << i);
}

int count_bits_shift(U x) {
    int count = 0;

    while (x != 0) {
        if ((x & U(1)) != 0) {
            count++;
        }

        x >>= 1;
    }

    return count;
}

int count_bits(U x) {
    int count = 0;

    while (x != 0) {
        x &= x - 1;
        count++;
    }

    return count;
}

bool is_power_of_two(U x) {
    return x != 0 && (x & (x - 1)) == 0;
}

U single_number(const vector<U>& a) {
    U answer = 0;

    for (U x : a) {
        answer ^= x;
    }

    return answer;
}

vector<vector<int>> subsets(const vector<int>& a) {
    if (a.size() > 20) {
        throw invalid_argument("Too many elements");
    }

    int n = static_cast<int>(a.size());

    vector<vector<int>> result;

    for (U mask = 0; mask < (U(1) << n); mask++) {
        vector<int> chosen;

        for (int i = 0; i < n; i++) {
            if (test_bit(mask, i)) {
                chosen.push_back(a[i]);
            }
        }

        result.push_back(chosen);
    }

    return result;
}
~~~

~~~cpp-test
int main() {
    U x = 0b1011;

    assert(test_bit(x, 1));
    assert(!test_bit(x, 2));

    assert(set_bit(x, 2) == 0b1111);
    assert(clear_bit(x, 1) == 0b1001);
    assert(toggle_bit(x, 2) == 0b1111);
    assert(toggle_bit(toggle_bit(x, 2), 2) == x);

    U highest = U(1) << 31;

    assert(test_bit(highest, 31));
    assert(clear_bit(highest, 31) == 0);
    assert(set_bit(0, 31) == highest);

    assert(count_bits(0) == 0);
    assert(count_bits(12) == 2);
    assert(count_bits(0b101100) == 3);
    assert(count_bits(numeric_limits<U>::max()) == 32);

    for (U value = 0; value < 1000; value++) {
        assert(count_bits(value) == count_bits_shift(value));
    }

    assert(is_power_of_two(1));
    assert(is_power_of_two(8));
    assert(is_power_of_two(highest));
    assert(!is_power_of_two(0));
    assert(!is_power_of_two(12));

    assert(single_number({6, 4, 6}) == 4);
    assert(single_number({3, 7, 3, 5, 7}) == 5);
    assert(single_number({0}) == 0);

    vector<vector<int>> expected{
        {},
        {10},
        {20},
        {10, 20},
        {30},
        {10, 30},
        {20, 30},
        {10, 20, 30}
    };

    assert(subsets({10, 20, 30}) == expected);
    assert(subsets({}).size() == 1);
    assert(subsets({})[0].empty());
}
~~~

The expression `U(1) << i` uses an unsigned value when constructing the mask. This is particularly important when working with the highest bit of a fixed-width integer. The subset enumeration function uses a small input limit to avoid attempting to construct an excessively large result.

### Python

~~~python
def test_bit(x, i):
    return (x & (1 << i)) != 0


def set_bit(x, i):
    return x | (1 << i)


def clear_bit(x, i):
    return x & ~(1 << i)


def toggle_bit(x, i):
    return x ^ (1 << i)


def complement(x, width):
    mask = (1 << width) - 1
    return (~x) & mask


def count_bits_shift(x):
    if x < 0:
        raise ValueError("Expected a nonnegative integer")

    count = 0

    while x != 0:
        if (x & 1) != 0:
            count += 1

        x >>= 1

    return count


def count_bits(x):
    if x < 0:
        raise ValueError("Expected a nonnegative integer")

    count = 0

    while x != 0:
        x &= x - 1
        count += 1

    return count


def is_power_of_two(x):
    return x > 0 and (x & (x - 1)) == 0


def single_number(a):
    answer = 0

    for x in a:
        answer ^= x

    return answer


def subsets(a):
    n = len(a)

    if n > 20:
        raise ValueError("Too many elements")

    result = []

    for mask in range(1 << n):
        chosen = []

        for i in range(n):
            if test_bit(mask, i):
                chosen.append(a[i])

        result.append(chosen)

    return result
~~~

~~~python-test
x = 0b1011

assert test_bit(x, 1)
assert not test_bit(x, 2)

assert set_bit(x, 2) == 0b1111
assert clear_bit(x, 1) == 0b1001
assert toggle_bit(x, 2) == 0b1111
assert toggle_bit(toggle_bit(x, 2), 2) == x

highest = 1 << 31

assert test_bit(highest, 31)
assert clear_bit(highest, 31) == 0
assert set_bit(0, 31) == highest

assert complement(0b1011, 4) == 0b0100
assert complement(0, 32) == (1 << 32) - 1

assert count_bits(0) == 0
assert count_bits(12) == 2
assert count_bits(0b101100) == 3
assert count_bits(complement(0, 32)) == 32

for value in range(1000):
    assert count_bits(value) == count_bits_shift(value)

assert is_power_of_two(1)
assert is_power_of_two(8)
assert is_power_of_two(highest)
assert not is_power_of_two(0)
assert not is_power_of_two(12)
assert not is_power_of_two(-8)

assert single_number([6, 4, 6]) == 4
assert single_number([3, 7, 3, 5, 7]) == 5
assert single_number([0]) == 0

assert subsets([10, 20, 30]) == [
    [],
    [10],
    [20],
    [10, 20],
    [30],
    [10, 30],
    [20, 30],
    [10, 20, 30]
]

assert subsets([]) == [[]]
~~~

The bit-counting functions require nonnegative integers. This restriction matters in Python because right-shifting a negative integer does not necessarily cause it to reach zero.

### Standard library support

Programming languages also provide built-in operations for common bit-manipulation tasks.

| Operation | C++ | Python |
| --- | --- | --- |
| Count set bits | `std::popcount` (C++20) | `int.bit_count()` |
| Determine bit length | `std::bit_width` (C++20) | `int.bit_length()` |
| Test for a power of two | `std::has_single_bit` (C++20) | Mask expression |
| Fixed-size bitset | `std::bitset<N>` | Integer mask |

For example, in Python, `x = 0b101100` gives `x.bit_count() = 3` and `x.bit_length() = 6`.

Continue to [Bit manipulation worked problems](/DSA-Guide/Bit-Manipulation/Applications/).
