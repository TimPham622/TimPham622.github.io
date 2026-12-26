---
title: Collisions and efficiency
order: 20
description: Understand separate chaining, linear probing, deletion, load factors and the cost of resizing.
---

In the previous lesson, we saw that distinct keys can have the same home index. We will now examine how a hash table handles these collisions and what this means for its efficiency.

## A. Why collisions matter

Recall the student IDs 12, 19 and 26 from the previous lesson. With a table capacity of 7, all three have home index 5.

Suppose we have already stored key 12 at that index. If we write key 19 into the same position, we overwrite the existing entry and lose its associated value.

We need a way to store both entries. There are two approaches we will consider:

- **Separate chaining:** allow each array position to hold a collection of entries.
- **Open addressing:** find another position in the array for the new entry.

Both approaches use the home index to determine where to begin looking. We still need to compare the original keys to identify the correct entry, since sharing a home index does not mean that two keys are equal.

## B. Separate chaining

In separate chaining, each array position contains a collection of entries called a bucket. Keys that have the same home index are stored in the same bucket.

A bucket can be implemented using a [linked list](/DSA-Guide/Node-Based-Data-Structures/Singly-Linked-Lists/) or a resizable array. We will use resizable arrays in our implementation.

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

<!-- dsa-anchor: looking-up-a-key -->

### Lookup and insertion

Suppose we want to find key 19 in the table above. Its home index is 5, so we search only the entries in bucket 5. We compare 12 with 19, then find a match at the second entry and return the associated value, 42. If we reach the end of the bucket without finding a matching key, the key is absent.

~~~pseudocode
FUNCTION GET(key)
    i ← home_index(key, capacity)
    FOR EACH entry IN buckets[i]
        IF entry.key = key
            RETURN entry.value
    RETURN NOT_FOUND
~~~

The work depends on the length of the selected bucket rather than the size of the entire table.

<!-- dsa-anchor: inserting-a-key -->

To avoid storing a key twice, search its bucket first. If the key is present, update its value. Otherwise, append a new entry. If the new entry would exceed the load limit, increase the capacity first (Section F).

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
~~~

After rebuilding, we calculate the home index again because it may have changed with the capacity.

### Deleting a key

After finding the entry in its bucket, we could shift the following entries as in an ordinary array. However, their order does not matter here, so we can replace the unwanted entry with the last entry and remove the last position.

::: example Removing key 12

Consider bucket 5 from our earlier example. We want to remove the entry with key 12.

~~~tikz Deleting an entry from an unordered bucket by replacing it with the final entry
\begin{tikzpicture}
  \foreach \i/\v in {0/12:31,1/19:42,2/26:17}{
    \node[dsa cell,minimum width=1.5cm] (a\i) at (1.7*\i,0) {\v};
  }
  \node[dsa cell,dsa highlight,minimum width=1.5cm] at (0,0) {12:31};
  \node[dsa index,left=2mm of a0] {Before};
  \draw[dsa arrow] (a2.north) to[out=90,in=90,looseness=.65] node[above,font=\small] {Copy last entry} (a0.north);
  \foreach \i/\v in {0/26:17,1/19:42,2/26:17}{
    \node[dsa cell,minimum width=1.5cm] (b\i) at (1.7*\i,-1.5) {\v};
  }
  \node[dsa cell,dsa highlight,minimum width=1.5cm] at (3.4,-1.5) {26:17};
  \node[dsa index,left=2mm of b0] {Copy};
  \node[dsa index,right=2mm of b2] {Remove last};
  \node[dsa cell,minimum width=1.5cm] (c0) at (0,-3) {26:17};
  \node[dsa cell,minimum width=1.5cm] (c1) at (1.7,-3) {19:42};
  \node[dsa index,left=2mm of c0] {After};
\end{tikzpicture}
~~~

The bucket now contains (26,17) and (19,42). Their order has changed, but both keys are still in the correct bucket.
:::

~~~pseudocode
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

The search depends on bucket length; removing the found entry takes constant work, assuming the bucket does not resize.

~~~context
{
  "title": "Database hash indexes",
  "paragraphs": [
    "An online shop can keep customer or product records in a database. When a program searches for a particular value, an index can help locate matching records without reading the entire table.",
    "PostgreSQL supports hash indexes that group hashed values into buckets stored on disk. When a bucket page fills, additional pages can be linked to it. A lookup follows the relevant bucket and its overflow pages. A longer chain requires more work, which is why the distribution of entries matters."
  ],
  "image": "servers",
  "caption": "Computer servers in equipment racks, photographed by CSIRO in 2012.",
  "reference": {
    "label": "PostgreSQL: hash indexes",
    "url": "https://www.postgresql.org/docs/18/hash-index.html"
  }
}
~~~

## C. Linear probing

Separate chaining allows several entries to share a bucket. Another approach is to store at most one entry in each slot of the array. If a key's home index already contains a different key, we check the next slot. We continue until we find an available position, returning to index 0 if we reach the end of the array. This is called linear probing, a form of open addressing. A dash in the following diagrams represents an `EMPTY` slot.

::: example Linear probing

Use capacity 5 and the keys 4, 9 and 14, all of which have home index 4. Ignore resizing for this illustrative table.

- Key 4 finds slot 4 empty and is stored there.
- Key 9 finds slot 4 occupied, so it wraps around to slot 0.
- Key 14 finds both slots 4 and 0 occupied, so it continues to slot 1.

~~~tikz The table after inserting 4, then 9, then 14
\begin{tikzpicture}
  \foreach \i/\v in {0/-,1/-,2/-,3/-,4/4}{
    \node[dsa cell,minimum width=1.1cm] (a\i) at (1.1*\i,0) {\v};
  }
  \node[dsa cell,dsa highlight,minimum width=1.1cm] at (4.4,0) {4};
  \node[dsa index,left=2mm of a0] {Insert 4};
  \foreach \i/\v in {0/9,1/-,2/-,3/-,4/4}{
    \node[dsa cell,minimum width=1.1cm] (b\i) at (1.1*\i,-2.1) {\v};
  }
  \node[dsa cell,dsa highlight,minimum width=1.1cm] at (0,-2.1) {9};
  \node[dsa index,left=2mm of b0] {Insert 9};
  \draw[dsa arrow] (b4.north) to[out=90,in=90,looseness=.65] node[above,font=\small] {Wrap around} (b0.north);
  \foreach \i/\v in {0/9,1/14,2/-,3/-,4/4}{
    \node[dsa cell,minimum width=1.1cm] (c\i) at (1.1*\i,-4.2) {\v};
    \node[dsa index] at (1.1*\i,-4.85) {\i};
  }
  \node[dsa cell,dsa highlight,minimum width=1.1cm] at (1.1,-4.2) {14};
  \node[dsa index,left=2mm of c0] {Insert 14};
  \draw[dsa arrow] (c4.north) to[out=90,in=90,looseness=.65] (c0.north);
  \draw[dsa arrow] (c0.south east)--(c1.south west);
\end{tikzpicture}
~~~

Here, positions are determined by the probe sequence, not the numerical order of the keys.
:::

<!-- dsa-anchor: the-probe-sequence -->

Each attempt to examine an array slot is called a probe.

Recall the modulo calculation from the previous lesson. We can use it again to advance through the array and wrap around when necessary.

Let $h_m(k)$ be the home index of key $k$. After advancing $t$ slots, the next index to examine is

$$
i_t=(h_m(k)+t)\bmod m,
\qquad t=0,1,2,\ldots
$$

For $t=0$, we examine the home index itself.

For key 14 in our example:

| Probe | Calculation | Position |
| --- | --- | --- |
| First | $(4+0)\bmod5$ | 4 |
| Second | $(4+1)\bmod5$ | 0 |
| Third | $(4+2)\bmod5$ | 1 |

<!-- dsa-anchor: looking-up-a-key-2 -->

To find a key, we follow the same probe sequence we use when inserting it.

- If the current slot contains the requested key, return its associated value.
- If it contains a different key, continue probing.
- If it has never contained an entry since the last rebuild, stop: the requested key is absent.

Why can we stop at `EMPTY`? When key 14 was inserted, it reached slot 1 only because the two preceding probe positions were occupied. If either had remained empty, key 14 would have been stored earlier. This stopping rule creates a problem when we remove an entry.

## D. Deletion and tombstones

<!-- dsa-anchor: why-ordinary-deletion-fails -->

### Why tombstones are needed

Unlike separate chaining, removing an entry in linear probing can interrupt another key's probe sequence.

Suppose we remove key 9 from slot 0 and mark that slot `EMPTY`. A search for key 14 starts at slot 4 and stops at slot 0, even though key 14 is still stored at slot 1.

<!-- dsa-anchor: tombstones -->

We need to distinguish a slot that has never held an entry since the last rebuild from one whose entry has been removed.

A marker that identifies a deleted position is called a tombstone (DEL in the diagram).

| State | Meaning | Lookup action |
| --- | --- | --- |
| `EMPTY` | Never occupied since the last rebuild | Stop |
| `LIVE` | Contains an entry | Compare the key; continue if different |
| `DELETED` | Previously contained an entry | Continue probing |

~~~tikz Searching for key 14 fails if slot 0 is marked EMPTY but succeeds if it contains a tombstone
\begin{tikzpicture}
  \foreach \i/\v in {0/EMPTY,1/14,2/-,3/-,4/4}{
    \node[dsa cell,minimum width=1.45cm] (a\i) at (1.45*\i,0) {\v};
    \node[dsa index] at (1.45*\i,-.65) {\i};
  }
  \node[dsa cell,dsa highlight,minimum width=1.45cm] at (0,0) {EMPTY};
  \draw[dsa arrow] (a4.north) to[out=90,in=90,looseness=.65] (a0.north);
  \node[dsa index] at (0,-1.05) {Stop};
  \node[dsa index] at (2.9,1.2) {Incorrect: key not found};
  \foreach \i/\v in {0/DEL,1/14,2/-,3/-,4/4}{
    \node[dsa cell,minimum width=1.45cm] (b\i) at (1.45*\i,-3) {\v};
    \node[dsa index] at (1.45*\i,-3.65) {\i};
  }
  \node[dsa cell,dsa highlight,minimum width=1.45cm] at (1.45,-3) {14};
  \draw[dsa arrow] (b4.north) to[out=90,in=90,looseness=.65] (b0.north);
  \draw[dsa arrow] (b0.south east)--(b1.south west);
  \node[dsa index] at (0,-4.05) {Continue};
  \node[dsa index] at (1.45,-4.05) {Found};
  \node[dsa index] at (2.9,-1.8) {Correct: FOUND};
\end{tikzpicture}
~~~

The tombstone preserves the search route to key 14 without retaining key 9.

### Reusing deleted slots

A `DELETED` slot is available for a future insertion, but we cannot immediately store a key there.

Suppose we want to update the value of key 14. Our search reaches the tombstone at slot 0 before reaching the existing key at slot 1. Inserting immediately into slot 0 would leave us with two entries for key 14.

Instead, remember the first deleted position we encounter and keep searching. If we find the key, update the existing entry. If we reach an `EMPTY` position without finding the key, we know it is absent. We can now insert into the first deleted position we remembered, or the empty slot if no deleted position was visited.

<!-- dsa-anchor: combining-the-search-rules -->

The helper function `LOCATE` combines these search rules. It returns two pieces of information:

- FOUND or ABSENT, indicating whether the key is already present.
- The index of the existing entry or an available position for insertion. If there is no available position, this index is `NONE`.

~~~pseudocode
FUNCTION LOCATE(key)
    home ← home_index(key, capacity)
    first_deleted ← NONE
    FOR t FROM 0 TO capacity - 1
        i ← (home + t) MOD capacity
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

Calculate the home index once to avoid repeatedly hashing the key. The loop checks at most `capacity` slots, so it cannot circle indefinitely. Our implementation normally has spare `EMPTY` slots.

`GET` uses the found index to retrieve a value; `PUT` updates or inserts; `REMOVE` marks a found slot `DELETED`. If `PUT` rebuilds the table, it must call `LOCATE` again to find the new position. The implementation lesson develops these operations in full.

## E. Load factor

As we insert more entries, we need a way to measure how crowded the table is.

Let $n$ be the number of live entries and $m$ the number of buckets or slots. The load factor is defined as

$$
\alpha=\frac{n}{m}.
$$

### Separate chaining

For separate chaining, the load factor is the average number of entries per bucket.

Suppose we store 12 entries in 8 buckets, giving an average of $12/8=1.5$. The distribution may look very different in two tables.

~~~tikz Two tables with the same load factor but different bucket lengths
\begin{tikzpicture}
  \foreach \i/\v in {0/2,1/1,2/2,3/1,4/2,5/1,6/2,7/1}{
    \node[dsa cell,minimum width=.8cm] (a\i) at (.85*\i,0) {\v};
    \node[dsa index] at (.85*\i,-.65) {\i};
  }
  \node[above,font=\small] at (2.975,.45) {Entries spread across buckets};
  \foreach \i/\v in {0/12,1/0,2/0,3/0,4/0,5/0,6/0,7/0}{
    \node[dsa cell,minimum width=.8cm] (b\i) at (.85*\i,-2.1) {\v};
    \node[dsa index] at (.85*\i,-2.75) {\i};
  }
  \node[dsa cell,dsa highlight,minimum width=.8cm] at (0,-2.1) {12};
  \node[above,font=\small] at (2.975,-1.65) {All entries in one bucket};
  \node[dsa index] at (2.975,-3.4) {$n=12,\ m=8,\ \alpha=1.5$ in both tables};
\end{tikzpicture}
~~~

The cells show bucket lengths. Both tables have the same load factor, but searching the long bucket in the second table can take much more work. The average does not describe how evenly the keys are distributed.

Under a suitable uniform hashing model, the expected number of other keys in the selected bucket is at most $\alpha$. Including the work of computing the index, the expected lookup time for fixed-size keys is

$$
O(1+\alpha).
$$

If we keep $\alpha$ bounded by a constant, this gives expected $O(1)$ lookup time. A poorly distributed collection of keys can still produce a bucket of length $n$, so an individual search can take linear time.

### Linear probing

Separate chaining can have $\alpha>1$ because each bucket can hold more than one entry. Linear probing stores at most one live entry per slot. As slots fill, probe sequences may become longer. Tombstones contribute to this problem because searches cannot stop at them. We therefore track both the live count and the used count (`LIVE` or `DELETED` slots).

~~~context
{"title":"Clustering in an array","paragraphs":["Linear probing can form runs of occupied slots. A new key landing anywhere inside such a run must continue to its end, which may make the run longer. This is called primary clustering.","Keeping spare positions and periodically rebuilding the table reduces this effect. The mathematical analysis of how clusters develop belongs to a later hashing topic."]}
~~~

## F. Resizing and rehashing

<!-- dsa-anchor: rehashing -->

### Rehashing and rebuilding

To prevent a table from becoming too crowded, we can increase its capacity.

Recall the home index calculation from the previous lesson:

$$
h_m(k)=H(k)\bmod m.
$$

Changing $m$ may change the home index even when the hash code $H(k)$ stays the same. We must therefore insert the existing entries into a fresh array using its capacity and collision resolution rules. This is called rehashing.

::: example Rehashing

A key 12 has home index 5 in a table of capacity 7. If the capacity doubles to 14, its new home index is 12.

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

Reinserting the entry at its new position preserves the lookup rule.
:::

<!-- dsa-anchor: when-to-rebuild -->

For our chaining implementation, we double the capacity when inserting a new key would take the load factor above 1. For linear probing, our teaching implementation keeps at most half the slots used. If a new insertion would exceed that limit, we rebuild the table. We either increase the capacity when many live entries need to be retained or rebuild at the same capacity when enough of the used slots are tombstones.

<!-- dsa-anchor: removing-tombstones -->

Deleting a key decreases the live count but leaves the used count unchanged. Consider a table with capacity 8, two live entries and two deleted slots.

~~~tikz A rebuild at the same capacity retains live keys and removes tombstones
\begin{tikzpicture}
  \foreach \i/\v in {0/0,1/DEL,2/DEL,3/3,4/-,5/-,6/-,7/-}{
    \node[dsa cell,minimum width=.9cm] (a\i) at (.95*\i,0) {\v};
    \node[dsa index] at (.95*\i,-.65) {\i};
  }
  \node[dsa index,above=4mm of a3] {Before: 2 live, 4 used};
  \foreach \i/\v in {0/0,1/-,2/-,3/3,4/-,5/-,6/-,7/-}{
    \node[dsa cell,minimum width=.9cm] (b\i) at (.95*\i,-2.1) {\v};
    \node[dsa index] at (.95*\i,-2.75) {\i};
  }
  \node[dsa index,above=4mm of b3] {After: 2 live, 2 used};
\end{tikzpicture}
~~~

The live load is $2/8$, but $4/8$ of the slots are used. Rebuilding places only the live keys into a fresh table, removing the tombstones without necessarily changing capacity.

### Why growing by a factor matters

Recall amortised analysis from the Arrays chapter. Doubling a dynamic array spreads expensive resizing operations across many appends. We can apply the same reasoning to hash table insertion.

Suppose the capacities double from 4 to 8, 16 and so on. Let $M$ be the final capacity. The total capacity allocated during these growth steps is bounded by the geometric sum

$$
4+8+\cdots+M<2M.
$$

For example, when the final capacity is 32, the sum of the capacities is

$$
4+8+16+32=60<2\times32.
$$

Dividing the finite sum by $M$ gives $1+\frac12+\frac14+\cdots$, truncated at the first capacity. It is less than 2. Under suitable hashing and load assumptions, allocating and reinserting the live entries at each growth step takes expected linear work in that capacity. During a growing sequence of insertions, the expected total rebuilding work is therefore linear in the number of entries inserted.

Spread over the sequence, the expected amortised insertion time is $O(1)$. An individual insertion that triggers rebuilding can still be expensive. For linear probing, rebuilding at the same capacity also costs work. A suitable policy only performs such a cleanup when sufficiently many tombstones have accumulated since the previous rebuild. Those markers were created by earlier deletions, so the cleanup cost can be spread across those operations as well.

## G. Time and space complexity

The following bounds assume fixed-size keys, constant-cost hashing and equality, a suitable hash distribution for the expected bounds, and the load limits and rebuilding policies described above. Let $m$ be the capacity and $n$ the number of live entries.

<!-- dsa-anchor: ordinary-operations -->

The following table excludes rebuilding of the entire hash table.

| Operation | Expected under assumptions | Worst case: chaining | Worst case: linear probing |
| --- | --- | --- | --- |
| Lookup or membership | $O(1)$ | $O(n)$ | $O(m)$ |
| Update existing key | $O(1)$ | $O(n)$ | $O(m)$ |
| Insert new key | Expected amortised $O(1)$ | $O(n)$ | $O(m)$ |
| Remove key | $O(1)$ | $O(n)$ | $O(m)$ |
| Read size | $O(1)$ | $O(1)$ | $O(1)$ |
| Iterate all entries | $O(m+n)$ | $O(m+n)$ | $O(m)$ |

The chaining bounds allow amortised constant-time bucket appending and assume removing the last entry does not trigger a costly bucket resize. If a bucket reallocates when growing, that individual append can take linear time in the bucket length.

<!-- dsa-anchor: rebuilding -->

| Strategy | Expected rebuilding time | Worst-case rebuilding time |
| --- | --- | --- |
| Separate chaining | $O(m+n)$ | $O(m+n)$ |
| Linear probing | $O(m+n)$ | $O(m+n^2)$ |

Here $m$ represents the capacity scale of the old and new tables, which differ by at most a factor of two under our rebuilding policy.

A chaining rebuild can append existing distinct entries directly to their new buckets without searching for duplicate keys. Linear probing, however, must find an available slot for every live entry. When many keys lead to the same home index, reinsertion can take quadratic work. Consequently, a new-key insertion including rebuilding has expected amortised $O(1)$ time under our assumptions. Its worst case includes the cost of rebuilding, rather than just the cost of locating its insertion position.

<!-- dsa-anchor: storage-requirements -->

Separate chaining requires $\Theta(m+n)$ storage when total allocated bucket storage is proportional to $m+n$. Linear probing requires $\Theta(m)$ storage. When the capacity is proportional to the number of live entries, both representations use linear storage in $n$. Our teaching tables do not shrink their outer arrays after deletion. A formerly large table may therefore retain much more storage than the current live entry count requires. Resizable buckets that retain unused capacity may also occupy more memory than their current lengths suggest.

Expected constant-time operations depend on the implementation and hashing assumptions, rather than being guaranteed by the map or set ADT. The [next lesson](/DSA-Guide/Hash-Tables/Implementation/) implements both of these strategies and introduces their practical library equivalents. The [Probabilistic data structures](/DSA-Guide/Probabilistic-Data-Structures/) chapter explains how randomised hash families reduce collision risks and how Bloom filters and HyperLogLog trade exactness for storage.
