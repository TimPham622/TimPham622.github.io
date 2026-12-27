---
title: Probabilistic data structures
group: Advanced topics
order: 260
description: Study Bloom filters, HyperLogLog and skip lists, including their accuracy and costs.
---

In the [Hash tables chapter](/DSA-Guide/Hash-Tables/), we obtained expected constant-time operations by assuming that keys were distributed sufficiently well and that the load factor remained bounded. Regardless of the number of collisions, our maps and sets retained the original keys and returned exact answers. We will now examine how randomly choosing a hash function can justify some of those performance assumptions, and how hashing allows us to retain less information when exact answers are unnecessary.

An online service receives a stream of user identifiers.

| Question | Exact approach | Alternative |
| --- | --- | --- |
| Has this identifier been seen before? | Store a set of identifiers | Bloom filter |
| How many distinct identifiers have been seen? | Store a set and read its size | HyperLogLog |

An exact set needs space for every distinct identifier. If we only need to rule out absent identifiers or estimate their number, we may be able to use much less storage. This chapter also covers skip lists, where randomness helps maintain efficient ordered search without the explicit balancing rules of AVL trees. The distinction throughout this chapter is between uncertainty about performance and uncertainty about an answer.

## A. Hashing and randomness

Our hash tables computed a home index from a key and resolved collisions by comparing the original keys. A simple home index such as $x\bmod m$ can work well for some inputs and poorly for others. If all keys differ by multiples of $m$, they will all have the same home index.

Instead of choosing a single function in advance for every table, we can select one randomly from a family of hash functions. The function is selected when the table is created. Once selected, the same function must be used for every insertion and lookup. Equal keys still produce equal hash codes, and the table still resolves collisions exactly as before.

<!-- dsa-anchor: a-family-of-hash-functions -->

### Hash functions and expected lookup

Suppose the keys are integers in the range $0\leq x<P$, where $P$ is prime. We have $m$ buckets, with $1\leq m\leq P$. Choose $a$ uniformly from $\{1,2,\ldots,P-1\}$ and $b$ uniformly and independently from $\{0,1,\ldots,P-1\}$.

The resulting function is

$$
h_{a,b}(x)=((ax+b)\bmod P)\bmod m.
$$

The inner remainder produces an integer between 0 and $P-1$. The outer remainder converts it into a valid bucket index. Consider the small example $P=11$, $m=4$. The keys 1 and 5 collide when we use the ordinary modulo function, since both have remainder 1 modulo 4.

| Function | Index of key 1 | Index of key 5 |
| --- | ---: | ---: |
| $x\bmod4$ | 1 | 1 |
| $h_{1,0}(x)$ | 1 | 1 |
| $h_{2,1}(x)$ | 3 | 0 |

Some functions still cause collisions. The purpose of choosing randomly is to control how likely a fixed pair of distinct keys is to collide, rather than guarantee that collisions never occur.

~~~tikz The same keys can reach different buckets under different hash functions
\begin{tikzpicture}
\node[dsa cell] (a) at (0,1.5) {1};
\node[dsa cell] (b) at (1.6,1.5) {5};
\foreach \i in {0,...,3}{
  \node[dsa cell,minimum width=.8cm] (c\i) at (.8*\i,0) {\i};
}
\draw[dsa arrow] (a)--(c1);
\draw[dsa arrow] (b)--(c1);
\node[font=\small] at (1.2,-.65) {$h_{1,0}$};
\node[dsa cell] (d) at (4,1.5) {1};
\node[dsa cell] (e) at (5.6,1.5) {5};
\foreach \i in {0,...,3}{
  \node[dsa cell,minimum width=.8cm] (f\i) at (4+.8*\i,0) {\i};
}
\draw[dsa arrow] (d)--(f3);
\draw[dsa arrow] (e)--(f0);
\node[font=\small] at (5.2,-.65) {$h_{2,1}$};
\end{tikzpicture}
~~~

::: definition Universal hashing
A family of hash functions mapping keys to $m$ buckets is universal if, for every fixed pair of distinct keys $x$ and $y$, selecting a function uniformly at random from that family gives

$$
\Pr[h(x)=h(y)]\leq\frac{1}{m}.
$$
:::

The family above has this property.

::: why Why the prime matters
For distinct keys $x$ and $y$, the values

$$
r=(ax+b)\bmod P,\qquad s=(ay+b)\bmod P
$$

cannot be equal: equality would imply $a(x-y)\equiv0\pmod P$, which is impossible when $P$ is prime and neither factor is zero modulo $P$.

For every ordered pair of distinct residues $r$ and $s$, there is exactly one choice of $a$ and $b$ producing those residues. We can subtract the two equations to solve for $a$, since the nonzero difference $x-y$ has a multiplicative inverse modulo $P$, then determine $b$.

The pair of residues is therefore uniform over all ordered pairs of distinct residues. Once the first residue is known, the second has $P-1$ possible values, of which at most $\lceil P/m\rceil-1$ map to the same bucket. Hence

$$
\Pr[h(x)=h(y)]
\leq\frac{\lceil P/m\rceil-1}{P-1}
\leq\frac{1}{m}.
$$

We do not need modular inverses in the implementation; they explain why the randomly chosen parameters give the claimed bound.
:::

<!-- dsa-anchor: returning-to-expected-lookup-time -->

In the analysis of [separate chaining and load factor](/DSA-Guide/Hash-Tables/Collisions-and-Efficiency/), we said that the expected number of other keys in the bucket of a queried key was at most $\alpha=n/m$. We can now see why a universal hash family is sufficient for this result.

Suppose we store $n$ distinct keys and query a key $x$. For each stored key $y\ne x$, define an indicator variable

$$
I_y=
\begin{cases}
1,&h(x)=h(y),\\
0,&\text{otherwise}.
\end{cases}
$$

The total number of these collisions is $C=\sum_{y\ne x} I_y$.

Since the expected value of an indicator is the probability of its event,

$$
\begin{aligned}
\mathbb{E}[C]
&=\sum_{y\ne x}\mathbb{E}[I_y]\\
&=\sum_{y\ne x}\Pr[h(x)=h(y)]\\
&\leq\frac{n}{m}=\alpha.
\end{aligned}
$$

This uses linearity of expectation: the expectation of a sum is the sum of the expectations. The collision events do not need to be independent for this calculation. Including the cost of hashing and checking a possible matching key, expected chaining lookup takes $O(1+\alpha)$ time under our earlier fixed-size-key assumptions. When $\alpha$ is kept bounded, the expected time is $O(1)$.

The expectation is over the initial random choice of function, for keys and queries fixed independently of that choice. A particular function can still produce poor buckets. This argument is specific to separate chaining. A small pairwise collision probability alone does not establish constant expected probing time for linear probing, where clusters of occupied slots also matter.

### Randomness and correctness

Randomised quicksort is an example of a Las Vegas algorithm: random choices affect the work performed, but the algorithm always produces the correct sorted array. Randomised hash tables likewise retain exact answers.

Monte Carlo algorithms allow some probability of an incorrect answer, or approximate a quantity with a statistical error, in exchange for useful resource bounds.

Bloom filters and HyperLogLog take this second approach. They deliberately discard information about the original keys.

## B. Bloom filters

A hash set can answer whether a key is present. To answer exactly, it must retain enough information to distinguish keys even when they collide.

If the actual records are stored in a database or on disk, where checking a record is relatively expensive, we can maintain a smaller structure that tells us when a lookup is guaranteed to be unnecessary. A Bloom filter answers membership queries using only a bit array. It has $m$ bits, initially zero, and $k$ hash positions for each key.

<!-- dsa-anchor: insertion-and-membership -->

### Insertion, membership and false positives

To insert a key, calculate its $k$ hash positions and set all the corresponding bits to 1.

~~~tikz Inserting a key whose hash positions are 1, 4 and 6
\begin{tikzpicture}
\foreach \i in {0,...,7}{
  \node[dsa cell,minimum width=.8cm] (a\i) at (.8*\i,0) {0};
  \node[dsa index] at (.8*\i,.55) {\i};
}
\draw[dsa arrow] (2.8,-.5)--(2.8,-1.25);
\foreach \i/\v in {0/0,1/1,2/0,3/0,4/1,5/0,6/1,7/0}{
  \ifnum\v=1
    \node[dsa cell,dsa highlight,minimum width=.8cm] at (.8*\i,-1.8) {\v};
  \else
    \node[dsa cell,minimum width=.8cm] at (.8*\i,-1.8) {\v};
  \fi
  \node[dsa index] at (.8*\i,-2.35) {\i};
}
\end{tikzpicture}
~~~

To query a key, calculate the same positions again.

- If any queried bit is zero, the key has not been inserted.
- If all queried bits are one, the key may have been inserted.

| Query positions in the example | Bits | Result |
| --- | --- | --- |
| 1, 4, 6 | 1, 1, 1 | Possibly present |
| 1, 2, 6 | 1, 0, 1 | Definitely absent |

A different key could produce positions that have already been set by other insertions. Since the filter does not retain the keys, it cannot resolve that collision.

::: definition False positive
A false positive occurs when a membership query reports that an absent key may be present.
:::

An insertion-only Bloom filter can return false positives but cannot return false negatives: inserting a key sets every position it will later query, and insertions never clear those bits.

We must not clear bits to delete an item, since other items may depend on the same positions. An ordinary Bloom filter supports insertion and approximate membership, not general deletion.

~~~pseudocode
PROCEDURE add(x)
    FOR j FROM 0 TO k-1
        bits[hash_j(x) MOD m] ← 1

FUNCTION possibly_contains(x)
    FOR j FROM 0 TO k-1
        IF bits[hash_j(x) MOD m] = 0
            RETURN false
    RETURN true
~~~

A database can skip its full lookup when the filter returns false. If the filter returns true, the actual record must still be checked.

<!-- dsa-anchor: deriving-the-false-positive-probability -->

For this analysis, assume that each distinct key produces $k$ independent uniform positions, with replacement, in the $m$-bit array. Assume that the absent query key's positions are independent of the inserted keys.

Focus on a particular bit. The probability that a single placement misses it is $1-1/m$.

After inserting $n$ distinct keys, there have been kn independent placements. The probability that the bit is still zero is exactly

$$
q_0=\left(1-\frac1m\right)^{kn}
$$

under this ideal model. Repeated insertions of the same key do not count as additional independent placements.

For large $m$ we can use the exponential approximation

$$
q_0\approx e^{-kn/m}.
$$

A particular bit is therefore one with probability $1-q_0$. A false positive occurs when all $k$ queried positions are set. If a realised filter has $s$ set bits, the conditional probability of a false positive for a fresh independent query is exactly $(s/m)^k$. The number $s$ itself varies between filters.

Approximating its fraction of set bits by its expected value gives the usual expression

$$
\boxed{p_{\mathrm{fp}}\approx(1-e^{-kn/m})^k}.
$$

This is an approximation, not an exact guarantee for every realised filter. It becomes useful in a suitable large-filter hashing model. The $k$-bit events are not generally independent after averaging over the random filter.

<!-- dsa-anchor: choosing-the-size-and-number-of-hashes -->

Both $m$ and $k$ affect the probability of a false positive. Increasing $m$ gives the same insertions more space. Increasing $k$ means that an absent query must match more positions, but also means that each insertion sets more bits.

For a fixed positive number $n$ of distinct keys and a fixed number $m$ of bits, the usual approximation is minimised near

$$
k=\frac{m}{n}\ln2.
$$

At this setting, roughly half the bits remain zero and half are one. The integer value of $k$ is chosen near this optimum.

::: example Designing a Bloom filter
For example, we expect 1000 distinct keys and allocate 10000 bits.

The approximate optimal number of hash positions is

$$
k=\frac{10000}{1000}\ln2\approx6.93.
$$

Choose $k=7$. The approximate false-positive probability is

$$
(1-e^{-7\cdot1000/10000})^7
\approx0.00819.
$$

This is about 0.82% for an absent query under the model. It does not mean exactly that fraction of all queries will return a false positive.
:::

If more distinct keys are inserted than planned, the set-bit fraction increases and the error rate rises. In the extreme, every bit becomes one and every query returns possibly present.

Each operation needs at most $k$ hash computations, giving $O(k)$ time for constant-cost hashing of fixed-size keys. A packed implementation uses $m$ bits plus its hashing parameters. Our C++ example uses `vector<bool>`; the Python example uses one byte per position for simplicity.

~~~context
{"title":"Fast membership checks","paragraphs":["A database or caching service can use a Bloom filter to avoid looking for records that are definitely absent. Possible matches still require checking the actual record.","Redis provides Bloom filter operations such as BF.ADD and BF.EXISTS. The filter can be configured for an expected number of entries and a target error rate."],"reference":{"label":"Redis Bloom filter documentation","url":"https://redis.io/docs/latest/develop/data-types/probabilistic/bloom-filter/"},"image":"servers","caption":"Computer servers mounted in racks, CSIRO ScienceImage."}
~~~

## C. HyperLogLog

A Bloom filter can rule out membership but cannot tell us exactly how many keys it contains. If we instead want to estimate the number of distinct keys, we can use a different property of hashing.

HyperLogLog (HLL) is a probabilistic structure for estimating cardinality, the number of distinct elements in a collection. It stores neither the keys nor a bit position for every key.

<!-- dsa-anchor: rare-events-in-hash-values -->

### Registers and cardinality estimation

Under an ideal uniform hash model, each bit of a fixed-width hash behaves like an independent fair coin toss.

A hash begins with at least $r$ zero bits only when its first $r$ bits are all zero (provided $r$ does not exceed the hash width). Hence

$$
\Pr[\text{at least }r\text{ leading zeros}]
=2^{-r}.
$$

~~~tikz Longer initial runs of zero bits occur less often
\begin{tikzpicture}[x=1.15cm,y=3cm]
\draw[dsa arrow] (0,0)--(4.7,0) node[right]{$r$};
\draw[dsa arrow] (0,0)--(0,1.15) node[above]{$P$};
\foreach \i/\v/\lab in {1/.5/{1/2},2/.25/{1/4},3/.125/{1/8},4/.0625/{1/16}}{
\draw[fill=dsablue,draw=dsablueedge] (\i-.25,0) rectangle (\i+.25,\v);
\node[above,font=\small] at (\i,\v){$\lab$};
\node[below,font=\scriptsize] at (\i,0){\i};
}
\end{tikzpicture}
~~~

An unusually long run of zeros is unlikely to appear in a small collection of independent hashes. Observing one suggests that many distinct keys may have been seen. If the longest observed run contains $r$ zeros, $2^r$ gives a rough scale for the number of samples. It is not a reliable estimate on its own: a small collection could contain an unusually rare hash, and a large collection might not. Repeated identifiers always produce the same hash, so repeated visits provide no new evidence about the number of distinct identifiers.

<!-- dsa-anchor: from-one-observation-to-many-registers -->

Instead of keeping a single maximum, HLL divides hash values among $m$ registers, where $m=2^p$. We use $p$ bits to choose the register. The remaining bits provide the rank, defined as one plus the number of leading zeros. Each register records the largest rank observed for its group.

~~~tikz The lowest two bits select a register and the remaining bits determine the rank
\begin{tikzpicture}
\foreach \i/\v in {0/0,1/0,2/1,3/0,4/1,5/1}{
  \ifnum\i>3
    \node[dsa cell,dsa highlight,minimum width=.8cm] (b\i) at (.8*\i,0) {\v};
  \else
    \node[dsa cell,minimum width=.8cm] (b\i) at (.8*\i,0) {\v};
  \fi
}
\draw[dsa edge] (-.4,.55)--(2.8,.55);
\draw[dsa edge] (2.8,-.5)--(4.4,-.5);
\node[font=\small] at (1.2,.9) {Rank: $2+1=3$};
\node[font=\small] at (3.6,-.9) {Register: 3};
\end{tikzpicture}
~~~

Register numbering uses the binary value of the selected bits. Counting leading zeros must respect the fixed width of the remaining bits, including their initial zeros. An all-zero remaining part of width $b$ has rank $b+1$.

This example uses six-bit hashes and four registers. The two lowest bits select the register, leaving four bits for the rank.

| Hash (rank bits / register bits) | Register | Rank | Registers after update |
| --- | ---: | ---: | --- |
| `0100 / 00` | 0 | 2 | [2, 0, 0, 0] |
| `1010 / 01` | 1 | 1 | [2, 1, 0, 0] |
| `0010 / 11` | 3 | 3 | [2, 1, 0, 3] |
| `1100 / 00` | 0 | 1 | [2, 1, 0, 3] |
| `0110 / 11` | 3 | 2 | [2, 1, 0, 3] |
| `0100 / 00` (repeat) | 0 | 2 | [2, 1, 0, 3] |

There are five distinct hashes in this trace, but the registers cannot recover that exact count. Two different hashes may contribute the same register and rank, and a lower rank does not replace a higher one.

~~~pseudocode
PROCEDURE add(x)
    h ← HASH64(x)
    j ← lowest p bits of h
    rest ← remaining 64-p bits of h
    rank ← 1 + number of leading zeros in rest
    R[j] ← MAX(R[j],rank)
~~~

<!-- dsa-anchor: estimating-the-cardinality -->

The registers store information about the scale of the number of distinct hashes assigned to each group. To combine these observations, the standard raw HLL estimator uses a harmonic-style average of the quantities $2^{R_j}$. Instead of allowing a single large rank to dominate an arithmetic average, the estimator uses the sum of the reciprocals.

$$
\widehat N=\alpha_m\frac{m^2}{\sum_{j=0}^{m-1}2^{-R_j}}.
$$

Here $R_j$ is the value of register $j$ and $\alpha_m$ is a calibration constant (unrelated to the hash table load factor). The derivation of this estimator and the calibration constant is beyond the scope of this chapter.

For small cardinalities, the raw estimator can overestimate. Many registers have not been used, and these empty registers provide useful information of their own.

### Small-range correction (optional mathematical detail)

The occupancy calculation is similar to the one we used for Bloom filters.

A particular register remains empty if none of $N$ distinct independent hash values chooses it. Let $Z$ denote the number of empty registers. Its expected value is therefore

$$
\mathbb E[Z]=m\left(1-\frac1m\right)^N
\approx me^{-N/m}.
$$

Using the observed number $z$ of empty registers in place of the expected value and rearranging gives

$$
\widehat N_{\mathrm{small}}
=m\ln\left(\frac{m}{z}\right).
$$

The teaching estimator below uses this correction when the raw estimate is at most 2.5m and there is at least one empty register.

::: example Estimating the count from the previous trace
Our toy register array is [2, 1, 0, 3]. For illustration, applying the approximation $\alpha_m=0.7213/(1+1.079/m)$ at $m=4$ gives about 0.5681. Four registers are too few for practical HLL estimation; this is just a numerical demonstration of the formula.

| Register | Contribution $2^{-R_j}$ |
| ---: | ---: |
| 2 | 0.25 |
| 1 | 0.5 |
| 0 | 1 |
| 3 | 0.125 |

The denominator is 1.875, so the raw estimate is about 4.85.

There is one empty register. The small-range estimate is

$$
4\ln(4/1)\approx5.55.
$$

The actual number of distinct hashes is 5. Neither estimate is required to equal the true count.
:::

~~~pseudocode
FUNCTION estimate()
    denominator ← SUM(2^(-R[j])) over all registers
    raw ← alpha * m*m / denominator
    z ← number of zero registers
    IF raw ≤ 2.5*m AND z > 0
        RETURN m * ln(m/z)
    RETURN raw
~~~

<!-- dsa-anchor: accuracy-and-storage -->

### Accuracy, storage and merging

For standard HLL in its usual estimation range and ideal hashing model, the relative standard error is approximately

$$
\frac{1.04}{\sqrt m}.
$$

This describes the typical variability of the estimate across random hashes, not a maximum error. With 1024 registers, it is about 3.25%. Smaller register arrays use less memory, but give more variable estimates.

The number of registers determines the storage requirement, rather than the number of identifiers inserted. With fixed-width hashes, updating needs $O(1)$ time, estimating requires $\Theta(m)$ time, and register storage is $\Theta(m)$ fixed-width entries. A packed implementation needs only enough bits per register to represent the possible ranks. The example programs use ordinary integers for readability. The finite hash width also limits the useful range of cardinalities. The example uses 64-bit hashes and 1024 registers and omits production large-range and additional bias corrections.

<!-- dsa-anchor: merging-summaries -->

Suppose two servers each maintain an HLL of their visitors. Adding the estimated counts would count users who visit both servers more than once. Instead, each register in the combined summary takes the maximum of the corresponding registers.

~~~array
{"values":[2,1,0,3],"caption":"First summary"}
~~~

~~~array
{"values":[1,3,2,2],"caption":"Second summary"}
~~~

~~~array
{"values":[2,3,2,3],"caption":"Register-wise maximum"}
~~~

The combined registers are exactly those we would obtain by inserting the union of the two input collections into one compatible summary. The estimate of the cardinality remains approximate. The summaries must use the same hash function, hash configuration, register precision and rank convention. Merging takes $\Theta(m)$ time.

~~~context
{"title":"Counting unique visitors","paragraphs":["Redis HyperLogLog estimates how many distinct elements have been added using PFADD and PFCOUNT. Multiple summaries can be combined with PFMERGE, such as combining daily counts into a count of unique visitors across a week without adding the daily totals.","The result is an estimate of distinct identifiers, not a list of the visitors."],"reference":{"label":"Redis HyperLogLog documentation","url":"https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/"}}
~~~

## D. Skip lists

Unlike Bloom filters and HyperLogLog, skip lists retain the original keys and support exact membership. We use randomness to improve search performance rather than to reduce the information stored about the keys. Searching a sorted linked list can take linear time because we cannot jump directly to an index.

Skip lists add extra forward links to skip entire portions of the list without requiring the rotations used by a balanced BST.

<!-- dsa-anchor: levels-of-forward-links -->

### Structure and random levels

A skip list keeps the elements in sorted order at its lowest level. Nodes may also appear at higher levels, which act as shortcuts.

~~~tikz A skip list with three levels and a header sentinel
\begin{tikzpicture}
\foreach \i/\v in {0/{HEAD},1/2,2/5,3/8,4/12,5/19}{
  \node[dsa cell,minimum width=.9cm] (b\i) at (1.3*\i,0) {\v};
}
\foreach \i/\j in {0/1,1/2,2/3,3/4,4/5}{\draw[dsa arrow] (b\i)--(b\j);}
\node[dsa cell,minimum width=.9cm] (h1) at (0,1.2) {HEAD};
\node[dsa cell,minimum width=.9cm] (a1) at (1.3,1.2) {2};
\node[dsa cell,dsa highlight,minimum width=.9cm] (c1) at (3.9,1.2) {8};
\node[dsa cell,minimum width=.9cm] (e1) at (6.5,1.2) {19};
\draw[dsa arrow] (h1)--(a1)--(c1)--(e1);
\node[dsa cell,minimum width=.9cm] (h2) at (0,2.4) {HEAD};
\node[dsa cell,minimum width=.9cm] (a2) at (1.3,2.4) {2};
\node[dsa cell,minimum width=.9cm] (e2) at (6.5,2.4) {19};
\draw[dsa arrow] (h2)--(a2)--(e2);
\foreach \x/\y in {h2/h1,h1/b0,a2/a1,a1/b1,c1/b3,e2/e1,e1/b5}{\draw[dsa edge,dashed] (\x)--(\y);}
\node[dsa index] at (-.9,0) {0};
\node[dsa index] at (-.9,1.2) {1};
\node[dsa index] at (-.9,2.4) {2};
\end{tikzpicture}
~~~

The header is a sentinel with forward links at every possible level. Nodes shown above one another are the same logical node with multiple forward links, not separate stored copies of the key. Start at the highest level of the header. Move right while the next key is smaller than the target. If the next key would reach or pass the target, or no next node exists, move down one level. At level 0, the next node is either the target or the first key greater than it (if any).

For target 8, we move from the header to 2 at level 2, drop to level 1 and then level 0 because the next key on level 1 is already 8. At level 0, we move past 5 and find 8 as its successor. This search can record the last node before the target at every level, which is useful for insertion and deletion.

~~~pseudocode
FUNCTION predecessors(x)
    current ← header
    update ← MAX_LEVEL entries
    FOR level FROM MAX_LEVEL-1 DOWN TO 0
        WHILE current.next[level] exists AND current.next[level].key < x
            current ← current.next[level]
        update[level] ← current
    RETURN update

FUNCTION contains(x)
    update ← predecessors(x)
    candidate ← update[0].next[0]
    RETURN candidate exists AND candidate.key = x
~~~

<!-- dsa-anchor: randomly-choosing-levels -->

Every new node has at least one forward link, at level 0. Flip a fair coin to decide whether it also gets a link at level 1. If promoted, repeat for the next level, stopping at the first failed promotion or at a chosen cap.

| Level (index) | Probability that a node reaches it | Expected number of nodes |
| ---: | ---: | ---: |
| 0 | 1 | $n$ |
| 1 | $1/2$ | $n/2$ |
| 2 | $1/4$ | $n/4$ |
| 3 | $1/8$ | $n/8$ |

This uses the same geometric probability idea as HLL, but the random outcome determines the structure's shape instead of an estimate.

~~~pseudocode
FUNCTION random_level()
    height ← 1
    WHILE height < MAX_LEVEL AND fair coin grants promotion
        height ← height + 1
    RETURN height
~~~

Here height counts the number of forward links. A node with height $h$ appears on levels 0 through $h-1$.

<!-- dsa-anchor: insertion-and-deletion -->

### Operations and expected complexity

Once we have recorded each predecessor, insertion is a series of linked-list operations. For each level that the new node occupies, make its forward link point to the old successor and then make the predecessor point to the new node.

~~~tikz Inserting key 5 with two forward links
\begin{tikzpicture}
\node[dsa cell] (a) at (0,0) {2};
\node[dsa cell,dsa highlight] (b) at (2,0) {5};
\node[dsa cell] (c) at (4,0) {8};
\node[dsa cell] (d) at (0,1.2) {2};
\node[dsa cell,dsa highlight] (e) at (2,1.2) {5};
\node[dsa cell] (f) at (4,1.2) {8};
\draw[dsa edge,dashed] (a) to[bend right=25] (c);
\draw[dsa edge,dashed] (d) to[bend left=25] (f);
\draw[dsa arrow] (a)--(b)--(c);
\draw[dsa arrow] (d)--(e)--(f);
\draw[dsa edge,dashed] (d)--(a) (e)--(b) (f)--(c);
\end{tikzpicture}
~~~

~~~pseudocode
FUNCTION insert(x)
    update ← predecessors(x)
    candidate ← update[0].next[0]
    IF candidate exists AND candidate.key = x
        RETURN false
    node ← NEW NODE(x,random_level())
    FOR level FROM 0 TO node.height-1
        node.next[level] ← update[level].next[level]
        update[level].next[level] ← node
    RETURN true

FUNCTION erase(x)
    update ← predecessors(x)
    candidate ← update[0].next[0]
    IF candidate does not exist OR candidate.key ≠ x
        RETURN false
    FOR level FROM 0 TO candidate.height-1
        update[level].next[level] ← candidate.next[level]
    RELEASE candidate
    RETURN true
~~~

Deleting a node requires bypassing it on every level it occupies. We must not release a node in C++ while higher levels still reference it.

<!-- dsa-anchor: why-searching-is-efficient-in-expectation -->

At level $i$, the expected number of nodes is $n/2^i$. Around level $\log_2 n$, we expect only a constant number of nodes. To understand the work at each level, consider tracing the search path backwards. A horizontal step towards a predecessor has a probability of about one-half of finding a node that was promoted to the next level. Under independent promotions, this gives an expected constant number of horizontal steps per level below the top.

With a height cap chosen around $\log_2 n$ (for a suitable maximum collection size), there are logarithmically many levels and an expected constant amount of horizontal work per level. Search, insertion and deletion therefore take expected $O(\log n)$ time. The randomness does not guarantee that the list is balanced. If no nodes are promoted, searching reduces to a linear linked-list search. With $L$ possible levels, the worst-case time is $O(n+L)$: the search moves horizontally past at most $n$ nodes in total and drops at most $L$ levels.

The expected number of forward links for a node is

$$
1+\frac12+\frac14+\cdots=2
$$

without a cap, and less than two with a finite cap. Thus expected storage is $O(n+L)$ for a maximum of $L$ levels, including the header. In the worst case, it is $O(nL+L)$.

The examples use a cap of 32 levels, which is sufficient for practical teaching-sized collections. Since the implementation examines every level, its search cost includes the cap. If $n$ grows arbitrarily large with a fixed cap, the expected logarithmic bound cannot hold indefinitely. Expected performance also assumes that the operations do not adapt adversarially to the random promotion outcomes.

## E. Comparing probabilistic choices

The structures in this chapter solve different problems.

| Structure | Question | Result | Storage |
| --- | --- | --- | --- |
| Randomised hash table (chaining) | Is this key stored? | Exact | $O(n+m)$ |
| Bloom filter | Can we rule out this key? | Definitely absent or possibly present | $m$ bits and hash parameters, packed |
| HyperLogLog | How many distinct keys? | Statistical estimate | $\Theta(m)$ registers |
| Skip list | Is this key stored in an ordered collection? | Exact | Expected $O(n+L)$ |

Here $n$ counts stored distinct keys, $m$ counts buckets, bits or registers depending on the structure, and $L$ is the skip list level cap. A randomised hash table and a skip list maintain the original keys. Randomness affects their performance, not the correctness of their membership answers. A Bloom filter and HyperLogLog maintain summaries rather than the keys themselves. Their storage advantage comes from allowing a restricted form of uncertainty: one-sided membership error or an approximate distinct count. The appropriate choice depends on what the program actually needs to know.

## F. Implementations

Each language block contains all four examples and a self-contained test block. The universal hash example uses integer keys in the range $0\leq x<P$, with a fixed prime $P=2147483647$ and $1\leq m\leq P$. Its products fit in unsigned 64-bit arithmetic. Bloom and HLL accept nonnegative integer keys representable in 64 bits. Bloom requires positive $m$ and $k$. Both use a fixed 64-bit mixing function, built from bit shifts, XOR and multiplication, to spread input bits. Unsigned arithmetic wraps modulo $2^{64}$ in C++; in Python we explicitly apply a 64-bit mask to obtain the same result.

The mixing function uses unsigned wraparound to spread changes across the hash bits. Its particular constants are not part of the mathematical derivations. The code is a practical teaching example, not a cryptographic hash or a proof of independent uniform hashing. Bloom derives several positions by mixing differently salted versions of the same key. These are deterministic, not proven independent random hash functions. HLL uses one consistent hash for all summaries so they can be merged.

The skip list generates random levels independently of the stored keys. It allows a seed to be provided so that the tests are repeatable. A fixed seed alone does not justify a guarantee against adversarial operation sequences.

### C++17

~~~cpp
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <cstddef>
#include <cstdint>
#include <random>
#include <vector>
using namespace std;

using U = uint64_t;

// Mix the bits of a 64-bit integer.
U mix(U x) {
    x += 0x9e3779b97f4a7c15ULL;
    x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
    x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
    return x ^ (x >> 31);
}

struct UniversalHash {
    static constexpr U prime = 2147483647;
    U a;
    U b;
    U m;

    UniversalHash(U m, mt19937_64& random_generator) : m(m) {
        a = uniform_int_distribution<U>(1, prime - 1)(random_generator);
        b = uniform_int_distribution<U>(0, prime - 1)(random_generator);
    }

    U operator()(U x) const {
        return ((a * x + b) % prime) % m;
    }
};

struct Bloom {
    vector<bool> bits;
    int k;

    Bloom(int m, int k) : bits(m), k(k) {
    }

    // Derive multiple bit positions from the key.
    size_t pos(U x, int j) const {
        return mix(x ^ mix(U(j))) % bits.size();
    }

    void add(U x) {
        for (int j = 0; j < k; ++j) {
            bits[pos(x, j)] = true;
        }
    }

    bool possibly_contains(U x) const {
        for (int j = 0; j < k; ++j) {
            if (!bits[pos(x, j)]) {
                return false;
            }
        }
        return true;
    }
};

struct HLL {
    static constexpr int p = 10, m = 1 << p;
    array<int, m> registers{};

    void add(U x) {
        U h = mix(x);
        U rest = h >> p;
        int j = h & (m - 1);
        int rank = 1;
        // Examine the remaining 64-p bits from left to right.
        for (int bit = 63 - p; bit >= 0; --bit) {
            if (rest & (U(1) << bit)) {
                break;
            }
            ++rank;
        }
        registers[j] = max(registers[j], rank);
    }

    // Estimate cardinality from the register values.
    double estimate() const {
        double sum = 0;
        int z = 0;
        for (int v : registers) {
            sum += ldexp(1.0, -v);
            if (v == 0) {
                ++z;
            }
        }
        double raw = (0.7213 / (1 + 1.079 / m)) * m * m / sum;
        if (raw <= 2.5 * m && z > 0) {
            return m * log(double(m) / z);
        }
        return raw;
    }

    // Take the maximum register from either sketch.
    void merge(const HLL& other) {
        for (int j = 0; j < m; ++j) {
            registers[j] = max(registers[j], other.registers[j]);
        }
    }
};

class SkipList {
    static constexpr int MAX_LEVEL = 32;

    struct Node {
        int key;
        vector<Node*> next;

        Node(int x, int level) : key(x), next(level, nullptr) {
        }
    };

    Node head{0, MAX_LEVEL};
    mt19937 random_generator;

    int random_level() {
        int height = 1;
        while (height < MAX_LEVEL && random_generator() % 2 == 0) {
            ++height;
        }
        return height;
    }

    // Find the nearest predecessor at each level.
    array<Node*, MAX_LEVEL> predecessors(int x) {
        array<Node*, MAX_LEVEL> update{};
        Node* current = &head;
        for (int level = MAX_LEVEL - 1; level >= 0; --level) {
            while (current->next[level] &&
                   current->next[level]->key < x) {
                current = current->next[level];
            }
            update[level] = current;
        }
        return update;
    }

public:
    explicit SkipList(unsigned seed = random_device{}())
        : random_generator(seed) {
    }
    SkipList(const SkipList&) = delete;
    SkipList& operator=(const SkipList&) = delete;

    ~SkipList() {
        Node* p = head.next[0];
        while (p) {
            Node* q = p->next[0];
            delete p;
            p = q;
        }
    }

    bool contains(int x) {
        auto update = predecessors(x);
        Node* candidate = update[0]->next[0];
        return candidate && candidate->key == x;
    }

    bool insert(int x) {
        auto update = predecessors(x);
        Node* candidate = update[0]->next[0];
        if (candidate && candidate->key == x) {
            return false;
        }
        int height = random_level();
        Node* node = new Node(x, height);
        for (int level = 0; level < height; ++level) {
            node->next[level] = update[level]->next[level];
            update[level]->next[level] = node;
        }
        return true;
    }

    // Remove references to the deleted node at every level.
    bool erase(int x) {
        auto update = predecessors(x);
        Node* candidate = update[0]->next[0];
        if (!candidate || candidate->key != x) {
            return false;
        }
        for (int level = 0; level < int(candidate->next.size()); ++level) {
            update[level]->next[level] = candidate->next[level];
        }
        delete candidate;
        return true;
    }
};
~~~

~~~cpp-test
int main() {
    mt19937_64 random_generator(42);
    UniversalHash h(97, random_generator);
    assert(h(10) < 97 && h(10) == h(10));
    Bloom b(10000, 7);
    assert(!b.possibly_contains(5));
    for (U i = 0; i < 1000; ++i) {
        b.add(i);
    }
    for (U i = 0; i < 1000; ++i) {
        assert(b.possibly_contains(i));
    }
    // Different keys can share all the same positions.
    Bloom tiny(1, 1);
    tiny.add(10);
    assert(tiny.possibly_contains(11));

    HLL a, c, all;
    assert(a.estimate() == 0);
    for (U i = 0; i < 10000; ++i) {
        all.add(i);
        (i < 5000 ? a : c).add(i);
    }
    a.merge(c);
    assert(a.registers == all.registers);
    auto old = a.registers;
    a.add(123);
    assert(old == a.registers);
    // A deterministic smoke test, not an error guarantee.
    assert(abs(a.estimate() - 10000) < 1500);
    SkipList s(23);
    assert(s.insert(-2) && s.insert(5) && s.insert(0));
    assert(!s.insert(5) && s.contains(-2) && !s.contains(7));
    assert(s.erase(0) && !s.erase(0) && !s.contains(0));
    assert(s.contains(5) && s.contains(-2));
    assert(s.erase(-2) && s.erase(5));
    assert(!s.contains(5) && !s.contains(-2));
}
~~~

The C++ skip list owns its nodes, so the destructor follows the base level and deletes each node once. Copying the list is disabled to avoid two lists owning the same nodes.

### Python

~~~python
import math
import random

# Mix the bits of a 64-bit integer.
MASK = (1 << 64) - 1


def mix(x):
    x = (x + 0x9E3779B97F4A7C15) & MASK
    x = ((x ^ (x >> 30)) * 0xBF58476D1CE4E5B9) & MASK
    x = ((x ^ (x >> 27)) * 0x94D049BB133111EB) & MASK
    return x ^ (x >> 31)


class UniversalHash:
    prime = 2147483647

    def __init__(self, m, random_generator):
        self.m = m
        self.a = random_generator.randrange(1, self.prime)
        self.b = random_generator.randrange(self.prime)

    def __call__(self, x):
        return ((self.a * x + self.b) % self.prime) % self.m


class Bloom:
    def __init__(self, m, k):
        self.bits = bytearray(m)
        self.k = k

    # Derive each bit position from the key.
    def position(self, x, j):
        return mix(x ^ mix(j)) % len(self.bits)

    def add(self, x):
        for j in range(self.k):
            i = self.position(x, j)
            self.bits[i] = 1

    def possibly_contains(self, x):
        for j in range(self.k):
            i = self.position(x, j)
            if self.bits[i] == 0:
                return False
        return True


class HLL:
    p = 10
    m = 1 << p

    def __init__(self):
        self.registers = [0] * self.m

    def add(self, x):
        h = mix(x)
        j = h & (self.m - 1)
        rest = h >> self.p
        # bit_length omits leading zeros.
        rank = 1 + (64 - self.p) - rest.bit_length()
        self.registers[j] = max(self.registers[j], rank)

    # Estimate cardinality from the register values.
    def estimate(self):
        total = 0.0
        zeros = 0
        for rank in self.registers:
            total += 2.0 ** (-rank)
            if rank == 0:
                zeros += 1
        raw = (0.7213 / (1 + 1.079 / self.m)) * self.m**2 / total
        if raw <= 2.5 * self.m and zeros > 0:
            return self.m * math.log(self.m / zeros)
        return raw

    # Take the maximum register from either sketch.
    def merge(self, other):
        for i in range(self.m):
            self.registers[i] = max(self.registers[i], other.registers[i])


class Node:
    def __init__(self, key, level):
        self.key = key
        self.next = [None] * level


class SkipList:
    MAX_LEVEL = 32

    def __init__(self, seed=None):
        self.head = Node(None, self.MAX_LEVEL)
        self.random_generator = random.Random(seed)

    def random_level(self):
        height = 1
        while height < self.MAX_LEVEL:
            if self.random_generator.randrange(2) != 0:
                break
            height += 1
        return height

    # Find the nearest predecessor at each level.
    def predecessors(self, x):
        current = self.head
        update = [None] * self.MAX_LEVEL

        for level in range(self.MAX_LEVEL - 1, -1, -1):
            while (current.next[level] is not None
                   and current.next[level].key < x):
                current = current.next[level]
            update[level] = current

        return update

    def contains(self, x):
        update = self.predecessors(x)
        candidate = update[0].next[0]
        return candidate is not None and candidate.key == x

    def insert(self, x):
        update = self.predecessors(x)
        candidate = update[0].next[0]
        if candidate is not None and candidate.key == x:
            return False

        height = self.random_level()
        node = Node(x, height)
        for level in range(height):
            node.next[level] = update[level].next[level]
            update[level].next[level] = node

        return True

    def erase(self, x):
        update = self.predecessors(x)
        candidate = update[0].next[0]
        if candidate is None or candidate.key != x:
            return False

        for level in range(len(candidate.next)):
            update[level].next[level] = candidate.next[level]

        return True
~~~

~~~python-test
h = UniversalHash(97, random.Random(42))
assert 0 <= h(10) < 97 and h(10) == h(10)
b = Bloom(10000, 7)
assert not b.possibly_contains(5)
for i in range(1000):
    b.add(i)
assert all(b.possibly_contains(i) for i in range(1000))
# A one-bit filter illustrates a possible false positive.
tiny = Bloom(1, 1)
tiny.add(10)
assert tiny.possibly_contains(11)

a, c, whole = HLL(), HLL(), HLL()
assert a.estimate() == 0
for i in range(10000):
    whole.add(i)
    if i < 5000:
        a.add(i)
    else:
        c.add(i)
a.merge(c)
assert a.registers == whole.registers
old = a.registers.copy()
a.add(123)
assert a.registers == old
# A deterministic smoke test, not an error guarantee.
assert abs(a.estimate() - 10000) < 1500
s = SkipList(23)
assert s.insert(-2) and s.insert(5) and s.insert(0)
assert not s.insert(5) and s.contains(-2) and not s.contains(7)
assert s.erase(0) and not s.erase(0) and not s.contains(0)
assert s.contains(5) and s.contains(-2)
assert s.erase(-2) and s.erase(5)
assert not s.contains(5) and not s.contains(-2)
~~~

Python uses ordinary object references for skip list nodes. After a deleted node has been bypassed on every level and no references remain, its storage can be reclaimed automatically. The tests verify the guaranteed behaviour of each structure: stable hash indices, no Bloom false negatives, duplicate-insensitive HLL updates, compatible merging and exact skip list operations. The HLL estimate check is only a smoke test on one fixed input, not a proof of its statistical error.

The purpose of using probability is different in each case. Randomising a hash function or a skip list's levels changes the expected cost of exact operations. Storing a summary changes the information available to answer a query. The mathematical assumptions determine which guarantees can be made.
