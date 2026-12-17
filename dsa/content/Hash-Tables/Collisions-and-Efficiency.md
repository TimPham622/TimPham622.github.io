---
title: Collisions and efficiency
order: 20
description: Understand separate chaining, linear probing, deletion, load factors and the cost of resizing.
---

A collision occurs when different keys map to the same table position.

## A. Why collisions matter

Collisions affect how much work a lookup requires.

Imagine distributing records independently into $m$ equally likely pigeonholes. For a fixed pair of distinct records, the first chooses some hole, and the second matches it with probability $1/m$. With many records, there are many possible pairs, so some collision can be quite likely even before the average hole is full. This is a probability model for a well-distributed hash function, not an assertion that all real keys are independent random outcomes.

We shouldn't assume collisions are errors that won't happen in practice. We need to design the table to deal with them.

Remember the keys 12, 19 and 26 from the previous lesson. With capacity 7, they all led us to index 5. If we simply wrote each new key into that cell, we'd lose the earlier keys and their values.

I'd consider two ways to handle this. We could let each position hold several entries, or we could look for another position in the array.

Whichever we choose, a key still needs to have at most one value in the map. When we find the index, we haven't necessarily found the right key yet. We have to compare the original keys to distinguish the entries.

## B. Separate chaining

Each array position is a **bucket** containing a collection of entries. A bucket can use a [linked list](/DSA-Guide/Node-Based-Data-Structures/Singly-Linked-Lists/) or a short resizable array. Both let us store multiple keys at one index. Our teaching implementation uses resizable arrays, so its deletion method below uses replacement by the last entry rather than changing node references. Keys mapping to the same position are stored together.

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

To insert an entry, first search its bucket. If we find the same key, replace the old value. Otherwise add a new entry at the end of the bucket.

To delete an entry, find its position inside the bucket. We could shift every later entry left by one, but we do not care about the order of entries in a bucket. Instead, copy the last entry into the position being deleted, and remove the final cell. This avoids moving all the intervening entries. The search still costs time, but removing the found entry takes constant work in this model.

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

::: example Bucket lookup
In bucket 5, the entries appear in the order (12,31), (19,42), (26,17). Find key 19 and then remove key 12.

**Solution**

Lookup compares 12 with 19, then 19 with 19 and returns 42. Removal finds 12, replaces its entry with the final entry (26,17), then deletes the last position. The bucket now contains (26,17) and (19,42). Both remaining keys are still accessible.
:::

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

Instead of keeping a collection inside every bucket, we can use one entry per array cell. This family of strategies is called **open addressing**.

With linear probing, if the home position is occupied by a different key, we try the next position, wrapping from the last cell back to the first. For probe number $t=0,1,2,\ldots$,

$$
i_t=(h(k)+t)\bmod m.
$$

::: example Linear probing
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

The word **probe** means one attempt to check a position. The first probe checks $h(k)$; the second checks $(h(k)+1)\bmod m$; the third checks $(h(k)+2)\bmod m$.

For key 14 and capacity 5, those positions are 4, 0 and 1. They are not positions 14 or 15; modulo keeps the position within the array.

| Probe | Calculation | Position |
| --- | --- | --- |
| First | $(4+0)\bmod5$ | 4 |
| Second | $(4+1)\bmod5$ | 0 |
| Third | $(4+2)\bmod5$ | 1 |
:::

To find a key, repeat the same steps that would be used to insert it. If the cell contains the matching key, return its value. If it contains a different key, try the next cell. If it has never held an entry since the last rebuild, stop.

Why can we stop there? When that key was inserted, it would have used the first available position. It could not have passed a position that was empty at the time and remained empty. This reasoning breaks if we erase a previously used position without remembering that it was used.

## D. Deletion and tombstones

A tombstone marks a deleted entry without interrupting a probe sequence.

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

A deleted position is available for a future insertion, but we cannot immediately put a key there. Suppose slot 0 is marked DELETED and slot 1 still contains key 14. If we want to change the value of key 14, the search begins at slot 4, then reaches the deleted position at slot 0. If we stop here and insert a new entry, key 14 will appear twice.

Instead, remember the first deleted position and continue the search. If we find the key, update its existing entry. If we reach an EMPTY position without finding the key, we know it is absent and can reuse the remembered deleted position.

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

The result from LOCATE has two parts. The first tells us whether the key was found. The second gives the position of the matching entry, or the position we could use to insert a new entry. GET ignores the position when the key is absent. PUT may use it after checking whether the table needs to grow.

The upper limit of capacity checks ensures that the search cannot go around the array forever. Our implementation keeps unused positions available, so a full circuit is not normally needed.

## E. Load factor

The load factor measures the average number of entries per bucket.

In statistics, the mean of a frequency distribution is a useful summary but does not tell us every observation. The load factor $n/m$ is the mean number of stored records per slot. A mean of one does not guarantee that every slot holds one record. Some may be empty and others crowded. The distribution of collisions, as well as the mean, matters to search time.

Let $n$ be the number of live entries and $m$ the number of buckets or slots. The **load factor** is

$$
\alpha=\frac{n}{m}.
$$

In separate chaining, the average number of entries per bucket is exactly $n/m$.

For instance, with 12 entries and 8 buckets, the average is $12/8=1.5$ entries per bucket. This does not mean every bucket has one and a half entries. It means the lengths of all eight buckets add up to 12.

The distribution matters. One arrangement might have bucket lengths $2,1,2,1,2,1,2,1$. Another might have lengths $12,0,0,0,0,0,0,0$. The average is the same in both arrangements, but looking up a key in the long bucket of the second arrangement takes much more work. This is why we need a separate assumption about how keys spread across buckets. If the keys are spread roughly uniformly, a typical lookup examines a small number of entries. With a suitable random-hashing model the expected work is $O(1+\alpha)$ for fixed-size keys. This is not a guarantee for every particular input.

Chaining can have $\alpha>1$ because a bucket can store several entries. Linear probing cannot have more live entries than slots, and performance deteriorates as slots fill. It also needs to account for tombstones.

~~~context
{"title":"Clustering in an array","paragraphs":["Linear probing can form runs of occupied slots. A new key landing anywhere inside such a run must continue to its end, which may make the run longer. This is called primary clustering.","Keeping spare positions and periodically rebuilding the table reduces this effect. The mathematical analysis of how clusters develop belongs to a later hashing topic."]}
~~~

## F. Resizing and rehashing

Resizing changes capacity and rehashing redistributes the entries.

The cost of repeatedly increasing capacity by a fixed amount can be understood through an arithmetic sum. Increasing by a factor instead produces a geometric sum. Suppose capacities double. Working backwards from the largest completed copy of size $c$, the earlier copy sizes are at most $c/2,c/4,\ldots$. Their total is bounded by a constant multiple of $c$. A large individual resize is still expensive; the bound concerns the total over many insertions.

If a table becomes too crowded, allocate a larger array and insert every live entry again using the new capacity.

::: example Rehashing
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

There are two counts in linear probing: the number of keys actually present and the number of positions that have been used since the last rebuild. Deleting a key reduces the first count but leaves the second unchanged.

For example, with capacity 8, two live entries and two deleted positions, the live load is $2/8$, but $4/8$ of the positions are used. A missing-key search may have to pass both deleted positions. Rebuilding moves only the live entries into a fresh array, so the deleted positions disappear.

### Why growing by a factor matters

If we double a table from capacity 4 to 8, 16 and so on, the total number of slots allocated across those growth steps is bounded by a geometric series. In terms of the final capacity $M$,

$$
4+8+\cdots+M < 2M.
$$

For example, when the final capacity is 32, the capacities are 4, 8, 16 and 32. Their sum is 60, less than twice 32. The same argument works for larger capacities because each previous capacity is half the next one.

Dividing the whole sum by $M$ gives $1+\frac12+\frac14+\cdots$, which is less than 2. Multiplying by $M$ gives the bound above.

Under good hashing, reinserting the live entries takes expected linear work in the capacity at each rebuild. Across a growing sequence of insertions the expected total rebuilding work is linear in the final number of entries. The cost spread over the sequence is expected amortised constant time per insertion. This does not mean that an individual insertion that triggers rebuilding takes constant time.

For linear probing with deletions, a same-capacity cleanup is only performed when many positions are tombstones. Those tombstones took many previous operations to accumulate, so the cleanup cost can also be spread across those operations under the stated hashing assumptions. We defer a more formal amortised analysis.

## G. Time and space complexity

The following bounds assume constant-time hashing and equality for fixed-size keys and an appropriate distribution of hashes. Let $m$ be capacity and $n$ the live entry count.

| Operation | Expected / amortised under assumptions | Worst case |
| --- | --- | --- |
| Lookup or membership | $O(1)$ | $O(n)$ chaining; $O(m)$ probing |
| Update existing key | $O(1)$ | $O(n)$ chaining; $O(m)$ probing |
| Insert new key | Expected amortised $O(1)$ | $O(m+n)$ chaining; $O(m+n^2)$ probing if a rebuild is needed |
| Remove key | $O(1)$ | $O(n)$ chaining; $O(m)$ probing |
| Read size | $O(1)$ | $O(1)$ |
| Iterate all entries | $O(m+n)$ | $O(m+n)$ |

Chaining needs $\Theta(m+n)$ storage; probing needs $\Theta(m)$ storage. With capacity proportional to the number of entries, both are linear in $n$. Because our examples do not shrink, a formerly large table may retain much more storage than its current entry count.

A chaining rebuild can append existing distinct entries directly to fresh buckets in $O(m+n)$ time. Linear probing must find free slots for every live entry; when many keys map to the same positions, a rebuild may take quadratic work in the number of entries. Expected amortised constant time depends on the hashing model and resize policy, not on the use of the word hash alone.

The [next lesson](/DSA-Guide/Hash-Tables/Implementation/) implements these two strategies and introduces their practical library equivalents.

The [Probabilistic data structures](/DSA-Guide/Probabilistic-Data-Structures/) chapter explains how randomised hash families reduce collision risks and how Bloom filters and HyperLogLog trade exactness for storage.
