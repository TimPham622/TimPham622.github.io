---
title: Understanding hash tables
order: 10
description: Derive key-value lookup, direct addressing, hashing and the basic map and set operations.
---

Hash tables turn keys into positions where we can look for entries.

## A. Looking up information

A lookup retrieves information associated with a key.

Consider the school register introduced at the beginning of this chapter.

| Student ID | Locker |
| --- | --- |
| 12 | 31 |
| 19 | 42 |
| 26 | 17 |

The student ID is the key and the locker number is the associated value. Each key identifies an entry, although different keys may have the same value.

If we store these records in an array, knowing the student ID does not tell us its index. We can use the linear search algorithm introduced earlier to find the corresponding record.

~~~pseudocode
FUNCTION lookup(records, key)
    FOR EACH (id, locker) IN records
        IF id = key
            RETURN locker
    RETURN NOT_FOUND
~~~

The worst-case time is $\Theta(n)$, just as with linear search in an ordinary array.

~~~context
{
  "title": "Browser DNS cache",
  "paragraphs": [
    "When you enter a website address, the browser needs the network address of the server. A DNS lookup obtains this address. Firefox keeps previously obtained results in a cache so it can reuse them until they expire.",
    "Firefox's host resolver uses a hash table to associate lookup keys with stored host records. The hostname is part of the key, and the record contains information needed to connect. A lookup does not require reading every cached website name."
  ],
  "image": "firefox-dns",
  "caption": "Firefox 89's DNS information page, showing cached website names, network addresses and remaining lifetimes.",
  "reference": {
    "label": "Firefox source: host resolver",
    "url": "https://github.com/mozilla/gecko-dev/blob/master/netwerk/dns/nsHostResolver.h"
  }
}
~~~

## B. Maps and sets

A map associates keys with values; a set records membership. An abstract data type describes what operations are available, independently of how they are implemented. Maps and sets are also abstract data types. Instead of selecting entries according to their position or arrival order, we identify entries by key.

::: definition Map
A map associates each distinct key with one value. It resembles a mathematical function defined over a collection of stored keys.
:::

::: definition Set
A set stores distinct keys and supports membership testing. As with mathematical sets, adding an element that is already present does not increase its size.
:::

The school register is an example of a map: each student ID has an associated locker number. If we only wanted to record which students had submitted a form, a set of student IDs would be sufficient. A hash table is one possible implementation of either ADT.

<!-- dsa-anchor: a-simple-api -->

Here is the interface we will use throughout the chapter. The notation is independent of any language.

An API is a list of operations that a program makes available to other code. Here, `PUT` means "store this value under this key", and `GET` means "give me the value for this key". These names are pseudocode; the real library names are introduced in the implementation lesson.

| Map operation | Meaning |
| --- | --- |
| `CREATE()` | Make an empty map |
| `PUT(key, value)` | Insert a new key or replace its value |
| `GET(key)` | Retrieve the associated value, or `NOT_FOUND` |
| `CONTAINS(key)` | Test whether the key exists |
| `REMOVE(key)` | Remove the entry; return whether it was present |
| `SIZE()` | Return the number of distinct keys |
| `ITERATE()` | Visit each key-value association once |

| Set operation | Meaning |
| --- | --- |
| `CREATE()` | Make an empty set |
| `ADD(key)` | Store the key if absent |
| `CONTAINS(key)` | Test membership |
| `REMOVE(key)` | Remove the key if present |
| `SIZE()` | Count distinct keys |
| `ITERATE()` | Visit the keys |

We use `NOT_FOUND` as a special result distinct from any valid value. An implementation may use an optional value, a missing-key error or a caller-supplied default instead. Do not confuse an absent entry with an entry containing zero.

::: example Locker map
Start with an empty map. Execute these operations in order.

~~~pseudocode
lockers ← CREATE()
lockers.PUT(12, 31)
lockers.PUT(19, 42)
lockers.PUT(12, 50)
lockers.GET(12)
lockers.CONTAINS(26)
lockers.REMOVE(19)
~~~

Solution

| Operation | Resulting associations or returned value |
| --- | --- |
| `PUT(12, 31)` | 12 maps to 31 |
| `PUT(19, 42)` | 12 maps to 31; 19 maps to 42 |
| `PUT(12, 50)` | 12 maps to 50; 19 maps to 42 |
| `GET(12)` | 50 |
| `CONTAINS(26)` | `false` |
| `REMOVE(19)` | `true`; only 12 maps to 50 |

The final size is 1. Updating key 12 did not create a second entry.
:::

## C. Direct addressing

Direct addressing uses the key itself as an array index.

Imagine a different school where student IDs are consecutive integers from 0 to 7. We could create eight array cells, one for each possible ID. The ID itself is the index.

~~~tikz Direct addressing uses a student ID as the array index; a dash denotes an unused cell.
\begin{tikzpicture}
  \foreach \i/\v in {0/-,1/-,2/31,3/-,4/42,5/-,6/17,7/-}{
    \node[dsa cell,minimum width=1cm] at (\i,0) {\v};
    \node[dsa index] at (\i,.65) {\i};
  }
  \draw[dsa arrow] (4,1.6) node[above] {ID 4} -- (4,.94);
  \node[below,font=\small] at (3.5,-.6) {Array of possible IDs};
\end{tikzpicture}
~~~

Reading one indexed cell takes constant time. Inserting or removing a value also changes just one cell.

For ID 4, read cell 4 and return 42. There is no need to compare the ID with the keys in cells 0, 1, 2 or 3. To change the locker for ID 4, replace the contents of cell 4. If ID 3 has no locker, its cell needs a special marker for an unused position. This approach is called direct addressing: the key itself gives the address (array index) of the value.

But suppose IDs can be any integer from 0 to 999,999, even if the school has only a small number of students. We would need a million positions regardless of how many are used.

Let $U$ be the number of possible keys and $n$ be the number of keys actually stored. Direct addressing uses $\Theta(U)$ space, not $\Theta(n)$. For the school with a million possible IDs, the same million cells are needed whether 10 students or 1,000 students attend. Most cells would be empty. This is wasteful when $n$ is much smaller than $U$. It also does not directly accommodate arbitrary strings such as student names.

Direct addressing gives us constant-time access, but its storage requirement depends on the number of possible keys rather than the number we actually store.

## D. Compressing keys into indices

Instead of reserving a position for every possible key, we choose an array of capacity $m$ and calculate an index from each key. The calculated index must lie between $0$ and $m-1$. For integer keys, a simple way to obtain such an index is to use the remainder after division by $m$:

$$
h_m(k)=k\bmod m.
$$

This can be thought about with a twelve-hour clock, where adding twelve hours returns us to the same position. Similarly, keys that differ by a multiple of $m$ produce the same remainder when divided by $m$.

~~~tikz Remainders map a large key space onto a small range of indices
\begin{tikzpicture}
\foreach \i/\v in {0/2,1/7,2/12}{
    \node[dsa cell,minimum width=.8cm] (k\i) at (1.6*\i,1.4){\v};
    \draw[dsa arrow] (k\i)--(1.6,-.0);
}
\foreach \i in {0,...,4}{
    \node[dsa cell,minimum width=.65cm] at (.8*\i,-.4){\i};
}
\node[font=\small] at (1.6,-1.1) {Remainder modulo 5};
\end{tikzpicture}
~~~

For example, $10=7(1)+3$, so $10\bmod7=3$. The possible remainders are exactly the valid indices of an array of length 7. We use the nonnegative mathematical remainder, even for negative keys. Since $-1=7(-1)+6$, we have $-1\bmod7=6$. The implementation lesson explains how to obtain this remainder in both languages.

<!-- dsa-anchor: hash-codes-and-home-indices -->

A hash function transforms a key into a numeric hash code. The table then reduces that code to a valid array index. We can express these as two separate calculations:

$$
\begin{aligned}
H(k)&=\text{hash code of }k,\\
h_m(k)&=H(k)\bmod m.
\end{aligned}
$$

We call $h_m(k)$ the home index: the position where we begin looking for the key. For our simple integer example, we choose $H(k)=k$. This gives the combined calculation $h_m(k)=k\bmod m$. Separating the hash code from the home index is useful when the table changes capacity. The hash code can remain the same while the home index changes.

::: example Hash indices
Let $m=7$. Find the home indices for keys 12, 19 and 26.

Solution

$$
\begin{aligned}
12&=7(1)+5\\
19&=7(2)+5\\
26&=7(3)+5.
\end{aligned}
$$

All three keys have home index 5.

~~~tikz Three distinct keys map to the same home index
\begin{tikzpicture}
    \foreach \i in {0,...,6}{
        \node[dsa cell,minimum width=1cm] (b\i) at (\i,0) {};
        \node[dsa index] at (\i,-.65) {\i};
    }
    \node[dsa cell,minimum width=1cm] (a) at (2.5,2) {12};
    \node[dsa cell,minimum width=1cm] (b) at (4.3,2) {19};
    \node[dsa cell,minimum width=1cm] (c) at (6.1,2) {26};
    \draw[dsa arrow] (a)--(b5.north west);
    \draw[dsa arrow] (b)--(b5.north);
    \draw[dsa arrow] (c)--(b5.north east);
\end{tikzpicture}
~~~
:::

When distinct keys produce the same home index, we have a collision.

If the number of possible keys exceeds the number of available indices, some keys must share an index. This follows from the pigeonhole principle. A hash function must produce equal hash codes for equal keys under a fixed hashing configuration. Unequal keys may produce equal hash codes or share a home index. A useful hash function distributes keys across the table. Our simple modulo function may distribute some inputs poorly, as the example above demonstrates. A hash table must handle collisions correctly regardless of how well its hash function distributes keys.

## E. Hashing strings

Integer keys already have numeric representations. For strings, we need a way to combine character codes into a number.

Simply adding the character codes ignores their order. For example, CAT and ACT contain the same characters, so their codes have the same sum. We can account for order using place values. For example, decimal number 347 represents

$$
3\times10^2+4\times10+7.
$$

We can treat the character codes of a string in a similar way. For a string $s$ of length $L$, let $c_i$ be the code of its character at index $i$. Choose a base $b$ and define

$$
H(s)=c_0b^{L-1}+c_1b^{L-2}+\cdots+c_{L-1}.
$$

This is a polynomial hash. Earlier characters have different place values from later characters, so their order affects the calculation. We do not need to calculate each power separately. Just as we can construct a decimal number by multiplying the current number by 10 and adding the next digit, we can construct the hash by multiplying by $b$ and adding the next character code.

To calculate the home index, we can take the remainder at each step rather than construct the entire polynomial. Using base 31 gives:

~~~pseudocode
FUNCTION home_index(word, m)
    h ← 0
    FOR EACH character c IN word
        h ← (31 × h + CODE(c)) MOD m
    RETURN h
~~~

::: example Hashing CAT and ACT

Use ASCII character codes $A=65$, $C=67$ and $T=84$, with base 31 and table capacity 11.

Calculate the home indices of CAT and ACT.

Solution

| Character processed | CAT running remainder | ACT running remainder |
| --- | --- | --- |
| Initial value | 0 | 0 |
| First | 1 | 10 |
| Second | 8 | 3 |
| Third | 2 | 1 |

For CAT, the calculation is

$$
\begin{aligned}
h_1&=67\bmod11=1,\\
h_2&=(31\times1+65)\bmod11=8,\\
h_3&=(31\times8+84)\bmod11=2.
\end{aligned}
$$

For ACT, the calculation is

$$
\begin{aligned}
h_1&=65\bmod11=10,\\
h_2&=(31\times10+67)\bmod11=3,\\
h_3&=(31\times3+84)\bmod11=1.
\end{aligned}
$$

The two strings reach different home indices in this example. Changing the base or table capacity may cause them to collide.
:::

The base 31 is a choice for this teaching function. It does not guarantee a good distribution for every collection of strings. For a string of length $L$, this procedure processes every character once, taking $\Theta(L)$ time and $\Theta(1)$ auxiliary space. When we describe hash table operations as taking expected constant time, we usually assume fixed-size keys and constant-cost hashing and equality comparisons. For longer strings, these costs must be accounted for separately.

## F. From a key to a value

Unlike direct addressing, a home index does not uniquely identify a key. We therefore store the original key alongside its associated value. When looking up a key, we calculate its home index and then check the keys of the candidate entries.

~~~pseudocode
FUNCTION GET(key)
    i ← home_index(key, capacity)
    entry ← find_matching_entry(i, key)
    IF entry exists
        RETURN entry.value
    RETURN NOT_FOUND
~~~

Computing the home index tells us where to begin looking, but it does not tell us which entry belongs to the requested key. We still need a way to store and distinguish keys that produce the same index. In the [next lesson](/DSA-Guide/Hash-Tables/Collisions-and-Efficiency/), we will examine how collision resolution works and determine when hash table operations take expected constant time.
