---
title: Collisions and efficiency
order: 20
description: Understand separate chaining, linear probing, deletion, load factors and the cost of resizing.
---

## A. Why collisions matter

In the previous lesson, the keys 12, 19 and 26 all mapped to index 5 when the capacity was 7. If we simply placed each new key in that cell, we would overwrite a different key and lose its value.

There are two common approaches. We can store several entries at a position, or look for another position in the same array.

## B. Separate chaining

Each array position is a **bucket** containing a collection of entries. Here we use a short resizable list inside each bucket, rather than assuming knowledge of linked lists. Keys mapping to the same position are stored together.

~~~tikz Separate chaining stores keys 12, 19 and 26 in bucket 5 without overwriting any record.
\begin{tikzpicture}
  \foreach \i in {0,...,6}{
    \node[dsa cell,minimum width=1cm] (b\i) at (0,-.75*\i) {};
    \node[dsa index,left=2mm of b\i] {\i};
  }
  \node[dsa cell,minimum width=1.8cm] (a) at (2,-3.75) {12:31};
  \node[dsa cell,minimum width=1.8cm] (b) at (4.1,-3.75) {19:42};
  \node[dsa cell,minimum width=1.8cm] (c) at (6.2,-3.75) {26:17};
  \draw[dsa arrow] (b5)--(a);
  \draw[dsa edge] (a)--(b);
  \draw[dsa edge] (b)--(c);
  \node[above,font=\small] at (4.1,-3.2) {Bucket 5: key and value};
\end{tikzpicture}
~~~

A lookup only examines the chosen bucket. It compares actual keys, not just their hash indices.

~~~pseudocode
FUNCTION GET(key)
    i ← home_index(key, capacity)
    FOR EACH entry IN buckets[i]
        IF entry.key = key
            RETURN entry.value
    RETURN NOT_FOUND
~~~

Insertion uses the same search. If the key is present, update its value; otherwise append a new entry. In our bucket-list implementation, deletion can replace a found entry with the last entry in the bucket and remove the last position. Bucket order does not matter.

~~~pseudocode
FUNCTION PUT(key, value)
    i ← home_index(key, capacity)
    FOR EACH entry IN buckets[i]
        IF entry.key = key
            entry.value ← value
            RETURN
    IF a new entry would exceed the load limit
        REBUILD with twice the capacity
        i ← home_index(key, capacity)
    APPEND (key, value) TO buckets[i]
    size ← size + 1

FUNCTION REMOVE(key)
    i ← home_index(key, capacity)
    FOR j FROM 0 TO LENGTH(buckets[i]) - 1
        IF buckets[i][j].key = key
            buckets[i][j] ← LAST(buckets[i])
            REMOVE_LAST(buckets[i])
            size ← size - 1
            RETURN true
    RETURN false
~~~

::: example Looking up a colliding key
In bucket 5, the entries appear in the order (12,31), (19,42), (26,17). Find key 19 and then remove key 12.

**Solution**

Lookup compares 12 with 19, then 19 with 19 and returns 42. Removal finds 12, replaces its entry with the final entry (26,17), then deletes the last position. The bucket now contains (26,17) and (19,42). Both remaining keys are still accessible.
:::

~~~context
{
  "title": "Why a bucket can hold more than one entry",
  "image": "postal-sorting",
  "caption": "Postal clerk Enrique Garza handling mail-related documents in Christchurch, New Zealand, during Operation Deep Freeze, August 2007.",
  "paragraphs": [
    "Imagine a mailroom with a limited number of sorting tubs. A rule based on a destination assigns each incoming letter to a tub. Different addresses can share a tub, and the original address remains on each envelope so that the letters can be distinguished later.",
    "Separate chaining works in a similar way: the hash index selects a bucket, but the original key identifies the entry inside it. A bucket containing many entries is slower to search than a short bucket. This is an analogy for grouping, not a claim that the postal service uses the hash function described in this lesson."
  ]
}
~~~

## C. Linear probing

Instead of keeping a collection inside every bucket, we can use one entry per array cell. This family of strategies is called **open addressing**.

With linear probing, if the home position is occupied by a different key, we try the next position, wrapping from the last cell back to the first. For probe number $t=0,1,2,\ldots$,

$$
i_t=(h(k)+t)\bmod m.
$$

::: example Inserting three colliding keys
Use capacity 5 and the keys 4, 9 and 14, all with home index 4. Ignore resizing for this illustrative table.

**Solution**

Key 4 occupies slot 4. Key 9 tries slot 4, then wraps to slot 0. Key 14 tries 4, 0 and finally 1.

~~~tikz Linear probing wraps from slot 4 to slots 0 and 1.
\begin{tikzpicture}
  \foreach \i/\v in {0/9,1/14,2/-,3/-,4/4}{
    \node[dsa cell,minimum width=1.1cm] (s\i) at (1.1*\i,0) {\v};
    \node[dsa index] at (1.1*\i,-.65) {\i};
  }
  \draw[dsa arrow] (s4.north) to[out=90,in=90,looseness=.65] node[above,font=\small] {Wrap around} (s0.north);
  \draw[dsa arrow] (s0.south east) -- (s1.south west);
\end{tikzpicture}
~~~

The order is determined by the probe sequence, not the numeric order of the keys.
:::

A lookup follows exactly the same sequence used for insertion. It stops when it finds the matching key or reaches a slot that has never been occupied. An empty slot proves that the sought key could not have been inserted farther along that sequence, provided deletion is handled correctly.

## D. Deletion and tombstones

Suppose we delete key 9 from slot 0 in the previous example. If we mark that slot as never occupied, a lookup for key 14 starts at slot 4, sees the empty slot 0 and stops incorrectly.

The solution is to distinguish three states:

| State | Meaning for lookup |
| --- | --- |
| EMPTY | Never occupied since the last rebuild; stop |
| LIVE | Compare the key; continue if different |
| DELETED | Previously occupied; continue probing |

The DELETED marker is commonly called a **tombstone**.

~~~tikz A tombstone at slot 0 preserves the probe path from slot 4 to key 14 at slot 1.
\begin{tikzpicture}
  \foreach \i/\v in {1/14,2/-,3/-,4/4}{
    \node[dsa cell,minimum width=1.25cm] (s\i) at (1.25*\i,0) {\v};
    \node[dsa index] at (1.25*\i,-.65) {\i};
  }
  \node[dsa cell,dsa highlight,minimum width=1.25cm] (s0) at (0,0) {DEL};
  \node[dsa index] at (0,-.65) {0};
  \draw[dsa arrow] (s4.north) to[out=90,in=90,looseness=.65] (s0.north);
  \draw[dsa arrow] (s0.south east)--(s1.south west);
\end{tikzpicture}
~~~

Insertion may reuse a tombstone, but must continue searching for an existing copy of the key before doing so. Otherwise an update might create a duplicate entry.

~~~pseudocode
FUNCTION LOCATE(key)
    first_deleted ← NONE
    FOR t FROM 0 TO capacity - 1
        i ← (home_index(key, capacity) + t) MOD capacity
        IF slots[i] is LIVE AND slots[i].key = key
            RETURN (FOUND, i)
        IF slots[i] is DELETED AND first_deleted = NONE
            first_deleted ← i
        IF slots[i] is EMPTY
            IF first_deleted ≠ NONE
                RETURN (ABSENT, first_deleted)
            RETURN (ABSENT, i)
    RETURN (ABSENT, first_deleted)
~~~

GET uses LOCATE and returns the value only when FOUND. PUT updates a found entry, or inserts into the returned available position after any necessary rebuild. REMOVE marks a found entry DELETED and reduces the live entry count. In our implementation we maintain spare EMPTY positions, so a lookup always has somewhere to stop; the loop bound is a defensive limit.

## E. Load factor

Let $n$ be the number of live entries and $m$ the number of buckets or slots. The **load factor** is

$$
\alpha=\frac{n}{m}.
$$

In separate chaining, the average number of entries per bucket is exactly $n/m$. If the keys are spread roughly uniformly, a typical lookup examines a small number of entries. With a suitable random-hashing model the expected work is $O(1+\alpha)$ for fixed-size keys. This is not a guarantee for every particular input.

Chaining can have $\alpha>1$ because a bucket can store several entries. Linear probing cannot have more live entries than slots, and performance deteriorates as slots fill. It also needs to account for tombstones.

~~~context
{"title":"Clustering in an array","paragraphs":["Linear probing can form runs of occupied slots. A new key landing anywhere inside such a run must continue to its end, which may make the run longer. This is called primary clustering.","Keeping spare positions and periodically rebuilding the table reduces this effect. The mathematical analysis of how clusters develop belongs to a later hashing topic."]}
~~~

## F. Resizing and rehashing

If a table becomes too crowded, allocate a larger array and insert every live entry again using the new capacity.

::: example Why copying slots is not enough
A key 12 has index 5 in a table of capacity 7. If the capacity doubles to 14, its new home index is 12.

**Solution**

$$
12\bmod 7=5,\qquad 12\bmod 14=12.
$$

~~~tikz Rehashing key 12 from index 5 in the old table to index 12 in the new table.
\begin{tikzpicture}[x=.76cm]
  \foreach \i in {0,...,6}{
    \node[dsa cell,minimum width=7.6mm] (a\i) at (\i,1.8) {};
    \node[dsa index] at (\i,2.4) {\i};
  }
  \foreach \i in {0,...,13}{
    \node[dsa cell,minimum width=7.6mm] (b\i) at (\i,0) {};
    \node[dsa index] at (\i,-.6) {\i};
  }
  \node[dsa cell,dsa highlight,minimum width=7.6mm] at (5,1.8) {12};
  \node[dsa cell,dsa highlight,minimum width=7.6mm] at (12,0) {12};
  \draw[dsa arrow] (a5.south) -- (b12.north);
  \node[left,font=\small] at (-.6,1.8) {Old};
  \node[left,font=\small] at (-.6,0) {New};
\end{tikzpicture}
~~~

Reinserting the key into the new table preserves the lookup rule. Copying it into the same old position would not.
:::

For our chaining implementation, double the capacity when a new entry would take the load factor above 1. For linear probing, keep at most half the slots used (LIVE or DELETED). On reaching that threshold, either double the capacity when live entries are numerous, or rebuild at the same capacity when tombstones account for most of the occupied positions.

A rebuild removes all tombstones. We do not shrink either teaching table after deletion. Consequently, capacity depends on the largest size previously reached, not just the current number of keys.

### Why growing by a factor matters

If we double a table from capacity 4 to 8, 16 and so on, the total number of slots allocated across those growth steps is bounded by a geometric series. In terms of the final capacity $M$,

$$
4+8+\cdots+M < 2M.
$$

Under good hashing, reinserting the live entries takes expected linear work in the capacity at each rebuild. Across a growing sequence of insertions the expected total rebuilding work is linear in the final number of entries. The cost spread over the sequence is expected amortised constant time per insertion. This does not mean that an individual insertion that triggers rebuilding takes constant time.

For linear probing with deletions, a same-capacity cleanup is only performed when many positions are tombstones. Those tombstones took many previous operations to accumulate, so the cleanup cost can also be spread across those operations under the stated hashing assumptions. We defer a more formal amortised analysis.

## G. Time and space complexity

The following bounds assume constant-time hashing and equality for fixed-size keys and an appropriate distribution of hashes. Let $m$ be capacity and $n$ the live entry count.

| Operation | Expected / amortised under assumptions | Worst case |
| --- | --- | --- |
| Lookup or membership | $O(1)$ | $O(n)$ chaining; $O(m)$ probing |
| Update existing key | $O(1)$ | $O(n)$ chaining; $O(m)$ probing |
| Insert new key | Expected amortised $O(1)$ | A rebuild can be expensive |
| Remove key | $O(1)$ | $O(n)$ chaining; $O(m)$ probing |
| Read size | $O(1)$ | $O(1)$ |
| Iterate all entries | $O(m+n)$ | $O(m+n)$ |

Chaining needs $\Theta(m+n)$ storage; probing needs $\Theta(m)$ storage. With capacity proportional to the number of entries, both are linear in $n$. Because our examples do not shrink, a formerly large table may retain much more storage than its current entry count.

A chaining rebuild can append existing distinct entries directly to fresh buckets in $O(m+n)$ time. Linear probing must find free slots for every live entry; with pathological collisions, a rebuild may take quadratic work in the number of entries. Expected amortised constant time depends on the hashing model and resize policy, not on the use of the word hash alone.

The [next lesson](/DSA-Guide/Hash-Tables/Implementation/) implements these two strategies and introduces their practical library equivalents.
