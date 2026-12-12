---
title: Understanding hash tables
order: 10
description: Derive key-value lookup, direct addressing, hashing and the basic map and set operations.
---

## A. Looking up information

A school stores the locker assigned to each student.

| Student ID | Locker |
| --- | --- |
| 12 | 31 |
| 19 | 42 |
| 26 | 17 |

The student ID is the **key** and the locker is the **value**. Keys identify entries; different keys may have the same value.

If we store the records consecutively in an array, the following procedure can find a locker.

~~~pseudocode
FUNCTION lookup(records, key)
    FOR EACH (id, locker) IN records
        IF id = key
            RETURN locker
    RETURN NOT_FOUND
~~~

If the ID is absent, we inspect all $n$ records. The worst-case time is $\Theta(n)$. Can we use the key to decide where to look instead?

~~~context
{
  "title": "Before digital lookup: the card catalogue",
  "image": "copyright-catalogue",
  "caption": "A drawer of copyright index cards at the Library of Congress, Washington, D.C., photographed in 2009. Records dating from before 1978 were indexed on paper cards.",
  "paragraphs": [
    "Before computerised catalogues, a reader could use a card index to locate information without reading every document in a collection. The cards were organised so that a person could narrow the search to a smaller set of records.",
    "Imagine looking up an author. The author's name is a search key; the corresponding catalogue record contains information about a work. A hash table addresses a related problem in software, but calculates a bucket index from a key rather than relying on alphabetical order. Several works may share an author, so a map could associate that author with a collection of records."
  ],
  "reference": {
    "label": "Further reading: U.S. Copyright Office — Virtual Card Catalog",
    "url": "https://www.copyright.gov/vcc/"
  }
}
~~~

## B. Maps and sets

::: definition Map
A map associates each distinct key with one value. Adding an already present key updates its value rather than adding a second entry for that key.
:::

A **set** stores distinct keys without associated values. It answers questions such as whether a student has already submitted a form. Adding the same key twice does not increase the size.

A map and a set describe operations (abstract data types). A hash table is one possible implementation. Other implementations can have different costs or preserve an ordering of the keys.

### A simple API

Here is the interface we will use throughout the chapter. The notation is independent of any language.

| Map operation | Meaning |
| --- | --- |
| CREATE() | Make an empty map |
| PUT(key, value) | Insert a new key or replace its value |
| GET(key) | Retrieve the associated value, or NOT_FOUND |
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

We use NOT_FOUND as a special result distinct from any valid value. An implementation may use an optional value, a missing-key error or a caller-supplied default instead. Do not confuse an absent entry with an entry containing zero.

::: example A locker map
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

**Solution**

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

But suppose IDs can be any integer from 0 to 999,999, even if the school has only a small number of students. We would need a million positions regardless of how many are used.

For a key universe of size $U$, direct addressing uses $\Theta(U)$ space. That can be wasteful when the number of entries $n$ is much smaller than $U$. It also does not directly accommodate arbitrary strings such as student names.

## D. Compressing keys into indices

Instead of reserving a slot for every possible key, we choose an array of $m$ positions (the **capacity**) and calculate a position from each key.

For integer keys, a simple teaching function is

$$
h(k)=k\bmod m.
$$

Here the modulo operation returns the nonnegative remainder in the interval from 0 to $m-1$.

::: example Mapping keys into seven slots
Let $m=7$. Find the home indices for keys 12, 19 and 26.

**Solution**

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

We have compressed a large key universe into a small array. The price is that different keys can produce the same index. This is a **collision**.

A collision is not evidence that the hash function is broken. Whenever the number of possible keys exceeds the number of slots, some keys must share an index. A hash table must deal with this correctly.

### What is a hash function?

A hash function transforms a key into a numeric hash code. A table then maps that code to a valid index, often with a remainder operation. In the simple integer examples, we combine these steps into $h(k)=k\bmod m$.

For a fixed table configuration, equal keys must produce equal hash codes. Unequal keys may have equal codes. The actual key is retained so we can compare it when checking an entry.

A useful hash function spreads typical keys across the available positions. Modulo alone may distribute some data poorly: a sequence of keys that differ by multiples of $m$ maps to a single position.

## E. Hashing strings

We can turn characters into numbers using their character codes. Simply adding the codes ignores order: CAT and ACT contain the same characters and therefore have the same sum.

A simple order-sensitive alternative repeatedly multiplies the accumulated value by a base before adding the next code.

~~~pseudocode
FUNCTION home_index(word, m)
    h ← 0
    FOR EACH character c IN word
        h ← (31 × h + CODE(c)) MOD m
    RETURN h
~~~

For a teaching example, use ASCII character codes A = 65, C = 67 and T = 84 with capacity 11. We reduce modulo 11 at each step to keep the intermediate values small.

::: example Hashing CAT and ACT
Using the recurrence above, calculate the indices of CAT and ACT.

**Solution**

| Character processed | CAT running remainder | ACT running remainder |
| --- | --- | --- |
| Initial value | 0 | 0 |
| First | 1 | 10 |
| Second | 8 | 3 |
| Third | 2 | 1 |

The words reach different indices in this example. They are not guaranteed to reach different indices in every table.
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

We have not yet defined how find_matching_entry works. That is the problem solved by the collision strategies in the [next lesson](/DSA-Guide/Hash-Tables/Collisions-and-Efficiency/).
