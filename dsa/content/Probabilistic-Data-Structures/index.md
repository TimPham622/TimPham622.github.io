---
title: Probabilistic data structures
group: Advanced topics
order: 30
---

Probabilistic structures use randomness to trade memory, accuracy or expected work.


Imagine an online service receiving millions of requests. Storing every distinct identifier might become quite expensive. In some situations we still need an exact answer, but in others an estimate or a quick way to rule out possibilities will do. We'll also look at how randomness can help us perform exact operations efficiently on average, which is a separate idea.

## A. Hashing and randomness

Randomised hashing reduces the risk of repeatedly encountering poor key distributions.

A probability distribution describes the possible outcomes of a random experiment and their probabilities. When analysing hashing, imagine selecting a function from a family of functions before any records are inserted. The random choice is the function, not the answer to every lookup. For a fixed pair of different keys, we can study the probability that the chosen function places them together.

Keep in mind that once we've picked the function, we're going to use that same function for all our lookups. Choosing it randomly doesn't mean the answers have to be random. It's much like inspecting a collection of records in a random order: that doesn't change which records are present.


In the [Hash Tables chapter](/DSA-Guide/Hash-Tables/) we took the number produced by a hash function and used it to choose a bucket. We ran into trouble when many keys ended up in the same bucket. Here I'd like to choose the hash function randomly from a family, so a fixed collection of keys is less likely to keep causing collisions.

For example, let $p$ be a prime larger than every nonnegative integer key. Choose $a$ uniformly from 1 through $p-1$ and $b$ from 0 through $p-1$. A hash function from this family is

$$
h(x)=((ax+b)\bmod p)\bmod m.
$$

Here $m$ is the number of buckets. The first remainder spreads the keys over $p$ possible values; the second maps those values to bucket indices. For distinct keys in the given range, the first step gives distinct values. Random $a$ and $b$ distribute their ordered pair uniformly over distinct residues. Mapping to $m$ roughly equally sized groups gives a collision probability at most $1/m$ for $m\le p$. We choose the parameters once and reuse them for every key in that table. We do not choose a fresh random value on each lookup.

Randomised algorithms can still always return correct results. Randomised quicksort is an example: random choices affect the running time, not whether the final array is sorted. Such algorithms are called Las Vegas algorithms. Monte Carlo algorithms instead allow some probability of an incorrect or approximate answer in exchange for a useful bound on time or space. A Bloom filter has a one-sided error; HyperLogLog gives an estimate. Neither is a replacement for exact storage when exact answers are required.

## B. Bloom filters

A Bloom filter tests membership approximately without false negatives under its insertion-only model.

The complementary probability rule explains why we begin by counting zero bits instead of one bits. A particular bit remains zero only when none of the hash positions has selected it. If each selection independently chooses one of $m$ positions uniformly, a single selection misses the bit with probability $1-1/m$. Repeated independent misses multiply. Subtracting the resulting probability from one gives the probability that the bit has become one.

When checking an absent key, a false positive needs every queried bit to be one. A single zero is enough to rule the key out. This gives us an approximate probability model for the filter's one-sided error, rather than a guarantee that a certain percentage of queries must fail.


Suppose a browser or database has a large collection of identifiers stored somewhere slow to access. A small preliminary structure can answer "definitely absent" or "possibly present." If the answer is absent, skip the slower lookup. If possibly present, check the original store.

A Bloom filter is an array of $m$ bits (each initially zero) and $k$ hash functions that each choose one bit position. To insert a key, set its $k$ positions to one. To test membership, inspect the same positions. If any bit is zero, the key was never inserted: inserting it would have set that bit. If all are one, the key may be present, but other keys may have set those positions.

~~~tikz Bloom filter with positions one, four and six set; a query requiring position two is definitely absent
\begin{tikzpicture}
\foreach \i/\v in {0/0,1/1,2/0,3/0,4/1,5/0,6/1,7/0}{
\ifnum\v=1
\node[dsa cell,dsa highlight,minimum width=.8cm] (b\i) at (.8*\i,0) {\v};
\else
\node[dsa cell,minimum width=.8cm] (b\i) at (.8*\i,0) {\v};
\fi
\node[dsa index] at (.8*\i,.55) {\i};
}
\node[dsa cell] (q) at (2,-1.5) {Query};
\draw[dsa arrow] (q)--(b1);
\draw[dsa arrow] (q)--(b2);
\draw[dsa arrow] (q)--(b6);
\end{tikzpicture}
~~~

An ordinary Bloom filter never reports an inserted key absent, as long as bits are not cleared and the same hash functions are used. It can report an absent key as possibly present (false positive). Deletion cannot simply clear the bits because another key may rely on them.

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

Assume independent, uniformly distributed hash positions. One hash misses a particular bit with probability $1-1/m$. After inserting $n$ keys using $k$ positions each, the probability that bit remains zero is approximately $(1-1/m)^{kn}$, close to $\exp(-kn/m)$. A query for an absent key is a false positive when all $k$ of its positions are already one. The usual approximation is

$$
p_{\mathrm{false}}\approx(1-e^{-kn/m})^k.
$$

The independence approximation becomes less exact for tiny filters. Increasing $m$ reduces collisions; increasing $k$ initially helps, but eventually sets too many bits. The familiar choice near $(m/n)\ln 2$ balances these effects. Each operation takes $O(k)$ hash computations, and storage is $m$ bits plus fixed parameters in a packed implementation. The code uses a boolean vector in C++ and byte array in Python for clarity.

~~~context
{"title":"Fast membership checks","paragraphs":["A database or caching service can use a Bloom filter to avoid looking for records that are definitely absent. Possible matches still require checking the actual record.","Redis provides Bloom filter operations such as BF.ADD and BF.EXISTS. The filter can be configured for an expected number of entries and a target error rate."],"reference":{"label":"Redis Bloom filter documentation","url":"https://redis.io/docs/latest/develop/data-types/probabilistic/bloom-filter/"},"image":"servers","caption":"Computer servers mounted in racks, CSIRO ScienceImage."}
~~~


## C. HyperLogLog

HyperLogLog estimates the number of distinct values in a collection.

Think about tossing a fair coin until the first heads. Getting at least one tails before heads has probability one-half; getting at least two has probability one-quarter. The chance of a longer initial run decays geometrically. If a collection of independent trials contains an unusually long run, that suggests that many trials may have occurred. It does not tell us their exact count.

A uniformly distributed hash can act like such a sequence of coin tosses. The hash for a repeated identifier stays the same, so another visit does not produce another independent trial. HyperLogLog separates distinct hashes into groups and records the largest observed rank in each group. Combining many registers reduces the influence of a single unusually long run. The Methods concepts of variability and standard deviation help explain why an estimate has a typical error instead of a fixed exact error.

~~~tikz The probability of at least r initial tails falls geometrically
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


An online service may want to estimate the number of different users that visited today, not the total number of visits. Keeping a set of every visitor gives an exact answer but uses storage proportional to the number of distinct visitors.

HyperLogLog (HLL) uses a different observation. A good hash makes the bits of an identifier behave like random coin flips. A hash starting with one zero is common; one starting with ten zeros is rare. If we observe such a rare event, we probably examined many distinct hashes.

With random bits, the probability of $r$ leading zeros is $2^{-r}$. A maximum of $r$ zeros suggests a scale of roughly $2^r$ distinct samples. One maximum is a noisy estimate, so HLL divides hashes into $m=2^p$ groups using $p$ bits. Each group keeps a register containing the largest observed rank (one plus the number of leading zeros in the remaining bits). Repeated identical keys have the same hash, group and rank, so they cannot change the result after their first insertion.

~~~tikz Eight HyperLogLog registers with maximum observed ranks
\begin{tikzpicture}
\foreach \i/\v in {0/2,1/0,2/3,3/1,4/5,5/2,6/1,7/3}{
\node[dsa cell,minimum width=.8cm] at (.8*\i,0) {\v};
\node[dsa index] at (.8*\i,.6) {\i};
}
\node[dsa cell,dsa highlight] (a) at (3.2,-1.3) {New rank 4};
\draw[dsa arrow] (a)--(3.2,-.42);
\node[dsa index,right] at (4.1,-1.3) {Keep max(5,4)};
\end{tikzpicture}
~~~

### From one register to several

Start with just one register. If the longest run of leading zeros is three, a rough scale for the number of distinct hashes is $2^3=8$. But even a small set could contain a lucky hash with three zeros, and a larger set could contain none. A single extreme observation is unreliable. Keeping registers for separate groups of hashes gives us more observations to combine.

For a small trace, use six-bit hashes and four registers ($m=4$, $p=2$). The two rightmost bits select the register. The four remaining bits determine the rank: count leading zeros, then add one. Each register starts at zero.

| Hash (remaining bits / group bits) | Group | Rank | Registers after update |
| --- | ---: | ---: | --- |
| 0100 / 00 | 0 | 2 | [2, 0, 0, 0] |
| 1010 / 01 | 1 | 1 | [2, 1, 0, 0] |
| 0010 / 11 | 3 | 3 | [2, 1, 0, 3] |
| 1100 / 00 | 0 | 1 | [2, 1, 0, 3] |
| 0110 / 11 | 3 | 2 | [2, 1, 0, 3] |
| 0100 / 00 (repeat) | 0 | 2 | [2, 1, 0, 3] |

There are five distinct hashes in this trace. The register array cannot recover that exact count: lower ranks do not replace larger ones, and repeated hashes leave it unchanged.

### Mathematical details (optional)

The standard raw estimate combines the registers using a harmonic-style average. A large rank implies a large possible cardinality, but its contribution to the denominator is small. This prevents one unusually long run from dominating the estimate.

$$
\widehat N=\alpha_m\frac{m^2}{\sum_{j=0}^{m-1}2^{-R_j}}.
$$

$R_j$ is register $j$ and $\alpha_m$ is a correction constant. For small counts many registers are still zero; if $z$ are zero, use the small-range estimate $m\ln(m/z)$ when the raw estimate is small enough. This estimates how many independent choices were needed to fill the observed fraction of buckets.

::: example Calculate the estimate
Use the four registers above. For this illustration use the same approximation for $\alpha_m$ as the teaching implementation, $\alpha_m=0.7213/(1+1.079/m)$. With $m=4$, it is approximately 0.5681 (this small register count is for illustration, not practical estimation).

| Register $R_j$ | Contribution $2^{-R_j}$ |
| ---: | ---: |
| 2 | 0.25 |
| 1 | 0.5 |
| 0 | 1 |
| 3 | 0.125 |

The denominator is $0.25+0.5+1+0.125=1.875$. The raw estimate is

$$
\widehat N\approx\frac{0.5681\times16}{1.875}\approx4.85.
$$

There is one empty register ($z=1$), and the raw estimate is less than $2.5m=10$. Applying the small-range correction gives $4\ln(4/1)\approx5.55$. Here $\ln$ is the natural logarithm. The true count of distinct hashes is 5. The difference is expected: the register array stores evidence about the count rather than the identifiers themselves.
:::

Typical relative standard error is about $1.04/\sqrt{m}$ under uniform hashing. It is a standard deviation, not a maximum guaranteed error. Larger register arrays reduce the typical error. Updating a register needs constant work for fixed-width hashes; estimating reads all $m$ registers. To combine two HLL summaries with the same hash and precision, take the maximum of each corresponding register. The summary cannot list the actual keys.

~~~pseudocode
FUNCTION add(x)
    h ← HASH64(x)
    j ← lowest p bits of h
    rest ← remaining 64-p bits
    rank ← 1 + number of leading zeros in rest
    R[j] ← MAX(R[j],rank)

FUNCTION estimate()
    raw ← alpha * m*m / SUM(2^(-R[j]))
    z ← number of zero registers
    IF raw ≤ 2.5*m AND z > 0
        RETURN m * ln(m/z)
    RETURN raw
~~~

The implementation below is a teaching HLL for moderate cardinalities with 1024 registers and a fixed 64-bit hash. It includes the small-range correction and register-wise merge, but not specialised large-range/bias corrections used by production libraries.

~~~context
{"title":"Counting unique visitors","paragraphs":["Redis HyperLogLog estimates how many distinct elements have been added using PFADD and PFCOUNT. Multiple summaries can be combined with PFMERGE, such as combining daily counts into a count of unique visitors across a week without adding the daily totals.","The result is an estimate of distinct identifiers, not a list of the visitors."],"reference":{"label":"Redis HyperLogLog documentation","url":"https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/"}}
~~~


## D. Skip lists

A skip list uses randomly chosen levels to speed up ordered search.

Imagine a bus route with local services that stop at every station and express services that stop at only some stations. To reach a distant station, travel on an express service until continuing would take you past your stop, then switch to a more local service. A skip list maintains several levels of forward links with a similar purpose. Random coin flips decide which entries become express stops; each further level contains about half as many entries in expectation. This geometric decrease is the source of the expected logarithmic search cost. It is not a guarantee that every realised skip list has a perfectly balanced arrangement.


A sorted linked list can find the next element easily, but searching may require following many connections. Add higher levels of links that skip over sections of the list. Start at the highest level, move right while the next key is smaller than the target, then drop down when moving right would go too far.

~~~tikz Skip list with four base nodes and two higher-level shortcuts
\begin{tikzpicture}
\foreach \i/\v in {0/2,1/5,2/8,3/12}{
\node[dsa cell,minimum width=.9cm] (b\i) at (1.6*\i,0) {\v};
}
\foreach \i/\j in {0/1,1/2,2/3}{\draw[dsa arrow] (b\i)--(b\j);}
\node[dsa cell,dsa highlight,minimum width=.9cm] (a) at (0,1.2) {2};
\node[dsa cell,dsa highlight,minimum width=.9cm] (c) at (3.2,1.2) {8};
\draw[dsa arrow] (a)--(c);
\draw[dsa edge,dashed] (a)--(b0) (c)--(b2);
\end{tikzpicture}
~~~

When inserting a node, give it level one, then repeatedly flip a fair coin to decide whether to add another level (up to a chosen maximum). About half of the nodes reach level two, a quarter reach level three, and so on. Higher levels are sparse shortcuts. A search first moves along a sparse list, then refines its position on progressively denser lists.

To insert, record the last node before the key on each level. Insert the new node between those recorded nodes and their old successors. To remove, bypass the node on every level where it occurs.

~~~pseudocode
FUNCTION predecessors(x)
    p ← header
    FOR level FROM highest DOWN TO 0
        WHILE p.next[level] exists AND p.next[level].key < x
            p ← p.next[level]
        update[level] ← p
    RETURN update

PROCEDURE insert(x)
    update ← predecessors(x)
    IF update[0].next[0] has key x
        RETURN
    node ← NEW NODE(x,random_level())
    FOR level in node's levels
        node.next[level] ← update[level].next[level]
        update[level].next[level] ← node
~~~

With sufficiently many possible levels, expected search, insert and removal time is $O(\log n)$, worst case $O(n)$. The expected total links per node are $1+1/2+1/4+\cdots$, less than two, giving expected $O(n)$ storage plus the header. Our fixed cap of 32 levels is intended for practical teaching-sized collections. Randomness affects performance, not correctness.

## E. Comparing probabilistic choices

Choose a structure according to whether you need exact or approximate answers.

| Structure | Question | Result |
| --- | --- | --- |
| Randomised hash table | Is this key stored? | Exact, expected fast |
| Bloom filter | Can we rule this key out? | Definite absence or possible presence |
| HyperLogLog | How many distinct keys? | Estimate |
| Skip list | Where is this key in sorted order? | Exact, expected fast |

## F. Implementations

Bloom and HyperLogLog accept nonnegative integer keys fitting in 64 bits; skip list keys are ordinary integers. The universal hash example requires $0 \le  x < p$ and $1 \le  m \le  p$, as in section A. Bloom requires positive $m$ and $k$. The same fixed mixing function is used in both languages for Bloom and HLL. It is not a cryptographic hash. Bloom uses independently salted mixes as practical hash positions; its probability formula assumes ideal hashes. The randomised hash family uses a prime and a random seed; test seeds are fixed for repeatability.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

using U = uint64_t;

// Use hashing or random levels to reduce storage or work.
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

    bool contains(U x) const {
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
    array<int, m> r{};

    void add(U x) {
        U h = mix(x), rest = h >> p;
        int j = h & (m - 1);
        int rank = 1;
        for (int bit = 63 - p; bit >= 0 && !(rest & (U(1) << bit)); --bit) {
            ++rank;
        }
        r[j] = max(r[j], rank);
    }

    // Estimate cardinality from the register values.
    double estimate() const {
        double sum = 0;
        int z = 0;
        for (int v : r) {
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
            r[j] = max(r[j], other.r[j]);
        }
    }
};

class SkipList {
    static constexpr int L = 32;

    struct Node {
        int key;
        vector<Node*> next;

        Node(int x, int level) : key(x), next(level, nullptr) {
        }
    };

    Node head{0, L};
    mt19937 random_generator{23};

    // Find the nearest predecessor at each level.
    array<Node*, L> predecessors(int x) {
        array<Node*, L> u{};
        Node* p = &head;
        for (int i = L - 1; i >= 0; --i) {
            while (p->next[i] && p->next[i]->key < x) {
                p = p->next[i];
            }
            u[i] = p;
        }
        return u;
    }

public:
    SkipList() = default;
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
        auto u = predecessors(x);
        auto q = u[0]->next[0];
        return q && q->key == x;
    }

    bool insert(int x) {
        auto u = predecessors(x);
        auto q = u[0]->next[0];
        if (q && q->key == x) {
            return false;
        }
        int l = 1;
        while (l < L && random_generator() % 2 == 0) {
            ++l;
        }
        Node* n = new Node(x, l);
        for (int i = 0; i < l; ++i) {
            n->next[i] = u[i]->next[i];
            u[i]->next[i] = n;
        }
        return true;
    }

    // Remove references to the deleted node at every level.
    bool erase(int x) {
        auto u = predecessors(x);
        auto q = u[0]->next[0];
        if (!q || q->key != x) {
            return false;
        }
        for (int i = 0; i < int(q->next.size()); ++i) {
            u[i]->next[i] = q->next[i];
        }
        delete q;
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
    assert(!b.contains(5));
    for (U i = 0; i < 1000; ++i) {
        b.add(i);
    }
    for (U i = 0; i < 1000; ++i) {
        assert(b.contains(i));
    }
    HLL a, c, all;
    assert(a.estimate() == 0);
    for (U i = 0; i < 10000; ++i) {
        all.add(i);
        (i < 5000 ? a : c).add(i);
    }
    a.merge(c);
    assert(a.r == all.r);
    auto old = a.r;
    a.add(123);
    assert(old == a.r);
    assert(abs(a.estimate() - 10000) < 1500);
    SkipList s;
    assert(s.insert(-2) && s.insert(5) && s.insert(0));
    assert(!s.insert(5) && s.contains(-2) && !s.contains(7));
    assert(s.erase(0) && !s.erase(0) && !s.contains(0));
}
~~~

### Python
~~~python
import math
import random

# Use hashing or random levels to reduce storage or work.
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

    def contains(self, x):
        for j in range(self.k):
            i = self.position(x, j)
            if self.bits[i] == 0:
                return False
        return True


class HLL:
    p = 10
    m = 1 << p

    def __init__(self):
        self.r = [0] * self.m

    def add(self, x):
        h = mix(x)
        j = h & (self.m - 1)
        rank = 1 + 64 - self.p - (h >> self.p).bit_length()
        self.r[j] = max(self.r[j], rank)

    # Estimate cardinality from the register values.
    def estimate(self):
        total = 0.0
        zeros = 0
        for rank in self.r:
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
            self.r[i] = max(self.r[i], other.r[i])


class Node:
    def __init__(self, key, level):
        self.key = key
        self.next = [None] * level


class SkipList:
    L = 32

    def __init__(self):
        self.head = Node(None, self.L)
        self.random_generator = random.Random(23)

    # Find the nearest predecessor at each level.
    def predecessors(self, x):
        p = self.head
        u = [None] * self.L
        for i in range(self.L - 1, -1, -1):
            while p.next[i] is not None and p.next[i].key < x:
                p = p.next[i]
            u[i] = p
        return u

    def contains(self, x):
        q = self.predecessors(x)[0].next[0]
        return q is not None and q.key == x

    def insert(self, x):
        u = self.predecessors(x)
        q = u[0].next[0]
        if q is not None and q.key == x:
            return False
        level = 1
        while level < self.L and self.random_generator.randrange(2) == 0:
            level += 1
        n = Node(x, level)
        for i in range(level):
            n.next[i] = u[i].next[i]
            u[i].next[i] = n
        return True

    # Remove references to the deleted node at every level.
    def erase(self, x):
        u = self.predecessors(x)
        q = u[0].next[0]
        if q is None or q.key != x:
            return False
        for i in range(len(q.next)):
            u[i].next[i] = q.next[i]
        return True
~~~

~~~python-test
h = UniversalHash(97, random.Random(42))
assert 0 <= h(10) < 97 and h(10) == h(10)
b = Bloom(10000, 7)
assert not b.contains(5)
for i in range(1000):
    b.add(i)
assert all(b.contains(i) for i in range(1000))
a, c, whole = HLL(), HLL(), HLL()
assert a.estimate() == 0
for i in range(10000):
    whole.add(i)
    if i < 5000:
        a.add(i)
    else:
        c.add(i)
a.merge(c)
assert a.r == whole.r
old = a.r.copy()
a.add(123)
assert a.r == old and abs(a.estimate() - 10000) < 1500
s = SkipList()
assert s.insert(-2) and s.insert(5) and s.insert(0)
assert not s.insert(5) and s.contains(-2) and not s.contains(7)
assert s.erase(0) and not s.erase(0) and not s.contains(0)
~~~


