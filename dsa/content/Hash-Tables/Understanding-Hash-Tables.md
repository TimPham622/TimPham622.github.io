---
title: Understanding hash tables
order: 10
description: Derive key-value lookup, direct addressing, hashing and the basic map and set operations.
---

Hash tables turn keys into positions where we can look for entries.

## A. Looking up information

A lookup retrieves information associated with a key.

A school stores the locker assigned to each student.

| Student ID | Locker |
| --- | --- |
| 12 | 31 |
| 19 | 42 |
| 26 | 17 |

The student ID is the key and the locker is the value. Keys identify entries; different keys may have the same value.

A key is the piece of information we already know. A value is the information we want to retrieve. If the input is student ID 19, the answer should be locker 42. If the input is 35, which is not in the list, the program should report that it did not find a record.

The term lookup simply means finding the value for a given key. It does not refer to a particular algorithm.

If we put the records one after another in an array, we can use the following procedure to find the locker.

~~~pseudocode
FUNCTION lookup(records, key)
    FOR EACH (id, locker) IN records
        IF id = key
            RETURN locker
    RETURN NOT_FOUND
~~~

If the ID isn't there, we'll end up inspecting all $n$ records. The worst-case time is $\Theta(n)$. Rather than scan the entire array, I'd like to use the key to work out where to begin looking.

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

A map associates keys with values; a set records membership.

We can borrow the idea of membership from mathematical sets. For a set, we only need to know whether an element is present, irrespective of how often it was written down. A map is closer to a function with a finite domain: each stored key has one associated value. Different keys can share a value, but each key identifies its own entry. That's how I'd decide between a set for membership and a map for lookup or frequency counting.

::: definition Map
A map associates each distinct key with one value. Adding an already present key updates its value rather than adding a second entry for that key.
:::

A set stores distinct keys without associated values. It answers questions such as whether a student has already submitted a form. Adding the same key twice does not increase the size.

Recall from [Stacks and Queues](/DSA-Guide/Stacks-and-Queues/) that an abstract data type (ADT) describes the operations and their behaviour, rather than the storage. Maps and sets are ADTs too. Unlike stacks and queues, they select entries by key rather than arrival order. A hash table is one way to implement a map or a set.

### A simple API

Here is the interface we will use throughout the chapter. The notation is independent of any language.

An API is a list of operations that a program makes available to other code. Here, PUT means "store this value under this key", and GET means "give me the value for this key". These names are pseudocode; the real library names are introduced in the implementation lesson.

| Map operation | Meaning |
| --- | --- |
| CREATE() | Make an empty map |
| PUT(key, value) | Insert a new key or replace its value |
| GET(key) | Retrieve the associated value, or `NOT_FOUND` |
| CONTAINS(key) | Test whether the key exists |
| REMOVE(key) | Remove the entry; return whether it was present |
| SIZE() | Return the number of distinct keys |
| ITERATE() | Visit each key-value association once |

| Set operation | Meaning |
| --- | --- |
| CREATE() | Make an empty set |
| ADD(key) | Store the key if absent |
| CONTAINS(key) | Test membership |
| REMOVE(key) | Remove the key if present |
| SIZE() | Count distinct keys |
| ITERATE() | Visit the keys |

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
| PUT(12, 31) | 12 maps to 31 |
| PUT(19, 42) | 12 maps to 31; 19 maps to 42 |
| PUT(12, 50) | 12 maps to 50; 19 maps to 42 |
| GET(12) | 50 |
| CONTAINS(26) | false |
| REMOVE(19) | true; only 12 maps to 50 |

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

For ID 4, read cell 4 and return 42. There is no need to compare the ID with the keys in cells 0, 1, 2 or 3. To change the locker for ID 4, replace the contents of cell 4. If ID 3 has no locker, its cell needs a special marker for an unused position.

This approach is called direct addressing: the key itself gives the address (array index) of the value.

But suppose IDs can be any integer from 0 to 999,999, even if the school has only a small number of students. We would need a million positions regardless of how many are used.

Let $U$ be the number of possible keys and $n$ be the number of keys actually stored. Direct addressing uses $\Theta(U)$ space, not $\Theta(n)$. For the school with a million possible IDs, the same million cells are needed whether 10 students or 1,000 students attend. Most cells would be empty. This is wasteful when $n$ is much smaller than $U$. It also does not directly accommodate arbitrary strings such as student names.

## D. Compressing keys into indices

A hash function helps map a key to a position in a finite table.

A clock illustrates the remainder operation. Adding twelve hours returns to the same numbered position on a twelve-hour clock. The hour number has not uniquely identified the original elapsed time, but it gives us a position in a fixed range. For a table with $m$ slots, taking the remainder after division by $m$ does the same thing. Keys separated by a multiple of $m$ share a slot.

~~~tikz Remainders map a long sequence of keys onto a small range of slots
\begin{tikzpicture}
\foreach \i/\v in {0/2,1/7,2/12}{
\node[dsa cell,minimum width=.8cm] (k\i) at (1.6*\i,1.4){\v};
\draw[dsa arrow] (k\i)--(1.6,-.0);
}
\foreach \i in {0,...,4}{\node[dsa cell,minimum width=.65cm] at (.8*\i,-.4){\i};}
\node[font=\small] at (1.6,-1.1) {Remainder modulo 5};
\end{tikzpicture}
~~~

Instead of reserving a slot for every possible key, we choose an array of $m$ positions (the capacity) and calculate a position from each key.

For integer keys, a simple teaching function is

$$
h(k)=k\bmod m.
$$

Here the modulo operation returns the nonnegative remainder in the interval from 0 to $m-1$.

The symbol mod means "the remainder after dividing". For example, $10=7(1)+3$, so $10\bmod7=3$. Dividing by 7 can only give remainders 0, 1, 2, 3, 4, 5 or 6. Those are exactly the valid indices for an array of length 7. This is why the modulo operation is useful here.

Even negative keys can be assigned a nonnegative remainder: $-1=7(-1)+6$, so the mathematical remainder is 6. The implementation lesson explains how to handle this consistently in both languages.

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

All three have home index 5.

~~~tikz Three distinct keys map to the same home index, 5, in an array of capacity seven.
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

We have compressed a large key universe into a small array. The price is that different keys can produce the same index. This is a collision.

A collision is not evidence that the hash function is broken. Whenever the number of possible keys exceeds the number of slots, some keys must share an index. A hash table must deal with this correctly.

Imagine eight different keys and only seven positions. Even if the first seven keys all map to different positions, the eighth has to share one. This is the pigeonhole principle. The hash function can reduce how often collisions happen for typical inputs, but it cannot promise a different position for every possible key when there are too few positions.

### What is a hash function?

A hash function transforms a key into a numeric hash code. A table then maps that code to a valid index, often with a remainder operation.

The hash code and the array index are not necessarily the same thing. A real library may compute a large integer from a string, then reduce that integer to an index for the current table size. In this lesson we sometimes call the combined calculation the home index: the first position we would like to use for the key. In the simple integer examples, we combine these steps into $h(k)=k\bmod m$.

For a fixed table configuration, equal keys must produce equal hash codes. Unequal keys may have equal codes. The actual key is retained so we can compare it when checking an entry.

A useful hash function spreads typical keys across the available positions. Modulo alone may distribute some data poorly: a sequence of keys that differ by multiples of $m$ maps to a single position.

## E. Hashing strings

String hashing combines character codes into a numeric hash.

Treat a string's character codes as coefficients of a polynomial, with powers of a chosen base as place values. Instead of separately constructing every power, evaluate from left to right: multiply the accumulated value by the base, then add the next character code. This is the same place-value reasoning as reading a decimal number. Taking remainders during each step keeps the running value manageable; the hash is a storage aid, not a unique representation of the string.

We can turn characters into numbers using their character codes. Simply adding the codes ignores order: CAT and ACT contain the same characters and therefore have the same sum.

A simple order-sensitive alternative repeatedly multiplies the accumulated value by a base before adding the next code.

~~~pseudocode
FUNCTION home_index(word, m)
    h ← 0
    FOR EACH character c IN word
        h ← (31 × h + CODE(c)) MOD m
    RETURN h
~~~

For a teaching example, use ASCII character codes $A = 65$, $C = 67$ and $T = 84$ with capacity 11. We reduce modulo 11 at each step to keep the intermediate values small.

::: example Hashing CAT and ACT
Using the recurrence above, calculate the indices of CAT and ACT.

Solution

| Character processed | CAT running remainder | ACT running remainder |
| --- | --- | --- |
| Initial value | 0 | 0 |
| First | 1 | 10 |
| Second | 8 | 3 |
| Third | 2 | 1 |

The words reach different indices in this example. They are not guaranteed to reach different indices in every table.

For CAT, the first step gives $67\bmod11=1$. The next step gives $(31\times1+65)\bmod11=96\bmod11=8$. The final step gives $(31\times8+84)\bmod11=332\bmod11=2$.

For ACT, the first step gives $65\bmod11=10$, then $(31\times10+67)\bmod11=377\bmod11=3$, and finally $(31\times3+84)\bmod11=177\bmod11=1$.

Multiplication makes the earlier characters affect the later result. The base 31 is simply a choice for this teaching function, not a guarantee of good hashing for all words.
:::

If a string has length $L$, reading its characters takes $\Theta(L)$ time in this model. Consequently, the usual expected constant-time claim for hash table operations assumes fixed-size keys or separately accounts for hashing and comparing longer keys.

~~~context
{"title":"Finding words without scanning a dictionary","paragraphs":["Imagine a spelling checker with a collection of accepted words. It needs to answer whether a typed word belongs to that collection, rather than list the words in alphabetical order.","A hash set is a natural way to represent that membership question. If the checker also stores a definition or a count beside each word, it can use a map instead. The data structure is chosen to suit the operation the program performs most often."]}
~~~

## F. From a key to a value

The conceptual lookup procedure consists of computing a home index, locating an entry with the same key among the candidates allowed by the collision strategy, and returning its value.

~~~pseudocode
FUNCTION GET(key)
    i ← home_index(key, capacity)
    entry ← find_matching_entry(i, key)
    IF entry exists
        RETURN entry.value
    RETURN NOT_FOUND
~~~

We have not yet defined how `find_matching_entry` works. That is the problem solved by the collision strategies in the [next lesson](/DSA-Guide/Hash-Tables/Collisions-and-Efficiency/).

Maps and sets can also store neighbours of named objects. See [Adjacency lists](/DSA-Guide/Representing-Connections/#d-adjacency-lists) for a later application.

## G. Array patterns with maps

A frequency map stores a count for each key that has appeared. In the [array sliding-window example](/DSA-Guide/Arrays/Advanced-Patterns/#b-variable-size-sliding-windows), 26 counters were enough for lowercase letters. If the alphabet is large, use a map instead: the character is the key and its current count is the value. Missing keys have count zero. The window still advances in linear time under the usual expected constant-time hash-table operations, but it can use up to $O(n)$ extra storage.

### Count subarrays with a target sum

The [prefix-pair method](/DSA-Guide/Arrays/Advanced-Patterns/#d-prefix-sums-and-unknown-endpoints) examines all earlier endpoints for each new right endpoint. We can replace that inner loop with one frequency lookup.

Let $P[r]$ be the sum of the first $r$ values. A range ending at $r$ has sum $k$ when $P[l]=P[r]-k$, where $l<r$. Store how many times each earlier prefix sum has occurred. Initially the map contains one occurrence of zero, representing the empty prefix.

For [1,-1,1] and target 1:

| Index of value | Current prefix | Frequency map before lookup | Needed prefix | New matches | Running answer |
| ---: | ---: | --- | ---: | ---: | ---: |
| 0 | 1 | {0: 1} | 0 | 1 | 1 |
| 1 | 0 | {0: 1, 1: 1} | -1 | 0 | 1 |
| 2 | 1 | {0: 2, 1: 1} | 0 | 2 | 3 |

At the final row, the two earlier zero prefixes correspond to left endpoints 0 and 2. They give two different subarrays ending at the last value. Count matches before inserting the current prefix; otherwise a target of zero would also count an empty subarray.

~~~pseudocode
freq ← map containing (0,1)
prefix ← 0
answer ← 0
FOR EACH x IN a
    prefix ← prefix+x
    answer ← answer+freq.get(prefix-k,0)
    freq[prefix] ← freq.get(prefix,0)+1
RETURN answer
~~~

We have replaced a quadratic search with one scan. The expected time is $O(n)$ and the extra space is $O(n)$ because the map may hold a distinct prefix for every position.

